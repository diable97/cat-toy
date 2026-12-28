// Every sound is synthesized, no audio files.
const tone = (f, d, v, ty = 'sine', f2, at = 0) => {
    if (!A) return;
    const t = A.currentTime + at, o = A.createOscillator(), k = A.createGain();
    o.type = ty;
    o.frequency.setValueAtTime(f, t);
    f2 && o.frequency.exponentialRampToValueAtTime(f2, t + d);
    k.gain.setValueAtTime(v, t);
    k.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(k).connect(mg);
    o.start(t);
    o.stop(t + d)
};
let NB = null;
const noise = (d, v, fc, at = 0, q = 1) => {
    if (!A) return;
    if (!NB) {
        const n = A.sampleRate / 2 | 0;
        NB = A.createBuffer(1, n, A.sampleRate);
        const a = NB.getChannelData(0);
        for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1
    }
    const t = A.currentTime + at, s = A.createBufferSource(), f = A.createBiquadFilter(), k = A.createGain();
    s.buffer = NB;
    f.type = 'bandpass';
    f.frequency.value = fc;
    f.Q.value = q;
    k.gain.setValueAtTime(v, t);
    k.gain.linearRampToValueAtTime(0, t + d);
    s.connect(f).connect(k).connect(mg);
    s.start(t, Math.random() * .08, d)
};
const meow = (p = 1, d = .5, v = .3) => {
    if (!A) return;
    const t = A.currentTime, o = A.createOscillator(), f = A.createBiquadFilter(), k = A.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(430 * p, t);
    o.frequency.linearRampToValueAtTime(720 * p, t + d * .3);
    o.frequency.linearRampToValueAtTime(400 * p, t + d);
    f.type = 'bandpass';
    f.Q.value = 3;
    f.frequency.setValueAtTime(700, t);
    f.frequency.linearRampToValueAtTime(2100, t + d * .35);
    f.frequency.linearRampToValueAtTime(800, t + d);
    k.gain.setValueAtTime(.001, t);
    k.gain.linearRampToValueAtTime(v, t + d * .15);
    k.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(f).connect(k).connect(mg);
    o.start(t);
    o.stop(t + d)
};
