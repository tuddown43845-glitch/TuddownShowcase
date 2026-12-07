import type { ZoneId } from '../data/galleryData';

export type AmbientTrackId =
  | 'starlight-atrium'
  | 'lofi-studio'
  | 'botanical-breeze'
  | 'cosmic-synth';

export interface AmbientTrackMeta {
  id: AmbientTrackId;
  title: string;
  subtitle: string;
  accent: string;
  zoneIds: ZoneId[];
}

export const AMBIENT_TRACKS: AmbientTrackMeta[] = [
  {
    id: 'starlight-atrium',
    title: 'Starlight Atrium',
    subtitle: 'เปียโนและเสียงดาว · บรรยากาศโถงหอศิลป์',
    accent: '#EAB949',
    zoneIds: ['atrium', 'art'],
  },
  {
    id: 'lofi-studio',
    title: 'Cozy Study Lo-Fi',
    subtitle: 'Lo-Fi Chill · นุ่มนวลชิลล์ๆ เดินชมผลงาน',
    accent: '#38BDF8',
    zoneIds: ['cyber'],
  },
  {
    id: 'botanical-breeze',
    title: 'Botanical Breeze',
    subtitle: 'ฮาร์ปอคูสติก · สายลมเรือนกระจก',
    accent: '#34D399',
    zoneIds: ['botanical'],
  },
  {
    id: 'cosmic-synth',
    title: 'Cosmic Dreamscape',
    subtitle: 'ซินธ์เวฟล่องลอย · จักรวาลและดนตรี',
    accent: '#A78BFA',
    zoneIds: ['cosmic'],
  },
];

export function getAmbientTrackForZone(zoneId: ZoneId): AmbientTrackId {
  const match = AMBIENT_TRACKS.find((t) => t.zoneIds.includes(zoneId));
  return match ? match.id : 'starlight-atrium';
}

export function parseYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const segments = url.pathname.split('/').filter(Boolean);
      if ((segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') && segments[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(segments[1]) ? segments[1] : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

interface TrackPattern {
  stepMs: number;
  chords: number[][];
  melody: (number | null)[];
  padType: OscillatorType;
  leadType: OscillatorType;
  filterFreq: number;
  hasPulse: boolean;
}

const TRACK_PATTERNS: Record<AmbientTrackId, TrackPattern> = {
  'starlight-atrium': {
    stepMs: 650,
    // Cmaj9 -> Am9 -> Fmaj9 -> G6
    chords: [
      [130.81, 196.0, 246.94, 293.66],
      [110.0, 164.81, 220.0, 246.94],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
    ],
    melody: [
      523.25, null, 659.25, 783.99, 659.25, null, 587.33, null,
      440.0, null, 523.25, 659.25, 587.33, null, 523.25, null,
      698.46, null, 659.25, 523.25, 587.33, null, 440.0, null,
      587.33, null, 659.25, 783.99, 880.0, null, 783.99, null,
    ],
    padType: 'sine',
    leadType: 'triangle',
    filterFreq: 1650,
    hasPulse: false,
  },
  'lofi-studio': {
    stepMs: 420,
    // Dm9 -> G13 -> Cmaj9 -> A7alt
    chords: [
      [146.83, 174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63, 349.23],
      [130.81, 164.81, 196.0, 246.94, 293.66],
      [110.0, 164.81, 196.0, 261.63, 293.66],
    ],
    melody: [
      587.33, null, 523.25, null, 440.0, 523.25, null, null,
      659.25, null, 587.33, null, 493.88, null, 523.25, null,
      523.25, null, 659.25, 587.33, 493.88, null, 392.0, null,
      440.0, null, 523.25, null, 493.88, null, 440.0, null,
    ],
    padType: 'triangle',
    leadType: 'sine',
    filterFreq: 1050,
    hasPulse: true,
  },
  'botanical-breeze': {
    stepMs: 520,
    // Dmaj7 -> Bm7 -> Gmaj7 -> A6 (bright serene acoustic pentatonic)
    chords: [
      [146.83, 220.0, 277.18, 293.66],
      [123.47, 185.0, 220.0, 293.66],
      [196.0, 246.94, 293.66, 369.99],
      [220.0, 277.18, 329.63, 369.99],
    ],
    melody: [
      587.33, 659.25, 739.99, null, 880.0, null, 739.99, 659.25,
      587.33, null, 493.88, 587.33, 659.25, null, 587.33, null,
      783.99, 739.99, 659.25, null, 587.33, 659.25, 739.99, null,
      880.0, null, 739.99, 659.25, 587.33, null, null, null,
    ],
    padType: 'sine',
    leadType: 'triangle',
    filterFreq: 2100,
    hasPulse: false,
  },
  'cosmic-synth': {
    stepMs: 560,
    // Em9 -> Cmaj7 -> Gmaj9 -> D6/9
    chords: [
      [164.81, 196.0, 246.94, 293.66, 369.99],
      [130.81, 196.0, 246.94, 329.63],
      [196.0, 246.94, 293.66, 369.99],
      [146.83, 220.0, 293.66, 329.63],
    ],
    melody: [
      659.25, null, 739.99, 783.99, null, 987.77, null, 783.99,
      659.25, null, 523.25, null, 659.25, 783.99, null, null,
      783.99, null, 987.77, 880.0, 739.99, null, 659.25, null,
      587.33, null, 659.25, 739.99, 880.0, null, 739.99, null,
    ],
    padType: 'sawtooth',
    leadType: 'sine',
    filterFreq: 900,
    hasPulse: true,
  },
};

class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private playing = false;
  private volume = 0.45;
  private currentTrack: AmbientTrackId = 'starlight-atrium';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = TRACK_PATTERNS[this.currentTrack].filterFreq;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.32;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playNote(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number,
    attackSec = 0.04,
    detune = 0
  ) {
    if (!this.ctx || !this.filterNode) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detune !== 0) {
      osc.detune.setValueAtTime(detune, now);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain), now + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.filterNode);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  private playSoftKick() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  private tick = () => {
    if (!this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const pattern = TRACK_PATTERNS[this.currentTrack];
    const barStep = this.step % 32;
    const chordIdx = Math.floor(barStep / 8) % pattern.chords.length;

    // Trigger warm chord pad at start of every 8 steps
    if (barStep % 8 === 0) {
      const chord = pattern.chords[chordIdx];
      const padDuration = (pattern.stepMs * 8) / 1000 + 0.4;
      chord.forEach((freq, idx) => {
        const detune = idx % 2 === 0 ? -4 : 4;
        this.playNote(freq, padDuration, pattern.padType, 0.075 / Math.sqrt(chord.length), 0.35, detune);
      });
    }

    // Trigger melody note
    const melFreq = pattern.melody[barStep];
    if (melFreq) {
      const noteDur = (pattern.stepMs * 2.2) / 1000;
      this.playNote(melFreq, noteDur, pattern.leadType, 0.095, 0.03);
      // Soft harmonic sparkle octave
      if (this.currentTrack === 'starlight-atrium' || this.currentTrack === 'botanical-breeze') {
        this.playNote(melFreq * 2, noteDur * 0.7, 'sine', 0.022, 0.02);
      }
    }

    // Optional soft lo-fi pulse
    if (pattern.hasPulse && barStep % 4 === 0) {
      this.playSoftKick();
    }

    this.step = (this.step + 1) % 32;
  };

  public play(trackId?: AmbientTrackId) {
    if (trackId) {
      this.currentTrack = trackId;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.filterNode) {
      this.filterNode.frequency.setTargetAtTime(
        TRACK_PATTERNS[this.currentTrack].filterFreq,
        ctx.currentTime,
        0.2
      );
    }

    this.playing = true;
    this.restartScheduler();
  }

  public setTrack(trackId: AmbientTrackId) {
    if (this.currentTrack === trackId) return;
    this.currentTrack = trackId;
    this.step = 0;
    if (this.ctx && this.filterNode) {
      this.filterNode.frequency.setTargetAtTime(
        TRACK_PATTERNS[trackId].filterFreq,
        this.ctx.currentTime,
        0.25
      );
    }
    if (this.playing) {
      this.restartScheduler();
    }
  }

  private restartScheduler() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    const pattern = TRACK_PATTERNS[this.currentTrack];
    this.tick();
    this.timerId = window.setInterval(this.tick, pattern.stepMs);
  }

  public stop() {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public setVolume(nextVol: number) {
    this.volume = Math.max(0, Math.min(1, nextVol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.32, this.ctx.currentTime, 0.05);
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

export const ambientMusic = new AmbientMusicEngine();
