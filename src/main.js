// Frame loop, input and start-up.
function tick(t) {
    const dt = Math.max(0, Math.min(.05, (t - last) / 1000 || 0));
    last = t;
    T += dt;
    hT -= dt;
    shake = Math.max(0, shake - dt);
    bar = Math.max(0, bar - dt * 3);
    punch *= Math.exp(-dt * 9);
    flash = Math.max(0, flash - dt * 5);
    big += ((demo ? 1 : g.size) - big) * Math.min(1, dt * 9);
    for (const q of rings) q.t += dt;
    rings = rings.filter(q => q.t < .5);
    for (const q of cracks) q.t += dt;
    cracks = cracks.filter(q => q.t < 5);
    watch(dt);
    if (demo) {
        g.cx = W / 2 + Math.cos(T) * 330;
        g.cy = 640 + Math.sin(T * 1.7) * 70;
        g.cat.t = 1
    } else if (!g.over) {
        const x = (px - OX) / S, y = (py - OY) / S;
        if (cd > 0) {
            cd -= dt;
            const n = Math.ceil(cd);
            if (n !== cdv) {
                cdv = n;
                tone(n > 0 ? 520 : 880, .12, .2, 'triangle')
            }
            g.cx = x;
            g.cy = y
        } else {
            g.step(dt, x, y);
            beat -= dt;
            if (g.hearts <= 3 && beat < -(.16 + .16 * g.hearts)) {
                beat = .3;
                tone(62, .12, .6, 'sine', 45);
                tone(56, .14, .45, 'sine', 40, .15)
            }
            if (g.robot && g.robot.s === 'ride') {
                if (g.robot.fuel < 1.4 && (warn -= dt) < 0) {
                    warn = .16;
                    tone(1180, .06, .14, 'square')
                }
                if (g.robot.t > 2.7 && !seen.fuel) {
                    seen.fuel = 1;
                    say(K.fuel, 1.8)
                }
            }
            if (g.cat.s === 'wig' && g.load * 9 > loadN && g.load < 1) tone(260 * 1.09 ** loadN++, .07, .12, 'triangle');
            if ((nt -= dt) < 0) {
                const wild = g.t > 9 || g.cat.s === 'ride',
                    q = wild ? [131, 0, 165, 196, 0, 165, 147, 0, 131, 0, 175, 220, 0, 196, 165, 0] : [196, 0, 0, 247, 0, 0, 220, 0];
                const f = q[ni++ % q.length];
                if (f) tone(f, .13, .09, wild ? 'triangle' : 'sine');
                nt = g.zoom || g.cat.s === 'ride' ? .1 : wild ? .17 : .24
            }
        }
    } else if (g.how) {
        const c = g.cat;
        if (c.s !== 'sleep') {
            c.s = 'sleep';
            c.x = Math.max(260, Math.min(W * .27, c.x));
            c.y = Math.max(260, Math.min(700, c.y));
            // The work is done: leftover pop-ups drop away so nothing covers the sleeping cat.
            for (const o of g.items) if (o.front && !o.loose) {
                o.loose = true;
                o.vx = (o.x < c.x ? -1 : 1) * 160;
                o.vy = -420;
                o.va = o.x < c.x ? -1.2 : 1.2
            }
        }
        for (const o of g.items) if (o.loose) {
            o.vy += 1900 * dt;
            o.x += o.vx * dt;
            o.y += o.vy * dt;
            o.a += o.va * dt
        }
    }
    if (g.over) for (const f of g.fly) {
        f.t -= dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.a += f.va * dt
    }
    if (g.over) g.fly = g.fly.filter(f => f.t > 0);
    for (const e of g.drain()) onEvent(e);
    for (const p of pops) p.t -= dt;
    pops = pops.filter(p => p.t > 0);
    for (const p of puff) {
        p.t -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt
    }
    puff = puff.filter(p => p.t > 0);
    draw()
}

function loop(t) {
    if (!window.__n.stop) tick(t);
    requestAnimationFrame(loop)
}

function reset() {
    pops = [];
    puff = [];
    decal = [];
    pend = [];
    seen = {};
    shake = bar = punch = flash = beat = warn = 0;
    big = 1;
    rings = [];
    cracks = [];
    ni = 0;
    chat = [];
    chatD++;
    hint = '';
    wall = null
}

function stage() {
    reset();
    demo = true;
    g = new DeskCat(1, VW / VH);
    g.cat.s = 'stare';
    g.cat.x = W * .5;
    g.cat.y = 740;
    g.t = 0;
    msg(K.c0)
}

function go() {
    au();
    demo = true;
    size();
    reset();
    demo = false;
    g = new DeskCat(0, VW / VH);
    msg(K.c0);
    msg(K.c1);
    cd = 1.8;
    cdv = 0;
    say(K.h1, 5.5);
    show('');
    idle = 0;
    rec = null;
    CV.className = 'play'
}

const words = () => {
    document.title = K.title;
    $('h').textContent = K.title;
    $('p').innerHTML = K.sub;
    $('go').textContent = K.go;
    $('toboard').textContent = K.board;
    const b = Store.today()[0];
    $('top1').innerHTML = b ? K.top1 + ' <b>' + nameOf(b) + ' ' + b.s.toLocaleString() + '</b>' : '';
    cache = {}
};
const wake = () => {
    idle = 0;
    if (cyc) {
        cyc = 0;
        show('start')
    }
}, mv = e => {
    if (Math.hypot(px - e.clientX, py - e.clientY) > 2) wake();
    px = e.clientX;
    py = e.clientY
};
addEventListener('pointerdown', wake);
addEventListener('keydown', e => {
    wake();
    if (e.key === 'Escape' && !boardOnly && !$('board').hidden) home()
});
addEventListener('pointermove', mv);
CV.addEventListener('pointerdown', e => {
    mv(e);
    clickT = T;
    if (e.button || !g || demo || g.over || cd > 0) return;
    CV.setPointerCapture(e.pointerId);
    g.press()
});
const lift = () => g && !demo && g.release();
addEventListener('pointerup', lift);
addEventListener('pointercancel', lift);
addEventListener('blur', lift);
addEventListener('contextmenu', e => {
    if (e.target.tagName !== 'IMG') e.preventDefault()
});
addEventListener('resize', () => {
    size();
    if (demo) stage();
    draw()
});
$('go').onclick = $('again').onclick = go;
$('toboard').onclick = openBoard;
$('bb').onclick = home;
$('tocard').onclick = () => rec && openCard(rec, 1);
$('re').onclick = () => {
    Object.assign(rec, freshName());
    Store.upd(rec);
    ranks()
};
let sure = 0;
$('bc').onclick = () => {
    if (Date.now() - sure < 4000) {
        Store.clear();
        sure = 0;
        board()
    } else {
        sure = Date.now();
        $('bc').textContent = K.sure;
        setTimeout(() => {
            $('bc').textContent = K.wipe
        }, 4000)
    }
};
$('bx').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeffdate,name,score,cat,me,chain,sent\n' + Store.all().map(r => [r.d, nameOf(r), r.s, r.c, r.m, r.h, r.o ? 1 : 0].join(',')).join('\n')], {type: 'text/csv'}));
    a.download = 'cat-toy-scores.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
};
try {
    const tx = [...new Set(JSON.stringify([K, NM]) + '0123456789%×+,.')].join('');
    void document.fonts.load('20px Jua', tx);
    document.fonts.load('20px "Gowun Dodum"', tx).then(() => {
        cache = {}
    })
} catch (e) {
}
window.__n = {
    get g() {
        return g
    }, go, run(s, f) {
        for (let i = 0; i < s * 60; i++) {
            if (f && !demo && !g.over) {
                const p = f(g);
                if (p) {
                    idle = 0;
                    px = p[0] * S + OX;
                    py = p[1] * S + OY;
                    if (cd <= 0) p[2] ? g.held || g.press() : g.release()
                }
            }
            tick(last + 1000 / 60)
        }
    }
};
size();
words();
stage();
const hc = /^#c=(.+)$/.exec(location.hash), cr = hc && unpack(hc[1]);
if (boardOnly) {
    openBoard()
} else if (cr) {
    document.fonts.ready.then(() => Promise.all([document.fonts.load('60px Jua', K.title), document.fonts.load('34px "Gowun Dodum"', K.cat)])).catch(() => {
    }).then(() => openCard(cr))
}
requestAnimationFrame(loop)
