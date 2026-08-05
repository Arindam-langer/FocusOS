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
    const AudioContext =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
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
