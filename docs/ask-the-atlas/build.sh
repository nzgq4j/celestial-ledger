#!/bin/sh
# Puts the two typefaces into src.html and writes sample.html, the page that is published.
cd "$(dirname "$0")" && F=../../celestial-atlas/node_modules/@fontsource python3 - <<'P'
import base64,os
s=open('src.html').read()
for k,f in(('__COR__','cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2'),('__WORK__','work-sans/files/work-sans-latin-700-normal.woff2')):
    s=s.replace(k,base64.b64encode(open(os.environ['F']+'/'+f,'rb').read()).decode())
open('sample.html','w').write(s)
P
