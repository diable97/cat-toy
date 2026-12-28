// Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/core.js');
require('../src/qr.js');

// A simple player: go to the nearest bug, hold until `load`, let go.
const play = (seed, aim, load = 0.8) => {
    const game = new DeskCat(seed, 1.6);
    const log = [];
    for (let i = 0; i < 90 * 60 && !game.over; i++) {
        const [x, y] = aim(game);
        if (load && !game.held) game.press(); else if (game.load >= load) game.release();
        game.step(1 / 60, x, y);
        log.push(...game.drain());
    }
    return {game, log};
};
const chaseBugs = (game) => {
    if (game.robot && game.robot.s !== 'ride') return [game.robot.x, game.robot.y];
    const bug = game.bugs.find((b) => Math.hypot(b.x - game.W / 2, b.y - 450) > 200);
    return bug ? [bug.x, bug.y] : [game.W / 2, 700];
};

test('the same seed gives the same game', () => {
    assert.equal(play(7, chaseBugs).game.score, play(7, chaseBugs).game.score);
});
test('a game always ends within 75 seconds', () => {
    for (let seed = 1; seed <= 20; seed++) {
        const {game} = play(seed, chaseBugs);
        assert.equal(game.over, true);
        assert.ok(game.t <= DESK.LEN + 0.1);
    }
});
test('doing nothing loses the file', () => {
    assert.equal(play(3, (game) => [game.W / 2, 850], 0).game.how, 'broken');
});
test('the cat never leaves the desk when she lands', () => {
    const {game, log} = play(11, () => [99999, 99999]);
    for (const [name, at] of log) {
        if (name !== 'pounce' && name !== 'miss') continue;
        assert.ok(at.x <= game.W && at.y <= game.H);
    }
});
test('one pounce on a swarm starts a chain', () => {
    const {game} = play(5, chaseBugs);
    assert.ok(game.bestChain > 1);
});
test('holding pulls bugs in, letting go sends the cat', () => {
    const game = new DeskCat(1, 1.6);
    const spot = [game.W * 0.23, 540];
    const spread = () => Math.max(...game.bugs.slice(0, 5).map((b) => Math.hypot(b.x - spot[0], b.y - spot[1])));
    const before = spread();
    game.press();
    for (let i = 0; i < 50; i++) game.step(1 / 60, ...spot);
    assert.ok(spread() < before);
    game.release();
    for (let i = 0; i < 20; i++) game.step(1 / 60, ...spot);
    assert.equal(game.best, 5);
});
test('landing on the report costs a page', () => {
    const game = new DeskCat(1, 1.6);
    game.press();
    game.step(1 / 60, game.W / 2, 450);
    game.release();
    for (let i = 0; i < 20; i++) game.step(1 / 60, game.W / 2, 450);
    assert.equal(game.hearts, DESK.HEART - 1);
});
test('three loaded leaps flip the vacuum and she rides it', () => {
    const {game, log} = play(2, chaseBugs);
    const hits = log.filter(([name]) => name === 'robotHit').map(([, hit]) => hit);
    assert.ok(hits.length === 3 || hits.some((hit) => hit.counter));
    assert.equal(game.rode, true);
});
test('bugs flung into the queen hurt her, and beating her ends the game', () => {
    const {game, log} = play(4, (g) => {
        const near = g.queen && g.bugs.find((b) => Math.hypot(b.x - g.queen.x, b.y - g.queen.y) < 330);
        return near ? [near.x, near.y] : chaseBugs(g);
    });
    assert.ok(log.some(([name, hit]) => name === 'queenHit' && hit.n === 1));
    assert.equal(game.queenDone, true);
    assert.equal(game.how, 'sent');
    assert.ok(game.t < DESK.LEN);
});
test('letting go right when the ring fills is perfect, waiting on is not', () => {
    const leap = (extra) => {
        const game = new DeskCat(1, 1.6);
        game.press();
        while (game.load < 1) game.step(1 / 60, game.W * 0.23, 540);
        for (let i = 0; i < extra; i++) game.step(1 / 60, game.W * 0.23, 540);
        game.release();
        return game.cat.perfect;
    };
    assert.equal(leap(5), true);
    assert.equal(leap(40), false);
});
test('QR size follows the text length', () => {
    assert.equal(QR('a').length, 21);
    assert.equal(QR('x'.repeat(100)).length, 41);
    assert.throws(() => QR('x'.repeat(400)));
});
test('the bundled fonts cover every character on screen', () => {
    const {readFileSync} = require('node:fs');
    const have = new Set(readFileSync('assets/fonts/characters.txt', 'utf8'));
    for (const file of ['text', 'booth', 'scene']) {
        const used = readFileSync(`src/${file}.js`, 'utf8').replace(/\s/g, '');
        assert.deepEqual([...new Set(used)].filter((char) => !have.has(char)), []);
    }
});
test('no text key is written twice', () => {
    const {readFileSync} = require('node:fs');
    const keys = [...readFileSync('src/text.js', 'utf8').matchAll(/^ {4}(\w+):/gm)].map((match) => match[1]);
    assert.equal(new Set(keys).size, keys.length);
});
