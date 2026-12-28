// Small drawing helpers. X is the context currently being drawn on.
const E = (x, y, a, b, f, r = 0) => {
    X.fillStyle = f;
    X.beginPath();
    X.ellipse(x, y, a, b, r, 0, 7);
    X.fill()
}, P = (f, ...p) => {
    X.fillStyle = f;
    X.beginPath();
    X.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]);
    X.closePath();
    X.fill()
}, L = (c, w, ...p) => {
    X.strokeStyle = c;
    X.lineWidth = w;
    X.lineCap = X.lineJoin = 'round';
    X.beginPath();
    X.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]);
    X.stroke()
}, Q = (c, w, a, b, m, n, x, y) => {
    X.strokeStyle = c;
    X.lineWidth = w;
    X.lineCap = 'round';
    X.beginPath();
    X.moveTo(a, b);
    X.quadraticCurveTo(m, n, x, y);
    X.stroke()
}, TX = (s, x, y, z, f, al = 'center') => {
    X.font = z + 'px Jua,"Gowun Dodum",sans-serif';
    X.textAlign = al;
    X.lineJoin = 'round';
    X.strokeStyle = '#15212bcc';
    X.lineWidth = z * .16;
    X.strokeText(s, x, y);
    X.fillStyle = f;
    X.fillText(s, x, y)
};
const RR = (x, y, w, h, r, f, c = X) => {
    c.fillStyle = f;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill()
};
const F = (s, x, y, z, f, al = 'left', jua = 0, c = X) => {
    c.font = z + 'px ' + (jua ? 'Jua' : '"Gowun Dodum"') + ',sans-serif';
    c.textAlign = al;
    c.fillStyle = f;
    c.fillText(s, x, y)
};
// Cached sprite of size w by h with padding p.
const pre = (key, w, h, p, fn) => {
    if (cache[key]) return cache[key];
    const k = S * D, c = document.createElement('canvas');
    c.width = Math.ceil((w + p * 2) * k);
    c.height = Math.ceil((h + p * 2) * k);
    const o = X;
    X = c.getContext('2d');
    X.scale(k, k);
    X.translate(p, p);
    fn(w, h);
    X = o;
    return cache[key] = {c, w: w + p * 2, h: h + p * 2}
};
const put = (im, x, y, a = 0) => {
    if (a) {
        X.save();
        X.translate(x, y);
        X.rotate(a);
        X.drawImage(im.c, -im.w / 2, -im.h / 2, im.w, im.h);
        X.restore()
    } else X.drawImage(im.c, x - im.w / 2, y - im.h / 2, im.w, im.h)
};
