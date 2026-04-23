// 8-bit BGM engine — Web Audio API note scheduler with seamless looping

// Note frequencies (Hz)
const N = {
  A1:55.00, E2:82.41, A2:110.00, D2:73.42,
  C3:130.81, D3:146.83, E3:164.81, F3:174.61, G3:196.00, A3:220.00, Bb3:233.08, B3:246.94,
  C4:261.63, D4:293.66, Eb4:311.13, E4:329.63, F4:349.23, G4:392.00, A4:440.00, Bb4:466.16, B4:493.88,
  C5:523.25, D5:587.33, Eb5:622.25, E5:659.25, F5:698.46, G5:783.99, A5:880.00, Bb5:932.33,
  C6:1046.50,
};

// Track definition: array of [freq|0, beats, osc_type, vol]
// 0 = rest, beats relative to quarter note (1=quarter, 0.5=eighth, 2=half)

const TRACKS = {

  // --- タイトルBGM: 明るいCメジャー (110 BPM) ---
  title: {
    bpm: 110,
    voices: [
      // Melody — cheerful, friendly (ironically so)
      [
        [N.E5,0.5,'square',0.14],[N.G5,0.5,'square',0.14],[N.A5,1,'square',0.14],
        [N.G5,0.5,'square',0.12],[N.E5,0.5,'square',0.12],[N.C5,1,'square',0.12],
        [N.D5,0.5,'square',0.12],[N.E5,0.5,'square',0.12],[N.F5,0.5,'square',0.12],[N.G5,0.5,'square',0.12],
        [N.E5,2,'square',0.14],
        [N.G5,0.5,'square',0.14],[N.A5,0.5,'square',0.14],[N.G5,0.5,'square',0.12],[N.F5,0.5,'square',0.12],
        [N.E5,1,'square',0.12],[N.D5,1,'square',0.12],
        [N.C5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],[N.E5,0.5,'square',0.12],[N.C5,0.5,'square',0.12],
        [N.G4,2,'square',0.14],
        [0,4],
        [N.F5,0.5,'square',0.12],[N.G5,0.5,'square',0.12],[N.A5,1,'square',0.14],
        [N.G5,0.5,'square',0.12],[N.F5,0.5,'square',0.12],[N.E5,1,'square',0.12],
        [N.D5,0.5,'square',0.12],[N.E5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],[N.C5,0.5,'square',0.12],
        [N.G4,2,'square',0.14],
        [N.C5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],[N.E5,0.5,'square',0.12],[N.F5,0.5,'square',0.12],
        [N.G5,1,'square',0.12],[N.A5,1,'square',0.14],
        [N.G5,0.5,'square',0.12],[N.F5,0.5,'square',0.12],[N.E5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],
        [N.C5,4,'square',0.16],
      ],
      // Bass — simple chord roots
      [
        [N.C3,2,'square',0.08],[N.C3,2,'square',0.08],
        [N.F3,2,'square',0.08],[N.G3,2,'square',0.08],
        [N.A3,2,'square',0.08],[N.A3,2,'square',0.08],
        [N.F3,2,'square',0.08],[N.G3,2,'square',0.08],
        [N.C3,2,'square',0.08],[N.C3,2,'square',0.08],
        [N.F3,2,'square',0.08],[N.G3,2,'square',0.08],
        [N.A3,2,'square',0.08],[N.G3,2,'square',0.08],
        [N.F3,2,'square',0.08],[N.C3,2,'square',0.09],
      ],
    ],
  },

  // --- バトルBGM: 緊張感のあるAマイナー (132 BPM) ---
  battle: {
    bpm: 132,
    voices: [
      // Melody
      [
        [N.A4,0.5,'square',0.12],[0,0.5],[N.C5,0.5,'square',0.12],[N.E5,0.5,'square',0.12],
        [N.D5,1,'square',0.12],[0,1],
        [N.C5,0.5,'square',0.12],[N.B4,0.5,'square',0.12],[N.A4,1,'square',0.13],
        [0,2],
        [N.G4,0.5,'square',0.11],[N.A4,0.5,'square',0.11],[N.C5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],
        [N.E5,1,'square',0.12],[N.D5,0.5,'square',0.11],[N.C5,0.5,'square',0.11],
        [N.B4,0.5,'square',0.11],[N.A4,0.5,'square',0.11],[N.G4,1,'square',0.11],
        [N.A4,2,'square',0.13],
        [0,2],
        [N.E5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],[N.C5,0.5,'square',0.12],[N.B4,0.5,'square',0.12],
        [N.A4,1,'square',0.12],[N.G4,1,'square',0.11],
        [N.F4,0.5,'square',0.11],[N.G4,0.5,'square',0.11],[N.A4,0.5,'square',0.11],[N.B4,0.5,'square',0.11],
        [N.C5,1,'square',0.12],[N.D5,1,'square',0.12],
        [N.E5,2,'square',0.13],[0,2],
      ],
      // Driving bass
      [
        [N.A2,0.5,'square',0.11],[N.A2,0.5,'square',0.09],[N.A2,0.5,'square',0.11],[N.A2,0.5,'square',0.09],
        [N.E2,0.5,'square',0.11],[N.E2,0.5,'square',0.09],[N.E2,0.5,'square',0.11],[N.E2,0.5,'square',0.09],
        [N.F3,0.5,'square',0.1],[N.F3,0.5,'square',0.08],[N.F3,0.5,'square',0.1],[N.F3,0.5,'square',0.08],
        [N.E3,0.5,'square',0.1],[N.E3,0.5,'square',0.08],[N.E3,0.5,'square',0.1],[N.E3,0.5,'square',0.08],
        [N.A2,0.5,'square',0.11],[N.A2,0.5,'square',0.09],[N.A2,0.5,'square',0.11],[N.A2,0.5,'square',0.09],
        [N.D3,0.5,'square',0.1],[N.D3,0.5,'square',0.08],[N.D3,0.5,'square',0.1],[N.D3,0.5,'square',0.08],
        [N.G3,0.5,'square',0.1],[N.G3,0.5,'square',0.08],[N.G3,0.5,'square',0.1],[N.G3,0.5,'square',0.08],
        [N.E3,0.5,'square',0.1],[N.E3,0.5,'square',0.08],[N.A2,0.5,'square',0.11],[N.A2,0.5,'square',0.09],
      ],
    ],
  },

  // --- インテンスBGM: フェーズ2/3、焦燥感のDマイナー (158 BPM) ---
  intense: {
    bpm: 158,
    voices: [
      // Frantic melody
      [
        [N.D5,0.5,'square',0.13],[N.F5,0.5,'square',0.13],[N.A5,0.5,'square',0.13],[N.F5,0.5,'square',0.13],
        [N.Eb5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],[N.C5,1,'square',0.13],
        [N.Bb4,0.5,'square',0.12],[N.C5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],[N.Eb5,0.5,'square',0.12],
        [N.F5,2,'square',0.14],
        [N.A5,0.5,'square',0.13],[N.G5,0.5,'square',0.13],[N.F5,0.5,'square',0.12],[N.Eb5,0.5,'square',0.12],
        [N.D5,1,'square',0.12],[N.C5,1,'square',0.12],
        [N.Bb4,0.5,'square',0.12],[N.A4,0.5,'square',0.12],[N.Bb4,0.5,'square',0.12],[N.C5,0.5,'square',0.12],
        [N.D5,2,'square',0.14],
        [N.F5,0.5,'square',0.13],[N.Eb5,0.5,'square',0.13],[N.D5,0.5,'square',0.12],[N.C5,0.5,'square',0.12],
        [N.Bb4,1,'square',0.12],[N.A4,0.5,'square',0.12],[N.G4,0.5,'square',0.11],
        [N.A4,0.5,'square',0.12],[N.Bb4,0.5,'square',0.12],[N.C5,0.5,'square',0.12],[N.D5,0.5,'square',0.12],
        [N.Eb5,1,'square',0.13],[N.F5,1,'square',0.13],
        [N.D5,4,'square',0.15],
      ],
      // Fast arpeggiated bass
      [
        [N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],[N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],
        [N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],[N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],
        [N.Bb3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],[N.Bb3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],
        [N.Bb3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],[N.Bb3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],
        [N.C4,0.25,'square',0.1],[N.G3,0.25,'square',0.09],[N.C4,0.25,'square',0.1],[N.G3,0.25,'square',0.09],
        [N.C4,0.25,'square',0.1],[N.G3,0.25,'square',0.09],[N.C4,0.25,'square',0.1],[N.G3,0.25,'square',0.09],
        [N.A3,0.25,'square',0.1],[N.E3,0.25,'square',0.09],[N.A3,0.25,'square',0.1],[N.E3,0.25,'square',0.09],
        [N.A3,0.25,'square',0.1],[N.E3,0.25,'square',0.09],[N.A3,0.25,'square',0.1],[N.E3,0.25,'square',0.09],
        [N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],[N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],
        [N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],[N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],
        [N.Bb3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],[N.Bb3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],
        [N.A3,0.25,'square',0.1],[N.E3,0.25,'square',0.09],[N.A3,0.25,'square',0.1],[N.E3,0.25,'square',0.09],
        [N.D3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],[N.A3,0.25,'square',0.1],[N.C4,0.25,'square',0.09],
        [N.D4,0.25,'square',0.1],[N.C4,0.25,'square',0.09],[N.A3,0.25,'square',0.1],[N.F3,0.25,'square',0.09],
        [N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],[N.D3,0.25,'square',0.1],[N.A3,0.25,'square',0.09],
        [N.D3,0.5,'square',0.12],[0,0.5],[N.D3,0.5,'square',0.12],[0,0.5],
      ],
    ],
  },
};

// ===== BGM PLAYER =====

class BGMPlayer {
  constructor(audioCtx) {
    this.ctx        = audioCtx;
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.masterGain.gain.value = 0.22;

    this._nodes    = [];   // active oscillators
    this._loopId   = null; // setTimeout id
    this._current  = null;
    this.muted     = false;
    this._vol      = 0.22;
  }

  play(trackName) {
    if (this._current === trackName) return;
    this.stop();
    if (!TRACKS[trackName] || this.ctx.state === 'closed') return;
    this._current = trackName;
    if (!this.muted) this._scheduleTrack(trackName, this.ctx.currentTime + 0.05);
  }

  stop() {
    this._current = null;
    if (this._loopId) { clearTimeout(this._loopId); this._loopId = null; }
    for (const n of this._nodes) { try { n.stop(0); } catch(e) {} }
    this._nodes = [];
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    } else {
      this.masterGain.gain.setTargetAtTime(this._vol, this.ctx.currentTime, 0.1);
    }
    return this.muted;
  }

  setVolume(v) {
    this._vol = v;
    if (!this.muted) this.masterGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  _scheduleTrack(trackName, startAt) {
    const track = TRACKS[trackName];
    if (!track) return;

    const bps      = track.bpm / 60;
    let loopEnd    = startAt;

    for (const voice of track.voices) {
      let t = startAt;
      for (const [freq, beats, type = 'square', vol = 0.1] of voice) {
        const dur = beats / bps;
        if (freq > 0) {
          const osc  = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.type = type;
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(vol, t + 0.01);
          gain.gain.setValueAtTime(vol, t + dur * 0.8);
          gain.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95);
          osc.start(t);
          osc.stop(t + dur);
          this._nodes.push(osc);
        }
        t += dur;
        if (t > loopEnd) loopEnd = t;
      }
    }

    // Schedule next loop iteration slightly before the end to avoid gaps
    const loopDuration = (loopEnd - startAt) * 1000;
    const lookahead    = Math.min(200, loopDuration * 0.05);

    this._loopId = setTimeout(() => {
      if (this._current !== trackName) return;
      // Prune stopped nodes
      this._nodes = this._nodes.filter(n => {
        try { return n.context && n.context.state !== 'closed'; }
        catch(e) { return false; }
      });
      this._scheduleTrack(trackName, loopEnd);
    }, loopDuration - lookahead);
  }
}
