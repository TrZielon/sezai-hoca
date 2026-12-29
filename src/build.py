import base64,re
from urllib.parse import quote
F='node_modules/@fontsource-variable/'
U={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD','latin-ext':'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+20A0-20AB'}
ff=''
for fam,n,w in(('Gabarito Variable','gabarito','400 900'),('Figtree Variable','figtree','300 900')):
  for s,u in U.items():
    b=base64.b64encode(open(f'{F}{n}/files/{n}-{s}-wght-normal.woff2','rb').read()).decode()
    ff+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2');unicode-range:{u}}}\n"
logo='<symbol id="logo" viewBox="5 5 54 54"><path d="M18 27h28v10H18z" fill="#FFC531"/><path d="M56 6V16.5H33A14 10.5 0 0 0 19 27V37H8V26A20 20 0 0 1 28 6zM8 58V47.5H31A14 10.5 0 0 0 45 37V27H56V38A20 20 0 0 1 36 58z" fill="currentColor"/></symbol>'
fav="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#0B3A42'/><g transform='translate(8 8) scale(.75)'><path d='M18 27h28v10H18z' fill='#FFC531'/><path d='M56 6V16.5H33A14 10.5 0 0 0 19 27V37H8V26A20 20 0 0 1 28 6zM8 58V47.5H31A14 10.5 0 0 0 45 37V27H56V38A20 20 0 0 1 36 58z' fill='#fff'/></g></svg>"
sy=open('symbols.txt').read()
h=f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sezai Hoca, online BUEPT hazırlık</title>
<meta name="description" content="Sezai Bezirci ile online BUEPT hazırlığı. Ders öncesi denemeler, hocadan geri bildirim ve gelişimini gösteren öğrenci paneli.">
<meta name="theme-color" content="#CBECE7">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,{quote(fav)}">
<script>(function(){{var t;try{{t=localStorage.getItem('sezai-hoca-tema')}}catch(e){{}}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}})()</script>
<style>
{open('style.css').read()}
{ff}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">{logo}{sy}</svg>
{open('body.html').read()}
<script>
{open('app.js').read()}</script>
</body>
</html>'''
open('index.html','w').write(h);print(len(h)//1024,'KB',re.findall(r'(?i)ielts|yds\b|yökdil|istanbul|kübra|\[foto',h))
