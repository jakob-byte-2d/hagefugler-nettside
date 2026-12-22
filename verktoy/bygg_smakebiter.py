"""Smakebitene på hagefugler.no fra Fuglekort-builder.

Bruk:  python3 verktoy/bygg_smakebiter.py <sti til Fuglekort-builder/ut/bgm>

Bygg Fuglekort-builder først (python3 bygg.py --uten-pdf), så ut/bgm/ har de ferske
BoardGamesMaker-filene (822 × 1122 px). Skriptet lager, for hvert kort i assets/cards.json:
  - assets/<nr>_<Navn>-photos.webp  (751 × 1051: BGM-fila beskåret 35 px på hver side, kvalitet 90)
  - assets/thumbs/<nr>_<Navn>-photos.webp  (180 × 252, kvalitet 82)
og assets/bildekreditering.webp fra 000?_Bildekreditering.png (uendret størrelse, kvalitet 92).
Kreditten finnes etter navn, ikke nummer: forklaringskortene har byttet nummer før
(fra desember 2026 er den 000b, og 000c er QR-kortet til appen).

Etterpå: oppdater fotokrediteringen under «Kilder og fotografer» i index.html hvis fotografen
eller lisensen er ny (se bilder_foto_ny/kreditering.csv i Fuglekort-builder).
"""
import json, pathlib, sys
from PIL import Image

ROT = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) != 2:
    sys.exit(__doc__)
BGM = pathlib.Path(sys.argv[1])

kort = json.loads((ROT / 'assets/cards.json').read_text(encoding='utf-8'))
for k in kort:
    sti = k['variants']['photos']                      # assets/001_Kjottmeis-photos.webp
    stamme = pathlib.Path(sti).name.removesuffix('-photos.webp')
    kilde = BGM / f'{stamme}.png'
    bilde = Image.open(kilde).convert('RGB')
    if bilde.size != (822, 1122):
        sys.exit(f'{kilde}: ventet 822 × 1122, fikk {bilde.size}')
    smakebit = bilde.crop((35, 35, 786, 1086))
    smakebit.save(ROT / sti, 'WEBP', quality=90, method=6)
    smakebit.resize((180, 252), Image.LANCZOS).save(ROT / 'assets/thumbs' / pathlib.Path(sti).name, 'WEBP', quality=82, method=6)
    print('ok', sti)

kreditt = sorted(BGM.glob('000*_Bildekreditering.png'))
if len(kreditt) != 1:
    sys.exit(f'Fant {len(kreditt)} filer som heter 000*_Bildekreditering.png i {BGM}, ventet 1')
Image.open(kreditt[0]).convert('RGB').save(ROT / 'assets/bildekreditering.webp', 'WEBP', quality=92, method=6)
print('ok assets/bildekreditering.webp fra', kreditt[0].name)
