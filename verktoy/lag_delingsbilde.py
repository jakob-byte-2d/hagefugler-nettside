"""Delingsbildet (og:image) for hagefugler.no: verktoy/deling.html → assets/deling.jpg (1200 × 630).

Bruk:  python3 verktoy/lag_delingsbilde.py [sti til Chrome]
Krever Playwright (pip install playwright) og Chrome eller Chromium.
Endre teksten eller kortene i deling.html, kjør skriptet, og sjekk bildet før du pusher.
"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
from PIL import Image

HER = pathlib.Path(__file__).resolve().parent
UT = HER.parent / 'assets/deling.jpg'

async def main():
    async with async_playwright() as p:
        valg = {'args': ['--allow-file-access-from-files', '--no-sandbox']}
        if len(sys.argv) > 1:
            valg['executable_path'] = sys.argv[1]
        b = await p.chromium.launch(**valg)
        side = await b.new_page(viewport={'width': 1200, 'height': 630})
        await side.goto((HER / 'deling.html').as_uri())
        await side.wait_for_timeout(800)
        png = HER / '_deling.png'
        await side.screenshot(path=str(png))
        await b.close()
    Image.open(png).convert('RGB').save(UT, 'JPEG', quality=86, optimize=True, progressive=True)
    png.unlink()
    print('ok', UT)

asyncio.run(main())
