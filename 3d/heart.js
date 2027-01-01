// Heart model. x = towards the left side, y = towards the base, z = cranial. Apex of the cavity stays at y = -3.1.
const HEART_STATES={
 normal:{name:'Normal',r:1.8,l:3.1,w:.85,fs:.36,la:1,sc:1,text:'Walls of equal thickness, a round LV that closes down in systole, and a left atrium not much wider than the aorta.'},
 mmvd:{name:'Mitral disease',r:2.3,l:3.25,w:.8,fs:.47,la:1.6,sc:1,thick:1,text:'Thick mitral leaflets that bulge into the atrium, a large left atrium and a round, strongly moving LV. Typical older small-breed dog. ACVIM stage B2 uses LA:Ao ≥1.6, LVIDDN ≥1.7 and VHS >10.5 together with a murmur of grade 3/6 or more.'},
 dcm:{name:'DCM',r:2.55,l:3.5,w:.62,fs:.13,la:1.35,sc:1,text:'Large, round LV with thin walls that barely move, and a large left atrium. Typical large-breed dog. Compare diastole with systole: the cavity hardly changes.'},
 hcm:{name:'HCM (cat)',r:1.35,l:2.7,w:1.3,fs:.5,la:1.35,sc:.5,pap:1.3,text:'Thick walls and papillary muscles with a small cavity. In cats, a diastolic wall of 6 mm or more is thick once hypertension, hyperthyroidism and dehydration are excluded. A large left atrium raises the risk of heart failure and clots.'},
 pe:{name:'Pericardial effusion',r:1.65,l:3,w:.9,fs:.36,la:.92,sc:1,eff:1,text:'A black ring around the heart, outside the myocardium. If the right atrial wall folds inwards, that is tamponade: drain it. Look for a mass at the right atrium before you drain, if the patient allows.'}};
// ECG height at a moment of the beat: R wave at 0, T wave at the end of systole, P wave before the atria contract
const ecg=f=>{f=((f%1)+1)%1;const g=(c,s)=>{const d=((f-c+.5)%1+1)%1-.5;return Math.exp(-d*d/(2*s*s))};return g(0,.011)-.16*g(.975,.008)-.24*g(.026,.009)+.27*g(.31,.045)+.13*g(.77,.022)};
const HN=['Left ventricle','Right ventricle','Left atrium','Right atrium','Aorta','Pulmonary artery','Septum','LV free wall','Papillary muscles','Mitral valve','Tricuspid valve','Aortic valve','Right ventricular wall','Atrial wall','Pericardial fluid'];
function beat(f){f=((f%1)+1)%1;const s=f<.34?ss(0,.33,f):1-ss(.36,.56,f);let m=0;if(f>.42)m=f<.54?ss(.42,.53,f):f<.72?mix(1,.45,ss(.56,.7,f)):f<.87?mix(.45,.9,ss(.76,.86,f)):.9*(1-ss(.9,.99,f));return{s,m,a:ss(.03,.08,f)*(1-ss(.29,.35,f)),f}}
function heart(st,f){const H=HEART_STATES[st],{s,m,a}=beat(f),r=H.r*(1-H.fs*s),l=H.l*(1-.3*H.fs*s),area=((H.r+H.w)**2-H.r**2)*H.l,w=Math.sqrt(area/l+r*r)-r,R=r+w,cy=-3.1+l,yA=cy+l*.72;
 const lv=ell([0,cy,0],[r,l,r]),lvo=ell([0,cy,0],[R,l+w*.8,R]),rk=1-.22*s;
 const rvc=[-R+1.55,cy+.9,.45],rv0=ell(rvc,[2.7*rk,3.35,2.55]),rvo=ell(rvc,[2.7*rk+.33,3.65,2.85]);
 const lar=1.35*H.la*(1+.07*s),lac=[.5+lar*.33,yA+.35+lar*.95,-.2-lar*.4],la=ell(lac,[lar,lar*1.05,lar*1.05]),lao=ell(lac,[lar+.17,lar*1.05+.17,lar*1.05+.17]);
 const laa=segs([curve([[lac[0]+.2,lac[1]+.1,lac[2]+lar*.5,.7],[lac[0]+.75,lac[1]+.15,lac[2]+lar+.35,.5],[lac[0]+.5,lac[1]+.1,lac[2]+lar+1.1,.3]],6)]);
 const col=H.eff?1-.3*ss(.8,1,f)*1-.3*(1-ss(0,.2,f)):1,rac=[-R+.35-.1,yA+1.55,-1],ra=ell(rac,[1.3*col,1.4,1.35]),rao=ell(rac,[1.3*col+.18,1.58,1.53]);
 const ao=segs([curve([[-.35,yA-.1,.5,.8],[-.4,yA+.55,.62,1],[-.55,4,.95,.95],[-.5,5.4,1.05,.88],[.1,6.5,.6,.85],[1,6.9,-.6,.8]],14)]);
 const px=rvc[0],pa=segs([curve([[px-1,cy+1.9,2,.8],[px-.3,cy+3.1,2.75,.85],[-.7,4.4,3,.8],[.7,5,2.5,.78],[1.5,5.1,1.2,.65],[1.6,5.1,-.2,.5]],14)]);
 // lumens, in the order in which they win
 const AO=(x,y,z)=>ao(x,y,z),PA=(x,y,z)=>Math.max(pa(x,y,z),-(ao(x,y,z)-.12)),LV=(x,y,z)=>Math.max(lv(x,y,z),y-yA),LA=(x,y,z)=>Math.max(Math.min(la(x,y,z),laa(x,y,z)),yA-y,-(ao(x,y,z)-.13)),
  RV=(x,y,z)=>Math.max(rv0(x,y,z),-lvo(x,y,z),y-yA-.1,-(ao(x,y,z)-.14)),RA=(x,y,z)=>Math.max(ra(x,y,z),yA+.1-y,-(ao(x,y,z)-.13),-(lao(x,y,z)-.05));
 const cav=(x,y,z)=>Math.min(AO(x,y,z),PA(x,y,z),LV(x,y,z),LA(x,y,z),RV(x,y,z),RA(x,y,z));
 const pk=H.pap||1,px2=r*.56,pz=r*.62,py=cy-l*.27,pr=[.5*pk*(.75+.25*r/1.8),l*.36,.45*pk*(.75+.25*r/1.8)],p1=ell([px2,py,pz],pr),p2=ell([px2,py,-pz],pr),pap=(x,y,z)=>Math.min(p1(x,y,z),p2(x,y,z));
 const mr=r*.62+.12,mc=[r*.33,-.28],tc=[rvc[0]-1.05*rk,-.45],tk=H.thick?.17:.075,bulge=H.thick?-.55*s*(1-m):0;
 const leaf=(c,hr,tr,dp,t,ex)=>(x,y,z)=>{const q=Math.hypot(x-c[0],(z-c[1])*ex),h=yA-y,ax=tr-hr,X=q-hr;let k=(X*ax+h*dp)/(ax*ax+dp*dp);k=k<0?0:k>1?1:k;return Math.hypot(X-k*ax,h-k*dp)-t*(.7+.6*k)};
 const mv={c:mc,hr:mr,tr:mix(.04,mr*.74,m),dp:mix(.8+bulge*2.1,1.3,m),t:tk,ex:.66},tv={c:tc,hr:.85,tr:mix(.04,.62,m),dp:mix(.35,.95,m),t:.06,ex:.75};
 const MV=leaf(mv.c,mv.hr,mv.tr,mv.dp,mv.t,mv.ex),TV=leaf(tv.c,tv.hr,tv.tr,tv.dp,tv.t,tv.ex);
 const avy=yA+.75,AV=(x,y,z)=>{const h=Math.abs(y-avy);if(a>.5||h>.38)return 1;const X=x+.43,Z=z-.68,q=Math.hypot(X,Z);if(q>1.05)return 1;let b=9;for(const g of[1.57,3.67,5.76]){const c=Math.cos(g),s=Math.sin(g);if(X*c+Z*s>-.05)b=Math.min(b,Math.abs(X*s-Z*c))}return b-.055};
 // chordae: thin cords from each papillary muscle to the edge of the mitral leaflets
 const chd=segs([-1,1].map(q=>[[px2,py+pr[1]*.9,q*pz,.04],[mv.c[0]+mv.tr*.25,yA-mv.dp,mv.c[1]+q*mv.tr/mv.ex*.9,.035]]));
 const lvw=(x,y,z)=>Math.max(lvo(x,y,z),y-yA-.3),out=(x,y,z)=>Math.min(lvw(x,y,z),Math.max(rvo(x,y,z),y-yA-.4),lao(x,y,z),laa(x,y,z)-.13,rao(x,y,z),ao(x,y,z)-.13,pa(x,y,z)-.12);
 const T=tid,sample=(x,y,z,h)=>{
  const o=out(x,y,z);if(o>0){const e=H.eff?1.05*cl((yA+3.5-y)/1.5):0;if(o<e){h.o=14;h.t=T.fluid;return}if(o<e+.09){h.t=T.peri;return}h.t=o>e+.09+3*cl((1.2-x-.2*y)/2.5)?T.gas:T.surround;return}
  if(MV(x,y,z)<0&&lvo(x,y,z)<0){h.o=9;h.t=T.valve;return}
  if(AO(x,y,z)<0){if(AV(x,y,z)<0){h.o=11;h.t=T.valve;return}h.o=4;h.t=T.blood;return}
  if(PA(x,y,z)<0){h.o=5;h.t=T.blood;return}
  if(LV(x,y,z)<0){if(pap(x,y,z)<0){h.o=8;h.t=T.myo;return}if(chd(x,y,z)<0){h.o=9;h.t=T.valve;return}h.o=0;h.t=T.blood;return}
  if(LA(x,y,z)<0){h.o=2;h.t=T.blood;return}
  if(RV(x,y,z)<0){if(TV(x,y,z)<0){h.o=10;h.t=T.valve;return}h.o=1;h.t=T.blood;return}
  if(RA(x,y,z)<0){h.o=3;h.t=T.blood;return}
  h.t=T.myo;if(lvw(x,y,z)<0)h.o=rvo(x,y,z)<.15&&x<.2?6:7;else if(y>yA+.1)h.o=13;else h.o=12};
 const neg=f=>(x,y,z)=>Math.max(f(x,y,z),-cav(x,y,z)),B=7;
 const solids=[
  {k:'lv',nat:'#9a3a32',n:'LV free wall',ids:[6,7,8,0],c:'#b8443e',f:(x,y,z)=>Math.min(neg(lvw)(x,y,z),Math.max(pap(x,y,z),lv(x,y,z))),b:[-4,-5,-4,4,3.2,4]},
  {k:'rv',nat:'#a34238',n:'Right ventricular wall',ids:[12,1],c:'#4d78b8',f:(x,y,z)=>Math.max(rvo(x,y,z),y-yA-.4,-lvw(x,y,z),-cav(x,y,z)),b:[-6.5,-4,-4,2,4,4.3]},
  {k:'la',nat:'#8c3a3a',n:'Left atrium',ids:[2,13],c:'#e07a6c',f:(x,y,z)=>Math.max(Math.min(lao(x,y,z),laa(x,y,z)-.13),yA+.3-y,-(ao(x,y,z)-.14),-cav(x,y,z)),b:[-2.5,.5,-4,4.2,7.4,3.5]},
  {k:'ra',nat:'#86363a',n:'Right atrium',ids:[3],c:'#6f9ad0',f:(x,y,z)=>Math.max(rao(x,y,z),yA+.4-y,-(ao(x,y,z)-.14),-(lao(x,y,z)),-cav(x,y,z)),b:[-5.6,.5,-3.2,-.3,5.5,1.2]},
  {k:'ao',nat:'#e6c6b2',n:'Aorta',ids:[4,11],c:'#d8302a',f:(x,y,z)=>Math.max(ao(x,y,z)-.13,yA+.1-y,-ao(x,y,z)-.09,y-7.3),b:[-2,1,-2,2.2,8,2.4]},
  {k:'pa',nat:'#d3c2c6',n:'Pulmonary artery',ids:[5],c:'#3c5fa8',f:(x,y,z)=>Math.max(pa(x,y,z)-.12,yA+.2-y,-pa(x,y,z)-.1,-(ao(x,y,z)-.13)),b:[-4.5,1,-1,3,6.5,4.5]}];
 const fat=(x,y,z)=>out(x,y,z)<-.14?0:Math.max(.9*Math.exp(-(((y-yA-.12)/.3)**2)),.8*Math.exp(-((Math.max(Math.abs(rvo(x,y,z)),Math.abs(lvw(x,y,z)))/.2)**2))*(y<yA?1:0));
 const k=H.sc;return{sample,solids,fat,mv,tv,yA,hr:0,now:{lv:2*r*k,w:w*k,lad:2*1.35*H.la*k,ao:1.9*k,laao:2*1.35*H.la/1.9},H}}
function heartText(f){f=((f%1)+1)%1;return f<.03||f>=.99?['End-diastole','The LV is at its largest and the mitral valve has just closed. Measure LV diameter and wall thickness here.']:f<.34?['Systole','Mitral valve closed, aortic valve open. The cavity gets smaller and the walls get thicker.']:f<.43?['End-systole','The LV is at its smallest and the atria are at their fullest. All valves are closed for a moment.']:f<.6?['Early filling','The mitral valve opens wide and blood flows passively into the LV. This is the E wave on Doppler.']:f<.76?['Mid-diastole','The leaflets drift half closed as filling slows down.']:['Atrial contraction','The atria push in the last of the blood and the leaflets open again. This is the A wave.']}
const ECHO_VIEWS=[
 {n:'Right long axis, 4 chambers',s:'4-chamber',o:[-4.9,1.5,-.1],d:[1,-.05,-.05],r:[.05,1,-.06],depth:8.8,see:['RV and RA at the top, nearest the probe','Septum as a straight, near-horizontal line','LV and LA below, mitral valve between them','Apex on the left of the screen, base on the right'],use:'First view of every scan. Judge LA size, mitral leaflets and how the LV contracts.',how:'Right side, 3rd to 5th intercostal space, where you feel the strongest beat. Marker towards the heart base. The bright line under the heart is the pericardium against the lung.'},
 {n:'Right long axis, outflow (5 chambers)',s:'Outflow',o:[-4.9,1.5,.6],d:[1,-.04,-.07],r:[.04,1,.2],depth:8.8,see:['LV opening into the aorta','Aortic valve as a thin line in diastole','Part of the LA behind the aorta'],use:'Look for a ridge under the aortic valve (subaortic stenosis), and in cats for the mitral leaflet being pulled into the outflow.',how:'From the 4-chamber view, turn the probe slightly and angle it cranially.'},
 {n:'Right short axis, papillary muscles',s:'Papillary',o:[-4.9,-1,0],d:[1,0,0],r:[0,0,1],depth:8.4,see:['Round LV: the “mushroom”','Two papillary muscles of similar size in the far wall','RV as a thin crescent at the top'],use:'Measure LV diameter, wall thickness and fractional shortening. The LV must be round: if it is oval, you are oblique.',how:'From the long axis, turn the probe 90°, then angle towards the apex.'},
 {n:'Right short axis, mitral valve',s:'Mitral',o:[-4.9,1.5,0],d:[1,0,0],r:[0,0,1],depth:8.4,see:['Leaflets opening and closing: the “fish mouth”','No papillary muscles'],use:'Check leaflet thickness and movement.',how:'From the papillary level, angle slowly towards the base.'},
 {n:'Right short axis, heart base (LA:Ao)',s:'LA : Ao',o:[-4.9,4.05,.3],d:[1,0,0],r:[0,0,1],depth:8.6,see:['Aorta in the centre with a Y: the “Mercedes sign”','LA below it','RA at the upper left, pulmonary artery on the right'],use:'Measure LA:Ao just after the aortic valve closes. About 1.5–1.6 or more means a large left atrium; the exact limit depends on the method.',how:'From the mitral level, keep angling towards the base until the aorta is round.'},
 {n:'Left apical, 4 chambers',s:'Apical',o:[-.5,-4.9,-.1],d:[.03,1,-.07],r:[1,-.03,0],depth:12.4,see:['Both ventricles at the top, atria at the bottom','Left heart on the right of the screen','Septum running vertically'],use:'Blood flows straight towards or away from the probe, so this is the view for Doppler of the mitral valve.',how:'Left side, 5th to 7th intercostal space, at the apex beat, pointing towards the base.'}];
