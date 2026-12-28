// Game rules only: no drawing, no sound, no DOM, so tools/sim.js can play thousands of games in Node.
// The world is always 900 tall and as wide as the screen ratio.
// step(dt, x, y) moves time and cursor, press() and release() are the mouse button, drain() returns what happened.
// Holding the button lures bugs to the cursor and loads the cat. Letting go makes her leap there.
(function (g) {
    function rng(s) {
        return () => {
            s |= 0;
            s = s + 0x6D2B79F5 | 0;
            let t = Math.imul(s ^ s >>> 15, 1 | s);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296
        }
    }

    const C = {
        LEN: 75,
        HEART: 8,
        CORE: 112,
        GROW: .1,
        MAXC: 5,
        R0: 74,
        R1: 205,
        LOAD: .85,
        SNAP: 2.05, SWEET: .3, CLOSE: 195, GRAB: 180,
        PULL: 330,
        SUCK: 330,
        HARD: .6,
        STEP_W: 150,
        STEP_H: 74,
        JUMP: .22,
        LAND: .2,
        FLY: .62,
        HITR: 40,
        MOB: 6,
        SHELL: 20,
        POPUP: 24,
        ZOOM: 60,
        BIN_BACK: 9,
        BIN_BUGS: 6,
        BOSS: 31,
        BOSS_HP: 3,
        BOSS_R: 84,
        BOSS_IN: 1.1,
        BOSS_AIM: 1.7,
        BOSS_V: 1150,
        BOSS_STUN: .8,
        RIDE: 4.5, REFUEL: .07, RIDE_MAX: 11,
        RIDE_V: 1700,
        QUEEN_HP: 40, QUEEN_R: 125, GULP: 1, QUEEN_MOB: 2
    };
    const near = (a, b, x, y) => Math.hypot(a - x, b - y);

    class Game {
        constructor(seed, asp) {
            const W = this.W = 900 * Math.max(1.25, Math.min(2.2, asp || 1.6)), H = this.H = 900;
            this.r = rng(seed || Date.now());
            this.t = 0;
            this.over = false;
            this.how = '';
            this.ev = [];
            this.hearts = C.HEART;
            this.score = 0;
            this.combo = 1;
            this.best = 0;
            this.catK = 0;
            this.meK = 0;
            this.pounces = 0;
            this.bugs = [];
            this.id = 0;
            this.next = .4;
            this.popN = 0;
            this.fly = [];
            this.chain = 0;
            this.bestChain = 0;
            this.trod = 0;
            this.mobT = 9;
            this.popT = C.POPUP;
            this.dmg = {win: 0, icon: 0, pop: 0, bin: 0, key: 0};
            this.held = false;
            this.queued = null;
            this.load = 0;
            this.ripe = 0;
            this.perfects = 0;
            this.robot = null;
            this.robotDone = false;
            this.queen = null;
            this.queenDone = false;
            this.cx = W / 2;
            this.cy = H * .72;
            const w = (id, x, y, w, h, hp) => ({
                k: 'win',
                id,
                x,
                y,
                w,
                h,
                hp,
                a: 0,
                va: 0,
                ta: 0,
                vx: 0,
                vy: 0,
                loose: false
            });
            this.items = [w('photo', W * .25, H * .27, 300, 236, 2), w('code', W * .24, H * .70, 330, 230, 2), w('sheet', W * .76, H * .25, 340, 226, 2), w('chat', W * .775, H * .66, 300, 330, 99)];
            for (let i = 0; i < 6; i++) this.items.push({
                k: 'icon',
                id: i,
                x: 58,
                y: 96 + i * 112,
                w: 72,
                h: 86,
                hp: 1,
                a: 0,
                va: 0,
                ta: 0,
                vx: 0,
                vy: 0,
                loose: false
            });
            this.bin = {x: W - 66, y: H - 122, down: 0};
            this.cat = {s: 'stare', t: 0, x: W * .5, y: H - 160, sx: 0, sy: 0, tx: 0, ty: 0, miss: 0, load: 0};
            // The first five bugs are slow and close together, so the first leap always pays off.
            for (let i = 0; i < 5; i++) this.add(W * .23 + Math.cos(i * 1.257) * 90, H * .6 + Math.sin(i * 1.257) * 80, 'bug', 12)
        }

        emit(e, v) {
            this.ev.push([e, v])
        }

        drain() {
            const e = this.ev;
            this.ev = [];
            return e
        }

        get size() {
            return 1 + C.GROW * (this.combo - 1)
        }

        radius(load) {
            return (C.R0 + (C.R1 - C.R0) * load) * (1 + (this.size - 1) * .5)
        }

        get zoom() {
            return this.t >= C.ZOOM
        }

        add(x, y, k, v) {
            const b = {id: ++this.id, x, y, k, v, w: this.r() * 6, a: 0};
            this.bugs.push(b);
            return b
        }

        spawn() {
            const p = this.t / C.LEN, r = this.r, W = this.W, H = this.H,
                n = this.t < 5 ? 1 : r() < .3 ? 1 : 2 + (r() * (this.zoom ? 5 : 2.4 + p * 3) | 0);
            const side = r() * 4 | 0, q = .12 + .76 * r(), x0 = side === 0 ? -30 : side === 1 ? W + 30 : W * q,
                y0 = side === 2 ? -30 : side === 3 ? H + 30 : H * q;
            for (let i = 0; i < n; i++) {
                const sh = this.t > C.SHELL && r() < .13 + .17 * p;
                this.add(x0 + (r() - .5) * 150, y0 + (r() - .5) * 150, sh ? 'shell' : 'bug', (58 + 36 * p) * (.85 + .3 * r()) * (sh ? .62 : 1))
            }
            this.next = (this.zoom ? .8 : 2.0 - .75 * p) * .85 * (.75 + .5 * r()) * (.6 + .22 * n)
        }

        mob() {
            const W = this.W, H = this.H, r = this.r, s = r() * 4 | 0, q = .2 + .6 * r(),
                x0 = s === 0 ? -90 : s === 1 ? W + 90 : W * q, y0 = s === 2 ? -90 : s === 3 ? H + 90 : H * q,
                p = this.t / C.LEN, n = 11 + (p * 13 | 0);
            for (let i = 0; i < n; i++) {
                const a = i * 2.4, d = 26 * Math.sqrt(i);
                this.add(x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, this.t > C.SHELL && i % 5 === 2 ? 'shell' : 'bug', 88 + 34 * p + 18 * r())
            }
            this.emit('mob', {x: x0, y: y0, n})
        }

        // A flying bug that hits another bug launches that one too: the chain reaction.
        fling(e, vx, vy, gen) {
            e.dead = 1;
            this.fly.push({
                x: e.x,
                y: e.y,
                k: e.k,
                vx,
                vy,
                gen,
                t: C.FLY * (1 - .1 * gen),
                a: e.a,
                va: (this.r() - .5) * 30
            });
            this.chain++;
            this.catK++
        }

        popup() {
            const W = this.W, H = this.H, r = this.r;
            let x, y, k = 0;
            do {
                x = W * (.2 + .6 * r());
                y = H * (.2 + .55 * r())
            } while (k++ < 40 && near(x, y, W / 2, H / 2) < 330);
            const o = {
                k: 'pop',
                id: this.popN++,
                x,
                y,
                w: 330,
                h: 190,
                hp: 1,
                a: 0,
                va: 0,
                ta: 0,
                vx: 0,
                vy: 0,
                loose: false,
                front: true,
                born: this.t
            };
            this.items.push(o);
            this.emit('popup', o)
        }

        aim() {
            const p = this._aim();
            p[1] = Math.max(110, Math.min(this.H - 150, p[1]));
            return p
        }

        _aim() {
            return [Math.max(110, Math.min(this.W - 110, this.cx)), Math.max(100, Math.min(this.H - 90, this.cy))]
        }

        press() {
            if (this.over) return;
            this.held = true;
            this.queued = null
        }

        release() {
            if (!this.held) return;
            this.held = false;
            const c = this.cat;
            if (this.over || c.s === 'ride') return;
            if (c.s === 'wig') this.leap(); else this.queued = this.aim()
        }

        leap(at) {
            const c = this.cat;
            c.sx = c.x;
            c.sy = c.y;
            [c.tx, c.ty] = at || this.aim();
            c.load = this.load;
            // Letting go just as the ring fills is a perfect leap.
            c.perfect = this.ripe > 0 && this.ripe <= C.SWEET;
            // Close enough counts: she corrects towards the vacuum, even while it charges.
            const b = this.robot;
            if (b && b.s !== 'ride' && near(b.x, b.y, c.tx, c.ty) < C.GRAB) {
                const lead = b.s === 'dash' ? C.JUMP : 0;
                c.tx = b.x + b.vx * lead;
                c.ty = b.y + b.vy * lead
            }
            this.load = 0;
            this.ripe = 0;
            this.queued = null;
            this.pounces++;
            this.turn('jump')
        }

        turn(s) {
            this.cat.s = s;
            this.cat.t = 0;
            this.emit('cat', s)
        }

        hurt(n, why, x, y) {
            this.hearts = Math.max(0, this.hearts - n);
            this.combo = 1;
            this.emit(why, {x, y, left: this.hearts})
        }

        pts(v) {
            v *= this.zoom ? 2 : 1;
            this.score += v;
            return v
        }

        knock(o, x, y, pw) {
            const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1;
            if (--o.hp > 0 && !(this.zoom && o.id !== 'chat')) {
                const s = dx >= 0 ? 1 : -1;
                o.va += s * (2.2 + this.r() * 1.4);
                o.ta = Math.max(-.2, Math.min(.2, o.ta + s * (.07 + this.r() * .07)));
                this.emit('tilt', o);
                return
            }
            o.loose = true;
            o.vx = dx / d * (260 + this.r() * 200) * pw;
            o.vy = -380 - this.r() * 240;
            o.va = (dx >= 0 ? 1 : -1) * (1.6 + this.r() * 3);
            this.dmg[o.k]++;
            this.emit('fall', o)
        }

        tip() {
            const b = this.bin;
            b.down = C.BIN_BACK;
            this.dmg.bin++;
            for (let i = 0; i < C.BIN_BUGS; i++) this.add(b.x - 70 - this.r() * 120, b.y - 20 - this.r() * 110, 'bug', 44 + this.r() * 14);
            this.emit('bin', b)
        }

        step(dt, x, y) {
            if (this.over) return;
            this.t += dt;
            const c = this.cat, b = this.robot, W = this.W, H = this.H;
            this.cx = Math.max(0, Math.min(W, x));
            this.cy = Math.max(0, Math.min(H, y));
            if ((this.next -= dt) <= 0 && this.bugs.length < 70 && !(b && b.s !== 'ride')) this.spawn();
            if (this.t > this.mobT) {
                this.mobT = this.t + C.MOB * (c.s === 'ride' ? .2 : b ? 1.3 : this.zoom ? .45 * C.QUEEN_MOB : 1);
                this.mob()
            }
            if (this.t > this.popT && !this.zoom && !b) {
                this.popT = this.t + 8.5;
                if (this.items.filter(o => o.front && !o.loose).length < 2) this.popup()
            }
            if (this.bin.down > 0) this.bin.down -= dt;
            const lure = c.s === 'wig', at = this.aim();
            for (const e of this.bugs) {
                const dx = W / 2 - e.x, dy = H / 2 - e.y, d = Math.hypot(dx, dy) || 1;
                let vx = dx / d * e.v, vy = dy / d * e.v;
                if (lure) {
                    const lx = at[0] - e.x, ly = at[1] - e.y, l = Math.hypot(lx, ly) || 1;
                    if (l < C.PULL) {
                        // Close to the cursor they circle it, so a swarm stays readable instead of stacking up.
                        const nest = 16 + e.id * 13 % 46, q = Math.max(-1, Math.min(1, (l - nest) / 40)),
                            s = C.SUCK * (.35 + .65 * this.load) * (e.k === 'shell' ? .6 : 1);
                        vx = lx / l * s * q - ly / l * 60;
                        vy = ly / l * s * q + lx / l * 60
                    }
                }
                e.a = Math.atan2(vy, vx);
                e.x += vx * dt;
                e.y += vy * dt;
                if (near(e.x, e.y, W / 2, H / 2) < C.CORE) {
                    e.dead = 1;
                    this.hurt(1, 'bite', e.x, e.y)
                }
            }
            for (const o of this.items) {
                if (o.loose) {
                    o.vy += 1900 * dt;
                    o.x += o.vx * dt;
                    o.y += o.vy * dt;
                    o.a += o.va * dt;
                    if (o.y > H + 420) o.gone = 1
                } else {
                    o.va += ((o.ta - o.a) * 90 - o.va * 5) * dt;
                    o.a += o.va * dt
                }
            }
            for (const f of this.fly) {
                f.t -= dt;
                f.x += f.vx * dt;
                f.y += f.vy * dt;
                f.vx *= 1 - 1.6 * dt;
                f.vy *= 1 - 1.6 * dt;
                f.a += f.va * dt;
                if (f.x < 18 || f.x > W - 18) {
                    f.vx = -f.vx * .8;
                    f.x = Math.max(18, Math.min(W - 18, f.x));
                    this.emit('bonk', f)
                }
                if (f.y < 18 || f.y > H - 60) {
                    f.vy = -f.vy * .8;
                    f.y = Math.max(18, Math.min(H - 60, f.y));
                    this.emit('bonk', f)
                }
                if (f.gen < 5) for (const e of this.bugs) if (!e.dead && near(e.x, e.y, f.x, f.y) < C.HITR) {
                    const s = Math.hypot(f.vx, f.vy) * .88 + 120,
                        a = Math.atan2(e.y - f.y, e.x - f.x) + (this.r() - .5) * .5;
                    this.fling(e, Math.cos(a) * s, Math.sin(a) * s, f.gen + 1);
                    this.emit('hit', {x: e.x, y: e.y, k: e.k, chain: this.chain, v: this.pts(30 * this.combo)})
                }
                if (f.t <= 0) this.emit('burst', f)
            }
            this.fly = this.fly.filter(f => f.t > 0);
            // Bugs crushed by a falling window.
            for (const o of this.items) if (o.loose && o.k !== 'icon') for (const e of this.bugs) if (!e.dead && Math.abs(e.x - o.x) < o.w * .42 && Math.abs(e.y - o.y) < o.h * .42) {
                this.fling(e, (this.r() - .5) * 500, 420, 3);
                this.emit('hit', {x: e.x, y: e.y, k: e.k, chain: this.chain, v: this.pts(30 * this.combo)})
            }
            if (this.chain && !this.fly.length) {
                if (this.chain > this.bestChain) this.bestChain = this.chain;
                if (this.chain > 2) this.emit('chain', {n: this.chain, x: c.x, y: c.y});
                this.chain = 0
            }
            if (!b && !this.robotDone && this.t > C.BOSS) this.boss();
            if (this.robot) this.drive(dt);
            // The cat.
            c.t += dt;
            if (c.s === 'stare') {
                if (this.queued) this.leap(this.queued); else if (this.held) this.turn('wig')
            } else if (c.s === 'wig') {
                const was = this.load;
                this.load = Math.min(1, this.load + dt / C.LOAD * (this.zoom ? 1.6 : 1));
                if (this.load >= 1) this.ripe += dt;
                if (was < 1 && this.load >= 1) this.emit('full');
                if (c.t > C.SNAP) {
                    // She cannot wait any longer.
                    this.held = false;
                    this.emit('snap');
                    this.leap()
                }
            } else if (c.s === 'jump') {
                const q = Math.min(1, c.t / C.JUMP);
                c.x = c.sx + (c.tx - c.sx) * q;
                c.y = c.sy + (c.ty - c.sy) * q;
                if (q >= 1) this.land()
            } else if (c.s === 'land' && c.t >= C.LAND) this.turn('stare');
            this.bugs = this.bugs.filter(e => !e.dead);
            this.items = this.items.filter(o => !o.gone);
            if (!this._z && this.zoom) {
                this._z = 1;
                this.combo = C.MAXC;
                this.emit('zoomies')
            }
            if (this.zoom && !this.queen && !this.robot && !this.queenDone) this.reign();
            if (this.queen) this.crawl(dt);
            if (this.over) return;
            if (this.hearts <= 0) this.end('broken'); else if (this.t >= C.LEN) this.finish()
        }

        // The upload is done: everything left on the desk is blown away.
        finish() {
            const W = this.W;
            this.score += this.hearts * 100;
            for (const e of this.bugs) {
                const a = Math.atan2(e.y - 450, e.x - W / 2);
                this.fling(e, Math.cos(a) * 900, Math.sin(a) * 900, 9)
            }
            for (const o of this.items) if (!o.loose && o.k !== 'icon') {
                o.hp = 1;
                o.id === 'chat' || this.knock(o, W / 2, 450, 2)
            }
            this.end('sent')
        }

        // The queen: loaded leaps hurt her a little, bugs flung into her hurt her a lot. Beating her ends the game early.
        reign() {
            const s = this.r() < .5 ? -1 : 1;
            this.queen = {
                x: this.W / 2 + s * (this.W / 2 + 170),
                y: 500,
                a: 0,
                hp: C.QUEEN_HP,
                side: s,
                hit: 0,
                lay: 1.2,
                vx: 0,
                vy: 0
            };
            this.emit('queen', this.queen)
        }

        strike(n, x, y) {
            const q = this.queen;
            q.hp = Math.max(0, q.hp - n);
            q.hit = .16;
            const a = Math.atan2(q.y - y, q.x - x) || 0;
            q.vx = Math.max(-420, Math.min(420, q.vx + Math.cos(a) * 14 * n));
            q.vy = Math.max(-420, Math.min(420, q.vy + Math.sin(a) * 14 * n));
            this.emit('queenHit', {x, y, n, v: this.pts(50 * n * this.combo)})
        }

        crawl(dt) {
            const q = this.queen, W = this.W, H = this.H, dx = W / 2 - q.x, dy = H / 2 - q.y,
                d = Math.hypot(dx, dy) || 1;
            q.hit = Math.max(0, q.hit - dt);
            q.a = Math.atan2(dy, dx);
            // She always means to arrive just before the upload is done.
            const v = Math.min(150, Math.max(30, (d - C.CORE - 90) / Math.max(1.5, C.LEN - 3 - this.t)));
            q.x += (dx / d * v + q.vx) * dt;
            q.y += (dy / d * v + q.vy) * dt;
            q.vx *= 1 - 3 * dt;
            q.vy *= 1 - 3 * dt;
            // She marches in, then never backs off the screen again.
            if (!q.inside) {
                q.x -= q.side * 330 * dt;
                q.inside = Math.abs(q.x - W / 2) < W / 2 - 215
            } else q.x = Math.max(200, Math.min(W - 200, q.x));
            q.y = Math.max(170, Math.min(H - 190, q.y));
            if ((q.lay -= dt) <= 0 && this.bugs.length < 70) {
                q.lay = 1;
                for (let i = 0; i < 5; i++) {
                    const a = q.a + Math.PI + (i - 2) * .55;
                    this.add(q.x + Math.cos(a) * 150, q.y + Math.sin(a) * 130, 'bug', 62 + this.r() * 24)
                }
                this.emit('lay', q)
            }
            for (const f of this.fly) if (!f.stung && near(f.x, f.y, q.x, q.y) < C.QUEEN_R) {
                f.stung = 1;
                f.vx = -f.vx * .7;
                f.vy = -f.vy * .7;
                this.strike(1, f.x, f.y)
            }
            if (d < C.CORE + 90) {
                q.vx = -dx / d * 1000;
                q.vy = -dy / d * 1000;
                this.hurt(C.GULP, 'gulp', W / 2, H / 2)
            }
            if (q.hp <= 0) {
                const left = Math.max(0, C.LEN - this.t);
                this.queen = null;
                this.queenDone = true;
                this.emit('queenDown', {x: q.x, y: q.y, v: this.pts(20000 + (left * 200 | 0) * 10)});
                if (this.hearts > 0) this.finish()
            }
        }

        // The robot vacuum: it lines up with the report, then charges. Three loaded leaps flip it.
        boss() {
            for (const o of this.items) if (o.front && !o.loose) this.knock(o, this.W / 2, this.H / 2, 1);
            const s = this.r() < .5 ? -1 : 1;
            this.robot = {
                s: 'in',
                t: 0,
                hp: C.BOSS_HP,
                x: this.W / 2 + s * (this.W / 2 + 120),
                y: 230,
                side: s,
                a: 0,
                vx: 0,
                vy: 0,
                hit: 0,
                runs: 0
            };
            this.emit('boss', this.robot)
        }

        drive(dt) {
            const b = this.robot, W = this.W, H = this.H, set = s => {
                b.s = s;
                b.t = 0;
                this.emit('robot', s)
            };
            b.t += dt;
            b.hit = Math.max(0, b.hit - dt);
            if (b.s === 'in') {
                const x = W / 2 + b.side * (W / 2 - 190);
                b.x += (x - b.x) * Math.min(1, dt * 5);
                b.a = Math.atan2(H / 2 - b.y, W / 2 - b.x);
                if (b.t > C.BOSS_IN) set('aim')
            } else if (b.s === 'aim') {
                b.a = Math.atan2(H / 2 - b.y, W / 2 - b.x);
                if (b.t > C.BOSS_AIM - .2 * b.runs) {
                    b.vx = Math.cos(b.a) * C.BOSS_V;
                    b.vy = Math.sin(b.a) * C.BOSS_V;
                    b.bit = 0;
                    b.runs = Math.min(3, b.runs + 1);
                    set('dash')
                }
            } else if (b.s === 'dash') {
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                if (!b.bit && near(b.x, b.y, W / 2, H / 2) < 130) {
                    b.bit = 1;
                    this.hurt(1, 'crash', W / 2, H / 2)
                }
                const out = b.x < 120 || b.x > W - 120 || b.y < 120 || b.y > H - 170;
                if (out && b.t > .25) {
                    b.x = Math.max(120, Math.min(W - 120, b.x));
                    b.y = Math.max(120, Math.min(H - 170, b.y));
                    set('stun')
                }
            } else if (b.s === 'stun') {
                b.x = Math.max(120, Math.min(W - 120, b.x + b.vx * dt));
                b.y = Math.max(120, Math.min(H - 170, b.y + b.vy * dt));
                b.vx *= 1 - Math.min(1, 6 * dt);
                b.vy *= 1 - Math.min(1, 6 * dt);
                if (b.t > C.BOSS_STUN) set('aim')
            } else if (b.s === 'ride') {
                const dx = Math.max(110, Math.min(W - 110, this.cx)) - b.x,
                    dy = Math.max(170, Math.min(H - 130, this.cy)) - b.y, d = Math.hypot(dx, dy),
                    v = Math.min(C.RIDE_V, d * 9), c = this.cat;
                if (d > 4) {
                    b.x += dx / d * v * dt;
                    b.y += dy / d * v * dt;
                    b.a = Math.atan2(dy, dx)
                }
                c.x = b.x;
                c.y = b.y - 30;
                for (const e of this.bugs) if (!e.dead && near(e.x, e.y, b.x, b.y) < C.BOSS_R + 34) {
                    const a = Math.atan2(e.y - b.y, e.x - b.x);
                    this.fling(e, Math.cos(a) * 900, Math.sin(a) * 900, 2);
                    b.fuel = Math.min(C.RIDE, b.fuel + C.REFUEL);
                    this.emit('hit', {x: e.x, y: e.y, k: e.k, chain: this.chain, v: this.pts(60 * this.combo)})
                }
                for (const o of this.items) if (!o.loose && Math.abs(o.x - b.x) < o.w / 2 + 30 && Math.abs(o.y - b.y) < o.h / 2 + 30 && !(o.bump > this.t)) {
                    o.bump = this.t + .5;
                    this.knock(o, b.x, b.y, 1.6)
                }
                b.fuel -= dt;
                if (b.fuel <= 0 || b.t > C.RIDE_MAX) {
                    this.robot = null;
                    this.robotDone = true;
                    this.held = false;
                    this.queued = null;
                    c.load = 1;
                    c.y = Math.min(H - 150, b.y);
                    this.emit('robotEnd', {x: b.x, y: b.y});
                    this.land(true)
                }
            }
            // It gives up when the final rush starts.
            if (this.robot && b.s !== 'ride' && this.t > C.ZOOM - 2) {
                this.robot = null;
                this.robotDone = true;
                this.emit('robotEnd', {x: b.x, y: b.y})
            }
        }

        end(h) {
            this.over = true;
            this.how = h;
            this.emit('end', h)
        }

        land(free) {
            const c = this.cat, load = c.load, R = this.radius(load) * (c.perfect ? 1.15 : 1), size = .8 + .6 * load + (this.size - 1),
                b = this.robot;
            let n = 0, saved = 0;
            for (const e of this.bugs) if (!e.dead && near(e.x, e.y, c.x, c.y) < R + 16) {
                if (e.k === 'shell' && load < C.HARD) {
                    this.emit('clank', e);
                    continue
                }
                n++;
                if (near(e.x, e.y, this.W / 2, this.H / 2) < C.CLOSE) saved++;
                const a = Math.atan2(e.y - c.y, e.x - c.x) + (this.r() - .5) * .5,
                    s = (700 + this.r() * 420) * (.75 + .35 * size);
                this.fling(e, Math.cos(a) * s, Math.sin(a) * s, 0)
            }
            let robot = false;
            if (b && b.s !== 'ride' && near(b.x, b.y, c.x, c.y) < R + C.BOSS_R * .7) {
                robot = true;
                if (load < C.HARD) this.emit('weak', b); else {
                    const counter = b.s === 'dash';
                    const a = Math.atan2(b.y - c.y, b.x - c.x) || 0;
                    b.hp = Math.max(0, b.hp - (counter ? 2 : 1));
                    b.hit = .35;
                    b.vx = Math.cos(a) * 1300;
                    b.vy = Math.sin(a) * 1300;
                    b.s = 'stun';
                    b.t = 0;
                    this.emit('robotHit', {x: b.x, y: b.y, left: b.hp, counter, v: this.pts((counter ? 4000 : 1500) * this.combo)})
                }
            }
            if (this.queen && near(this.queen.x, this.queen.y, c.x, c.y) < R + C.QUEEN_R * .6) {
                robot = true;
                if (load < C.HARD) this.emit('clank', this.queen); else this.strike(5, c.x, c.y)
            }
            if (!free && Math.abs(c.x - this.W / 2) < C.STEP_W && Math.abs(c.y - this.H / 2) < C.STEP_H) {
                this.trod++;
                this.hurt(1, 'trod', c.x, c.y)
            }
            // Shock wave: surviving bugs and windows are pushed away.
            const big = R * 2.6;
            for (const e of this.bugs) if (!e.dead) {
                const d = near(e.x, e.y, c.x, c.y);
                if (d < big) {
                    const q = (1 - d / big) * 110 * size;
                    e.x += (e.x - c.x) / d * q;
                    e.y += (e.y - c.y) / d * q
                }
            }
            for (const o of this.items) if (!o.loose) {
                const dx = Math.max(0, Math.abs(c.x - o.x) - o.w / 2), dy = Math.max(0, Math.abs(c.y - o.y) - o.h / 2),
                    d = Math.hypot(dx, dy);
                if (load > .5 && d < R * (o.k === 'win' ? .5 : .75) || o.front && d < R * .6) this.knock(o, c.x, c.y, this.zoom ? 1.9 : 1.3); else if (d < big) o.va += (o.x > c.x ? 1 : -1) * 2.6 * (1 - d / big) * size
            }
            if (this.bin.down <= 0 && near(this.bin.x, this.bin.y, c.x, c.y) < R * .95) this.tip();
            if (n) {
                c.miss = 0;
                this.best = Math.max(this.best, n);
                this.meK = this.best;
                if (n > 3) this.combo = Math.min(C.MAXC, this.combo + 1);
                this.emit('pounce', {
                    n,
                    combo: this.combo,
                    x: c.x,
                    y: c.y,
                    v: this.pts(20 * n * Math.min(15, n) * this.combo * (c.perfect ? 1.5 : 1)),
                    size,
                    R,
                    load,
                    perfect: c.perfect
                });
                if (c.perfect) this.perfects++;
                if (saved) this.emit('close', {n: saved, x: c.x, y: c.y, v: this.pts(150 * saved * this.combo)})
            } else if (!robot) {
                c.miss++;
                this.combo = 1;
                this.emit('miss', {x: c.x, y: c.y, size, R})
            }
            if (b && b.hp <= 0 && b.s !== 'ride') {
                b.s = 'ride';
                b.fuel = C.RIDE;
                this.rode = true;
                b.t = 0;
                this.combo = C.MAXC;
                this.load = 0;
                this.held = false;
                this.queued = null;
                this.mobT = this.t + .3;
                this.turn('ride');
                this.emit('ride', b)
            } else this.turn('land')
        }
    }

    g.DeskCat = Game;
    g.DESK = C;
})(typeof globalThis !== 'undefined' ? globalThis : window);
