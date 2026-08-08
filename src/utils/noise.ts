export type NoiseColor = 'white' | 'pink' | 'brown' | 'green' | 'blue' | 'violet';
export type AmbientSound = 'rain' | 'cafe' | 'fireplace';
export type SoundId = NoiseColor | AmbientSound;

interface SoundState {
  id: SoundId;
  type: 'synth' | 'audio';
  volume: number;
  ctx?: AudioContext;
  source?: AudioBufferSourceNode;
  gain?: GainNode;
  audioElement?: HTMLAudioElement;
}

let activeSounds = new Map<SoundId, SoundState>();
let masterVolume: number = 0.5;

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeToNoise(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyListeners() {
  listeners.forEach(l => l());
}

let globalAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!globalAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    globalAudioCtx = new AudioCtx();
  }
  if (globalAudioCtx.state === 'suspended' && !isMasterPaused) {
    globalAudioCtx.resume();
  }
  return globalAudioCtx;
}

function generateNoiseBuffer(ctx: AudioContext, type: NoiseColor): AudioBuffer {
  const duration = 5;
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
  const data = buffer.getChannelData(0);

  if (type === 'white') {
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  } else if (type === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  } else if (type === 'brown') {
    let lastOut = 0.0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.5;
    }
  } else if (type === 'green' || type === 'blue' || type === 'violet') {
    let lastOut = 0.0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'blue' || type === 'violet') {
        const diff = white - lastOut;
        lastOut = white;
        data[i] = diff * 0.5;
      } else {
        data[i] = white;
      }
    }
  }

  return buffer;
}

export function toggleSound(id: SoundId, volume: number = 0.8): boolean {
  if (typeof window === 'undefined') return false;

  // If already playing, stop it
  if (activeSounds.has(id)) {
    const state = activeSounds.get(id)!;
    if (state.type === 'synth' && state.source) {
      try {
        state.source.stop();
      } catch (e) {
        // Ignored
      }
    } else if (state.type === 'audio' && state.audioElement) {
      state.audioElement.pause();
      state.audioElement.src = '';
    }
    activeSounds.delete(id);
    notifyListeners();
    return false;
  }

  const isAmbient = id === 'rain' || id === 'cafe' || id === 'fireplace';

  // Enforce max one per category (one ambient, one color noise)
  const activeIds = Array.from(activeSounds.keys());
  for (const activeId of activeIds) {
    const activeIsAmbient = activeId === 'rain' || activeId === 'cafe' || activeId === 'fireplace';
    if (activeIsAmbient === isAmbient) {
      toggleSound(activeId);
    }
  }

  if (isAmbient) {
    const audio = new Audio(`/${id}.mp3`);
    audio.loop = true;
    audio.volume = Math.max(0, Math.min(1, volume * masterVolume));
    if (!isMasterPaused) {
      audio.play().catch(() => {});
    }

    activeSounds.set(id, {
      id,
      type: 'audio',
      volume,
      audioElement: audio,
    });
    notifyListeners();
    return true;
  } else {
    const ctx = getAudioContext();
    if (!ctx) return false;

    const buffer = generateNoiseBuffer(ctx, id as NoiseColor);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume * masterVolume * 0.15, ctx.currentTime);

    let lastNode: AudioNode = source;

    if (id === 'green') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 500;
      filter.Q.value = 1.2;
      source.connect(filter);
      lastNode = filter;
    } else if (id === 'blue') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1200;
      source.connect(filter);
      lastNode = filter;
    } else if (id === 'violet') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 3500;
      source.connect(filter);
      lastNode = filter;
    }

    lastNode.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    activeSounds.set(id, {
      id,
      type: 'synth',
      volume,
      ctx,
      source,
      gain,
    });
    notifyListeners();
    return true;
  }
}

export function setSoundVolume(id: SoundId, volume: number): void {
  const state = activeSounds.get(id);
  if (!state) return;

  state.volume = Math.max(0, Math.min(1, volume));

  if (state.type === 'audio' && state.audioElement) {
    state.audioElement.volume = state.volume * masterVolume;
  } else if (state.type === 'synth' && state.gain && state.ctx) {
    state.gain.gain.setValueAtTime(state.volume * masterVolume * 0.15, state.ctx.currentTime);
  }
  notifyListeners();
}

export function setMasterVolume(val: number): void {
  masterVolume = Math.max(0, Math.min(1, val));

  activeSounds.forEach((state) => {
    if (state.type === 'audio' && state.audioElement) {
      state.audioElement.volume = state.volume * masterVolume;
    } else if (state.type === 'synth' && state.gain && state.ctx) {
      state.gain.gain.setValueAtTime(state.volume * masterVolume * 0.15, state.ctx.currentTime);
    }
  });
  notifyListeners();
}

export function getMasterVolume(): number {
  return masterVolume;
}

let isMasterPaused = false;

export function getIsMasterPaused(): boolean {
  return isMasterPaused;
}

export function toggleMasterPause(): boolean {
  isMasterPaused = !isMasterPaused;
  
  if (isMasterPaused) {
    if (globalAudioCtx && globalAudioCtx.state === 'running') {
      globalAudioCtx.suspend();
    }
    activeSounds.forEach(state => {
      if (state.type === 'audio' && state.audioElement) {
        state.audioElement.pause();
      }
    });
  } else {
    if (globalAudioCtx && globalAudioCtx.state === 'suspended') {
      globalAudioCtx.resume();
    }
    activeSounds.forEach(state => {
      if (state.type === 'audio' && state.audioElement) {
        state.audioElement.play().catch(() => {});
      }
    });
  }
  
  notifyListeners();
  return isMasterPaused;
}

export function stopAllSounds(): void {
  const ids = Array.from(activeSounds.keys());
  for (const id of ids) {
    toggleSound(id);
  }
  isMasterPaused = false;
  notifyListeners();
}

export function getActiveSounds(): SoundId[] {
  return Array.from(activeSounds.keys());
}

export function getSoundVolume(id: SoundId): number {
  return activeSounds.get(id)?.volume || 0;
}

