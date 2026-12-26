"""Logo de Jess Recipes : la fleur-œuf (une fleur années 70 dont le cœur est un jaune d'œuf) sur les bandes de l'app.
Produit l'aperçu SVG et les icônes Android."""
import math, subprocess
PRUNE,BRUN,JAUNE,CIEL,BLEU,CREME='#5A2142','#7A4A2B','#EDB63E','#8FB6C0','#2F6173','#FFF6DC'
def cercle(x,y,r): return f'M{x-r:.2f} {y:.2f}a{r:.2f} {r:.2f} 0 1 1 {2*r:.2f} 0a{r:.2f} {r:.2f} 0 1 1 {-2*r:.2f} 0Z'
def ellipse(cx,cy,rx,ry,a,ox,oy):
    a=math.radians(a); dx,dy=cx-ox,cy-oy
    p=lambda u,v:(ox+(dx+u)*math.cos(a)-(dy+v)*math.sin(a), oy+(dx+u)*math.sin(a)+(dy+v)*math.cos(a))
    x0,y0=p(0,-ry); x1,y1=p(0,ry); d=math.degrees(a)
    return f'M{x0:.2f} {y0:.2f}A{rx} {ry} {d:.1f} 1 1 {x1:.2f} {y1:.2f}A{rx} {ry} {d:.1f} 1 1 {x0:.2f} {y0:.2f}Z'
def fleur(x,y,s):
    P=' '.join(ellipse(x,y-25*s,14.5*s,21*s,i*45,x,y) for i in range(8))+' '+cercle(x,y,24*s)
    return P, cercle(x,y,17*s), f'M{x-10*s:.2f} {y-3*s:.2f}a{10.5*s:.2f} {10.5*s:.2f} 0 0 1 {8*s:.2f} {-7.6*s:.2f}', 3.4*s
# Dessin en 108 x 108 (format d'Android) ; la partie visible va de 18 à 90.
BANDES=[(cercle(92,16,r),c) for r,c in ((78,BRUN),(63,JAUNE),(48,CIEL),(33,BLEU))]
F,COEUR,REFLET,TRAIT=fleur(51.5,57,.585)
fond='<rect width="108" height="108" fill="%s"/>'%PRUNE+''.join(f'<path d="{d}" fill="{c}"/>' for d,c in BANDES)
avant=f'<path d="{F}" fill="{CREME}"/><path d="{COEUR}" fill="{JAUNE}"/><path d="{REFLET}" fill="none" stroke="{CREME}" stroke-width="{TRAIT}" stroke-linecap="round"/>'
def apercu(nom,masque):
    open(nom,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72"><clipPath id="m">{masque}</clipPath><g clip-path="url(#m)">{fond}{avant}</g></svg>')
apercu('logo.svg','<rect x="18" y="18" width="72" height="72" rx="17"/>'); apercu('logo-rond.svg','<circle cx="54" cy="54" r="36"/>')
R='../app/src/main/res/drawable/'
def vec(nom,b,vb=108,dp=108,g=''):
    open(R+nom+'.xml','w').write(f'<!-- Produit par design/logo.py -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="{dp}dp" android:height="{dp}dp" android:viewportWidth="{vb}" android:viewportHeight="{vb}">{b}</vector>\n')
P=lambda d,c,x='':f'<path android:pathData="{d}" android:fillColor="{c}"{x}/>'
vec('ic_fond',P('M0 0H108V108H0Z',PRUNE)+''.join(P(d,c) for d,c in BANDES))
vec('ic_premier_plan',P(F,CREME)+P(COEUR,JAUNE)+f'<path android:pathData="{REFLET}" android:strokeColor="{CREME}" android:strokeWidth="{TRAIT}" android:strokeLineCap="round"/>')
def mono(x,y,s):  # une seule couleur : pétales séparés du cœur par un anneau vide
    p=''.join(P(ellipse(x,y-31*s,10.5*s,15*s,i*45,x,y),'#FFFFFF') for i in range(8))
    return p+P(cercle(x,y,13*s),'#FFFFFF')
vec('ic_mono',mono(54,54,.60)); vec('ic_note',mono(12,12,.24),24,24)
