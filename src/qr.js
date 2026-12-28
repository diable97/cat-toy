// QR code: byte mode, error correction M, versions 1 to 10. No library, works offline.
(g => {
    const EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], NB = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    const mul = (x, y) => {
        let z = 0;
        for (let i = 7; i >= 0; i--) {
            z = (z << 1) ^ ((z >>> 7) * 0x11d);
            z ^= ((y >>> i) & 1) * x
        }
        return z
    };
    const raw = v => {
        let r = (16 * v + 128) * v + 64;
        if (v > 1) {
            const n = (v / 7 | 0) + 2;
            r -= (25 * n - 10) * n - 55;
            if (v > 6) r -= 36
        }
        return r >> 3
    };
    g.QR = text => {
        const b = [...new TextEncoder().encode(text)];
        let v = 1;
        for (; v <= 10; v++) {
            const cap = raw(v) - EC[v] * NB[v];
            if (4 + (v < 10 ? 8 : 16) + b.length * 8 <= cap * 8) break
        }
        if (v > 10) throw Error('QR too long');
        const cap = raw(v) - EC[v] * NB[v], bits = [], put = (x, n) => {
            for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1)
        };
        put(4, 4);
        put(b.length, v < 10 ? 8 : 16);
        b.forEach(x => put(x, 8));
        put(0, Math.min(4, cap * 8 - bits.length));
        while (bits.length % 8) bits.push(0);
        for (let p = 0xec; bits.length < cap * 8; p ^= 0xec ^ 0x11) put(p, 8);
        const data = [];
        for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, x) => a << 1 | x, 0));
        // Error correction codewords.
        const n = EC[v], div = Array(n).fill(0);
        div[n - 1] = 1;
        let root = 1;
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                div[j] = mul(div[j], root);
                if (j + 1 < n) div[j] ^= div[j + 1]
            }
            root = mul(root, 2)
        }
        const total = raw(v), short = NB[v] - total % NB[v], sl = (total / NB[v] | 0) - n, blocks = [];
        for (let i = 0, k = 0; i < NB[v]; i++) {
            const d = data.slice(k, k += sl + (i < short ? 0 : 1)), e = Array(n).fill(0);
            for (const x of d) {
                const f = x ^ e.shift();
                e.push(0);
                div.forEach((c, j) => e[j] ^= mul(c, f))
            }
            blocks.push([d, e])
        }
        const out = [];
        for (let i = 0; i <= sl; i++) for (const [d] of blocks) if (i < d.length) out.push(d[i]);
        for (let i = 0; i < n; i++) for (const [, e] of blocks) out.push(e[i]);
        // Module placement.
        const s = v * 4 + 17, M = [...Array(s)].map(() => Array(s).fill(false)), R = M.map(r => r.slice()),
            set = (x, y, d) => {
                M[y][x] = !!d;
                R[y][x] = true
            };
        for (let i = 0; i < s; i++) {
            set(6, i, i % 2 === 0);
            set(i, 6, i % 2 === 0)
        }
        for (const [cx, cy] of [[3, 3], [s - 4, 3], [3, s - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
            const q = Math.max(Math.abs(x), Math.abs(y)), X = cx + x, Y = cy + y;
            if (X >= 0 && X < s && Y >= 0 && Y < s) set(X, Y, q !== 2 && q !== 4)
        }
        if (v > 1) {
            const k = (v / 7 | 0) + 2, step = Math.ceil((v * 4 + 4) / (k * 2 - 2)) * 2, A = [6];
            for (let p = s - 7; A.length < k; p -= step) A.splice(1, 0, p);
            A.forEach((ax, i) => A.forEach((ay, j) => {
                if (i === 0 && j === 0 || i === 0 && j === k - 1 || i === k - 1 && j === 0) return;
                for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(ax + x, ay + y, Math.max(Math.abs(x), Math.abs(y)) !== 1)
            }))
        }
        const fmt = m => {
            const d = m;
            let r = d;
            for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
            const f = (d << 10 | r) ^ 0x5412, B = i => f >>> i & 1;
            for (let i = 0; i <= 5; i++) set(8, i, B(i));
            set(8, 7, B(6));
            set(8, 8, B(7));
            set(7, 8, B(8));
            for (let i = 9; i < 15; i++) set(14 - i, 8, B(i));
            for (let i = 0; i < 8; i++) set(s - 1 - i, 8, B(i));
            for (let i = 8; i < 15; i++) set(8, s - 15 + i, B(i));
            set(8, s - 8, 1)
        };
        fmt(0);
        if (v >= 7) {
            let r = v;
            for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
            const f = v << 12 | r;
            for (let i = 0; i < 18; i++) {
                const a = s - 11 + i % 3, c = i / 3 | 0;
                set(a, c, f >>> i & 1);
                set(c, a, f >>> i & 1)
            }
        }
        let i = 0;
        for (let r = s - 1; r >= 1; r -= 2) {
            if (r === 6) r = 5;
            for (let q = 0; q < s; q++) for (let j = 0; j < 2; j++) {
                const x = r - j, y = ((r + 1) & 2) === 0 ? s - 1 - q : q;
                if (!R[y][x] && i < out.length * 8) {
                    M[y][x] = !!(out[i >> 3] >>> (7 - (i & 7)) & 1);
                    i++
                }
            }
        }
        const MK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
        const flip = m => {
            for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) if (!R[y][x] && MK[m](x, y) === 0) M[y][x] = !M[y][x]
        };
        const pen = () => {
            let p = 0, dark = 0;
            for (const t of [0, 1]) for (let y = 0; y < s; y++) {
                let run = 0, last = null, h = '';
                for (let x = 0; x < s; x++) {
                    const c = t ? M[x][y] : M[y][x];
                    h += c ? 1 : 0;
                    if (c === last) {
                        run++;
                        if (run === 5) p += 3; else if (run > 5) p++
                    } else {
                        run = 1;
                        last = c
                    }
                    if (!t) dark += c
                }
                for (const q of ['10111010000', '00001011101']) for (let k = h.indexOf(q); k >= 0; k = h.indexOf(q, k + 1)) p += 40
            }
            for (let y = 0; y < s - 1; y++) for (let x = 0; x < s - 1; x++) if (M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) p += 3;
            return p + (Math.abs(dark * 20 - s * s * 10) / (s * s) | 0) * 10
        };
        let best = 0, bp = 1e9;
        for (let m = 0; m < 8; m++) {
            flip(m);
            fmt(m);
            const p = pen();
            if (p < bp) {
                bp = p;
                best = m
            }
            flip(m)
        }
        flip(best);
        fmt(best);
        return M
    }
})(globalThis);
