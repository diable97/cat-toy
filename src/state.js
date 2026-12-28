// Shared view state. All files are joined into one scope by tools/build.mjs.
const $ = i => document.getElementById(i), CV = $('c');
let X = CV.getContext('2d', {alpha: false}), D, S, OX, OY, VW, VH, g = null, px = 0, py = 0, last = 0, T = 0,
    cd = 0, cdv = 0, shake = 0, big = 1, punch = 0, rings = [], cracks = [], flash = 0, pops = [], puff = [],
    decal = [], hint = '', hT = 0, seen = {}, ni = 0, nt = 0, ang = 0, chat = [], chatD = 1, bar = 0,
    wall = null, W = 1440, clickT = 0;
let demo = true;
const size = () => {
    if (!VW) demo = true;
    D = Math.min(2, devicePixelRatio || 1);
    VW = innerWidth;
    VH = innerHeight;
    D = Math.min(D, Math.max(1, Math.sqrt(2.6e6 / (VW * VH))));
    CV.width = VW * D;
    CV.height = VH * D;
    const a = Math.max(1.25, Math.min(2.2, VW / VH));
    W = g && !demo ? g.W : 900 * a;
    S = Math.min(VW / W, VH / 900);
    OX = (VW - W * S) / 2;
    OY = (VH - 900 * S) / 2;
    wall = null;
    cache = {};
    const z = Math.max(.9, Math.min(2, 1.55 * S)), w = Math.ceil(27 * z), h = Math.ceil(37 * z);
    document.documentElement.style.setProperty('--cur', 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="-3 -3 27 37"><path d="M0 0V27L7 21L12 32L17 30L12 19H21Z" fill="#fff" stroke="#1d262b" stroke-width="3.2" stroke-linejoin="round"/></svg>') + '") ' + Math.round(3 * z) + ' ' + Math.round(3 * z) + ', default')
};
let cache = {};
let A = null, mg;
const au = () => {
    if (!A) try {
        A = new (window.AudioContext || window.webkitAudioContext)();
        mg = A.createGain();
        mg.gain.value = .8;
        mg.connect(A.destination)
    } catch (e) {
    }
    A && A.resume && A.resume()
};
