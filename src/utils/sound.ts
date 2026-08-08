let alarmAudio: HTMLAudioElement | null = null;

export function unlockAudio(): void {
  if (typeof window === 'undefined') return;
  if (!alarmAudio) {
    alarmAudio = new Audio('/faah.mp3');
  }
}

export function playAlarmSound(volume: number = 1): void {
  if (typeof window === 'undefined') return;
  try {
    if (!alarmAudio) {
      alarmAudio = new Audio('/faah.mp3');
    }
    alarmAudio.volume = Math.max(0, Math.min(1, volume));
    alarmAudio.currentTime = 0;
    alarmAudio.loop = true;

    const promise = alarmAudio.play();
    if (promise !== undefined) {
      promise.catch(() => {
        const altAudio = new Audio('/faahhhhhhhh.mp3');
        altAudio.volume = Math.max(0, Math.min(1, volume));
        altAudio.currentTime = 0;
        altAudio.loop = true;
        altAudio.play().catch(() => {
          playSynthBeep();
        });
        alarmAudio = altAudio;
      });
    }
  } catch (err) {
    playSynthBeep();
  }
}

function playSynthBeep(): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 2);
  } catch (e) {
    // Synth fallback error handling
  }
}

export function stopAlarmSound(): void {
  if (typeof window === 'undefined') return;
  if (alarmAudio) {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
  }
}

let whiteNoiseContext: AudioContext | null = null;
let whiteNoiseSource: AudioBufferSourceNode | null = null;
let isWhiteNoiseActive = false;

export function toggleWhiteNoise(): boolean {
  if (typeof window === 'undefined') return false;

  if (isWhiteNoiseActive && whiteNoiseContext) {
    try {
      whiteNoiseSource?.stop();
      whiteNoiseContext.close();
    } catch (e) {
      // AudioContext stop error handling
    }
    whiteNoiseContext = null;
    whiteNoiseSource = null;
    isWhiteNoiseActive = false;
    return false;
  }

  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return false;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const duration = 5;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start();

    whiteNoiseContext = ctx;
    whiteNoiseSource = source;
    isWhiteNoiseActive = true;
    return true;
  } catch (err) {
    isWhiteNoiseActive = false;
    return false;
  }
}

export function createWhiteNoise(): void {
  toggleWhiteNoise();
}