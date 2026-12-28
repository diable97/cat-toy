// Bots play many games so difficulty can be tuned without guessing.
// Usage: node tools/sim.js [games per bot]
require('../src/core.js');
const games = +process.argv[2] || 200;

// Hands are slow, late and shaky. `want` says how many bugs a player waits for before letting go.
function play(seed, {speed, late, shake, want, load, boss, still}) {
    const g = new DeskCat(seed, 1.6);
    let x = g.W / 2, y = 600, s = seed * 7919, rest = 0;
    const plans = [], rnd = () => (s = s * 16807 % 2147483647) / 2147483647 - .5;
    const best = () => {
        const b = g.robot;
        if (b && b.s !== 'ride' && boss) return {x: b.x, y: b.y, n: 99};
        let top = null, most = 0;
        for (const e of g.bugs) {
            if (e.x < 60 || e.x > g.W - 60 || e.y < 60 || e.y > g.H - 80) continue;
            if (Math.abs(e.x - g.W / 2) < 175 && Math.abs(e.y - 450) < 100) continue;
            let n = 0;
            for (const o of g.bugs) if (Math.hypot(o.x - e.x, o.y - e.y) < 200) n++;
            if (g.queen && boss && Math.hypot(e.x - g.queen.x, e.y - g.queen.y) < 330) n += 6;
            const urgent = Math.max(0, 330 - Math.hypot(e.x - g.W / 2, e.y - 450)) / 60;
            if (n + urgent > most) {
                most = n + urgent;
                top = {x: e.x, y: e.y, n}
            }
        }
        return top
    };
    while (!g.over) {
        plans.push(still ? null : best());
        const t = plans.length > late ? plans.shift() : null;
        if (t) {
            const d = Math.hypot(t.x - x, t.y - y), m = Math.min(d, speed / 60);
            if (d > 1) {
                x += (t.x - x) / d * m;
                y += (t.y - y) / d * m
            }
            rest -= 1 / 60;
            const here = Math.hypot(t.x - x, t.y - y) < 90;
            if (!g.held && here && rest <= 0) g.press();
            const close = g.bugs.filter(e => Math.hypot(e.x - x, e.y - y) < g.radius(g.load)).length;
            if (g.held && (t.n === 99 ? g.load > .7 : g.load > load && (close >= want || g.load >= 1))) {
                g.release();
                rest = .12 + .15 * (rnd() + .5)
            }
        }
        g.step(1 / 60, x + rnd() * shake, y + rnd() * shake);
        g.drain()
    }
    return g
}

const bots = {
    'does nothing': {speed: 0, late: 0, shake: 0, still: true},
    'only taps': {speed: 1300, late: 20, shake: 50, want: 1, load: 0, boss: false},
    'first timer': {speed: 1300, late: 20, shake: 50, want: 4, load: .4, boss: true},
    'practised': {speed: 2300, late: 12, shake: 25, want: 7, load: .6, boss: true}
};
for (const [name, bot] of Object.entries(bots)) {
    const all = Array.from({length: games}, (_, i) => play(i + 1, bot));
    const mid = (f) => all.map(f).sort((a, b) => a - b)[games >> 1],
        part = (f) => Math.round(all.filter(f).length / games * 100) + '%';
    console.log(name.padEnd(13), 'score', String(mid(g => g.score)).padStart(7), '| finished', part(g => g.how === 'sent').padStart(4),
        '| rode', part(g => g.robotDone && g.rode).padStart(4), '| queen', part(g => g.queenDone).padStart(4), '| time', mid(g => g.t).toFixed(0), '| hearts', mid(g => g.hearts), '| bugs', mid(g => g.catK),
        '| best leap', mid(g => g.best), '| chain', mid(g => g.bestChain), '| leaps', mid(g => g.pounces), '| trod', mid(g => g.trod), '| perfect', mid(g => g.perfects))
}
