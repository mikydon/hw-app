# A number to show in the Showcase (2.0.0): a small wooden frame with a brass plate that leans on its stand, from photos of desk award plaques.
#   plaque.py x → r/pf_plate.png   190 × 170 units like the goods of the Shop, its foot 24 units above the lower edge; the plate for the number = 100 × 66 around (87, 73)
import sys; sys.argv=[sys.argv[0],'none','x']; exec(open(__file__.replace('plaque.py','shop.py')).read().split("if kind=='chest'")[0])
st=stage(190,170,24,8); wd=mat('wd','#7b4c28',.6); w2=mat('w2','#94602f',.55); br=mat('br','#e2b552',.32,metal=.55); b2=mat('b2','#b98832',.4,metal=.5); y=-.2
E0=bpy.data.objects.new('lean',None); link(E0); E0.location=(0,y,.02); E0.rotation_euler=(math.radians(-7),0,0)
def p(o): o.parent=E0; return o
X,Z=.31,.235
p(box((0,.012,Z),(2*X-.02,.03,2*Z-.02),wd,.006))
for c,s in(((0,-.012,.03),(2*X+.02,.05,.06)),((0,-.012,2*Z-.03),(2*X+.02,.05,.06)),((-X+.02,-.012,Z),(.06,.046,2*Z-.13)),((X-.02,-.012,Z),(.06,.046,2*Z-.13))): p(box(c,s,w2,.014))
p(box((0,-.012,Z),(2*X-.09,.016,2*Z-.12),b2,.004)); p(box((0,-.022,Z),(2*X-.115,.012,2*Z-.145),br,.005))
box((0,y+.02,.012),(2*X+.1,.17,.024),wd,.008)
shoot(st,'pf_plate',.2)
