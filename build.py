#!/usr/bin/env python3
"""Puts src/sim.js and src/music.js into src/template.html and writes index.html."""
from pathlib import Path
root = Path(__file__).resolve().parent
page = (root/'src/template.html').read_text(encoding='utf-8')
assert page.count('/*SIM*/') == 1
assert page.count('/*MUSIC*/') == 1
for mark, name in (('/*SIM*/', 'src/sim.js'), ('/*MUSIC*/', 'src/music.js')):
    page = page.replace(mark, (root/name).read_text(encoding='utf-8'))
(root/'index.html').write_text(page, encoding='utf-8', newline='\n')
print('wrote index.html')
