// Nara, a real cat: white, brown tabby patches on head and back, yellow eyes.
const wh = '#fbf7f0', sh = '#e4dacd', tb = '#6d5b4d', td = '#43372f', pk = '#eab0a4';
const paw = (x, y, r, t = 0) => {
    E(x, y, r, r * .85, sh);
    E(x, y - r * .1, r * .92, r * .78, wh);
    if (t) for (const i of [-1, 0, 1]) L('#cdbfae', 1.6, x + i * r * .36, y + r * .25, x + i * r * .36, y + r * .62)
};
const tail = (a, b, m, n, x, y) => {
    Q(td, 19, a, b, m, n, x, y);
    Q(tb, 15, a, b, m, n, x, y);
    for (const k of [.35, .55, .75]) {
        const u = 1 - k, q = u * u * a + 2 * u * k * m + k * k * x, r = u * u * b + 2 * u * k * n + k * k * y;
        E(q, r, 8, 4, td, .6)
    }
    E(x, y, 8, 8, td)
};
const patch = (x, y, a, b, r = 0) => {
    X.save();
    X.translate(x, y);
    X.rotate(r);
    E(0, 0, a, b, tb);
    X.beginPath();
    X.ellipse(0, 0, a, b, 0, 0, 7);
    X.clip();
    for (let i = -2; i < 3; i++) Q(td, 5, -a * .1 + i * a * .4, -b, i * a * .4 + 6, 0, -a * .1 + i * a * .4, b);
    X.restore()
};

function head(x, y, r, lx, ly, pu, mood) {
    X.save();
    X.translate(x, y);
    X.rotate(r);
    for (const s of [-1, 1]) {
        P(td, s * 14, -32, s * 43, -62, s * 46, -14);
        P(tb, s * 17, -32, s * 41, -56, s * 43, -16);
        P(pk, s * 23, -31, s * 38, -49, s * 39, -22)
    }
    E(0, 2, 49, 42, sh);
    E(0, 0, 48, 41, wh);
    X.save();
    X.beginPath();
    X.ellipse(0, 0, 48, 41, 0, 0, 7);
    X.clip();
    for (const s of [-1, 1]) {
        X.fillStyle = tb;
        X.beginPath();
        X.moveTo(s * 3, -46);
        X.quadraticCurveTo(s * 7, -14, s * 22, -2);
        X.quadraticCurveTo(s * 40, 8, s * 56, 2);
        X.lineTo(s * 56, -50);
        X.fill();
        L(td, 4, s * 12, -42, s * 14, -24);
        L(td, 4, s * 24, -40, s * 25, -21);
        L(td, 4, s * 47, -8, s * 34, -6);
        L(td, 4, s * 48, 2, s * 36, 1)
    }
    X.restore();
    for (const s of [-1, 1]) {
        const ex = s * 19, ey = -1;
        if (mood === 'shut') {
            Q(td, 4, ex - 9, ey, ex, ey + (s ? 7 : 7), ex + 9, ey)
        } else if (mood === 'bored') {
            E(ex, ey, 11, 11, '#d9cf62');
            E(ex + lx * 3, ey + 2, 3, 6, '#1d1713');
            X.fillStyle = tb;
            X.fillRect(ex - 13, ey - 13, 26, 12);
            L(td, 3, ex - 11, ey - 1, ex + 11, ey - 1)
        } else {
            E(ex, ey, 13, 13, td);
            E(ex, ey, 11.5, 11.5, '#dccf5e');
            E(ex + lx * 4.5, ey + ly * 4.5, 2.6 + 7 * pu, 9.5, '#1d1713');
            E(ex + lx * 4.5 + 3, ey + ly * 4.5 - 4, 2.6, 2.6, '#fff')
        }
    }
    P(pk, -6, 13, 6, 13, 0, 20);
    if (mood === 'wild') {
        E(0, 27, 8, 7, '#8d3f3c');
        P('#fff', -6, 22, -2, 22, -4, 28);
        P('#fff', 6, 22, 2, 22, 4, 28)
    } else {
        Q(td, 2.4, 0, 20, -4, 27, -11, 24);
        Q(td, 2.4, 0, 20, 4, 27, 11, 24)
    }
    for (const s of [-1, 1]) {
        L('#fffb', 1.6, s * 26, 16, s * 62, 10);
        L('#fffb', 1.6, s * 26, 20, s * 62, 22)
    }
    X.restore()
}
