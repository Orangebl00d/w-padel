"""Build the website as one portable HTML file and export its source."""
from pathlib import Path
from base64 import b64encode
from zipfile import ZipFile, ZIP_DEFLATED

root=Path(__file__).resolve().parent
files=root/'assets'
out=root/'build'
out.mkdir(exist_ok=True)
html=(root/'index.html').read_text()
css=(root/'style.css').read_text()
license_text=(files/'Anton-OFL.txt').read_text()
js=(root/'main.js').read_text()
html=html.replace('<link rel="stylesheet" href="style.css">',f'<style>\n/*{license_text}*/\n{css}\n</style>')
html=html.replace('<script src="main.js"></script>',f'<script>\n{js}\n</script>')
types={'.jpg':'image/jpeg','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'}
used_assets=[files/'Anton-OFL.txt']
for path in sorted(files.iterdir()):
    if path.suffix in types and 'assets/'+path.name in html:
        used_assets.append(path)
        url='data:'+types[path.suffix]+';base64,'+b64encode(path.read_bytes()).decode()
        html=html.replace('assets/'+path.name,url)
assert not any(s in html.lower() for s in ['padel irl','padel-irl','win padel','assets/','/users/'])
assert css.count('{')==css.count('}')
(out/'index.html').write_text(html)
with ZipFile(out/'W Padel source.zip','w',compression=ZIP_DEFLATED) as z:
    for f in [root/n for n in ['index.html','main.js','style.css','build.py','.gitignore','app_structure_llm.txt']]+used_assets:
        z.write(f,Path('W Padel')/f.relative_to(root))
