let audioCtx: AudioContext | null = null;
let stopTimer: number | null = null;
let activeNodes: OscillatorNode[] = [];

export function stopAlarmSound(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  for (const osc of activeNodes) {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Ignore already stopped oscillators
    }
  }
  activeNodes = [];
}

export function playAlarmChime(onEnded?: () => void): void {
  stopAlarmSound();

  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextClass) {
    onEnded?.();
    return;
  }

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }

  // Gentle 2-phrase Hijaz-inspired chime
  const notes = [523.25, 554.37, 698.46, 659.25, 554.37, 523.25];
  const now = audioCtx.currentTime;

  notes.forEach((freq, idx) => {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const start = now + idx * 0.34;
    const end = start + 0.3;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.18, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, end);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(end + 0.02);
    activeNodes.push(osc);
  });

  stopTimer = window.setTimeout(() => {
    activeNodes = [];
    stopTimer = null;
    onEnded?.();
  }, notes.length * 340 + 150);
}
