// The desktop, the bugs and one full frame.
function wallpaper() {
    const c = document.createElement('canvas');
    c.width = CV.width;
    c.height = CV.height;
    const o = X;
    X = c.getContext('2d');
    X.scale(D, D);
    X.fillStyle = '#22313a';
    X.fillRect(0, 0, VW, VH);
    X.translate(OX, OY);
    X.scale(S, S);
    let q = X.createLinearGradient(0, 0, 0, 900);
    q.addColorStop(0, '#4d7f8c');
    q.addColorStop(.45, '#93b3aa');
    q.addColorStop(.72, '#e3cda6');
    X.fillStyle = q;
    X.fillRect(0, 0, W, 900);
    E(W * .68, 430, 74, 74, '#f4e3bd');
    X.globalAlpha = .55;
    for (const [x, y, s] of [[.2, 170, 1.1], [.55, 110, .8], [.86, 210, 1.2]]) {
        for (const [a, b, r] of [[-70, 8, 34], [-26, -12, 46], [30, -4, 42], [76, 12, 28]]) E(W * x + a * s, y + b * s, r * s, r * s * .72, '#eef0e6');
        RR(W * x - 104 * s, y + 10 * s, 212 * s, 26 * s, 13 * s, '#eef0e6')
    }
    X.globalAlpha = 1;
    const hill = (y, h, f, n, ph) => {
        X.fillStyle = f;
        X.beginPath();
        X.moveTo(0, 900);
        for (let x = 0; x <= W + 12; x += 12) X.lineTo(x, y + Math.sin(x / n + ph) * h + Math.sin(x / n * 2.3 + ph * 2) * h * .4);
        X.lineTo(W + 12, 900);
        X.fill()
    };
    hill(560, 46, '#8ea48d', 210, .4);
    hill(640, 40, '#6d8c7c', 170, 2.1);
    hill(730, 34, '#4c7068', 240, 4);
    hill(812, 20, '#35565a', 150, 1);
    for (const d of decal) mark(d);
    X = o;
    return c
}

const mark = s => {
    X.globalAlpha = s.a;
    if (s.k === 'sp') {
        E(s.x, s.y, 13 * s.q, 11 * s.q, s.c, s.r);
        for (let i = 0; i < 6; i++) E(s.x + Math.cos(i * 1.05 + s.r) * 13 * s.q, s.y + Math.sin(i * 1.05 + s.r) * 11 * s.q, (8 - i * .7) * s.q, (7 - i * .6) * s.q, s.c)
    } else for (let i = -1; i < 2; i++) Q('#22313a', 4, s.x + i * 17 - 10, s.y - 34, s.x + i * 17 + 4, s.y, s.x + i * 17 - 6, s.y + 36);
    X.globalAlpha = 1
};
// Stains are queued and baked into the wallpaper in one go: every write to that big canvas copies all of it.
let pend = [];
const stain = d => {
    pend.push(d);
    if (pend.length > 60) bake()
}, bake = () => {
    decal.push(...pend);
    if (decal.length > 80) decal.splice(0, decal.length - 80);
    if (wall && pend.length) {
        const o = X;
        X = wall.getContext('2d');
        X.setTransform(D * S, 0, 0, D * S, OX * D, OY * D);
        for (const d of pend) mark(d);
        X = o
    }
    pend = []
};
const chrome = (w, h, t, body = '#f6f3ec') => {
    X.shadowColor = '#0c161c77';
    X.shadowBlur = 26 * S * D;
    X.shadowOffsetY = 10 * S * D;
    RR(0, 0, w, h, 10, body);
    X.shadowColor = 'transparent';
    RR(0, 0, w, 32, [10, 10, 0, 0], '#e4dfd4');
    E(17, 16, 5.5, 5.5, '#c8685a');
    E(34, 16, 5.5, 5.5, '#c9c2b4');
    E(51, 16, 5.5, 5.5, '#c9c2b4');
    F(t, w / 2, 22, 15, '#5b6064', 'center')
};
const photo = new Image();
photo.onload = () => {
    cache = {}
};
photo.src = '/*PHOTO*/';
const WIN = {
    photo(w, h) {
        chrome(w, h, K.win.photo);
        X.save();
        X.beginPath();
        X.roundRect(0, 32, w, h - 32, [0, 0, 10, 10]);
        X.clip();
        if (photo.width) {
            const r = Math.max(w / photo.width, (h - 32) / photo.height), a = photo.width * r, b = photo.height * r;
            X.drawImage(photo, (w - a) / 2, 32 + (h - 32 - b) * .28, a, b)
        }
        X.restore()
    },
    code(w, h) {
        chrome(w, h, K.win.code, '#2b3036');
        const L_ = [['#c98a63', 'fun ', '#d9d6cc', 'submit(report: File) {'], ['#8f9aa3', '    // TODO: ' + 'move the cat', '', ''], ['#c98a63', '    while ', '#d9d6cc', '(!done) {'], ['#d9d6cc', '        upload(report)', '', ''], ['#c98a63', '        if ', '#d9d6cc', '(cat.isHere) pray()'], ['#d9d6cc', '    }', '', ''], ['#c98a63', '    return ', '#9db98a', '"' + 'probably fine' + '"'], ['#d9d6cc', '}', '', '']];
        L_.forEach((l, i) => {
            F(String(i + 1), 24, 59 + i * 22, 13, '#6f7880', 'right');
            X.font = '14.5px ui-monospace,Menlo,"Gowun Dodum",monospace';
            X.textAlign = 'left';
            X.fillStyle = l[0];
            X.fillText(l[1], 36, 59 + i * 22);
            const m = X.measureText(l[1]).width;
            if (l[3]) {
                X.fillStyle = l[2];
                X.fillText(l[3], 36 + m, 59 + i * 22)
            }
        })
    },
    sheet(w, h) {
        chrome(w, h, K.win.sheet);
        X.strokeStyle = '#ddd7ca';
        X.lineWidth = 1;
        for (let i = 1; i < 9; i++) {
            X.beginPath();
            X.moveTo(0, 32 + i * 22);
            X.lineTo(w, 32 + i * 22);
            X.stroke()
        }
        for (let i = 1; i < 5; i++) {
            X.beginPath();
            X.moveTo(i * 68, 32);
            X.lineTo(i * 68, h);
            X.stroke()
        }
        [31, 48, 40, 66, 58, 92, 120].forEach((v, i) => RR(118 + i * 28, h - 14 - v, 19, v, [3, 3, 0, 0], i === 6 ? '#b9583f' : '#7ba39c'));
        for (let i = 0; i < 7; i++) F(['1,204', '998', '1,530', '870', '2,011', '1,744', '3,020'][i], 60, 48 + i * 22, 13.5, '#565d62', 'right')
    },
    chat(w, h) {
        chrome(w, h, K.win.chat, '#d5dfdc');
        X.save();
        X.beginPath();
        X.rect(0, 34, w, h - 36);
        X.clip();
        let y = h - 16;
        for (let i = chat.length - 1; i >= 0 && y > 30; i--) {
            const m = chat[i];
            X.font = '15.5px "Gowun Dodum",sans-serif';
            const ln = [];
            let s = '';
            for (const ch of m.s) {
                if (X.measureText(s + ch).width > w - 96) {
                    ln.push(s);
                    s = ''
                }
                s += ch
            }
            ln.push(s);
            const mw = Math.max(...ln.map(q => X.measureText(q).width)) + 24, mh = ln.length * 21 + 13;
            y -= mh;
            const x = m.me ? w - 12 - mw : 12;
            RR(x, y, mw, mh, 11, m.me ? '#2f6f73' : '#fff');
            ln.forEach((q, j) => F(q, x + 12, y + 21 + j * 21, 15.5, m.me ? '#fff' : '#2f3437'));
            y -= 9
        }
        X.restore()
    }
};
const winImg = o => o.id === 'chat' ? pre('chat' + chatD, o.w, o.h, 34, WIN.chat) : pre(o.id, o.w, o.h, 34, WIN[o.id]);
const popImg = o => pre('pop' + o.id % K.pops.length, o.w, o.h, 34, (w, h) => {
    const p = K.pops[o.id % K.pops.length];
    chrome(w, h, '');
    E(w - 22, 18, 13, 13, '#c8685a');
    L('#fff', 2.6, w - 27, 13, w - 17, 23);
    L('#fff', 2.6, w - 17, 13, w - 27, 23);
    F(p[0], w / 2, 84, 22, '#2f3437', 'center', 1);
    F(p[1], w / 2, 112, 16, '#565d62', 'center');
    RR(w / 2 - 92, h - 54, 86, 34, 8, '#2f6f73');
    RR(w / 2 + 6, h - 54, 86, 34, 8, '#d9d3c6');
    F('OK', w / 2 - 49, h - 31, 16, '#fff', 'center');
    F('Later', w / 2 + 49, h - 31, 16, '#2f3437', 'center')
});
const iconImg = o => pre('icon' + o.id, o.w + 30, o.h, 10, (w) => {
    const x = w / 2;
    X.shadowColor = '#0c161c55';
    X.shadowBlur = 8 * S * D;
    X.shadowOffsetY = 3 * S * D;
    if (o.id === 2 || o.id === 3) {
        RR(x - 27, 4, 24, 12, [5, 5, 0, 0], '#c79a55');
        RR(x - 27, 10, 54, 40, 6, '#dcb36f')
    } else {
        X.fillStyle = '#f6f3ec';
        X.beginPath();
        X.moveTo(x - 20, 0);
        X.lineTo(x + 9, 0);
        X.lineTo(x + 21, 13);
        X.lineTo(x + 21, 52);
        X.lineTo(x - 20, 52);
        X.fill();
        X.shadowColor = 'transparent';
        P('#d3ccbd', x + 9, 0, x + 21, 13, x + 9, 13);
        if (o.id === 0) {
            E(x - 6, 24, 5, 5, '#dcb36f');
            P('#7ba39c', x - 15, 44, x - 4, 30, x + 4, 38, x + 9, 33, x + 16, 44)
        } else for (let i = 0; i < 4; i++) RR(x - 13, 20 + i * 7, i === 3 ? 16 : 26, 3, 1.5, o.id > 3 ? '#b9583f' : '#a7aca9')
    }
    X.shadowColor = '#0c161ccc';
    X.shadowBlur = 5 * S * D;
    X.shadowOffsetY = 1;
    F(K.icons[o.id], x, 72, 14.5, '#fff', 'center');
    X.shadowColor = 'transparent'
});
const crackImg = v => pre('crack' + v, 520, 520, 2, () => {
    let sd = v * 97 + 5;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    X.translate(260, 260);
    const L = [];
    const arm = (x, y, a, ln, w) => {
        const p = [[x, y]];
        while (ln > 0) {
            const d = 14 + rn() * 24;
            a += (rn() - .5) * .75;
            x += Math.cos(a) * d;
            y += Math.sin(a) * d;
            ln -= d;
            p.push([x, y]);
            if (w > 1.1 && rn() < .3) arm(x, y, a + (rn() < .5 ? -1 : 1) * (.5 + rn() * .5), ln * .45, w * .6)
        }
        L.push([p, w])
    };
    const n = 7;
    for (let i = 0; i < n; i++) arm(0, 0, i / n * 6.283 + rn() * .6, 90 + rn() * 130, 2);
    for (let i = 0; i < 9; i++) {
        const a = rn() * 6.283, q = 8 + rn() * 20;
        X.fillStyle = i % 2 ? '#ffffffb0' : '#1d2a3055';
        X.beginPath();
        X.moveTo(0, 0);
        X.lineTo(Math.cos(a) * q, Math.sin(a) * q);
        X.lineTo(Math.cos(a + .6) * q * .8, Math.sin(a + .6) * q * .8);
        X.fill()
    }
    X.lineJoin = 'round';
    for (const [cl, m, o] of [['#1d2a3099', 1.7, 1.4], ['#ffffffe6', .9, 0]]) {
        X.strokeStyle = cl;
        for (const [p, w] of L) {
            X.lineWidth = w * m;
            X.beginPath();
            p.forEach(([x, y], i) => i ? X.lineTo(x + o, y + o) : X.moveTo(x + o, y + o));
            X.stroke()
        }
    }
});

function binDraw(b) {
    X.save();
    X.translate(b.x, b.y + 30);
    const q = b.down > 0 ? Math.min(1, (DESK.BIN_BACK - b.down) / .25) * Math.min(1, b.down / .4) : 0;
    X.rotate(-1.75 * q);
    X.translate(0, -30);
    P('#e8ece7', -24, -26, 24, -26, 19, 30, -19, 30);
    P('#cbd3ce', 4, -26, 24, -26, 19, 30, 3, 30);
    for (const i of [-9, 3, 14]) L('#a9b4ae', 2.4, i - 3, -16, i - 2, 22);
    RR(-29, -34, 58, 10, 5, '#dfe4df');
    X.restore();
    if (!q) F('bin', b.x, b.y + 50, 14.5, '#fff', 'center')
}

function bugRaw(e) {
    const z = e.k === 'shell' ? 1.18 : 1, w = Math.sin(e.f * 1.047) * .35;
    X.save();
    X.scale(z, z);
    for (const s of [-1, 1]) for (let i = -1; i < 2; i++) {
        const u = w * (i % 2 ? 1 : -1) * s;
        L('#33211d', 3.2, i * 8, s * 8, i * 9 + u * 9, s * 17, i * 12 + u * 14, s * 22)
    }
    if (e.k === 'shell') {
        E(17, 0, 8, 9, '#332f45');
        E(0, 0, 20, 17, '#4b4767');
        X.save();
        X.beginPath();
        X.ellipse(-1, 0, 19, 16, 0, 0, 7);
        X.clip();
        X.fillStyle = '#8d87b4';
        X.fillRect(-20, -17, 40, 34);
        for (let i = -2; i < 3; i++) L('#5f5a85', 2.6, i * 8 + 4, -17, i * 8 - 1, 0, i * 8 + 4, 17);
        X.restore();
        E(-5, -8, 7, 3, '#c3bfe0', -.3)
    } else {
        E(16, 0, 8, 8.5, '#33211d');
        E(0, 0, 18, 14.5, '#7d2f22');
        E(-1, 0, 16.5, 13, '#c4563f');
        L('#7d2f22', 2.4, -16, 0, 14, 0);
        E(-6, -6, 3.2, 3.2, '#7d2f22');
        E(5, -7, 2.8, 2.8, '#7d2f22');
        E(-6, 6, 3.2, 3.2, '#7d2f22');
        E(5, 7, 2.8, 2.8, '#7d2f22')
    }
    L('#33211d', 2, 21, -3, 28, -9);
    L('#33211d', 2, 21, 3, 28, 9);
    E(19, -3.6, 2, 2, '#fff');
    E(19, 3.6, 2, 2, '#fff');
    X.restore()
}

const bugImg = (k, f) => pre('bug' + k + f, 72, 64, 2, () => {
    X.translate(34, 32);
    bugRaw({k, f})
});

function bug(e) {
    const f = ((T * 3.5 + e.w) * 6 | 0) % 6;
    E(e.x + 3, e.y + 8, 20, 13, '#0c161c33');
    put(bugImg(e.k, f < 0 ? 0 : f), e.x, e.y, e.a + Math.sin(T * 7 + e.w) * .08)
}

// The queen: one big body drawn once per leg pose, plus a pale copy for the moment she is hit.
const queenImg = (f, lit) => pre('queen' + f + lit, 380, 310, 6, () => {
    X.translate(178, 155);
    const w = Math.sin(f * 1.047) * .35;
    for (const s of [-1, 1]) for (let i = -1; i < 2; i++) {
        const u = w * (i % 2 ? 1 : -1) * s;
        L('#2b1526', 17, i * 56, s * 60, i * 64 + u * 60, s * 118, i * 84 + u * 90, s * 142)
    }
    L('#2b1526', 9, 128, -20, 172, -62);
    L('#2b1526', 9, 128, 20, 172, 62);
    E(112, 0, 50, 54, '#2b1526');
    E(-14, 0, 136, 106, '#5d2350');
    E(-20, 0, 124, 96, lit ? '#ffd9ec' : '#a34a86');
    X.save();
    X.beginPath();
    X.ellipse(-20, 0, 124, 96, 0, 0, 7);
    X.clip();
    for (let i = -2; i < 3; i++) L(lit ? '#f0b3d2' : '#7c3367', 15, i * 48 + 10, -110, i * 48 - 24, 0, i * 48 + 10, 110);
    X.restore();
    E(-50, -52, 40, 15, lit ? '#fff' : '#cf86b6', -.3);
    for (const s of [-1, 1]) {
        E(128, s * 22, 15, 17, '#fff');
        E(133, s * 20, 8, 9, '#2b1526');
        L('#2b1526', 8, 112, s * 44, 146, s * 32)
    }
    // Crown, lying across her head because we look from above.
    P('#b98a2c', 58, -46, 104, -54, 84, -26, 116, -18, 88, 0, 116, 18, 84, 26, 104, 54, 58, 46);
    P('#f1c65b', 62, -40, 94, -46, 78, -22, 106, -15, 80, 0, 106, 15, 78, 22, 94, 46, 62, 40);
    E(72, 0, 7, 7, '#d2452f')
});

function queen(q) {
    const f = ((T * 9 | 0) % 6 + 6) % 6, j = q.hit > 0 ? 9 : 0;
    E(q.x + 10, q.y + 34, 150, 116, '#0c161c55');
    // Drawn facing right; mirrored instead of turned upside down when she walks left.
    const left = Math.cos(q.a) < 0;
    X.save();
    X.translate(q.x + (Math.random() - .5) * j, q.y + (Math.random() - .5) * j);
    X.scale(left ? -1 : 1, 1);
    X.rotate(left ? Math.PI - q.a : q.a);
    put(queenImg(f, q.hit > 0 ? 1 : 0), 0, 0);
    X.restore();
    const x = Math.max(150, Math.min(W - 150, q.x)), y = Math.max(140, q.y - 168);
    RR(x - 124, y - 4, 248, 24, 12, '#20282d');
    if (q.hp > 0) RR(x - 120, y, Math.max(16, 240 * q.hp / DESK.QUEEN_HP), 16, 8, '#e2679f');
    TX(K.qname, x, y - 12, 22, '#fff')
}

function cat(c) {
    const sw = Math.sin(T * 3) * 18;
    let lx = g.cx - c.x, ly = g.cy - c.y;
    const d = Math.hypot(lx, ly) || 1;
    lx /= d;
    ly /= d;
    X.save();
    X.translate(c.x, c.y);
    const z0 = 1.45 * (c.ride ? .72 : big);
    X.scale(z0, z0);
    if (c.s === 'jump') {
        const q = Math.min(1, c.t / DESK.JUMP), z = Math.sin(q * Math.PI);
        E(0, 16 + 40 * z, 70, 38, '#0c161c44');
        X.scale(1 + .36 * z, 1 + .36 * z);
        X.translate(0, -34 * z);
        X.rotate(ang);
        tail(0, 70, sw * .6, 110, sw, 140);
        paw(-26, 84, 15);
        paw(26, 84, 15);
        E(0, 14, 37, 72, sh);
        E(0, 12, 35, 70, wh);
        patch(2, 34, 30, 34);
        L(wh, 22, -20, -40, -27, -92);
        L(wh, 22, 20, -40, 27, -92);
        paw(-28, -98, 18);
        paw(28, -98, 18);
        head(0, -52, 0, 0, -1, 1, 'wild')
    } else if (c.s === 'sleep') {
        const z = Math.sin(T * 2) * 2;
        E(6, 40, 122, 34, '#0c161c44');
        tail(96, 28, 140, 40 + sw * .6, 150, 4 + sw);
        E(24, 14, 92, 44 + z, sh);
        E(24, 11, 90, 42 + z, wh);
        patch(52, 4, 46, 30, .15);
        patch(-6, -4, 24, 20);
        paw(-30, 46, 17, 1);
        paw(-2, 50, 17, 1);
        paw(92, 46, 17, 1);
        head(-58, 10 + z * .5, -.12, 0, 0, 0, 'shut');
        for (let i = 0; i < 3; i++) {
            const q = (T * .45 + i / 3) % 1;
            X.globalAlpha = 1 - q;
            TX('z', -104 - q * 30 - i * 4, -34 - q * 60, 18 + q * 12, '#fff');
            X.globalAlpha = 1
        }
    } else {
        const w = c.s === 'wig' ? Math.sin(T * (16 + 24 * g.load)) * (4 + 7 * g.load) : 0,
            sq = c.s === 'land' ? Math.max(0, 1 - c.t / .22) : 0;
        const ld = c.s === 'wig' ? g.load : 0;
        X.scale(1 + .22 * sq + .1 * ld, 1 - .2 * sq - .14 * ld);
        E(0, 54, 72, 24, '#0c161c44');
        if (c.s === 'wig') {
            tail(w + 20, -34, w * 3 + 46, -90, w * 4 + 18, -112);
            E(w, -26, 52, 44, sh);
            E(w, -28, 50, 42, wh);
            patch(w + 4, -34, 38, 28);
            E(0, 14, 46, 34, wh);
            paw(-40, 46, 18, 1);
            paw(40, 46, 18, 1);
            head(0, 20, w * .006, lx, ly, 1, '')
        } else {
            tail(38, 40, 96, 44 + sw, 86, -6 + sw);
            E(0, 22, 60, 50, sh);
            E(0, 20, 58, 48, wh);
            patch(34, 14, 24, 32, .3);
            patch(-38, 22, 16, 26, -.3);
            const o = c.s === 'land' ? 16 * (1 - Math.min(1, c.t / .5)) : 0;
            paw(-20 - o, 62 - o * .4, 18, 1);
            paw(20 + o, 62 - o * .4, 18, 1);
            head(lx * 5, -20 + ly * 4, lx * .08, lx, ly, c.s === 'land' ? .8 : .25 + .5 * Math.min(1, c.t), c.s === 'land' && !sq && c.miss ? 'bored' : '')
        }
    }
    X.restore()
}

// The robot vacuum, drawn once per lamp state and then rotated.
const robotImg = lamp => pre('robot' + lamp, 190, 190, 4, () => {
    X.translate(95, 95);
    E(0, 0, 88, 88, '#20282d');
    E(0, 0, 82, 82, '#4a555c');
    E(0, 0, 70, 70, '#e9ebe6');
    X.strokeStyle = '#20282d';
    X.lineWidth = 12;
    X.beginPath();
    X.arc(0, 0, 82, -.95, .95);
    X.stroke();
    E(34, 0, 21, 21, '#20282d');
    E(34, 0, 14, 14, lamp ? '#f0432b' : '#6fc3b8');
    E(29, -5, 4, 4, '#fff');
    X.strokeStyle = '#c3c8c2';
    X.lineWidth = 3;
    X.beginPath();
    X.arc(0, 0, 58, 1.2, 5.1);
    X.stroke();
    RR(-46, -15, 34, 30, 8, '#c3c8c2')
});

function robot(b) {
    const j = b.s === 'aim' ? 4 : b.hit > 0 ? 14 : 0, x = b.x + (Math.random() - .5) * j,
        y = b.y + (Math.random() - .5) * j;
    E(x + 6, y + 14, 96, 92, '#0c161c55');
    X.save();
    X.translate(x, y);
    X.rotate(b.a);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const a = T * 14 * s + i * 2.09;
        L('#f1c65b', 5, 52, s * 62, 52 + Math.cos(a) * 38, s * 62 + Math.sin(a) * 38)
    }
    if (b.s === 'dash' || b.s === 'ride') for (let i = 0; i < 3; i++) {
        X.globalAlpha = .4;
        L('#fff', 6, -100 - i * 18, (i - 1) * 44, -170 - i * 18, (i - 1) * 44);
        X.globalAlpha = 1
    }
    put(robotImg(b.s === 'aim' || b.s === 'dash' ? 1 : 0), 0, 0);
    X.restore();
    if (b.s === 'ride') {
        // Fuel left, blinking when it is nearly gone.
        const q = Math.max(0, b.fuel / DESK.RIDE), low = q < .35 && T * 8 % 2 < 1;
        X.lineCap = 'round';
        X.lineWidth = 14;
        X.strokeStyle = '#20282d99';
        X.beginPath();
        X.arc(x, y, 116, 0, 7);
        X.stroke();
        X.strokeStyle = low ? '#ff5a3c' : '#8fe0c8';
        X.beginPath();
        X.arc(x, y, 116, -1.571, -1.571 + 6.283 * q);
        X.stroke();
        return
    }
    const up = y > 220 ? -1 : 1, on = g.cat.s === 'wig' && Math.hypot(g.cx - b.x, g.cy - b.y) < DESK.GRAB;
    for (let i = 0; i < DESK.BOSS_HP; i++) {
        E(x - 34 + i * 34, y + up * 118, 13, 13, '#20282d');
        E(x - 34 + i * 34, y + up * 118, 9, 9, i < b.hp ? '#f0432b' : '#59636a')
    }
    if (b.s !== 'in') TX(on ? g.load < DESK.HARD ? K.more : K.letgo : K.press, Math.max(170, Math.min(W - 170, x)), y + (up < 0 ? -146 : 172), 30, on && g.load >= DESK.HARD ? '#ffcf5a' : '#fff')
}

function pointer(x, y) {
    const k = 1.55 * (1 - .16 * Math.max(0, 1 - (T - clickT) / .12));
    X.save();
    X.translate(x, y);
    X.scale(k, k);
    X.lineWidth = 3.2;
    X.lineJoin = 'round';
    X.strokeStyle = '#1d262b';
    X.fillStyle = '#fff';
    X.beginPath();
    for (const [a, b] of [[0, 0], [0, 27], [7, 21], [12, 32], [17, 30], [12, 19], [21, 19]]) X.lineTo(a, b);
    X.closePath();
    X.stroke();
    X.fill();
    X.restore()
}

function upload() {
    const x = W / 2, y = 450, h = Math.ceil(g.hearts / 2), half = g.hearts % 2,
        p = g.how === 'sent' ? 1 : Math.min(1, g.t / DESK.LEN),
        im = pre('up', 300, 150, 34, (w, q) => chrome(w, q, K.win && K.up));
    put(im, x + (bar > 0 ? Math.sin(T * 70) * 7 * bar : 0), y);
    for (let i = 0; i < 4; i++) {
        const a = x - 78 + i * 52 - 15, b = y - 34;
        X.globalAlpha = i < h ? 1 : .28;
        X.fillStyle = i < h ? '#fff' : '#b9b2a4';
        X.strokeStyle = '#8f9593';
        X.lineWidth = 1.6;
        X.beginPath();
        X.moveTo(a, b);
        X.lineTo(a + 20, b);
        X.lineTo(a + 30, b + 10);
        X.lineTo(a + 30, b + 42);
        X.lineTo(a, b + 42);
        X.closePath();
        X.fill();
        X.stroke();
        if (half && i === h - 1) E(a + 30, b + 34, 9, 9, '#f6f3ec');
        if (i < h) for (let j = 0; j < 3; j++) RR(a + 6, b + 16 + j * 7, j === 2 ? 11 : 18, 3, 1.5, '#7ba39c'); else {
            X.globalAlpha = 1;
            E(a + 30, b + 16, 8, 8, '#f6f3ec');
            E(a + 4, b + 34, 7, 7, '#f6f3ec')
        }
        X.globalAlpha = 1
    }
    RR(x - 124, y + 24, 248, 16, 8, '#d9d3c6');
    RR(x - 124, y + 24, Math.max(16, 248 * p), 16, 8, '#2f6f73');
    F(Math.floor(p * 100) + '%', x - 124, y + 62, 16, '#2f3437', 'left', 1);
    if (!g.over) F(K.left(Math.ceil(Math.max(0, DESK.LEN - g.t))), x + 124, y + 62, 16, '#565d62', 'right')
}

function taskbar() {
    const y = 852;
    X.save();
    if (g.zoom && !g.over) X.translate(0, Math.sin(T * 18) * 3);
    X.fillStyle = '#1d2a30ee';
    X.fillRect(-20, y, W + 40, 80);
    RR(14, y + 8, 32, 32, 8, '#7ba39c');
    for (const [i, c] of [['#dcb36f'], ['#c4563f'], ['#e4dfd4'], ['#8d87b4']].entries()) RR(62 + i * 44, y + 8, 32, 32, 8, c[0]);
    const d = new Date();
    F(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), W - 20, y + 30, 17, '#e4dfd4', 'right');
    X.restore()
}

// Score text is drawn once and then moved. Redrawing huge outlined text every frame made the pounce heavy.
const popText = p => {
    const key = 't' + p.s + p.z + p.c;
    X.font = p.z + 'px Jua,"Gowun Dodum",sans-serif';
    const w = X.measureText(p.s).width + 28, im = pre(key, w, p.z * 1.3, 2, () => TX(p.s, w / 2, p.z, p.z, p.c));
    if (p.z > 31) delete cache[key];
    return im
};

function draw() {
    if (!wall) wall = wallpaper();
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.drawImage(wall, 0, 0);
    X.setTransform(D * S, 0, 0, D * S, OX * D, OY * D);
    if (punch > .002) {
        X.translate(W / 2, 450);
        X.scale(1 + punch, 1 + punch);
        X.translate(-W / 2, -450)
    }
    if (shake > 0) X.translate((Math.random() - .5) * 34 * shake, (Math.random() - .5) * 34 * shake);
    X.save();
    X.beginPath();
    X.rect(0, 0, W, 900);
    X.clip();
    const c = g.cat, aim = c.s === 'wig' ? g.aim() : c.s === 'jump' ? [c.tx, c.ty] : null, vac = g.robot;
    if (pend.length > 14 && !g.fly.length && !pops.length && c.s === 'stare') bake();
    for (const d of pend) mark(d);
    for (const o of g.items) if (o.k === 'icon' && !o.loose) put(iconImg(o), o.x, o.y, o.a);
    binDraw(g.bin);
    for (const o of g.items) if (o.k === 'win' && !o.loose) put(winImg(o), o.x, o.y, o.a);
    upload();
    if (vac && vac.s === 'aim') {
        // Where the vacuum is about to charge.
        const q = .16 + .14 * Math.sin(T * 22), l = 1900;
        X.save();
        X.translate(vac.x, vac.y);
        X.rotate(vac.a);
        X.globalAlpha = q;
        X.fillStyle = '#d2452f';
        X.fillRect(0, -78, l, 156);
        X.globalAlpha = .9;
        for (let i = 0; i < 9; i++) {
            const x = 120 + (i * 90 + T * 420) % 810;
            P('#ffd9cf', x, -26, x + 26, 0, x, 26, x + 12, 26, x + 38, 0, x + 12, -26)
        }
        X.restore()
    }
    if (aim) {
        const load = c.s === 'jump' ? c.load : g.load, R = g.radius(load), full = load >= 1,
            // After the golden moment the ring turns red and shakes until she jumps on her own.
            late = c.s === 'wig' ? Math.max(0, Math.min(1, (g.ripe - DESK.SWEET) / .9)) : 0;
        X.save();
        X.translate(aim[0] + (Math.random() - .5) * 16 * late, aim[1] + (Math.random() - .5) * 16 * late);
        E(0, 0, R, R, late ? '#ff6a4a40' : full ? '#ffcf5a80' : '#ffffff2e');
        if (c.s === 'wig') {
            // Rings falling inwards show the pull.
            X.strokeStyle = '#fff';
            X.lineWidth = 3;
            for (let i = 0; i < 3; i++) {
                const q = (T * 1.6 + i / 3) % 1;
                X.globalAlpha = q * .6 * (.4 + .6 * load);
                X.beginPath();
                X.arc(0, 0, R + (DESK.PULL - R) * (1 - q), 0, 7);
                X.stroke()
            }
            X.globalAlpha = 1;
            X.lineCap = 'round';
            X.strokeStyle = late ? '#ff5a3c' : full ? '#ffcf5a' : '#fff';
            X.lineWidth = full && !late ? 20 : 9 + 7 * late;
            X.beginPath();
            X.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(.02, load));
            X.stroke()
        }
        X.setLineDash([12, 11]);
        X.lineDashOffset = -T * 50;
        X.strokeStyle = '#fff';
        X.lineWidth = 3;
        X.beginPath();
        X.arc(0, 0, R, 0, 7);
        X.stroke();
        X.setLineDash([]);
        X.restore()
    }
    // The report glows red while a bug is about to reach it.
    let close = 999;
    for (const e of g.bugs) close = Math.min(close, Math.hypot(e.x - W / 2, e.y - 450));
    if (!demo && !g.over && close < DESK.CLOSE) {
        X.globalAlpha = .55 + .45 * Math.sin(T * 24);
        X.strokeStyle = '#ff5a3c';
        X.lineWidth = 8;
        X.beginPath();
        X.roundRect(W / 2 - 158, 367, 316, 166, 20);
        X.stroke();
        X.globalAlpha = 1
    }
    if (g.queen) queen(g.queen);
    for (const e of g.bugs) bug(e);
    for (const q of cracks) {
        X.globalAlpha = Math.min(1, (5 - q.t) / 1.5);
        put(q.im, q.x, q.y, q.a)
    }
    X.globalAlpha = 1;
    for (const q of rings) {
        const u = Math.max(0, q.t / .5), z = 1 - (1 - u) ** 3;
        X.globalAlpha = (1 - u) * .9;
        X.strokeStyle = '#fff';
        X.lineWidth = 26 * (1 - u) + 2;
        X.beginPath();
        X.arc(q.x, q.y, q.r * (.5 + 2.1 * z), 0, 7);
        X.stroke();
        X.globalAlpha = 1
    }
    for (const f of g.fly) {
        X.globalAlpha = .35;
        X.strokeStyle = f.k === 'shell' ? '#8d87b4' : '#c4563f';
        X.lineWidth = 16;
        X.lineCap = 'round';
        X.beginPath();
        X.moveTo(f.x, f.y);
        X.lineTo(f.x - f.vx * .045, f.y - f.vy * .045);
        X.stroke();
        X.globalAlpha = 1;
        put(bugImg(f.k, 0), f.x, f.y, f.a)
    }
    for (const p of puff) {
        X.globalAlpha = Math.max(0, p.t * 2);
        E(p.x, p.y, p.r, p.r, p.c);
        X.globalAlpha = 1
    }
    const front = () => {
        for (const o of g.items) if (o.front && !o.loose) {
            const q = Math.min(1, (g.t - o.born) / .16);
            X.save();
            X.translate(o.x, o.y);
            X.scale(.7 + .3 * q, .7 + .3 * q);
            put(popImg(o), 0, 0, o.a);
            X.restore()
        }
    }, CP = () => {
        if (vac) robot(vac);
        cat(c.s === 'ride' ? {...c, s: 'stare', t: 1, ride: 1} : c)
    };
    const falling = () => {
        for (const o of g.items) if (o.loose) put(o.k === 'pop' ? popImg(o) : o.k === 'icon' ? iconImg(o) : winImg(o), o.x, o.y, o.a)
    };
    if (g.over) falling();
    if (c.s === 'jump' || g.over) {
        front();
        CP()
    } else {
        CP();
        front()
    }
    if (!g.over) falling();
    taskbar();
    if (demo) pointer(g.cx, g.cy);
    for (const p of pops) {
        X.globalAlpha = Math.min(1, p.t * 2.4);
        if (!p.im) p.im = popText(p);
        const hw = p.im.w / 2, q = Math.max(0, p.t - .96) / .14, k = 1 + q * q * .5;
        X.save();
        X.translate(Math.max(hw, Math.min(W - hw, p.x)), Math.max(p.c === '#fff' && p.z === 30 ? 205 : 130, p.y - (1.1 - p.t) * 50) - p.z * .35);
        X.scale(k, k);
        put(p.im, 0, 0);
        X.restore();
        X.globalAlpha = 1
    }
    if (flash > 0) {
        X.globalAlpha = flash * .35;
        X.fillStyle = '#fff';
        X.fillRect(0, 0, W, 900);
        X.globalAlpha = 1
    }
    if (!demo && !g.over && g.hearts <= 3) {
        // Few pages left: the edges of the screen pulse with the heartbeat.
        X.globalAlpha = .3 + .5 * Math.max(0, beat) / .3;
        for (const [x, y, w, h, a, b, c1, d] of [[0, 0, 170, 900, 0, 0, 170, 0], [W - 170, 0, 170, 900, W, 0, W - 170, 0]]) {
            const q = X.createLinearGradient(a, b, c1, d);
            q.addColorStop(0, '#c4301c');
            q.addColorStop(1, '#c4301c00');
            X.fillStyle = q;
            X.fillRect(x, y, w, h)
        }
        X.globalAlpha = 1
    }
    if (!demo && !g.over) {
        TX(g.score.toLocaleString(), W / 2, 64, 50, '#fff');
        if (g.combo > 1) TX('combo ×' + g.combo, W / 2, 98, 24, '#f6dcae');
        TX(K.cat + ' ' + g.catK, W - 24, 44, 24, '#fff', 'right')
    }
    if (hT > 0 && hint) TX(hint, W / 2, 190, 36, '#fff');
    if (cd > 0) TX(Math.ceil(cd), W / 2, 300, 130, '#fff');
    X.restore()
}
