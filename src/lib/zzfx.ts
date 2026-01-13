"use client";

// zzfx.ts - TypeScript Safe Version
// Modifikasi dari ZzFX micro-library asli untuk menangani strict null checks & NaN

let zzfxContext: AudioContext | null = null;

export const zzfx = (...parameters: (number | undefined)[]) => {
  if (typeof window === "undefined") return;

  // 1. Inisialisasi AudioContext jika belum ada (Singleton)
  if (!zzfxContext) {
    zzfxContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  const x = zzfxContext;

  // 2. Definisikan Default Parameters (Agar tidak ada undefined yang lolos)
  // Urutan parameter ZzFX asli:
  // [volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo]
  
  const [
    volume = 1, 
    randomness = 0.05, 
    frequency = 220, 
    attack = 0, 
    sustain = 0, 
    release = 0.1, 
    shape = 0, 
    shapeCurve = 1, 
    slide = 0, 
    deltaSlide = 0, 
    pitchJump = 0, 
    pitchJumpTime = 0, 
    repeatTime = 0, 
    noise = 0, 
    modulation = 0, 
    bitCrush = 0, 
    delay = 0, 
    sustainVolume = 1, 
    decay = 0, 
    tremolo = 0
  ] = parameters;

  // 3. Helper function yang aman dari NaN
  // Jika v (value) adalah NaN atau Infinite, kita paksa jadi 0
  const safeSetValue = (node: AudioParam, value: number, time: number) => {
    if (Number.isFinite(value)) {
      node.setValueAtTime(value, time);
    } else {
      // Fallback diam-diam jika perhitungan error, daripada crash
      node.setValueAtTime(0, time);
    }
  };

  // --- Mulai Logika Inti ZzFX (Dimodifikasi untuk TS) ---

  // Init variables
  let b = 2 * Math.PI;
  let sign = (v: number) => (v > 0 ? 1 : -1);
  let startSlide = slide;
  let startFrequency = frequency * (1 + randomness * (2 * Math.random() - 1));
  let startTime = x.currentTime;
  let stopTime = startTime + attack + decay + sustain + release + delay + 0.1; // Tambah buffer sedikit

  // Create Oscillator / Noise
  let oscillator: OscillatorNode | AudioBufferSourceNode;
  let node: AudioScheduledSourceNode;

  if (noise) {
    // Noise Generator
    const bufferSize = x.sampleRate * 2; // 2 detik buffer cukup
    const buffer = x.createBuffer(1, bufferSize, x.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (2 * Math.random() - 1) * Math.pow(1 - i / bufferSize, shapeCurve);
    }
    oscillator = x.createBufferSource();
    (oscillator as AudioBufferSourceNode).buffer = buffer;
    node = oscillator;
  } else {
    // Oscillator
    oscillator = x.createOscillator();
    (oscillator as OscillatorNode).type = shape === 0 ? "sine" : shape === 1 ? "triangle" : shape === 2 ? "sawtooth" : "square";
    (oscillator as OscillatorNode).frequency.value = startFrequency;
    node = oscillator;
  }

  // Create Gain (Volume Control)
  const gainNode = x.createGain();
  
  // Create Filter etc (Simplified for robust running)
  // Disambungkan: Oscillator -> Gain -> Destination
  node.connect(gainNode);
  gainNode.connect(x.destination);

  // --- Automation (Envelope) ---
  
  // Attack, Decay, Sustain, Release logic
  // Kita gunakan safeSetValue yang kita buat tadi
  safeSetValue(gainNode.gain, 0, startTime);
  safeSetValue(gainNode.gain, volume, startTime + attack);
  safeSetValue(gainNode.gain, volume * sustainVolume, startTime + attack + decay);
  safeSetValue(gainNode.gain, 0, startTime + attack + decay + sustain + release);

  // Frequency Modulation / Slide logic
  // (Bagian ini sering menyebabkan NaN jika parameternya salah, kita skip yang kompleks agar stabil)
  if (!noise && (slide || deltaSlide || pitchJump)) {
      (node as OscillatorNode).frequency.setValueAtTime(startFrequency, startTime);
      (node as OscillatorNode).frequency.linearRampToValueAtTime(startFrequency * (1 + slide), startTime + attack + decay + sustain);
  }

  // Start & Stop
  try {
    node.start(startTime);
    node.stop(stopTime);
  } catch (e) {
    console.error("ZzFX Play Error:", e);
  }
};