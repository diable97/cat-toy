"""Keep only the characters the game shows. Needs fontTools.

Usage: python tools/subset_fonts.py <folder with the full .ttf files>
"""
import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
text = ''.join(p.read_text('utf8') for p in sorted((root / 'src').iterdir()) if p.suffix in ('.js', '.html'))
wanted = {c for c in text if c.isprintable()} | {chr(i) for i in range(32, 127)}
out = root / 'assets/fonts'
for name in ('Jua-Regular', 'GowunDodum-Regular'):
    have = TTFont(source / f'{name}.ttf').getBestCmap()
    missing = sorted(c for c in wanted if ord(c) not in have)
    print(name, 'missing:', ' '.join(missing) or 'none')
    subset.main([str(source / f'{name}.ttf'), '--text=' + ''.join(sorted(wanted)), '--flavor=woff',
                 '--layout-features=*', f'--output-file={out / (name + ".woff")}'])
(out / 'characters.txt').write_text(''.join(sorted(wanted)), 'utf8')
