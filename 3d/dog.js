// Whole dog, about 15 kg, in cm. x = the dog's left, y = cranial, z = ventral.
const PR=[[27,-3,4,4],[24,-1.6,6.6,5],[20,-.9,8,6.4],[14,.2,9.2,7.9],[8,.5,9.4,8.8],[2,.2,9,8.6],[-6,-.6,8.1,7.5],[-14,-1.6,7.2,6.6],[-20,-2.5,6.4,6.5],[-25,-3.5,5.2,6]];
let PY=NaN,PV=null;const prof=y=>{if(y===PY)return PV;let i=0;while(i<PR.length-2&&y<PR[i+1][0])i++;const a=PR[Math.max(0,i-1)],b=PR[i],c=PR[i+1],d=PR[Math.min(PR.length-1,i+2)],t=cl((b[0]-y)/(b[0]-c[0]));PY=y;return PV=[1,2,3].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t))};
const body=(x,y,z)=>{const P=prof(y),c=P[0],h=P[1],w=P[2],q=Math.sqrt((x/w)**2+((z-c)/h)**2);return Math.max((q-1)*Math.min(w,h),y-27,-25-y)};
const dome=(x,z)=>7.2-.085*x*x-(z<2?.095:.045)*(z-2)*(z-2);
const CN={body:'Body wall',fat:'Abdominal fat',spine:'Spine',ribs:'Ribs',pelvis:'Pelvis',sternum:'Sternum',med:'Mediastinum',femur:'Femur',humerus:'Humerus',scapula:'Scapula',heart:'Heart',lung:'Lungs',trachea:'Trachea',lungv:'Lung vessels',taorta:'Aorta',aorta:'Aorta',cvc:'Caudal vena cava',liver:'Liver',pv:'Portal vein branches',hv:'Hepatic veins',gb:'Gallbladder',stomach:'Stomach',pylorus:'Pylorus',duo:'Duodenum',pancreas:'Pancreas',spleen:'Spleen',lk:'Left kidney',rk:'Right kidney',la:'Left adrenal',ra:'Right adrenal',jej:'Jejunum',colon:'Colon',bladder:'Bladder',stone:'Bladder stone',fluid:'Free fluid',pleural:'Pleural fluid',air:'Free air in the chest',dia:'Diaphragm and lung'};
const COL={body:'#d8b89a',spine:'#efe3c8',ribs:'#efe3c8',pelvis:'#efe3c8',sternum:'#efe3c8',femur:'#efe3c8',humerus:'#efe3c8',scapula:'#efe3c8',heart:'#c2504a',lung:'#e8b7b0',trachea:'#a8d4dc',lungv:'#9a4b5a',aorta:'#d8302a',cvc:'#3f78c9',liver:'#8e3b2c',gb:'#5f9a4a',stomach:'#ee8a7e',pylorus:'#ee8a7e',duo:'#e9a66f',pancreas:'#f0cf8a',spleen:'#8a2451',lk:'#b5563c',rk:'#b5563c',la:'#f2d64e',ra:'#f2d64e',jej:'#e8b08c',colon:'#b98a5e',bladder:'#f2d98a',stone:'#ffffff'};
// real organs are never perfect ellipses: bend space a little (up to about 3 mm) before asking where the soft tissues are
const warp=(x,y,z,o)=>{o[0]=x+.21*Math.sin(y*.61+z*.43+1)+.11*Math.sin(z*1.27-x*.9);o[1]=y+.21*Math.sin(z*.57+x*.49+2)+.11*Math.sin(x*1.19+y*.8);o[2]=z+.21*Math.sin(x*.53+y*.47)+.11*Math.sin(y*1.31-z*.7)};
const LK=[3.2,-4,-3.3],RK=[-3.2,-1,-3.7];
const layers=(d,w,inner)=>{const q=-d/w;return q<.13?'serosa':q<.34?'musc':q<.55?'subm':q<1?'mucosa':inner};
function dog(o={}){
 const fl=o.fluid?1:0,A=[],put=(k,f,b,t,den,x={})=>A.push({k,f,b,t,den,...x});
 // vessels and hollow organs first: the first match wins
 const hc=[o.bigheart?.9:.7,13,o.ptx?1.2:2.5],hk=o.bigheart?1.2:1,ax=unit([.16,-.52,.84]),e1=unit(cross(ax,[0,1,0])),e2=cross(ax,e1);
 const hm=[e1,ax,e2],hr=[3.6*hk,4.75*hk,3.6*hk],h0=ell(hc,hr,hm),lab=o.bigheart?ell([.6,9.9,-1.6],[2.1,1.9,1.9]):null,hb=ell(add(hc,[-.45,1.5,-2.1].map(v=>v*hk)),[3*hk,2.5*hk,2.3*hk]),hv=ell(add(hc,[-.7,1.5,.5].map(v=>v*hk)),[2.5*hk,2.9*hk,3.2*hk]),hf=(x,y,z)=>{const d=Math.min(h0(x,y,z),hb(x,y,z),hv(x,y,z));return lab?Math.min(d,lab(x,y,z)):d};
 const inset=(x,y,z,k)=>body(x,y,z)+k;
 // spine: bodies repeat along y
 const spT=segs([curve([[0,-18.4,-6.25,.66],[0,-21.2,-6.05,.5]],4),curve([[0,-21.5,-6,.36],[0,-25.6,-5.5,.3]],4)]);
 const sp=(x,y,z)=>{if(y>27.2)return 1;if(y<-18.2)return spT(x,y,z);const th=y>2.1,s=th?1.75:2.3,u=th?(y-2.1)/s:(2.1-y)/s,f0=(u-Math.floor(u)-.5)*s,f=th?f0:-f0,Z=z+6.3,e=2*Math.abs(f)/s,zz=-(Z+1.3);
  const b=Math.max(Math.hypot(x,Z)-(.57+.13*e*e),Math.abs(f)-s*.435),a=Math.max(Math.abs(Math.hypot(x,(Z+.9)*1.1)-.55)-.12,Math.abs(f)-s*.37);
  const hs=th?.95+.65*ss(5,13,y):.85,sl=th?.5*ss(4,10,y):-.08,p=Math.max(Math.abs(x)-.1,Math.abs(f-(th?.4:0)+sl*zz)-(th?.3:.66),-zz,zz-hs);
  const t=th?1:Math.max(Math.abs(x)-1.95,Math.abs(f-.5-Math.abs(x)*.22)-.3,Math.abs(Z-.15-Math.abs(x)*.12)-.09);return Math.min(b,p,a,t)};
 const rb=[];for(let i=0;i<13;i++)for(const s of[-1,1]){const y0=24-i*1.75,c=[],m=i<9?2.5:2.5-(i-8)*.22;for(let k=0;k<=12;k++){const a=.16+k/12*m,y=y0-3.7*Math.sin(Math.min(a,2.5)/2.5*1.744),[c0,h,w]=prof(y);c.push([s*(w-.85)*Math.sin(a),y,Math.max(-6.3,c0-(h-.85)*Math.cos(a)),a>2.1?.2:.3])}rb.push(c)}
 const stn=(x,y,z)=>{if(y>24||y<6.5)return 1;const[c,h]=prof(y),f=((y-6.5)/2.1)%1-.5;return Math.max(Math.abs(x)-.38,Math.abs(f*2.1)-.85,Math.abs(z-(c+h-.95))-.3)};
 const pel=[];for(const s of[-1,1])pel.push(curve([[s*2.3,-14.6,-5.6,.45],[s*2.3,-17,-5,.4],[s*2.9,-19.5,-3.6,.6],[s*2.5,-22,-2.9,.4],[s*2.3,-24,-3.2,.45]],14),curve([[s*2.9,-19.5,-3.6,.5],[s*1.5,-20.3,-1.6,.35],[0,-21,-1.2,.35]],8),curve([[s*1.3,-22,-1.7,.3],[s*2.4,-23.3,-2.8,.3]],4));
 const Z=(f,c)=>({f,b:boxOf(c)}),q1=Z(segs(rb),rb),q2=Z(segs(pel),pel);
 put('ribs',q1.f,q1.b,'bone',1.75,{us:0,cv:rb});put('spine',sp,[-2,-25.6,-9,2,27.2,-5.4],'bone',2.3);put('sternum',stn,[-.5,6.5,5,.5,24,9.6],'bone',1.7,{us:0});put('pelvis',q2.f,q2.b,'bone',1.9,{cv:pel});
 const fem=[],hum=[];for(const s of[-1,1]){fem.push(curve([[s*3.25,-19.6,-3.4,.72],[s*3.5,-20.6,-2.5,.5],[s*3.9,-23,-.3,.52],[s*4.2,-26,2.2,.6]],10));hum.push(curve([[s*3.5,25.4,.2,.78],[s*3.5,26.4,1.1,.5],[s*3.4,28,2.6,.5]],6))}
 put('femur',segs(fem),boxOf(fem),'bone',1.75,{us:0,cv:fem});put('humerus',segs(hum),boxOf(hum),'bone',1.7,{us:0,cv:hum});
 const scm=[unit([1,0,.12]),unit([0,.8,.6]),unit([-.12,-.6,.8])],sc1=ell([3.9,26.3,-3.3],[.16,2,3.5],scm),sc2=ell([-3.9,26.3,-3.3],[.16,2,3.5],[unit([1,0,-.12]),unit([0,.8,.6]),unit([.12,-.6,.8])]);
 put('scapula',(x,y,z)=>Math.min(sc1(x,y,z),sc2(x,y,z)),[-4.6,22.6,-7.2,4.6,27.5,.6],'bone',1.8,{us:0});
 const tr=tubeO([[0,27,-3.4,.75],[0,22,-3.6,.72],[.1,17,o.bigheart?-4.5:-3.1,.7],[.1,14.6,o.bigheart?-4.3:-2.4,.65]]),br=[curve([[.1,14.6,-2.4,.55],[1.6,13,-2.2,.4],[2.6,10,-2.6,.25]],8),curve([[.1,14.6,-2.4,.55],[-1.5,13,-2.2,.4],[-2.6,10,-2.6,.25]],8)];
 const TR=segs([tr.c,...br]);put('trachea',TR,boxOf([tr.c,...br]),'gas',.02,{us:0,cv:[tr.c,...br]});
 const vt=[];for(const s of[-1,1])for(const[x,y,z,r]of[[4.6,3.8,-4.5,.27],[3.2,7.5,-3.8,.24],[5.6,8,-.5,.22],[5,10.5,3.8,.2],[4,18.5,2.5,.22],[2.6,21.5,-.5,.22],[4.8,15,-3.5,.18]]){const a=[s*1,13.4,-2,r*1.35],b=[s*x,y,z,.07],m=[s*(x*.5+.6),mix(13.4,y,.45)+.3,mix(-2,z,.45)-.3,r*.95];vt.push(curve([a,m,b],8));for(const k of[-1,1])vt.push(curve([m,[mix(m[0],b[0],.6)+k*.8*s,mix(m[1],b[1],.6)+k*1.3,mix(m[2],b[2],.6)+k*.8,.09],[b[0]+k*.9*s*.3,b[1]+k*2,b[2]+k*1.7,.04]],5))}
 const lin=(x,y,z)=>{const g=o.pleural?2.5:o.ptx?2.7:1.15,zt=-5.6-.45*cl(Math.abs(x)-.9,0,3);let d=Math.max(inset(x,y,z,g),dome(x,z)*-1+y<0?dome(x,z)-y:dome(x,z)-y,zt-z,y-25+.16*x*x+.07*(z+1)*(z+1));if(o.pleural){const u=Math.abs(y-10.5-(z-1)*.35-Math.abs(x)*.4);d=Math.max(d,(z>-2?.16:0)-u,(z-4.4-.1*(y-13)+.05*x*x-.22*Math.sin(y*1.4))*.8)}return d};
 const cav=(x,y,z)=>Math.max(inset(x,y,z,1.05),dome(x,z)-y,-5.8-.45*cl(Math.abs(x)-.9,0,3)-z,y-25.3+.14*x*x+.06*(z+1)*(z+1));
 const ta=tubeO([[.2,15.5,-1.2,.85],[.9,15.3,-3.6,.8],[.6,12,-4.7,.72],[.4,4,-4.9,.62],[.35,-4,-4.8,.5],[.3,-14,-4.9,.45]],26),cv=tubeO([[-1,12,-.6,.6],[-1.1,9,-.4,.58],[-1.1,6,-.6,.6],[-.9,1,-3,.62],[-.8,-5,-4.3,.55],[-.7,-14,-4.5,.5]],26);
 put('aorta',ta.f,ta.b,(d)=>d>-.07?'pvwall':'blood',1.02,{cv:[ta.c]});put('cvc',cv.f,cv.b,'blood',1.02,{cv:[cv.c]});
 put('heart',hf,[-5.5,7,-4.5,6.5,19,9.3],'myo',1.06);
 put('med',(x,y,z)=>Math.max(ell([0,20.5,-1.2],[.75,6,4.2])(x,y,z),y-25),[-.8,14,-5.5,.8,25,3.2],'fat',.95,{us:0});
 for(const c of vt.slice()){if(c.length<8)continue;for(let q=2;q<c.length-1;q+=2){const p=c[q],h1=hsh(q,Math.round(p[0]*7),3)-1,h2=hsh(q,Math.round(p[1]*7),5)-1,h3=hsh(q,Math.round(p[2]*7),9)-1;vt.push(curve([[p[0],p[1],p[2],.13],[p[0]+h1*1.2,p[1]+h2*1.3-.5,p[2]+h3*1.3,.09],[p[0]+h1*2.4,p[1]+h2*2.4-1.2,p[2]+h3*2.6,.05]],4))}}
 const VT=segs(vt);put('lungv',(x,y,z)=>Math.max(VT(x,y,z),lin(x,y,z)),boxOf(vt),'blood',1,{us:0});
 put('lung',lin,[-8,-4,-8,8,25,9],'lung',o.ptx?.42:(x,y,z)=>.1+.075*vn(x*1.7,y*1.7,z*1.7));
 if(o.pleural)put('pleural',cav,[-8.5,-4,-8,8.5,25.3,9.3],'fluid',1);if(o.ptx)put('air',cav,[-8.5,-4,-8,8.5,25.3,9.3],'gas',.01);
 // abdomen
 const ld=(x,y,z)=>y-dome(x,z);
 const pvs=[curve([[-1,-.2,-2,.42],[-1.2,2,-.6,.38],[-2,3.3,.8,.28],[-3.6,3.9,1.6,.16]],8),curve([[-1.2,2,-.6,.3],[-2.6,1.6,.2,.24],[-4.6,1.4,.8,.13]],6),curve([[-2.6,1.6,.2,.2],[-3.4,2.6,2.6,.14],[-3.4,2.2,4.2,.1]],5),curve([[.8,3.6,1,.2],[2,2.9,.4,.16],[4,3,1.4,.1]],5),curve([[-1,3,0,.22],[-.4,4.6,1.8,.17],[-.6,4.8,3.6,.1]],5),curve([[-1.2,2,-.6,.34],[.8,3.6,1,.26],[2.6,4.2,2.2,.15]],7),curve([[-2,3.3,.8,.2],[-2.8,3,3,.16],[-3.2,2.4,4.4,.1]],5),curve([[.8,3.6,1,.2],[.7,3.4,3.4,.13]],4)],hvs=[curve([[-1.1,6,-.4,.34],[-2.6,4.9,.6,.24],[-4.4,3.1,1.4,.12]],6),curve([[-1.1,6,-.2,.32],[.4,5.3,2,.22],[1,3.9,4.2,.12]],6),curve([[-1.1,6,-.2,.3],[1.8,5,-.2,.2],[3.4,3.8,.2,.1]],6)];
 const gbf=ell([-1.75,3.5,3.5],[1.15,1.75,1.25],[unit([1,0,0]),unit([0,1,.35]),unit([0,-.35,1])]);
 let gas=()=>false;const sg=o.gdv;
 const st=sg?[curve([[1,-.2,2.2,3.3],[.3,-3,2.9,3.9],[-.2,-5.4,3.1,3.1]],12)]:[curve([[4.3,2.6,-2.4,1.7],[4,.7,-.6,2.2],[2.4,-1,2,1.85],[-.2,-1.5,3,1.45],[-2.2,-.7,2.3,1.05],[-3.3,.5,1,.75]],20)],SF=segs(st);
 const pyl=sg?curve([[2.7,2,-3.2,1.9],[.6,2.5,-3,1.9]],4):null;
 const up=o.up||[1,0,0];if(sg)gas=(x,y,z,d)=>d<-.35;else{const hi=up[0]>0?[[2.2,1,-1.2],.2]:up[0]<0?[[-1.6,-.6,2.2],-.2]:[[0,-1.2,1.5],.1];gas=(x,y,z,d)=>d<-.38&&((x-hi[0][0])*up[0]+(y-hi[0][1])*up[1]+(z-hi[0][2])*up[2])>hi[1]}
 const sT=(d,x,y,z)=>d>-.38?layers(d,.38,0):o.scan?(gas0(x,y,z)?'gas':'food'):'food',gas0=(x,y,z)=>x>3.1&&z>.6&&z<1.6;
 if(pyl){const P=segs([pyl]);put('pylorus',P,boxOf([pyl]),'food',1,{gas:(x,y,z,d)=>d<-.35})}
 put('stomach',sg?(x,y,z)=>Math.max(SF(x,y,z),inset(x,y,z,1.1)):SF,boxOf(st),sT,1.02,{gas});
 const PV=segs(pvs),HV=segs(hvs);
 const liv=(x,y,z)=>{const c=1.1+(x<0?.5:.22)*x+.05*x*x+(z<-1&&x>-1.5?(-1-z)*.35:0)-(z>3?(z-3)*.25:0);return Math.max(inset(x,y,z,1.25+fl*.5),ld(x,y,z)+.12+fl*.85,c-y,-5-z,SF(x,y,z)*-1+.12)};
 const kid=(c,k,hy)=>{const r=[1.55,2.85,1.5],e=ell(c,r),s=-k,hil=ell([c[0]+s*1.75,c[1],c[2]+.2],[.75,1,.8]);const f=(x,y,z)=>Math.max(e(x,y,z),-hil(x,y,z));
  const t=(d,x,y,z)=>{const p=(x-c[0]-s*.28)/r[0],q=(y-c[1])/r[1],w=(z-c[2])/r[2],u=Math.sqrt(p*p+q*q+w*w),a=Math.atan2(q*1.5,Math.hypot(p,w)*Math.sign(p*s||1)),ph=((a*1.3+10)%1)-.5;if(hy){if(u<.62)return'fluid';if(u<.72)return'medulla';return'cortex'}if(u<.25+.05*Math.sin(a*5+c[0]))return'sinus';if(Math.abs(ph)<.37&&u>.3+.5*ph*ph&&u<.67-.95*ph*ph)return'medulla';if(Math.abs(ph)>.455&&u<.5)return'sinus';return'cortex'};return{f,t,b:[c[0]-1.7,c[1]-3,c[2]-1.7,c[0]+1.7,c[1]+3,c[2]+1.7]}};
 const k1=kid(LK,1,o.hydro),k2=kid(RK,-1);put('lk',k1.f,k1.b,k1.t,1.07);put('rk',k2.f,k2.b,k2.t,1.07);
 const inL=f=>(x,y,z)=>Math.max(f(x,y,z),liv(x,y,z));
 put('gb',gbf,[-3.2,1.2,1.6,-.4,5.9,5.5],d=>d>-.08?'pvwall':'fluid',1);
 put('pv',inL(PV),boxOf(pvs),d=>d>-.07?'pvwall':'blood',1,{us:1,nox:1});put('hv',inL(HV),boxOf(hvs),'blood',1,{us:1,nox:1});
 put('liver',liv,[-8,-2.5,-5.2,8,7.5,9],'liver',1.06);
 const ad=c=>segs([curve([[c[0]-.1,c[1]+1,c[2],.3],[c[0],c[1],c[2],.2],[c[0]+.1,c[1]-1,c[2],.32]],6)]);
 put('la',ad([1.25,-2.2,-4.2]),[.6,-3.7,-4.8,1.9,-.7,-3.6],'adrenal',1);put('ra',ad([-1.6,.9,-4.6]),[-2.3,-.6,-5.2,-1,2.4,-4],'adrenal',1);
 const spl=segs([curve([[5.4,.6,-3.8,1.4],[5.9,-2.6,-2.8,2],[5.8,-4,-.4,1.9],[5.2,-5.2,2,1.9],[3.6,-7.6,4,1.5]],14)]);put('spleen',(x,y,z)=>Math.max(spl(x,y,z),Math.abs(inset(x,y,z,1.85+fl*.4))-.6),[2,-9.5,-5,8,2.5,7.5],'spleen',1.07);
 const du=tubeO([[-3.4,.6,1,.55],[-4.6,-1,.2,.55],[-5,-4.5,-.3,.55],[-4.8,-8.5,-.2,.55],[-3,-10.5,-.6,.55],[-.6,-9.2,-1,.5]],26);put('duo',du.f,du.b,(d,x,y,z)=>layers(d,.36,Math.sin(y*2.3)>.5?'gas':'food'),1.03,{cv:[du.c],gas:(x,y,z,d)=>d<-.3&&Math.sin(y*1.2)>.75});
 const pn=tubeO([[-3.9,-7.5,-1.5,.38],[-3.9,-3.4,-1.2,.45],[-3,-1.3,0,.45],[.4,-2.6,.4,.42],[2.6,-2.4,-1.2,.35]],20);put('pancreas',pn.f,pn.b,'panc',1,{cv:[pn.c]});
 const br2=o.bigbladder?1.5:1,bc=[0,-13+(br2-1)*2.4,1.6],bl=ell(bc,[2*br2,2.9*br2,1.85*br2]),bd=(x,y,z)=>Math.max(bl(x,y,z),inset(x,y,z,1));
 if(o.stone){const s=ell([.3,-13.2,bc[2]-1.25],[.75,.6,.42]),s2=ell([-.8,-12,bc[2]-1.1],[.35,.35,.28]);put('stone',(x,y,z)=>Math.min(s(x,y,z),s2(x,y,z)),[-1.3,-14,-.3,1.2,-11.5,1.2],'stone',2.6)}
 put('bladder',bd,[-3.2,-18,-2,3.2,-7,5.6],d=>d>-.16?'wall':'fluid',1.03);
 const co=tubeO([[-2.3,-6,-.6,.8],[-2.1,-3.8,-.2,.75],[0,-3.6,.1,.75],[2.1,-4,-.1,.75],[2.4,-7,-1.2,.8],[.7,-11.5,-2.6,.85],[.1,-16,-3.6,.85],[0,-20,-3.9,.9],[0,-24,-4.4,.8]],34);
 put('colon',co.f,co.b,(d)=>d>-.22?layers(d,.22,0):'gas',(x,y,z)=>.72+.5*vn(x*2.6,y*2.6,z*2.6),{cv:[co.c],gas:(x,y,z,d)=>d<-.14&&vn(x*1.5+5,y*1.1,z*1.5)>1.32});
 const jc=[];for(let i=0;i<=110;i++){const t=i/110*6.283;jc.push([4.1*Math.sin(5*t+.4),-7.2+3.1*Math.sin(3*t+1.1),2.3+1.9*Math.sin(8*t+.3),.58])}
 const JF=segs([jc]);put('jej',(x,y,z)=>Math.max(JF(x,y,z),inset(x,y,z,1.2)),boxOf([jc]),(d,x,y,z)=>layers(d,.36,vn(x*.6+7,y*.6,z*.6)>1.22?'gas':'food'),1.04,{cv:[jc],gas:(x,y,z,d)=>d<-.27&&vn(x*.6+7,y*.6,z*.6)>1.22});
 const per=(x,y,z)=>Math.max(inset(x,y,z,1.05),y-dome(x,z),-5.3-z,-18.5+.1*x*x+.08*(z-1)*(z-1)-y);
 const sr=ell([5,-3.6,-2.6],[1.3,2.3,1.5]),hrb=ell([-5,-2.2,-2.8],[1,2,1.5]);
 if(fl)put('fluid',(x,y,z)=>Math.max(per(x,y,z),Math.min(Math.max(-(inset(x,y,z,2.05+.35*Math.sin(x*.9+y*.8)))*1,-1.5-z),dome(x,z)-y-1.15,sr(x,y,z),hrb(x,y,z))),[-8.5,-19.6,-4.5,8.5,7.5,9.5],'fluid',1);
 put('fat',per,[-8.5,-19.6,-5.5,8.5,7.5,9.5],'fat',fl?1:(x,y,z)=>.84+.05*vn(x*.9,y*.9,z*.9));
 const byK=Object.fromEntries(A.map((a,i)=>[a.k,i]));A.forEach((a,i)=>{a.i=i;a.n=CN[a.k];a.b=grow(a.b,.05)});
 const U=A.filter(a=>a.us!==0);
 A.forEach(a=>a.rigid=a.t==='bone');const W=[0,0,0];
 const find=(L,x,y,z)=>{let w=0;for(let i=0;i<L.length;i++){const a=L[i],b=a.b;let X=x,Y=y,Z=z;if(!a.rigid){if(!w){warp(x,y,z,W);w=1}X=W[0];Y=W[1];Z=W[2]}if(X<b[0]||Y<b[1]||Z<b[2]||X>b[3]||Y>b[4]||Z>b[5])continue;const d=a.f(X,Y,Z);if(d<0){a.d=d;return a}}return null};
 TI.sinus2=TI.sinus;
 const sample=(x,y,z,h)=>{const a=find(U,x,y,z);
  // body wall: bright skin, darker fat with streaks, muscle layers split by bright fascia, bright peritoneal line
  if(!a){const u=-body(x,y,z);if(u<0){h.t=tid.surround;h.m=.15;return}h.t=tid.muscle;h.m=u<.09?1.7:u<.36?.55+.4*vn(x*.7,y*.7,u*9):u>1.12?-1:(.7+.35*vn(x*.5,y*.5,u*16))*(1+.9*Math.exp(-(((u-.4)/.025)**2))+.6*Math.exp(-(((u-.7)/.022)**2))+1.3*Math.exp(-(((u-1)/.03)**2)));if(h.m<0){h.t=tid.fat;h.m=.62+.42*vn(x*2.1+3,y*2.1,z*5.5)}return}
  h.o=a.i;if(!a.rigid){x=W[0];y=W[1];z=W[2]}const t=typeof a.t==='string'?a.t:a.t(a.d,x,y,z);h.t=tid[t];
  if(a.k==='fat')h.m=.62+.42*vn(x*2.1+3,y*2.1,z*5.5);else if(t==='liver'){const q=vn(x*1.45+11,y*1.45,z*1.45);if(q>1.74)h.t=tid.blood;else if(q>1.63&&vn(x*.35,y*.35+5,z*.35)>1)h.t=tid.pvwall;else h.m=.86+.15*vn(x*2.3,y*2.3,z*2.3)}else if(t==='spleen'||t==='cortex')h.m=.92+.08*vn(x*3,y*3,z*3)};
 return{A,byK,sample,find:(x,y,z)=>find(A,x,y,z),heart:{c:hc,r:hr,m:hm},vhs:2*(hr[0]+hr[1])/1.75,o}}
const skin=(t,d)=>{let s=0;while(s<30&&body(t[0]-d[0]*s,t[1]-d[1]*s,t[2]-d[2]*s)<0)s+=.05;return add(t,d,-s)};
const ABDO_STATES={
 normal:{name:'Normal',o:{},text:'Learn this first. Order of brightness: spleen, then liver, then kidney cortex; the medulla is the darkest solid tissue.'},
 fluid:{name:'Free fluid',o:{fluid:1},text:'Look for black areas with sharp, triangular corners between organs. Score 1 point for each positive AFAST site, 0 to 4, and repeat the scan: fluid can appear later.'},
 stone:{name:'Bladder stones',o:{stone:1},text:'A bright curved line with a clean black shadow behind it, on the lowest wall. Roll the patient or ballot the bladder: stones move, masses do not.'},
 hydro:{name:'Hydronephrosis, left',o:{hydro:1},text:'The renal pelvis fills with black urine and pushes the medulla outwards. Follow the ureter and look for a stone or a mass at the bladder neck.'},
 block:{name:'Overfull bladder',o:{bigbladder:1},text:'A very large, tense bladder. In a male cat that strains, treat it as a urethral obstruction until proven otherwise, and check potassium and the ECG.'}};
const ABDO_VIEWS=[
 {n:'Liver and gallbladder, long axis (AFAST: DH)',s:'DH · liver',t:[-1.5,3.8,3.2],d:[0,.62,-.78],r:[0,-.78,-.62],depth:11,see:['Diaphragm as a bright curved line, farthest away','Beyond it, a mirror image of the liver: the air in the lung reflects the sound. The label “Lungs” sits there','Liver, medium grey, with black vessels','Gallbladder: black, thin wall, brighter liver behind it'],use:'AFAST site 1. Fluid collects between the liver lobes and the diaphragm. Here you can also see pleural or pericardial fluid through the diaphragm.',how:'Just behind the xiphoid, pointing towards the head. Fan to the right side to find the gallbladder.',normal:'Portal veins have bright walls; hepatic veins do not. Gallbladder size varies with fasting.'},
 {n:'Liver, transverse',s:'Liver, transverse',t:[-.6,3.6,2.6],d:[0,.5,-.86],r:[1,0,0],depth:11,see:['Gallbladder on the left of the screen (right side of the animal)','Branching vessels','Diaphragm as a bright line on both sides'],use:'Compare brightness across the lobes and look for nodules.',how:'Same place as before, probe turned 90°, marker to the animal’s right.',normal:'Even texture, sharp lobe edges.'},
 {n:'Stomach, transverse',s:'Stomach',t:[0,-1.5,2.8],d:[0,0,-1],r:[1,0,0],depth:9,see:['Wall with five layers: bright, dark, bright, dark, bright','Contents or gas in the lumen'],use:'Check wall thickness and layers, and that the pylorus lets contents through.',how:'Just behind the last ribs in the midline. Slide left for the fundus, right for the pylorus.',normal:'Dog stomach wall 2–5 mm, measured between the folds.'},
 {n:'Spleen',s:'Spleen',t:[5,-4.6,1.8],d:[-.78,0,-.62],r:[0,-1,0],depth:8,see:['Brightest solid organ, fine even texture','Thin bright capsule','Just under the body wall'],use:'Look for nodules and masses. In trauma or collapse, a splenic mass with free fluid changes everything.',how:'Left body wall behind the ribs. The position varies a lot in dogs.',normal:'Cat spleen up to about 1 cm thick. In dogs judge by shape, since size varies.'},
 {n:'Left kidney, long axis (AFAST: SR)',s:'SR · left kidney',t:LK,d:[-1,0,-.05],r:[0,-1,0],depth:8.5,see:['Cortex grey, medulla almost black','Bright fat at the renal sinus','Spleen near the probe'],use:'AFAST site 2. Fluid lies between spleen and kidney.',how:'Left flank, behind the last rib, high up. Probe parallel to the spine.',normal:'Clear line between cortex and medulla. Cats: about 3.0–4.3 cm long. Dogs: kidney length divided by aorta width about 5.5–9.1.'},
 {n:'Left kidney, transverse',s:'Left kidney, transverse',t:LK,d:[-1,0,-.05],r:[.05,0,-1],depth:8.5,see:['C-shaped cortex with the renal pelvis on the medial side','Aorta deeper, next to the spine'],use:'Measure the renal pelvis here.',how:'From the long axis, turn 90° at the middle of the kidney.',normal:'The pelvis is usually a few millimetres at most; fluids and diuretics widen it.'},
 {n:'Left adrenal and aorta',s:'Left adrenal',t:[1.2,-2.2,-4.2],d:[-.86,0,-.5],r:[0,-1,0],depth:9.5,see:['Aorta as a black tube','Small dark peanut beside it, cranial to the kidney vessels'],use:'Adrenal size when you suspect Cushing’s or Addison’s.',how:'From the left kidney, slide and fan medially until you see the aorta, then go slightly cranial.',normal:'Measure the thickness of the caudal pole; limits depend on body weight, so check a table.'},
 {n:'Right kidney, long axis (AFAST: HR)',s:'HR · right kidney',t:RK,d:[1,.1,0],r:[.1,-1,0],depth:8.5,see:['Kidney tucked against the liver','Liver on the left of the screen'],use:'Right kidney with the liver beside it. In AFAST, look here for fluid between liver, kidney and bowel. Current AFAST teaching uses an umbilical view as the fourth scored site and this one as a bonus view.',how:'Right side, at or between the last ribs: it lies further cranial than the left one.',normal:'Cortex equal to or darker than the liver.'},
 {n:'Duodenum and pancreas',s:'Duodenum',t:[-4.7,-4.4,-.2],d:[.55,0,-.83],r:[0,-1,0],depth:7,see:['Straight tube along the right body wall','Thickest mucosa of the small bowel','Pancreas beside it, grey and poorly outlined'],use:'Vomiting patient: check wall layers, movement, foreign bodies and bright, painful fat around the pancreas.',how:'Right body wall, from the right kidney slide ventrally.',normal:'Dog duodenum 3–6 mm and jejunum 2–5 mm, depending on weight.'},
 {n:'Bladder, long axis (AFAST: CC)',s:'CC · bladder',t:[0,-13,1.6],d:[0,0,-1],r:[0,-1,0],depth:8.5,see:['Black urine, thin even wall','Colon deep to it, with a dirty shadow'],use:'AFAST site 3. Fluid sits in front of the bladder and next to it. Look for stones, sediment and masses at the trigone.',how:'Midline just in front of the pubis.',normal:'Wall under about 2.3 mm in dogs and 1.7 mm in cats with a full bladder. An empty bladder always looks thick.'},
 {n:'Bladder, transverse',s:'Bladder, transverse',t:[0,-13,1.6],d:[0,0,-1],r:[1,0,0],depth:8.5,see:['Round or oval black bladder','Colon beside and below it'],use:'Confirm that something seen in the long axis is real, and choose the needle path for cystocentesis.',how:'Turn the probe 90°, marker to the animal’s right.',normal:'Brightness behind the bladder is an artefact: sound passes easily through fluid.'}];
// Simulated radiograph: adds up density along the beam
const XS=.15;
function xray(D,view){const nx=Math.round(18.4/XS),ny=Math.round(52/XS),nz_=Math.round(19.7/XS),x0=-9.2,y0=-25,z0=-10,lat=view!=='vd',V=new Float32Array(nx*ny*nz_);
 for(let j=0;j<ny;j++){const y=y0+j*XS,[c,h,w]=prof(y),m=Math.min(w,h);for(let k=0;k<nz_;k++){const z=z0+k*XS,q=((z-c)/h)**2;for(let i=0;i<nx;i++){const x=x0+i*XS,d=(Math.sqrt((x/w)**2+q)-1)*m;if(d<XS)V[i+nx*(j+ny*k)]=(d<-.45?1:d<-.12?.9:1.02)*cl(.5-d/XS)}}}
 // the warp, from small tables so that it costs almost nothing per voxel
 const tb=(n,m,f)=>{const t=new Float32Array(n*m);for(let q=0;q<m;q++)for(let p=0;p<n;p++)t[p+n*q]=f(p,q);return t},X_=i=>x0+i*XS,Y_=j=>y0+j*XS,Z_=k=>z0+k*XS;
 const yz0=tb(ny,nz_,(j,k)=>.21*Math.sin(Y_(j)*.61+Z_(k)*.43+1)),yz2=tb(ny,nz_,(j,k)=>.11*Math.sin(Y_(j)*1.31-Z_(k)*.7)),zx0=tb(nz_,nx,(k,i)=>.11*Math.sin(Z_(k)*1.27-X_(i)*.9)),zx1=tb(nz_,nx,(k,i)=>.21*Math.sin(Z_(k)*.57+X_(i)*.49+2)),xy1=tb(nx,ny,(i,j)=>.11*Math.sin(X_(i)*1.19+Y_(j)*.8)),xy2=tb(nx,ny,(i,j)=>.21*Math.sin(X_(i)*.53+Y_(j)*.47));
 for(let a=D.A.length-1;a>=0;a--){const O=D.A[a];if(O.nox)continue;const b=O.rigid?O.b:grow(O.b,.36),i0=Math.max(0,Math.floor((b[0]-x0)/XS)-1),i1=Math.min(nx-1,Math.ceil((b[3]-x0)/XS)+1),j0=Math.max(0,Math.floor((b[1]-y0)/XS)-1),j1=Math.min(ny-1,Math.ceil((b[4]-y0)/XS)+1),k0=Math.max(0,Math.floor((b[2]-z0)/XS)-1),k1=Math.min(nz_-1,Math.ceil((b[5]-z0)/XS)+1);
  // skip blocks of 7 voxels that are clearly outside
  const S=7,far=S*XS*.87*1.35+XS+(O.rigid?0:.36),Q=[0,0,0];for(let kk=k0;kk<=k1;kk+=S)for(let jj=j0;jj<=j1;jj+=S)for(let ii=i0;ii<=i1;ii+=S){if(O.f(x0+(ii+3)*XS,y0+(jj+3)*XS,z0+(kk+3)*XS)>far)continue;
  for(let k=kk;k<=Math.min(k1,kk+S-1);k++)for(let j=jj;j<=Math.min(j1,jj+S-1);j++)for(let i=ii;i<=Math.min(i1,ii+S-1);i++){const n=i+nx*(j+ny*k);if(!V[n]&&O.k!=='ribs')continue;let x=x0+i*XS,y=y0+j*XS,z=z0+k*XS;if(!O.rigid){x+=yz0[j+ny*k]+zx0[k+nz_*i];y+=zx1[k+nz_*i]+xy1[i+nx*j];z+=xy2[i+nx*j]+yz2[j+ny*k]}const d=O.f(x,y,z);if(d>XS)continue;let t=typeof O.den==='number'?O.den:O.den(x,y,z);if(O.gas&&O.gas(x,y,z,d))t=.02;const o=cl(.5-d/XS);V[n]+=(t-V[n])*o}}}
 const H=lat?nz_:ny,W=lat?ny:nx,I=new Float32Array(W*H);
 if(lat)for(let k=0;k<nz_;k++)for(let j=0;j<ny;j++){let s=0;for(let i=0;i<nx;i++)s+=V[i+nx*(j+ny*k)];I[k*W+(ny-1-j)]=s*XS}
 else for(let k=0;k<nz_;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)I[(ny-1-j)*W+i]+=V[i+nx*(j+ny*k)]*XS;
 // a little blur from the focal spot, then a film-like response: compress the range and lift local detail
 const tmp=new Float32Array(W*H);
 const B=Float32Array.from(I),rad=Math.round(1.5/XS);for(let p=0;p<2;p++){for(let y=0;y<H;y++){let a=0,m=0;for(let x=-rad;x<W+rad;x++){if(x+rad<W){a+=B[y*W+x+rad];m++}if(x-rad-1>=0){a-=B[y*W+x-rad-1];m--}if(x>=0&&x<W)tmp[y*W+x]=a/m}}for(let x=0;x<W;x++){let a=0,m=0;for(let y=-rad;y<H+rad;y++){if(y+rad<H){a+=tmp[(y+rad)*W+x];m++}if(y-rad-1>=0){a-=tmp[(y-rad-1)*W+x];m--}if(y>=0&&y<H)B[y*W+x]=a/m}}}
 const G=new Float32Array(W*H);for(let n=0;n<G.length;n++){const t=I[n];if(t<.25){G[n]=.015;continue}const v=cl((t*.55+B[n]*.45)/(lat?23:27)),c=.03+.95*(v*v*(3-2*v)*.5+v*.5)+(t-B[n])*.13;G[n]=cl(c)}
 return{W,H,G,lat,x0,z0,ytop:y0+(ny-1)*XS,toPix:p=>lat?[(y0+(ny-1)*XS-p[1])/XS,(p[2]-z0)/XS]:[(p[0]-x0)/XS,(y0+(ny-1)*XS-p[1])/XS],
  ray:(u,v)=>{const L=[],add1=(x,y,z)=>{const a=D.find(x,y,z),k=a?a.k:body(x,y,z)<0?'body':0;if(!k)return;const e=L.find(q=>q.k===k);e?e.t+=XS:L.push({k,t:XS})};if(lat){const y=y0+(ny-1-u)*XS,z=z0+v*XS;for(let i=nx-1;i>=0;i--)add1(x0+i*XS,y,z)}else{const x=x0+u*XS,y=y0+(ny-1-v)*XS;for(let k=nz_-1;k>=0;k--)add1(x,y,z0+k*XS)}return L}}}
const XRAY_STATES={
 normal:{name:'Normal',o:{},text:'Read it in the same order every time: outside the body, bones, chest, then abdomen. Organs are visible in the abdomen only because fat lies between them.'},
 heart:{name:'Enlarged heart',o:{bigheart:1},text:'The heart is taller and wider, and the trachea is pushed up towards the spine. The bulge behind the base on the lateral view is the left atrium.'},
 pleural:{name:'Pleural fluid',o:{pleural:1},text:'Lungs pulled away from the chest wall, with white in between, lines between the lobes and a heart outline you cannot see. If the patient is in distress, drain the chest before taking X-rays.'},
 ptx:{name:'Pneumothorax',o:{ptx:1},text:'Black space around small, greyer lungs, with no vessels reaching the chest wall. On the lateral view the heart is lifted off the sternum.'},
 gdv:{name:'GDV',o:{gdv:1},text:'“Double bubble” on the right lateral view: the gas-filled pylorus lies dorsal and cranial to the fundus, with a band of soft tissue between them.'},
 fluid:{name:'Free abdominal fluid',o:{fluid:1},text:'The abdomen turns an even grey and organ edges disappear. Very thin and very young animals look similar because they have little fat. Confirm with ultrasound.'}};
