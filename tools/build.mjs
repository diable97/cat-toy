// Inlines every source file into one offline HTML page.
// Usage: node tools/build.mjs [public URL for the QR code] [output folder]
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');
const publicUrl = process.argv[2] ?? '', out = process.argv[3] ?? 'dist';
const photo = 'data:image/jpeg;base64,' + readFileSync(root + 'assets/nara.jpg').toString('base64');

// Function replacements keep "$" in the sources from being read as a pattern.
const fill = (text, parts) => Object.entries(parts).reduce((out, [key, value]) => {
    if (!out.includes(`/*${key}*/`)) throw new Error(`Placeholder ${key} is missing`);
    return out.replace(`/*${key}*/`, () => value);
}, text);

// Fonts travel inside the page, so the booth needs no Wi-Fi. See tools/subset_fonts.py.
const fonts = [['Jua', 'Jua-Regular'], ['Gowun Dodum', 'GowunDodum-Regular']].map(([family, file]) => {
    const data = readFileSync(`${root}assets/fonts/${file}.woff`).toString('base64');
    return `@font-face{font-family:"${family}";src:url(data:font/woff;base64,${data}) format("woff")}`;
}).join('\n');

// Load order. Everything shares one block scope, so nothing leaks to window.
const files = ['core', 'qr', 'text', 'state', 'audio', 'draw', 'cat-art', 'scene', 'effects', 'booth', 'main'];
const code = fill(files.map((name) => read(`src/${name}.js`)).join('\n'), {PUB: publicUrl, PHOTO: photo});
const page = fill(read('src/page.html'), {CSS: fill(read('src/style.css'), {FONTS: fonts}), CODE: `{\n${code}}\n`});
mkdirSync(root + out, {recursive: true});
writeFileSync(`${root}${out}/index.html`, page);
console.log(`${out}/index.html ${Math.round(page.length / 1024)} KB`);
