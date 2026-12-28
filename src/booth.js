// Booth features: nicknames, leaderboard, second screen and scorecard. No server, no Wi-Fi.
const NM = [['Sleepy', 'Hungry', 'Speedy', 'Shy', 'Brave', 'Lazy', 'Silly', 'Fancy', 'Happy', 'Grumpy', 'Noble', 'Chill', 'Fluffy', 'Clever', 'Sneaky', 'Shiny'], ['Cheddar', 'Mackerel', 'Tuxedo', 'Calico', 'Tofu', 'Mochi', 'Pancake', 'Potato', 'Dumpling', 'Biscuit', 'Socks', 'Button', 'Barley', 'Pepper', 'Milky', 'Waffle']];
const nameOf = r => NM[0][r.a] + ' ' + NM[1][r.b],
    day = (d = new Date()) => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
const Store = (() => {
    let mem = [];
    const load = () => {
        try {
            mem = JSON.parse(localStorage.deskBoard2 || '[]')
        } catch (e) {
        }
        return mem
    };
    const save = () => {
        mem.sort((p, q) => q.s - p.s);
        mem.length > 500 && (mem.length = 500);
        try {
            localStorage.deskBoard2 = JSON.stringify(mem)
        } catch (e) {
        }
        bc && bc.postMessage({k: 'board'})
    };
    let bc = null;
    try {
        bc = new BroadcastChannel('desk')
    } catch (e) {
    }
    return {
        bc, today() {
            const d = day();
            return load().filter(r => r.d === d)
        }, all: load, add(r) {
            load();
            mem.push(r);
            save()
        }, upd(r) {
            load();
            const o = mem.find(x => x.id === r.id);
            if (o) {
                o.a = r.a;
                o.b = r.b;
                save()
            }
        }, clear() {
            mem = [];
            save()
        }
    }
})();
const freshName = () => {
    const used = new Set(Store.today().map(r => r.a + '.' + r.b));
    let r;
    for (let i = 0; i < 40; i++) {
        r = {a: Math.random() * 16 | 0, b: Math.random() * 16 | 0};
        if (!used.has(r.a + '.' + r.b)) break
    }
    return r
};
const rankRows = (rows, me, n, cat) => rows.slice(0, n).map((r, i) => '<li' + (me && r.id === me.id ? ' class="me"' : '') + '><i>' + (i + 1) + '</i><span>' + nameOf(r) + '</span>' + (cat ? '<em>' + K.cat + ' ' + r.c + '</em>' : '') + '<b>' + r.s.toLocaleString() + '</b></li>').join('');
// Scorecard. The link carries only numbers and the phone draws the card itself.
// Nicknames are indexes into a fixed list, so nobody can put a rude word on the booth screen.
const PUB = '/*PUB*/';
const pack = r => [r.a, r.b, r.s, r.c, r.m, r.h, r.d, r.o ? 1 : 0].join('.');
const unpack = t => {
    const p = t.split('.');
    if (p.length !== 8 || p.some(x => !/^\d{1,8}$/.test(x))) return null;
    const [a, b, s, c, m, h, d, o] = p.map(Number);
    return a > 15 || b > 15 ? null : {a, b, s, c, m, h, d, o}
};

function cardArt(r) {
    const c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1350;
    const o = X, sg = g, sb = big;
    X = c.getContext('2d');
    const q = X.createLinearGradient(0, 0, 0, 1350);
    q.addColorStop(0, '#4d7f8c');
    q.addColorStop(.5, '#93b3aa');
    q.addColorStop(.78, '#e3cda6');
    X.fillStyle = q;
    X.fillRect(0, 0, 1080, 1350);
    E(800, 640, 120, 120, '#f4e3bd');
    for (const [y, h, f, n] of [[900, 40, '#8ea48d', 190], [1000, 36, '#6d8c7c', 150], [1100, 30, '#4c7068', 220]]) {
        X.fillStyle = f;
        X.beginPath();
        X.moveTo(0, 1350);
        for (let x = 0; x <= 1080; x += 12) X.lineTo(x, y + Math.sin(x / n + y) * h);
        X.lineTo(1080, 1350);
        X.fill()
    }
    TX(K.title, 540, 112, 54, '#fff');
    TX(nameOf(r), 540, 218, 76, '#f6dcae');
    TX(r.s.toLocaleString(), 540, 372, 150, '#fff');
    let sd = r.s % 2147483646 + 1;
    const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < Math.min(34, 8 + r.h); i++) {
        const x = 60 + rn() * 960, y = 500 + rn() * 560;
        if (Math.abs(x - 540) < 300 && y > 560) continue;
        X.save();
        X.translate(x, y);
        X.rotate(rn() * 6.28);
        X.scale(1.5, 1.5);
        bugRaw({k: i % 4 === 3 ? 'shell' : 'bug', f: i % 6});
        X.restore()
    }
    big = 1;
    g = {size: 1, cx: 540, cy: 600, W: 1080, H: 900, combo: 1, over: false, cat: {}};
    X.save();
    X.translate(540, 800);
    X.scale(2.05, 2.05);
    cat({s: 'stare', x: 0, y: 0, t: 1, sx: 0, sy: 0, tx: 0, ty: 0, miss: 0});
    X.restore();
    g = sg;
    big = sb;
    RR(70, 1090, 940, 190, 28, '#f6f3ec');
    [[r.c, K.cat], [r.m, K.me], [r.h, K.chainT]].forEach(([v, t], i) => {
        F(String(v), 228 + i * 312, 1192, 84, i ? '#2f3437' : '#b9583f', 'center', 1);
        F(t, 228 + i * 312, 1246, 34, '#565d62', 'center')
    });
    F(String(r.d).replace(/(\d{4})(\d\d)(\d\d)/, '$1.$2.$3'), 1040, 1326, 28, '#e4dfd4', 'right');
    X = o;
    return c
}

function qrTo(el, url) {
    const m = QR(url), n = m.length + 8, c = document.createElement('canvas');
    c.width = c.height = n * 5;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, n * 5, n * 5);
    x.fillStyle = '#1d262b';
    m.forEach((r, j) => r.forEach((v, i) => v && x.fillRect((i + 4) * 5, (j + 4) * 5, 5, 5)));
    el.replaceChildren(c)
}

let rec = null, idle = 0, liveT = 0, cyc = 0, boardOnly = /[?&]board/.test(location.search);
const show = id => {
    for (const k of ['start', 'end', 'board', 'card']) $(k).hidden = k !== id
};

function ranks() {
    const t = Store.today(), n = t.findIndex(r => r.id === rec.id) + 1;
    $('nick').textContent = nameOf(rec);
    $('rk').textContent = K.place(n, t.length);
    const a = n > 5 ? [...t.slice(0, 4), rec] : t.slice(0, 5);
    $('rank').innerHTML = a.map(r => rankRows([r], rec, 1).replace('<i>1</i>', '<i>' + (t.findIndex(x => x.id === r.id) + 1) + '</i>')).join('');
    if (PUB) {
        qrTo($('qr'), PUB + '#c=' + pack(rec));
        $('tocard').textContent = K.scan
    } else {
        $('qr').replaceChildren();
        $('tocard').textContent = K.card
    }
}

function finish(how) {
    rec = {
        id: Date.now() + '-' + (Math.random() * 1e6 | 0), ...freshName(),
        s: g.score,
        c: g.catK,
        m: g.meK,
        h: g.bestChain,
        o: how === 'sent',
        d: day()
    };
    Store.add(rec);
    quiet();
    $('eh').textContent = how === 'sent' ? K.eok : K.eno;
    $('vs').innerHTML = '<div class="c"><b>' + g.catK + '</b>' + K.cat + '</div><div><b>' + g.meK + '</b>' + K.me + '</div><div><b>' + g.bestChain + '</b>' + K.chainT + '</div>';
    $('sc').textContent = g.score.toLocaleString();
    $('re').textContent = K.re;
    $('boss').innerHTML = '<small>' + K.boss + '</small>' + (how !== 'sent' ? K.broken : g.queenDone ? K.won : g.hearts > 5 ? K.best : K.sent);
    $('again').textContent = K.again;
    $('back').textContent = '';
    ranks();
    show('end');
    idle = 0;
    $('again').focus()
}

let flashId = null;

function board() {
    const t = Store.today(), me = flashId && t.slice(0, 10).find(r => r.id === flashId);
    $('bt').textContent = K.bt;
    $('bl').innerHTML = rankRows(t, me, 10, 1);
    $('be').textContent = t.length ? '' : K.none;
    $('bn').textContent = K.count(t.length);
    $('bx').textContent = K.csv;
    $('bc').textContent = K.wipe;
    $('bb').textContent = K.close;
    $('bb').hidden = boardOnly
}

function openBoard() {
    flashId = null;
    board();
    $('live').textContent = '';
    show('board')
}

function openCard(r, own) {
    const im = new Image();
    im.alt = nameOf(r) + ' ' + r.s.toLocaleString();
    im.src = cardArt(r).toDataURL('image/jpeg', .9);
    $('ci').replaceChildren(im);
    $('cs').textContent = K.save;
    $('cs').onclick = () => {
        const a = document.createElement('a');
        a.href = im.src;
        a.download = 'cat-toy-' + r.s + '.jpg';
        a.click()
    };
    const touch = !own && matchMedia('(pointer:coarse)').matches;
    $('cx').textContent = own ? K.close : touch ? K.pc : K.play;
    $('cx').disabled = touch;
    $('cx').onclick = () => {
        if (own) show('end'); else if (!touch) home()
    };
    show('card')
}

const quiet = () => Store.bc && Store.bc.postMessage({k: 'live'});

function home() {
    quiet();
    rec = null;
    idle = 0;
    cyc = 0;
    CV.className = '';
    hT = 0;
    cd = 0;
    stage();
    words();
    show('start')
}

if (Store.bc) Store.bc.onmessage = ({data: m}) => {
    if (!boardOnly) return;
    if (m.k === 'board') {
        const old = new Set(seenIds);
        const t = Store.today();
        flashId = (t.find(r => !old.has(r.id)) || {}).id || flashId;
        seenIds = t.map(r => r.id);
        board()
    }
    if (m.k === 'live') {
        $('live').textContent = m.s == null ? '' : K.now + ' ' + m.s.toLocaleString()
    }
};
let seenIds = Store.today().map(r => r.id);

// Return to the start when the player walks away. While idle, alternate between start screen and leaderboard.
function watch(dt) {
    idle += dt;
    if (!demo && !g.over) {
        if ((liveT -= dt) < 0) {
            liveT = .25;
            Store.bc && Store.bc.postMessage({k: 'live', s: g.score})
        }
        if (idle > 15) home()
    } else if (!$('end').hidden || !$('card').hidden && rec) {
        const n = Math.ceil(30 - idle), q = n <= 10 ? K.back(n) : '';
        if ($('back').textContent !== q) $('back').textContent = q;
        if (n <= 0) home()
    } else if (demo && !boardOnly && (!$('start').hidden || cyc)) {
        if (idle > 20) {
            cyc = 1;
            const b = ((idle - 20) / 12 | 0) % 2 === 0;
            if (b && $('board').hidden) Store.today().length ? openBoard() : 0;
            if (!b && $('start').hidden) show('start')
        }
    }
}
