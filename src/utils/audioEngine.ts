import { EqPreset } from '../types';

// Shared lightweight Web Audio engine supporting real audio files with EQ + procedural ambient synth demo loops.
class Sp125AudioEngine {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private bass: BiquadFilterNode | null = null;
  private mid: BiquadFilterNode | null = null;
  private treble: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private synthTimer: number | null = null;
  private step = 0;

  private ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.bass = this.ctx.createBiquadFilter();
      this.bass.type = 'lowshelf';
      this.bass.frequency.value = 180;

      this.mid = this.ctx.createBiquadFilter();
      this.mid.type = 'peaking';
      this.mid.frequency.value = 1100;
      this.mid.Q.value = 1.0;

      this.treble = this.ctx.createBiquadFilter();
      this.treble.type = 'highshelf';
      this.treble.frequency.value = 4200;

      this.gain = this.ctx.createGain();
      this.gain.gain.value = 0.25;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      this.bass.connect(this.mid);
      this.mid.connect(this.treble);
      this.treble.connect(this.gain);
      this.gain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(vol: number) {
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)) * 0.35, this.ctx.currentTime, 0.04);
    }
  }

  public setEq(preset: EqPreset) {
    if (!this.bass || !this.mid || !this.treble) return;
    if (preset === 'flat') {
      this.bass.gain.value = 0;
      this.mid.gain.value = 0;
      this.treble.gain.value = 0;
    } else if (preset === 'bass') {
      this.bass.gain.value = 8;
      this.mid.gain.value = -1;
      this.treble.gain.value = 2;
    } else if (preset === 'vocal') {
      this.bass.gain.value = -2;
      this.mid.gain.value = 6;
      this.treble.gain.value = 3;
    } else if (preset === 'highway') {
      this.bass.gain.value = 5;
      this.mid.gain.value = 4;
      this.treble.gain.value = 6;
    }
  }

  public startSynth(mood: 'night-cruise' | 'morning-ghats' | 'city-beat', volume: number, eq: EqPreset) {
    this.stopSynth();
    const ctx = this.ensureContext();
    if (!ctx || !this.bass) return;
    this.setVolume(volume);
    this.setEq(eq);

    const patterns = {
      'night-cruise': [110, 130.8, 164.8, 146.8, 196, 164.8, 130.8, 98],
      'morning-ghats': [174.6, 220, 261.6, 246.9, 196, 220, 261.6, 293.7],
      'city-beat': [130.8, 130.8, 196, 164.8, 146.8, 196, 220, 174.6],
    };
    const tempoMs = mood === 'city-beat' ? 280 : mood === 'night-cruise' ? 360 : 520;
    const notes = patterns[mood];
    this.step = 0;

    const trigger = () => {
      if (!this.ctx || !this.bass) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = mood === 'morning-ghats' ? 'sine' : 'triangle';
      const freq = notes[this.step % notes.length];
      osc.frequency.setValueAtTime(freq, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + tempoMs / 1000 * 0.9);

      osc.connect(env);
      env.connect(this.bass);
      osc.start(now);
      osc.stop(now + tempoMs / 1000);
      this.step += 1;
    };

    trigger();
    this.synthTimer = window.setInterval(trigger, tempoMs);
  }

  public stopSynth() {
    if (this.synthTimer !== null) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  public getSpectrum(bars: number, isPlaying: boolean): number[] {
    if (this.analyser && isPlaying && this.synthTimer !== null) {
      const data = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(data);
      const result: number[] = [];
      for (let i = 0; i < bars; i++) {
        const v = data[i % data.length] / 255;
        result.push(Math.max(0.1, Math.min(1, v * 1.15)));
      }
      return result;
    }
    if (!isPlaying) return Array(bars).fill(0.12);
    // Smooth rhythmic fallback for local HTMLAudioElement files without CORS taint
    const t = performance.now() / 220;
    return Array.from({ length: bars }, (_, i) => {
      const val = 0.25 + 0.55 * Math.abs(Math.sin(t + i * 0.65) * Math.cos(t * 0.5 + i * 0.25));
      return Math.min(1, val);
    });
  }
}

export const audioEngine = new Sp125AudioEngine();
