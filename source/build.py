from pathlib import Path
root=Path(__file__).parent
html=(root/'index.html').read_text(encoding='utf-8')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(root/'style.css').read_text(encoding='utf-8')+'\n</style>')
for name in ('maps.js','settings.js','products.js','engine.js','scene.js','progression.js','tutorial.js','app.js'):
    html=html.replace(f'<script src="{name}"></script>', '<script>\n'+(root/name).read_text(encoding='utf-8')+'\n</script>')
(root.parent/'BoxFlow-v1.0.0.html').write_text(html, encoding='utf-8')
