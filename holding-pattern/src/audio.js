export class AudioManager {
    constructor() {
        this.ctx = null;
        this.initialized = false;
        this.masterGain = null;
        this.ambientGain = null;
        this.sfxGain = null;
        this.musicGain = null;

        // Persistent references
        this.ambientOscillator = null;
        this.ambientLFO = null;
        this.ambientLFOGain = null;
        this.heartbeatInterval = null;
        this.heartbeatBpm = 60;
        this.radioChatterTimeout = null;
        this.radioChatterActive = false;
    }

    init() {
        if (this.initialized) return;

        this.ctx = new AudioContext();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.5;
        this.masterGain.connect(this.ctx.destination);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.15;
        this.ambientGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.5;
        this.sfxGain.connect(this.masterGain);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.2;
        this.musicGain.connect(this.masterGain);

        this.initialized = true;
    }

    // --- SFX Methods ---

    playClick() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 800 + Math.random() * 400;
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    playAssign() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;

        // First tone: 440Hz for 100ms
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.value = 440;
        gain1.gain.setValueAtTime(0.3, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc1.connect(gain1);
        gain1.connect(this.sfxGain);
        osc1.start(now);
        osc1.stop(now + 0.1);

        // Second tone: 660Hz for 100ms
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = 660;
        gain2.gain.setValueAtTime(0.3, now + 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc2.connect(gain2);
        gain2.connect(this.sfxGain);
        osc2.start(now + 0.1);
        osc2.stop(now + 0.2);
    }

    playTakeoff() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;

        // First tone: 330Hz for 100ms
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.value = 330;
        gain1.gain.setValueAtTime(0.3, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc1.connect(gain1);
        gain1.connect(this.sfxGain);
        osc1.start(now);
        osc1.stop(now + 0.1);

        // Second tone: 550Hz for 100ms
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = 550;
        gain2.gain.setValueAtTime(0.3, now + 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc2.connect(gain2);
        gain2.connect(this.sfxGain);
        osc2.start(now + 0.1);
        osc2.stop(now + 0.2);
    }

    playLanding() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    playConflictAlarm() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;

        // First beep: 200ms
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'square';
        osc1.frequency.value = 800;
        gain1.gain.setValueAtTime(0.4, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc1.connect(gain1);
        gain1.connect(this.sfxGain);
        osc1.start(now);
        osc1.stop(now + 0.2);

        // Second beep: 200ms after 200ms gap
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'square';
        osc2.frequency.value = 800;
        gain2.gain.setValueAtTime(0.4, now + 0.4);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc2.connect(gain2);
        gain2.connect(this.sfxGain);
        osc2.start(now + 0.4);
        osc2.stop(now + 0.6);
    }

    playCrashBoom() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;

        // Louder gain for crash
        const crashGain = this.ctx.createGain();
        crashGain.gain.value = 1.5;
        crashGain.connect(this.sfxGain);

        // LOW bass boom: 50Hz sawtooth, 1.5s decay
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sawtooth';
        bassOsc.frequency.value = 50;
        bassGain.gain.setValueAtTime(1.0, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        bassOsc.connect(bassGain);
        bassGain.connect(crashGain);
        bassOsc.start(now);
        bassOsc.stop(now + 1.5);

        // HIGH screech: 2500Hz square, 0.3s decay, low volume
        const screechOsc = this.ctx.createOscillator();
        const screechGain = this.ctx.createGain();
        screechOsc.type = 'square';
        screechOsc.frequency.value = 2500;
        screechGain.gain.setValueAtTime(0.3, now);
        screechGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        screechOsc.connect(screechGain);
        screechGain.connect(crashGain);
        screechOsc.start(now);
        screechOsc.stop(now + 0.3);
    }

    playCounterTick() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 1000;
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.015);
    }

    playSilence() {
        if (!this.initialized) return;
        const now = this.ctx.currentTime;

        // Ramp master gain to 0 over 200ms
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0, now + 0.2);

        // After 2000ms, ramp back to 0.5 over 500ms
        setTimeout(() => {
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            this.masterGain.gain.setValueAtTime(0, t);
            this.masterGain.gain.linearRampToValueAtTime(0.5, t + 0.5);
        }, 2000);
    }

    // --- Ambient Methods ---

    startAmbientHum() {
        if (!this.initialized) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 60;
        gain.gain.value = 0.05;
        osc.connect(gain);
        gain.connect(this.ambientGain);
        osc.start();
        this.ambientOscillator = osc;

        // LFO for gain modulation: 0.1Hz modulating gain between 0.03 and 0.07
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = 0.1;
        // LFO output is -1 to 1, scale to 0.02 amplitude around 0.05 center
        lfoGain.gain.value = 0.02;
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        lfo.start();
        this.ambientLFO = lfo;
        this.ambientLFOGain = lfoGain;
    }

    startHeartbeat(bpm) {
        if (!this.initialized) return;
        this.heartbeatBpm = Math.max(40, Math.min(160, bpm));
        this._scheduleHeartbeat();
    }

    _scheduleHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
        }

        const intervalMs = 60000 / this.heartbeatBpm;
        this.heartbeatInterval = setInterval(() => {
            this._playHeartbeatPulse();
        }, intervalMs);
    }

    _playHeartbeatPulse() {
        if (!this.initialized || !this.ctx) return;
        const now = this.ctx.currentTime;

        // First pulse
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.value = 40;
        gain1.gain.setValueAtTime(0.15, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc1.connect(gain1);
        gain1.connect(this.ambientGain);
        osc1.start(now);
        osc1.stop(now + 0.06);

        // Second pulse (slightly delayed)
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = 40;
        gain2.gain.setValueAtTime(0.1, now + 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc2.connect(gain2);
        gain2.connect(this.ambientGain);
        osc2.start(now + 0.1);
        osc2.stop(now + 0.16);
    }

    setHeartbeatTempo(bpm) {
        if (!this.initialized) return;
        bpm = Math.max(40, Math.min(160, bpm));
        if (bpm === this.heartbeatBpm) return;
        this.heartbeatBpm = bpm;
        this._scheduleHeartbeat();
    }

    startRadioChatter() {
        if (!this.initialized) return;
        this.radioChatterActive = true;
        this._scheduleRadioChatter();
    }

    _scheduleRadioChatter() {
        if (!this.radioChatterActive) return;

        const delay = (5 + Math.random() * 10) * 1000; // 5-15 seconds
        this.radioChatterTimeout = setTimeout(() => {
            if (!this.radioChatterActive || !this.initialized) return;
            this._playRadioChatterBurst();
            this._scheduleRadioChatter();
        }, delay);
    }

    _playRadioChatterBurst() {
        if (!this.initialized || !this.ctx) return;
        const now = this.ctx.currentTime;
        const duration = 0.3 + Math.random() * 0.7; // 0.3-1s

        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = 200 + Math.random() * 600; // 200-800Hz

        filter.type = 'bandpass';
        filter.frequency.value = 300 + Math.random() * 2700; // 300-3000Hz
        filter.Q.value = 2;

        const vol = 0.03 + Math.random() * 0.05; // 0.03-0.08
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ambientGain);
        osc.start(now);
        osc.stop(now + duration);
    }

    // --- Control Methods ---

    stopAll() {
        if (this.ambientOscillator) {
            try { this.ambientOscillator.stop(); } catch (e) { /* already stopped */ }
            this.ambientOscillator = null;
        }
        if (this.ambientLFO) {
            try { this.ambientLFO.stop(); } catch (e) { /* already stopped */ }
            this.ambientLFO = null;
        }
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
        if (this.radioChatterTimeout) {
            clearTimeout(this.radioChatterTimeout);
            this.radioChatterTimeout = null;
        }
        this.radioChatterActive = false;
    }

    setMasterVolume(v) {
        if (!this.initialized) return;
        this.masterGain.gain.setValueAtTime(v, this.ctx.currentTime);
    }
}
