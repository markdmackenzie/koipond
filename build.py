#!/usr/bin/env python3
"""Puts src/sim.js into src/template.html and writes index.html."""
from pathlib import Path
root = Path(__file__).resolve().parent
page = (root/'src/template.html').read_text(encoding='utf-8')
assert page.count('/*SIM*/') == 1
(root/'index.html').write_text(page.replace('/*SIM*/', (root/'src/sim.js').read_text(encoding='utf-8')), encoding='utf-8', newline='\n')
print('wrote index.html')
