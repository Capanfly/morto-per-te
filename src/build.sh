#!/bin/sh
# Unisce tutto in un solo file: index.html
cd "$(dirname "$0")" && python3 -I -c "
s=open('index.html').read()
for f in('app.js','engine.js','items.js','scheda.js','worlds.js','online.js','duo.js','net.js','imp.js','music.js','game.js'):
    t='<script src=\"%s\"></script>'%f; assert s.count(t)==1
    s=s.replace(t,'<script>\n'+open(f).read()+'</script>')
open('../index.html','w').write(s)"
