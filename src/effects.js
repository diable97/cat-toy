// Turns game events into sound, shake and text.
const say = (s, t = 1.6) => {
    hint = s;
    hT = t
}, pop = (s, x, y, z, c) => pops.push({s, x, y, z, c, t: 1.1}), burst = (x, y, c, n = 7) => {
    for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28, v = 90 + Math.random() * 240;
        puff.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.random() * 6, c, t: .5})
    }
};
const msg = (s, me) => {
    chat.push({s, me});
    if (chat.length > 9) chat.shift();
    delete cache['chat' + chatD];
    chatD++;
    if (!demo) [880, 1175].forEach((f, i) => tone(f, .12, me ? 0 : .09, 'sine', 0, i * .09))
}, splat = (x, y, c, q = 1) => {
    stain({k: 'sp', x, y, r: Math.random() * 6, q, c, a: .22})
};
let loadN = 0, beat = 0, warn = 0;
const slam = p => {
    tone(120, .5 + .3 * p, .95, 'sine', 30);
    tone(60, .35, .5 + .4 * p, 'triangle', 28);
    noise(.22, 1, 180);
    noise(.35, .5 + .4 * p, 900, .01);
    if (p > .5) noise(.5, .35, 4200, .03)
};

function onEvent([e, v]) {
    const c = g.cat;
    if (e === 'cat') {
        if (v === 'wig') loadN = 0;
        if (v === 'jump') {
            if (hint === K.h1) hT = 0;
            ang = Math.atan2(c.ty - c.y, c.tx - c.x) + Math.PI / 2;
            tone(300 + 200 * c.load, .2, .25, 'sine', 900 + 500 * c.load);
            if (c.load > .8) meow(1.3, .22, .25)
        }
    }
    if (e === 'full') {
        tone(1320, .12, .2, 'triangle', 1760);
        if ((seen.f = (seen.f || 0) + 1) <= 3) pop(K.full, g.cx, g.cy - 130, 30, '#f6dcae')
    }
    if (e === 'snap') pop(K.snap, g.cx, g.cy - 130, 26, '#fff');
    if (e === 'trod' || e === 'crash') {
        tone(180, .35, .5, 'sawtooth', 60);
        noise(.25, .6, 2600);
        shake = .3;
        bar = 1;
        burst(v.x, v.y, '#fff', 18);
        say(e === 'trod' ? K.trod : K.crash, 1.8)
    }
    if (e === 'clank') {
        tone(1900, .12, .1, 'triangle', 1500);
        pop(K.clank, v.x, v.y - 36, 24, '#ded9f5')
    }
    if (e === 'weak') {
        tone(1900, .12, .15, 'triangle', 1500);
        say(K.weak, 1.5)
    }
    if (e === 'close') {
        pop(K.phew + v.v.toLocaleString(), W / 2, 620, 34, '#ffd0c4');
        [660, 990].forEach((f, i) => tone(f, .1, .14, 'triangle', 0, i * .06))
    }
    if (e === 'boss') {
        say(K.robot, 4);
        msg(K.cb);
        meow(.7, .7, .35);
        tone(70, 1.1, .4, 'sawtooth', 160)
    }
    if (e === 'robot') {
        if (v === 'aim') for (let i = 0; i < 4; i++) tone(620, .09, .16, 'square', 0, i * .32);
        if (v === 'dash') {
            tone(110, .8, .45, 'sawtooth', 420);
            noise(.7, .4, 700)
        }
        if (v === 'stun') noise(.15, .5, 400)
    }
    if (e === 'robotHit') {
        slam(1);
        punch = .1;
        flash = .9;
        shake = .4;
        rings.push({x: v.x, y: v.y, r: 220, t: 0});
        burst(v.x, v.y, '#f1c65b', 30);
        pop('+' + v.v.toLocaleString(), Math.max(320, Math.min(W - 320, v.x)), v.y - 130, 60, '#f6dcae');
        if (v.counter) {
            pop(K.counter, W / 2, 300, 64, '#ffcf5a');
            [880, 1320].forEach((f, i) => tone(f, .18, .25, 'square', 0, i * .07))
        }
        if (v.left > 0) say(K.hits(v.left), 1.6)
    }
    if (e === 'ride') {
        say(K.ride, 2.6);
        meow(1.6, .5, .4);
        [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .2, .18, 'square', 0, i * .08))
    }
    if (e === 'robotEnd') {
        slam(1);
        burst(v.x, v.y, '#59636a', 26)
    }
    if (e === 'swat') {
        splat(v.x, v.y, v.k === 'shell' ? '#5f5a85' : '#7d2f22', 1.5);
        burst(v.x, v.y, v.k === 'shell' ? '#8d87b4' : '#c4563f')
    }
    if (e === 'pounce') {
        const p = Math.min(1.2, Math.min(1, v.n / 14) * .6 + v.load * .4 + (v.perfect ? .2 : 0));
        if (v.perfect) [1047, 1568].forEach((f, i) => tone(f, .16, .2, 'triangle', 0, i * .05));
        slam(p);
        shake = Math.max(shake, .1 + .16 * p);
        punch = .02 + .07 * p;
        flash = v.n > 6 ? .4 + p * .5 : 0;
        rings.push({x: v.x, y: v.y, r: v.R, t: 0});
        stain({k: 'cl', x: v.x, y: v.y, a: .2});
        burst(v.x, v.y, '#fff', 10 + v.n);
        if (v.n >= 9) {
            cracks.push({t: 0, im: crackImg(Math.random() * 4 | 0), x: v.x, y: v.y, a: Math.random() * 6});
            if (cracks.length > 2) cracks.shift()
        }
        pop((v.perfect ? K.perfect : '') + (v.n > 1 ? K.n(v.n) : '') + '+' + v.v.toLocaleString(), Math.max(320, Math.min(W - 320, v.x)), v.y - 130 * v.size, Math.min(64, 28 + v.n * 2.4), v.perfect ? '#ffcf5a' : '#f6dcae');
    }
    if (e === 'hit') {
        burst(v.x, v.y, v.k === 'shell' ? '#8d87b4' : '#c4563f', 5);
        const i = Math.min(20, v.chain);
        tone(330 * 1.059 ** (i * 1.5), .09, .14, 'square', 0, 0);
        noise(.05, .35, 1100);
        if (shake < .12) shake = .12
    }
    if (e === 'burst') {
        if (Math.random() < .4) splat(v.x, v.y, v.k === 'shell' ? '#5f5a85' : '#7d2f22', 1.4);
        burst(v.x, v.y, v.k === 'shell' ? '#8d87b4' : '#c4563f', 4)
    }
    if (e === 'bonk' && Math.hypot(v.vx, v.vy) > 300) noise(.04, .2, 600);
    if (e === 'chain') {
        if (v.n >= 6) {
            say(K.chain(v.n), 1.3);
            for (let i = 0; i < 4; i++) tone([523, 659, 784, 1047][i], .16, .12, 'triangle', 0, i * .06)
        }
    }
    if (e === 'mob') {
        if (!seen.m) {
            seen.m = 1;
            say(K.mob, 2)
        }
        tone(90, .5, .25, 'sawtooth', 130)
    }
    if (e === 'miss') {
        noise(.12, .5, 220);
        shake = Math.max(shake, .08);
        rings.push({x: v.x, y: v.y, r: v.R * .6, t: .1});
        stain({k: 'cl', x: v.x, y: v.y, a: .15});
        pop(K.miss, v.x, v.y - 120, 24, '#dfe6e3')
    }
    if (e === 'tilt') {
        noise(.1, .4, 500);
        tone(150, .2, .3, 'triangle', 90)
    }
    if (e === 'fall') {
        noise(.18, .5, 700);
        tone(420, .7, .13, 'triangle', 70)
    }
    if (e === 'bite') {
        tone(180, .35, .5, 'sawtooth', 60);
        shake = .3;
        bar = 1;
        burst(v.x, v.y, '#fff', 12)
    }
    if (e === 'popup') tone(660, .18, .13, 'sine', 990);
    if (e === 'bin') {
        noise(.4, .8, 1600);
        meow(1.2, .25, .2);
        pop(K.bin, v.x - 60, v.y - 60, 28, '#fff')
    }
    if (e === 'zoomies') {
        say(K.zoom, 2.4);
        msg(K.c60);
        meow(1.5, .3, .35);
        for (let i = 0; i < 8; i++) tone(200 + i * 60, .08, .15, 'square', 0, i * .07)
    }
    if (e === 'queen') {
        say(K.queen, 3.4);
        shake = .35;
        tone(55, 1.6, .6, 'sawtooth', 95);
        tone(58, 1.6, .5, 'square', 90);
        noise(1, .4, 160)
    }
    if (e === 'lay') tone(150, .12, .12, 'sine', 320);
    if (e === 'queenHit') {
        burst(v.x, v.y, '#f1c65b', 4 + v.n);
        tone(140 + Math.random() * 60, .12, .3, 'square', 60);
        if (v.n > 1) {
            shake = Math.max(shake, .2);
            noise(.2, .7, 500)
        }
    }
    if (e === 'gulp') {
        tone(180, .4, .5, 'sawtooth', 50);
        noise(.3, .7, 2200);
        shake = .4;
        bar = 1;
        burst(v.x, v.y, '#fff', 24);
        say(K.gulp, 1.8)
    }
    if (e === 'queenDown') {
        slam(1);
        for (let i = 0; i < 6; i++) splat(v.x + (Math.random() - .5) * 260, v.y + (Math.random() - .5) * 220, '#5d2350', 3);
        burst(v.x, v.y, '#a34a86', 60);
        burst(v.x, v.y, '#f1c65b', 40);
        rings.push({x: v.x, y: v.y, r: 320, t: 0});
        pop(K.down, W / 2, 330, 64, '#f6dcae');
        pop('+' + v.v.toLocaleString(), W / 2, 420, 60, '#fff')
    }
    if (e === 'end') {
        CV.className = '';
        hT = 0;
        if (v === 'sent') {
            slam(1);
            punch = .12;
            flash = 1;
            shake = .4;
            for (let i = 0; i < 3; i++) rings.push({x: W / 2, y: 450, r: 170 + i * 120, t: -.05 * i});
            [784, 988, 1175, 1568].forEach((f, i) => tone(f, .4, .2, 'sine', 0, i * .13))
        } else tone(300, .8, .4, 'sawtooth', 50);
        const id = g;
        setTimeout(() => {
            if (g === id && !demo) finish(v)
        }, window.__n.stop ? 0 : g.queenDone ? 2000 : 900)
    }
}

