{
const $=i=>document.getElementById(i),T=window.THREE,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TABS={surg:'Surgery',echo:'Echo',abdo:'Abdominal ultrasound',xray:'X-ray'};
const XV={rl:{s:'Right lateral',up:[1,0,0],how:'Right side on the table. Gas rises to the left side: the fundus.'},ll:{s:'Left lateral',up:[-1,0,0],how:'Left side on the table. Gas rises to the right side: the pylorus.'},vd:{s:'VD',up:[0,0,1],how:'On its back. The left side of the animal is on the right of the screen. Gas rises to the body of the stomach. Never force a patient in respiratory distress into this position.'}};
const S={tab:'echo',view:{surg:'gdv',echo:0,abdo:0,xray:'rl'},cond:{echo:'normal',abdo:'normal',xray:'normal'},adj:[0,0,0],labels:true,cut:true,around:true,inside:false,vhs:false,chambers:false,real:true,ri:0,moved:false,play:false,f:0,p:0,hl:-1,quiz:null};
try{const o=JSON.parse(localStorage.getItem('vet3d')||'{}');if(TABS[o.tab])S.tab=o.tab;if(o.real===false)S.real=false;if(SURG[o.v?.surg])S.view.surg=o.v.surg;if(ECHO_VIEWS[o.v?.echo])S.view.echo=+o.v.echo;if(ABDO_VIEWS[o.v?.abdo])S.view.abdo=+o.v.abdo}catch(e){}
const save=()=>{try{localStorage.setItem('vet3d',JSON.stringify({tab:S.tab,v:S.view,real:S.real}))}catch(e){}};
const btns=(el,list,cur,fn)=>{el.innerHTML=list.map(([k,n])=>`<button data-k="${esc(k)}" aria-pressed="${String(k)===String(cur)}">${esc(n)}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(b)fn(b.dataset.k)}};
const press=(el,cur)=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===String(cur)));

// ---------- 3D scene
let R,sc,cam,G={},ok=false;const clipP=T&&new T.Plane(),vv=a=>new T.Vector3(a[0],a[1],a[2]),Lc=c=>new T.Color(c).convertSRGBToLinear();
const Q=T&&new T.Quaternion(),want=T&&new T.Quaternion(),ctr=T&&new T.Vector3(),ctrW=T&&new T.Vector3();let moving=false,dist=20,distW=20;
const quat=b=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(...b.map(vv)));
function init3(){R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.localClippingEnabled=true;$('v3').prepend(R.domElement);
 sc=new T.Scene();sc.background=new T.Color('#082c3a');cam=new T.PerspectiveCamera(32,1,.5,400);sc.add(new T.HemisphereLight('#e8f4ff','#7a4a50',.85));const sun=new T.DirectionalLight('#fff1e0',1);cam.add(sun);sun.position.set(-3,4,5);sc.add(cam);
 for(const k in TABS){G[k]=new T.Group();sc.add(G[k])}
 const el=R.domElement,pts=new Map();let gap=0;
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);gap=0};
 el.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;if(pts.size===1){moving=false;Q.multiply(new T.Quaternion().setFromEuler(new T.Euler(-(e.clientY-o[1])*.008,-(e.clientX-o[0])*.008,0))).normalize();if(S.tab==='surg')press($('cams'),-1)}
  pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const[a,b]=[...pts.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)distW=dist=cl(dist*gap/g,5,150);gap=g}};
 el.onpointerup=el.onpointercancel=e=>{pts.delete(e.pointerId);gap=0};el.addEventListener('wheel',e=>{e.preventDefault();distW=dist=cl(dist*(1+e.deltaY*.001),5,150)},{passive:false});
 new ResizeObserver(size).observe($('v3'));size();ok=true}
let W3=1,H3=1;function size(){const b=$('v3');W3=b.clientWidth;H3=b.clientHeight;R.setSize(W3,H3,false);cam.aspect=W3/H3;cam.updateProjectionMatrix()}
function goTo(b,c,d,now){want.copy(quat(b));ctrW.copy(vv(c));distW=d;moving=true;if(now){Q.copy(want);ctr.copy(ctrW);dist=d;moving=false}}
const mat=(c,o={})=>new T.MeshStandardMaterial({color:Lc(c),roughness:.5,metalness:0,side:T.DoubleSide,...o});
// living tissue is wet: a thin glossy coat over a soft surface
const wet=(c,o={})=>new T.MeshPhysicalMaterial({color:Lc(c),roughness:.5,metalness:0,clearcoat:.5,clearcoatRoughness:.28,side:T.DoubleSide,...o});
// variable-radius tube with rounded ends
function pipe(list,m=12){const P=[],N=[],I=[];for(const c0 of list){const c=[...c0],a=c[0],b=c[c.length-1],base=P.length/3;let n=null;const all=[];const t0=unit(add(c[1],a,-1)),t1=unit(add(b,c[c.length-2],-1));
  for(const q of[1,.75,.4])all.push([...add(a,t0,-a[3]*q*.95),Math.max(.01,a[3]*Math.sqrt(1-q*q*.998))]);all.push(...c);for(const q of[.4,.75,1])all.push([...add(b,t1,b[3]*q*.95),Math.max(.01,b[3]*Math.sqrt(1-q*q*.998))]);
  all.forEach((p,i)=>{const t=unit(add(all[Math.min(all.length-1,i+1)],all[Math.max(0,i-1)],-1));if(!n)n=Math.abs(t[2])<.8?[0,0,1]:[1,0,0];n=unit(add(n,t,-dot(n,t)));const w=cross(t,n);for(let j=0;j<=m;j++){const a=j/m*6.2832,k=[0,1,2].map(q=>n[q]*Math.cos(a)+w[q]*Math.sin(a));P.push(p[0]+k[0]*p[3],p[1]+k[1]*p[3],p[2]+k[2]*p[3]);N.push(...k)}
   if(i)for(let j=0;j<m;j++){const a=base+(i-1)*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g}
function surf(f,b,n){const m=nets(f,b,n),N=new Float32Array(m.P.length);settle(f,m.P,N,2);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(m.P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(m.I);return g}

// ---------- probe, sector and film in 3D
const scan=new Scan(),pic=$('pic'),px=pic.getContext('2d'),ov=$('over'),ox=ov.getContext('2d');let cfg=null,tex,fan,probe,IW=520;
function makeFan(){tex=new T.CanvasTexture(pic);tex.encoding=T.sRGBEncoding;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;fan=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,alphaTest:.5}));fan.frustumCulled=false;sc.add(fan);
 probe=new T.Group();const a=new T.Mesh(new T.BoxGeometry(1.9,1.1,.95),mat('#f4f0e8')),b=new T.Mesh(new T.CylinderGeometry(.5,.62,2.2,18),mat('#f4f0e8')),d=new T.Mesh(new T.SphereGeometry(.2,14,12),mat('#f08a7c'));a.position.y=.55;b.position.y=2.1;d.position.set(.98,.75,0);d.name='mark';probe.add(a,b,d);sc.add(probe)}
function setFan(c){const P=[],U=[],I=[],n=28,ap=add(c.o,c.d,-c.R0),z=scan.size(c,IW),y0=c.R0*Math.cos(c.angle/2);for(let i=0;i<=n;i++){const a=(i/n-.5)*c.angle,s=Math.sin(a),q=Math.cos(a);for(const r of[c.R0,c.R0+c.depth]){P.push(...add(add(ap,c.d,q*r),c.r,s*r));U.push((z.w/2+r*s)/z.w,1-(r*q-y0)/z.h)}if(i<n){const k=i*2;I.push(k,k+1,k+2,k+2,k+1,k+3)}}
 const g=fan.geometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
 const up=c.d.map(v=>-v),k=S.tab==='echo'?.8:1;probe.position.copy(vv(c.o));probe.quaternion.copy(quat([c.r,up,cross(c.r,up)]));probe.scale.setScalar(k);probe.children[2].position.x=S.tab==='echo'?.98:-.98;
 const nn=cross(c.d,c.r);clipP.normal.set(-nn[0],-nn[1],-nn[2]);clipP.constant=dot(nn,c.o)+.02}
const facing=(c,tilt=1)=>{const up=c.d.map(v=>-v),n=cross(c.r,up);let r=rotAbout(c.r,up,-.42*tilt),b=rotAbout(n,up,-.42*tilt);return[r,rotAbout(up,r,-.28*tilt),rotAbout(b,r,-.28*tilt)]};

// ---------- heart meshes: shapes baked at five moments, then blended
const HF=[0,.1,.16,.22,.33],heartC={};let HM=[],leaf=[];
function buildHeart(st){if(!ok)return;for(const m of HM)G.echo.remove(m);if(!heartC[st]){const H=HF.map(f=>heart(st,f));heartC[st]=H[0].solids.map((s,i)=>{const m=nets(s.f,s.b,s.k==='lv'||s.k==='rv'?40:s.k==='ao'||s.k==='pa'?48:32),fr=[];let P=m.P;for(const h of H){P=Float32Array.from(P);const N=new Float32Array(P.length);settle(h.solids[i].f,P,N,3);fr.push([P,N])}return{s,I:m.I,fr}})}
 HM=heartC[st].map(({s,I,fr},hi)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(fr[0][0]),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(fr[0][1]),3));g.setIndex(I);g.setAttribute('color',new T.BufferAttribute(new Float32Array(fr[0][0].length),3));const m=new T.Mesh(g,wet('#ffffff',{vertexColors:true,polygonOffset:true,polygonOffsetFactor:hi,polygonOffsetUnits:hi}));m.frustumCulled=false;m.ud={ids:s.ids,c:s.c,nat:s.nat,k:s.k,fr,name:s.n};G.echo.add(m);return m});tintHeart();
 if(!leaf.length)leaf=[0,1].map(()=>{const g=new T.BufferGeometry(),n=36,k=6,I=[];for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;I.push(a,b,a+1,b,b+1,a+1)}g.setAttribute('position',new T.BufferAttribute(new Float32Array((n+1)*(k+1)*3),3));g.setIndex(I);const m=new T.Mesh(g,mat('#f7ecd6'));m.frustumCulled=false;G.echo.add(m);return m});clipAll()}
// natural colours: dark red muscle, pale great vessels, yellow fat in the grooves where the coronary vessels run
function tintHeart(){const h=heart(S.cond.echo,0),fat=Lc('#e6cd8f');for(const m of HM){const P=m.ud.fr[0][0],C=m.geometry.attributes.color,b=Lc(S.chambers?m.ud.c:m.ud.nat),ves=m.ud.k==='ao'||m.ud.k==='pa';for(let i=0;i<P.length;i+=3){const w=S.chambers||ves?0:h.fat(P[i],P[i+1],P[i+2])*(.75+.25*vn(P[i]*3,P[i+1]*3,P[i+2]*3)),s=S.chambers?1:.9+.1*vn(P[i]*1.3,P[i+1]*1.3,P[i+2]*1.3);C.array[i]=(b.r+(fat.r-b.r)*w)*s;C.array[i+1]=(b.g+(fat.g-b.g)*w)*s;C.array[i+2]=(b.b+(fat.b-b.b)*w)*s}C.needsUpdate=true}}
function poseHeart(h,f){const s=beat(f).s,ss_=HF.map(q=>beat(q).s);let i=0;while(i<HF.length-2&&s>ss_[i+1])i++;const t=cl((s-ss_[i])/(ss_[i+1]-ss_[i]));
 for(const m of HM){const a=m.ud.fr[i],b=m.ud.fr[i+1],p=m.geometry.attributes.position,n=m.geometry.attributes.normal;for(let k=0;k<p.array.length;k++){p.array[k]=a[0][k]+(b[0][k]-a[0][k])*t;n.array[k]=a[1][k]+(b[1][k]-a[1][k])*t}p.needsUpdate=n.needsUpdate=true}
 [h.mv,h.tv].forEach((v,q)=>{const P=leaf[q].geometry.attributes.position;let o=0;for(let i=0;i<=36;i++){const a=i/36*6.2832;for(let j=0;j<=6;j++){const t=j/6,r=mix(v.hr,v.tr,t);P.array[o++]=v.c[0]+r*Math.cos(a);P.array[o++]=h.yA-t*v.dp;P.array[o++]=v.c[1]+r*Math.sin(a)/v.ex}}P.needsUpdate=true;leaf[q].geometry.computeVertexNormals()})}

// ---------- dog meshes
const dogC={};let D=null,DM=[],skinM;
const BONE={ribs:1,spine:1,sternum:1,pelvis:1,femur:1,humerus:1,scapula:1};
const RES={scapula:30,body:64,spine:190,sternum:80,heart:34,lung:52,liver:46,stomach:38,spleen:40,bladder:30,lk:32,rk:32,pleural:50,air:0,med:0,fat:0,fluid:54,lungv:0,pv:0,hv:0,stone:24,gb:24,la:22,ra:22,pylorus:26};
function buildDog(o,tab){const key=JSON.stringify([o.fluid,o.stone,o.hydro,o.bigbladder,o.bigheart,o.pleural,o.ptx,o.gdv]);if(!ok)return;for(const m of DM)G.dog.remove(m);
 if(!dogC[key])dogC[key]=D.A.filter(a=>a.cv||RES[a.k]).map(a=>{const see={lung:.16,pleural:.3,fluid:.55}[a.k],c={fluid:'#2b2f8f',pleural:'#7fb4d6'}[a.k]||COL[a.k];const m=new T.Mesh(a.cv?pipe(a.cv,a.k==='ribs'?8:14):surf(a.f,a.b,RES[a.k]),(BONE[a.k]||see?mat:wet)(c,see?{transparent:true,opacity:see,depthWrite:false}:BONE[a.k]?{roughness:.8}:{}));m.ud={k:a.k,ids:[a.i],c,name:a.n};return m});
 DM=dogC[key];for(const m of DM){m.ud.ids=[D.byK[m.ud.k]];G.dog.add(m)}
 if(!skinM){skinM=new T.Mesh(surf(body,[-9,-25,-10,9,27,10],60),mat('#d8b89a',{transparent:true,opacity:.13,depthWrite:false}));skinM.renderOrder=3;G.dog.add(skinM)}visDog();clipAll()}
function visDog(){const x=S.tab==='xray',bone=BONE,chest={heart:1,lung:1,trachea:1,pleural:1};for(const m of DM){const k=m.ud.k;m.visible=x?(bone[k]?S.around:k==='lung'?S.around:true):bone[k]?S.around&&k!=='sternum'&&k!=='humerus'&&k!=='scapula':!chest[k]||(k==='heart'&&S.around)}if(skinM)skinM.visible=true}
function clipAll(){const on=S.cut&&(S.tab==='echo'||S.tab==='abdo');for(const m of[...HM,...leaf,...DM])m.material.clippingPlanes=on?[clipP]:null,m.material.needsUpdate=true}
function paint3(){for(const m of[...HM,...DM]){const on=S.hlKeys?S.hlKeys.has(m.ud.k):S.hl>=0&&m.ud.ids.includes(S.hl);m.material.emissive.copy(Lc(on?'#f0664f':'#000000'));m.material.emissiveIntensity=on?.75:0}}

// ---------- image pane
let film=null,ray=null,plate,beamL,ciText='';const filmC={};
function fit(w,h){const b=$('im'),k=Math.min((b.clientWidth-16)/w,(b.clientHeight-16)/h);for(const c of[pic,ov]){c.style.width=w*k+'px';c.style.height=h*k+'px'}const d=Math.min(devicePixelRatio||1,2);ov.width=w*k*d;ov.height=h*k*d;return k*d}
function drawOver(items,k){ox.clearRect(0,0,ov.width,ov.height);const fs=13*Math.min(devicePixelRatio||1,2);ox.font=`600 ${fs}px "Hanken Grotesk",system-ui,sans-serif`;ox.textBaseline='middle';const used=[];
 for(const it of items){const w=ox.measureText(it.n).width+fs*.8,h=fs*1.55;let x=cl(it.x*k-w/2,2,ov.width-w-2),y=cl(it.y*k-h/2,2,ov.height-h-2),go=0;for(let i=0;i<9;i++){const c=used.find(u=>x<u[0]+u[2]&&x+w>u[0]&&y<u[1]+h&&y+h>u[1]);if(!c)break;y=c[1]+h+1;if(y+h>ov.height){go=1;break}}if(go)continue;used.push([x,y,w]);ox.fillStyle=it.hot?'#f08a7c':'#082c3ad0';ox.beginPath();ox.rect(x,y,w,h);ox.fill();ox.fillStyle=it.hot?'#2b0d0a':'#f4f0e8';ox.fillText(it.n,x+fs*.4,y+h/2+1)}}
const nameOf=i=>S.tab==='echo'?HN[i]:D?.A[i]?.n,quiet=new Set(['Abdominal fat','Body wall','Atrial wall','Right ventricular wall','Mediastinum']);
let sample=null,Hnow=null,scl=1,Kim=1;
function labelsUS(){const C=scan.centres(IW),L=[],seen={};for(const o in C){const n=nameOf(o);if(C[o].n<14&&+o!==S.hl)continue;if(quiet.has(n)&&+o!==S.hl)continue;if(seen[n]&&seen[n].c>C[o].n)continue;seen[n]={n,x:C[o].x,y:C[o].y,c:C[o].n,hot:+o===S.hl}}for(const n in seen)L.push(seen[n]);L.sort((a,b)=>b.hot-a.hot||b.c-a.c);drawOver(S.labels&&!S.quiz?L:[],Kim);
 // depth ruler
 const z=scan.size(cfg,IW),u=Kim*IW/z.w,x=ov.width-3,y0=cfg.R0*(1-Math.cos(cfg.angle/2));ox.fillStyle='#c4dbe0';const st=scl<.8?.5:1,d=Math.min(devicePixelRatio||1,2);for(let c=0;c<=cfg.depth*scl;c+=st)ox.fillRect(x-(c%5===0?10*d:5*d),(y0+c/scl)*u,(c%5===0?10:5)*d,1.5*d);
 // what a machine screen shows: depth, grey scale, and the side of the probe marker
 ox.font=`${11*d}px "Hanken Grotesk",system-ui,sans-serif`;ox.textBaseline='middle';ox.textAlign='right';for(let c=scl<.8?1:2;c<=cfg.depth*scl;c+=scl<.8?1:2)ox.fillText(c,x-13*d,(y0+c/scl)*u);ox.textAlign='left';
 const gb=ox.createLinearGradient(0,8*d,0,86*d);gb.addColorStop(0,'#fff');gb.addColorStop(1,'#000');ox.fillStyle=gb;ox.fillRect(6*d,8*d,7*d,78*d);ox.fillStyle='#c4dbe0';ox.fillText((S.tab==='echo'?'Phased array':'Microconvex')+' · '+(cfg.depth*scl).toFixed(scl<.8?1:0)+' cm',20*d,14*d);ox.fillText('Simulated',20*d,29*d);
 const mx=ov.width/2+(S.tab==='echo'?1:-1)*26*d;ox.fillStyle='#f08a7c';ox.beginPath();ox.arc(mx,9*d,4.5*d,0,6.3);ox.fill();
 // ECG under the image, with a marker at this moment of the beat
 if(S.tab==='echo'){const w=ov.width,h=ov.height,x0=w*.5,x1=w-16*d,b=h-12*d,amp=h*.085;ox.strokeStyle='#6fdc8c';ox.lineWidth=1.6*d;ox.lineJoin='round';ox.beginPath();for(let i=0;i<=220;i++){const q=i/220,y=b-amp*ecg(q*2+.75);i?ox.lineTo(x0+q*(x1-x0),y):ox.moveTo(x0,y)}ox.stroke();const q=((S.f+.25)%1)/2+(S.f<.75?0:0),X=x0+(((S.f-.75+1)%1)/2)*(x1-x0);ox.fillStyle='#f4f0e8';ox.fillRect(X-d,b-amp*1.15,2*d,amp*1.45)}}
function runUS(){scan.run(sample,cfg);const z=scan.paint(px,IW,S.hl);if(ok)tex.needsUpdate=true;Kim=fit(IW,z.H);labelsUS()}
function probeCfg(){const e=S.tab==='echo',V=(e?ECHO_VIEWS:ABDO_VIEWS)[S.view[S.tab]];let d=unit(V.d),r=unit(add(V.r,d,-dot(V.r,d))),o;const[sl,tl,rt]=S.adj;if(rt)r=rotAbout(r,d,rt*Math.PI/180);
 if(e){o=[...V.o];if(S.view.echo===3||S.view.echo===4)o[1]+=heart(S.cond.echo,0).yA-2.23;o=add(o,r,sl)}else{const t=add(V.t,r,sl);o=skin(t,d)}
 if(tl){const n=unit(cross(d,r));const a=tl*Math.PI/180;d=unit(rotAbout(d,r,a))}
 cfg={o,d,r,angle:e?1.52:1.25,R0:e?.35:1.5,depth:V.depth,wall:e?.75:0};if(!e){/* start on the skin for the tilted beam too */}if(ok)setFan(cfg)}

// ---------- X-ray
function shoot(){const v=S.view.xray,key=S.cond.xray+v;const o={...XRAY_STATES[S.cond.xray].o,up:XV[v].up};D=dog(o);buildDog(o);$('busy').hidden=!!realNow();const job=key;
 setTimeout(()=>{if(S.tab!=='xray'||job!==S.cond.xray+S.view.xray)return;film=filmC[key]||(filmC[key]=xray(D,v));$('busy').hidden=true;const k=3,w=film.W,h=film.H,t=document.createElement('canvas');t.width=w;t.height=h;const c=t.getContext('2d'),im=c.createImageData(w,h);for(let i=0;i<w*h;i++){const g=255*film.G[i];im.data[i*4]=g;im.data[i*4+1]=g;im.data[i*4+2]=g;im.data[i*4+3]=255}c.putImageData(im,0,0);
  pic.width=w*k;pic.height=h*k;px.imageSmoothingEnabled=true;px.imageSmoothingQuality='high';px.drawImage(t,0,0,w*k,h*k);
  // lead side marker, as on a real film
  px.fillStyle='#dcdcdc';px.font='700 '+(film.lat?30:26)+'px "Hanken Grotesk",system-ui,sans-serif';px.textBaseline='alphabetic';if(film.lat)px.fillText(v==='rl'?'R':'L',14,h*k-14);else px.fillText('R',10,36);px.font='13px "Hanken Grotesk",system-ui,sans-serif';px.fillStyle='#9a9a9a';px.textAlign='right';px.fillText('Simulated · dog 15 kg',w*k-8,film.lat?h*k-10:h*k-8);px.textAlign='left';
  const a=px.getImageData(0,0,w*k,h*k),q=a.data;for(let i=0;i<q.length;i+=4){const n=(NZ[(i*7919>>>2)&262143]-1)*(5+q[i]*.03);q[i]+=n;q[i+1]+=n;q[i+2]+=n}px.putImageData(a,0,0);ray=null;S.hlKeys=null;overX();if(ok){tex.needsUpdate=true;plate3()}info();if(S.quiz)nextQ()},40)}
function plate3(){if(!plate){plate=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));plate.frustumCulled=false;sc.add(plate);beamL=new T.Mesh(new T.CylinderGeometry(.16,.16,1,8),new T.MeshBasicMaterial({color:'#f08a7c'}));sc.add(beamL)}
 const y0=-25,y1=27,z0=-10,z1=9.7,v=S.view.xray,P=v==='vd'?[-9.2,y1,-11.5,9.2,y1,-11.5,-9.2,y0,-11.5,9.2,y0,-11.5]:(x=>[x,y1,z0,x,y0,z0,x,y1,z1,x,y0,z1])(v==='rl'?-11:11);const g=plate.geometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,2,1,1,2,3]);beamL.visible=false}
function overX(){if(!film)return;const k=3;Kim=fit(film.W*k,film.H*k);const L=[];if(S.labels&&!S.quiz){const seen=new Set();for(const a of D.A){if(['ribs','lungv','med','fat','hv','pv','pleural','air','fluid','la','ra','pancreas','jej','gb','duo','sternum','humerus','scapula'].includes(a.k)||seen.has(a.n))continue;seen.add(a.n);let c=[(a.b[0]+a.b[3])/2,(a.b[1]+a.b[4])/2,(a.b[2]+a.b[5])/2];if(a.k==='lung')c=[5,19,1];if(a.k==='trachea')c=[0,22,-3.6];if(a.k==='aorta')c=[.6,9,-4.8];if(a.k==='cvc')c=[-1.1,8,-.4];if(a.k==='spine')c=[0,-4,-6.5];if(a.k==='colon')c=[1.4,-10,-2];if(a.k==='liver')c=[-3,3.4,3.5];const p=film.toPix(c);L.push({n:a.n,x:p[0]*k,y:p[1]*k,hot:S.hlKeys?.has(a.k)})}}
 drawOver(L,Kim);const d=Math.min(devicePixelRatio||1,2);
 if(S.vhs&&film.lat&&D.vhs){const h=D.heart,w=Math.abs(h.m[0][0])<Math.abs(h.m[2][0])?0:2;ox.lineWidth=2.5*d;ox.strokeStyle='#ffd7a8';for(const[i,r]of[[1,h.r[1]],[w,h.r[w]]]){const a=film.toPix(add(h.c,h.m[i],r)),b=film.toPix(add(h.c,h.m[i],-r));ox.beginPath();ox.moveTo(a[0]*k*Kim,a[1]*k*Kim);ox.lineTo(b[0]*k*Kim,b[1]*k*Kim);ox.stroke()}}
 if(ray){ox.strokeStyle='#f08a7c';ox.lineWidth=2*d;ox.beginPath();ox.arc(ray.u*k*Kim,ray.v*k*Kim,9*d,0,6.3);ox.stroke()}}
pic.onclick=ov.onclick=e=>{const b=ov.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
 if(S.tab==='xray'){if(!film)return;const u=x*film.W,v=y*film.H,L=film.ray(u,v);if(!L.length)return;ray={u,v,L};if(S.quiz)return answer(L.map(q=>CN[q.k]));S.hlKeys=new Set(L.map(q=>q.k));if(ok){const q=S.view.xray,X=film.x0+u*XS,Y=film.ytop-(q==='vd'?v:u)*XS,Z=film.z0+v*XS;beamL.visible=true;beamL.scale.set(1,30,1);beamL.position.set(q==='vd'?X:0,Y,q==='vd'?0:Z);beamL.rotation.set(q==='vd'?Math.PI/2:0,0,q==='vd'?0:Math.PI/2)}overX();paint3();info();return}
 const o=scan.at(x*pic.width,y*pic.height,IW);if(o===-2)return;if(S.quiz)return answer([nameOf(o)]);S.hl=o===S.hl?-1:o;paint3();dirty=true;info()};

// ---------- real pictures from the class notes
const realList=()=>{const t=S.tab;if(t==='surg')return null;return REAL[t][t==='xray'?S.cond.xray+'|'+S.view.xray:S.view[t]+'|'+S.cond[t]]||null};
const realNow=()=>{const L=realList();return L&&S.real&&!S.moved&&!S.quiz?L[S.ri%L.length]:null};
function showReal(){const R=realNow(),L=realList();$('rl').hidden=!R;pic.hidden=ov.hidden=!!R;$('nx').hidden=!R||L.length<2;if(R){const u='real/'+R.f+'.jpg';if(!$('rl').src.endsWith(u))$('rl').src=u;$('rl').alt=R.c;$('busy').hidden=true}$('ci').textContent=R?'Real picture from your class notes':ciText;$('tog').querySelector('[data-k=real]')?.setAttribute('aria-pressed',!!R)}
$('nx').onclick=()=>{S.ri++;showReal();info()};

// ---------- surgery
const surgC={};let SG=null;
function useSurg(){const k=S.view.surg,d=SURG[k];if(ok){if(!surgC[k]){const g=new T.Group();G.surg.add(g);surgC[k]={g,...d.make(T,g)}}for(const q in surgC)surgC[q].g.visible=q===k;SG=surgC[k];SG.vis({inside:S.inside,around:S.around});SG.update(S.p)}
 $('t').max=d.stages.length-1;$('t').step=.01;$('tags').innerHTML='';SG&&Object.keys(SG.tags).forEach(n=>{const e=document.createElement('span');e.className='tag';e.textContent=n;$('tags').append(e)})}
const pv=T&&new T.Vector3();
function tags3(){const on=S.tab==='surg'&&S.labels&&SG;$('tags').hidden=!on;if(!on)return;const used=[];cam.updateMatrixWorld();[...$('tags').children].forEach((e,i)=>{const n=e.textContent;pv.copy(SG.tags[n]).project(cam);const w=e.offsetWidth;let x=cl((pv.x+1)/2*W3+10,4,W3-w-4),y=cl((1-pv.y)/2*H3-10,4,H3-54),hide=SG.tags[n].y>90||pv.z>1||Math.abs(pv.x)>1||Math.abs(pv.y)>.97;for(let k=0;k<8;k++){const h=used.find(q=>x<q[0]+q[2]+3&&x+w+3>q[0]&&Math.abs(y-q[1])<26);if(!h)break;y=h[1]+27}if(y>H3-50)hide=true;e.style.visibility=hide?'hidden':'';if(!hide)used.push([x,y,w]);e.style.transform=`translate(${x}px,${y}px)`})}

// ---------- quiz
const ARE=/s$/,X_ASK=['Heart','Liver','Stomach','Bladder','Trachea','Left kidney','Right kidney','Spleen','Colon','Caudal vena cava','Spine','Pelvis','Aorta','Femur'];
function startQ(){S.quiz={n:0,ok:0,ask:'',lock:0};showReal();S.hl=-1;S.hlKeys=null;ray=null;$('ask').hidden=false;$('tog').querySelector('[data-k=quiz]')?.setAttribute('aria-pressed',true);if(S.tab==='xray'){overX();nextQ()}else{S.play=false;pickView()}}
function endQ(){S.quiz=null;$('ask').hidden=true;refresh()}
function pickView(){const L=S.tab==='echo'?ECHO_VIEWS:ABDO_VIEWS;let i;do i=Math.floor(Math.random()*L.length);while(i===S.view[S.tab]);S.view[S.tab]=i;S.adj=[0,0,0];if(S.tab==='echo')S.f=[0,.33,.54][Math.floor(Math.random()*3)];refresh(true);runNow();nextQ()}
function nextQ(){const q=S.quiz;if(!q)return;let L;if(S.tab==='xray'){L=X_ASK.filter(n=>D.A.some(a=>a.n===n));if(!film.lat)L=L.filter(n=>!['Aorta','Trachea'].includes(n))}else{const C=scan.centres(IW);L=[...new Set(Object.keys(C).filter(o=>C[o].n>=22).map(nameOf))].filter(n=>!quiet.has(n)&&!/Lungs|Aortic/.test(n))}L=L.filter(n=>n!==q.ask);q.ask=L[Math.floor(Math.random()*L.length)];$('q').textContent='Tap the '+q.ask.replace(/^(?!LV)./,c=>c.toLowerCase());score()}
const score=()=>$('score').textContent=S.quiz.n?`${S.quiz.ok} of ${S.quiz.n} right first time`:'First one';
function answer(names){const q=S.quiz;if(!q||q.lock)return;const hit=names.includes(q.ask);if(!q.tried){q.n++;if(hit)q.ok++}q.tried=!hit;score();
 if(hit){q.lock=1;$('q').textContent='Yes: '+q.ask;if(S.tab==='xray'){S.hlKeys=new Set(D.A.filter(a=>a.n===q.ask).map(a=>a.k));overX();paint3()}else{S.hl=[...Array(60).keys()].find(i=>nameOf(i)===q.ask);paint3();runNow()}setTimeout(()=>{if(S.quiz!==q)return;q.lock=0;q.tried=false;S.hl=-1;S.hlKeys=null;ray=null;paint3();if(S.tab==='xray'){overX();nextQ()}else if(Math.random()<.5)pickView();else{runNow();nextQ()}},1500)}
 else{if(S.tab==='xray')overX();const w=names.filter(n=>n&&n!=='Body wall').slice(0,3).join(', ');$('q').textContent=(w?'That is: '+w:'Nothing named there')+'. Try again: '+q.ask}}
$('skip').onclick=()=>{if(S.quiz.lock)return;S.quiz.tried=false;S.tab==='xray'?nextQ():pickView()};$('endq').onclick=endQ;

// ---------- interface
const li=a=>`<ul>${a.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`;
let infoKey='';
function info(){let h='';if(S.quiz){h='<h2>Find it</h2><p>Tap the structure on the black image. The 3D model shows you where the slice is. Labels are off until you finish.</p>'}
 else if(S.tab==='surg'){const d=SURG[S.view.surg],s=d.stages[Math.round(S.p)];h=`<h2>${esc(s[1])}</h2><p>${esc(s[2])}</p><p class="k">${esc(s[3])}</p>`}
 else if(S.tab==='xray'){const v=XV[S.view.xray],c=XRAY_STATES[S.cond.xray];h=`<h2>${esc(v.s)}: ${esc(/^[A-Z]{2}/.test(c.name)?c.name:c.name.toLowerCase())}</h2>`;if(ray)h+=`<p><b>The beam crosses here, from ${S.view.xray==='vd'?'belly to back':'left to right'}:</b> ${ray.L.map(q=>esc(CN[q.k])).join(', ')}.</p><p>All of these add up to one grey value. That is why you always need two views.</p>`;h+=`<p>${esc(c.text)}</p><p>${esc(v.how)}</p>`;if(!ray)h+='<p class="k">Tap any point of the X-ray to see everything the beam went through.</p>';if(S.vhs)h+=film&&film.lat?`<p class="k">Vertebral heart score of this model: ${D.vhs.toFixed(1)}. Most dogs are between 8.7 and 10.7, with breed differences; above 10.5 suggests an enlarged heart. Cats: up to about 8.</p>`:'<p class="k">Measure the vertebral heart score on the lateral view.</p>'}
 else{const e=S.tab==='echo',v=(e?ECHO_VIEWS:ABDO_VIEWS)[S.view[S.tab]],c=(e?HEART_STATES:ABDO_STATES)[S.cond[S.tab]];h=`<h2>${esc(v.n)}</h2>`;if(S.hl>=0)h+=`<p class="k"><b>${esc(nameOf(S.hl))}</b> is highlighted in both images.</p>`;h+=`<p><b>Probe:</b> ${esc(v.how)}</p><p><b>You should see:</b></p>${li(v.see)}<p><b>What it is for:</b> ${esc(v.use)}</p>`;if(v.normal)h+=`<p><b>Normal:</b> ${esc(v.normal)}</p>`;h+=`<p class="k"><b>${esc(c.name)}:</b> ${esc(c.text)}</p>`}
 const R=realNow();if(R){const L=realList();h=h.replace('</h2>',`</h2><p class="k"><b>Real picture${L.length>1?` ${S.ri%L.length+1} of ${L.length}`:''}:</b> ${esc(R.c)} ${S.tab==='xray'?'Turn “Real picture” off':'Turn “Real picture” off, or move the probe,'} to go back to the simulated image you can tap.</p>`)}
 if(h!==infoKey){infoKey=h;$('info').innerHTML=h}reads()}
let rk='';function reads(){let L=[];if(S.tab==='surg'&&SG)L=SG.read(S.p);else if(S.tab==='echo'&&Hnow){const n=Hnow.now,d=heart(S.cond.echo,0).now,s=heart(S.cond.echo,.33).now;L=[['LV diameter now',n.lv.toFixed(1)+' cm'],['Wall now',(n.w*10).toFixed(0)+' mm'],['Moment',heartText(S.f)[0]],['LA : Ao',d.laao.toFixed(1)],['Fractional shortening',Math.round((1-s.lv/d.lv)*100)+'%'],['Size shown',HEART_STATES[S.cond.echo].sc<1?'Cat':'Dog, 15 kg']]}
 const h=L.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('');if(h!==rk){rk=h;$('dl').innerHTML=h}}
const SL=[['Slide',-3,3,.1,' cm'],['Fan (tilt)',-35,35,1,'°'],['Rotate',-90,90,2,'°']];
function sliders(){const on=S.tab==='echo'||S.tab==='abdo';$('sl').innerHTML=on?SL.map(([n,a,b,s,u],i)=>`<label>${n}<input id="a${i}" type="range" min="${a}" max="${b}" step="${s}" value="${S.adj[i]}"><output id="o${i}">${S.adj[i]}${u}</output></label>`).join(''):'';if(on)SL.forEach((q,i)=>$('a'+i).oninput=e=>{S.adj[i]=+e.target.value;$('o'+i).textContent=S.adj[i]+q[4];S.hl=-1;S.moved=true;showReal();paint3();probeCfg();dirty=true;info()})}
let dirty=true;
function refresh(cam0){const t=S.tab;save();press($('tabs'),t);const one=t==='surg';$('stage').className=one?'one':t==='xray'?'film':'';$('im').hidden=one;$('run').hidden=t==='abdo'||t==='xray';$('sl').hidden=!(t==='echo'||t==='abdo');
 const list=one?Object.keys(SURG).map(k=>[k,SURG[k].s]):t==='xray'?Object.keys(XV).map(k=>[k,XV[k].s]):(t==='echo'?ECHO_VIEWS:ABDO_VIEWS).map((v,i)=>[i,v.s]);
 btns($('views'),list,S.view[t],k=>{S.view[t]=isNaN(k)?k:+k;S.adj=[0,0,0];S.hl=-1;S.hlKeys=null;S.moved=false;S.ri=0;if(t==='surg'){S.p=0;S.play=false;S.inside=false;S.around=true}if(S.quiz)endQ();refresh(true)});
 const rr=realList()?[['real','Real picture']]:[];const tg=one?[['labels','Labels'],['inside',SURG[S.view.surg].tog[0]],['around',SURG[S.view.surg].tog[1]]]:t==='xray'?[...rr,['quiz','Find it'],['labels','Labels'],['around','Bones and lungs in 3D'],['vhs','Measure heart (VHS)']]:[...rr,['quiz','Find it'],['labels','Labels'],['cut','Cut the model at the slice'],...(t==='abdo'?[['around','Bones']]:[['chambers','Colour the chambers']]),['match','Turn model to match'],['reset','Reset probe']];
 btns($('tog'),tg,null,k=>{if(k==='quiz')return S.quiz?endQ():startQ();if(k==='match')return view3();if(k==='reset'){S.adj=[0,0,0];S.moved=false;return refresh(true)}if(k==='real'){S.real=!(S.real&&!S.moved);S.moved=false;save();showReal();info();if(S.tab==='xray')overX();else dirty=true;return}S[k]=!S[k];if(one&&SG)SG.vis({inside:S.inside,around:S.around});if(k==='cut')clipAll();if(k==='chambers')tintHeart();if(DM.length)visDog();$('tog').querySelector(`[data-k=${k}]`).setAttribute('aria-pressed',S[k]);if(t==='xray'){overX();info()}else dirty=true});
 for(const[k]of tg){const b=$('tog').querySelector(`[data-k=${k}]`);if(k==='match'||k==='reset')b.removeAttribute('aria-pressed');else b.setAttribute('aria-pressed',k==='quiz'?!!S.quiz:!!S[k])}
 if(one){const d=SURG[S.view.surg];$('sc').textContent='Stage';btns($('states'),d.stages.map((s,i)=>[i,s[0]]),Math.round(S.p),k=>{S.play=false;S.goal=+k});
  let c=$('cams');if(!c){c=document.createElement('div');c.id='cams';c.className='row wrap';$('sl').before(c)}c.hidden=false;btns(c,Object.keys(d.views).map(k=>[k,k]),Object.keys(d.views)[0],k=>{goTo(d.views[k],d.ctr||[0,.25,0],d.dist);press(c,k)})}
 else{if($('cams'))$('cams').hidden=true;$('sc').textContent='Condition';const C=t==='echo'?HEART_STATES:t==='abdo'?ABDO_STATES:XRAY_STATES;btns($('states'),Object.keys(C).map(k=>[k,C[k].name]),S.cond[t],k=>{S.cond[t]=k;S.hl=-1;S.hlKeys=null;S.ri=0;S.moved=false;if(S.quiz)endQ();refresh()})}
 $('ci').textContent=ciText=t==='echo'?['Apex left, base right','Apex left, base right','Caudal left, cranial right','Caudal left, cranial right','Caudal left, cranial right','Right heart left, left heart right'][S.view.echo]+' · tap to name':t==='abdo'?(Math.abs(ABDO_VIEWS[S.view.abdo].r[1])>.5?'Cranial left, caudal right':'Transverse')+' · tap to name':t==='xray'?(S.view.xray==='vd'?'Dog’s left on the right':'Head on the left'):'';
 sliders();if(ok){G.surg.visible=one;G.echo.visible=t==='echo';G.dog.visible=t==='abdo'||t==='xray';fan.visible=probe.visible=t==='echo'||t==='abdo';if(plate){plate.visible=t==='xray';beamL.visible=false}}
 ray=null;if(t!=='xray')film=null;
 if(one){useSurg();$('t').value=S.p}else{scl=t==='echo'?HEART_STATES[S.cond.echo].sc:1;$('tags').innerHTML=''}
 if(t==='echo'){$('t').max=1;$('t').step=.005;buildHeart(S.cond.echo);probeCfg();setHeart()}
 if(t==='abdo'){const o={...ABDO_STATES[S.cond.abdo].o,scan:1};D=dog(o);sample=D.sample;buildDog(o);probeCfg()}
 if(t==='xray')shoot();
 paint3();if(cam0)view3(cam0==='now');playLabel();showReal();info();dirty=true}
function view3(now){if(!ok)return;const t=S.tab;if(t==='surg'){const d=SURG[S.view.surg];goTo(Object.values(d.views)[0],d.ctr||[0,.25,0],d.dist,now);return}if(t==='xray'){const v=S.view.xray;let b=v==='vd'?[[1,0,0],[0,1,0],[0,0,1]]:v==='rl'?[[0,-1,0],[0,0,-1],[1,0,0]]:[[0,1,0],[0,0,-1],[-1,0,0]];const u=b[1];b=b.map(q=>rotAbout(q,u,-.4));const r=b[0];goTo(b.map(q=>rotAbout(q,r,-.25)),[0,1,0],v==='vd'?112:88,now);return}
 const c=cfg;goTo(facing(c),add(c.o,c.d,c.depth*.42),t==='echo'?25:30,now)}
function setHeart(){Hnow=heart(S.cond.echo,S.f);sample=Hnow.sample;if(ok&&HM.length)poseHeart(Hnow,S.f);$('t').value=S.f}
function runNow(){if(S.tab==='echo')setHeart();if(S.tab==='echo'||S.tab==='abdo')runUS();dirty=false}
const playLabel=()=>$('play').textContent=S.play?'Pause':S.tab==='surg'&&S.p>=SURG[S.view.surg].stages.length-1?'Replay':S.tab==='echo'?'Beat':'Play';
$('play').onclick=()=>{S.goal=null;if(S.tab==='surg'&&!S.play&&S.p>=+$('t').max)setP(0);S.play=!S.play;playLabel()};
$('t').oninput=e=>{S.play=false;S.goal=null;if(S.tab==='echo'){S.f=Math.min(.999,+e.target.value);setHeart();dirty=true;info()}else setP(+e.target.value);playLabel()};
function setP(p){S.p=cl(p,0,+$('t').max);if(SG)SG.update(S.p);$('t').value=S.p;press($('states'),Math.round(S.p));info()}
btns($('tabs'),Object.entries(TABS),S.tab,k=>{S.moved=false;S.ri=0;if(S.quiz){S.quiz=null;$('ask').hidden=true}S.tab=k;S.play=k==='echo'&&!matchMedia('(prefers-reduced-motion:reduce)').matches;S.adj=[0,0,0];S.hl=-1;S.hlKeys=null;refresh('now')});
new ResizeObserver(()=>{if(S.tab==='xray')overX();else if(S.tab!=='surg')dirty=true}).observe($('im'));

let was=performance.now(),acc=0;
function frame(now){const dt=Math.min(.06,(now-was)/1000);was=now;requestAnimationFrame(frame);
 if(S.tab==='surg'){if(S.play){setP(S.p+dt*.42);if(S.p>=+$('t').max){S.play=false;playLabel()}}else if(S.goal!=null){const g=S.goal-S.p,s=dt*1.3;if(Math.abs(g)<=s){setP(S.goal);S.goal=null;playLabel()}else setP(S.p+Math.sign(g)*s)}}
 if(S.tab==='echo'&&S.play){S.f=(S.f+dt*.55)%1;acc+=dt;if(acc>.055){acc=0;dirty=true;info()}}
 if(dirty&&(S.tab==='echo'||S.tab==='abdo'))runNow();
 if(!ok)return;if(moving){const k=1-Math.exp(-dt*6);Q.slerp(want,k);ctr.lerp(ctrW,k);dist=mix(dist,distW,k);if(Q.angleTo(want)<.004&&Math.abs(dist-distW)<.05){Q.copy(want);ctr.copy(ctrW);moving=false}}
 const far=dist*Math.max(1,1.05/cam.aspect);cam.quaternion.copy(Q);cam.position.set(0,0,far).applyQuaternion(Q).add(ctr);R.render(sc,cam);tags3()}
try{if(!T)throw Error('three.js did not load');init3();G.dog=new T.Group();sc.add(G.dog);makeFan();$('msg').remove()}catch(e){ok=false;$('msg').textContent='The 3D view could not start in this browser. The ultrasound and X-ray images still work.';console.error(e)}
S.play=S.tab==='echo'&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
const boot=d=>{if(d&&TABS[d.tab]){S.tab=d.tab;Object.assign(S.view,d.view);Object.assign(S.cond,d.cond);S.p=+d.p||0}refresh('now');requestAnimationFrame(frame)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({tab:S.tab,view:S.view,cond:S.cond,p:S.p}));hot?.ready?hot.ready(boot):boot(hot?.data);
}
