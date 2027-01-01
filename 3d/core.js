// Shared geometry: every structure is a signed distance function (negative inside).
// One definition gives the 3D mesh, the ultrasound slice and the X-ray shadow.
const mix=(a,b,t)=>a+(b-a)*t, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const rotAbout=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),x=cross(k,v),d=dot(k,v)*(1-c);return[0,1,2].map(i=>v[i]*c+x[i]*s+k[i]*d)};

// ellipsoid; m = optional [ux,uy,uz] rows (local axes)
function ell(c,r,m){return(x,y,z)=>{x-=c[0];y-=c[1];z-=c[2];if(m){const a=x*m[0][0]+y*m[0][1]+z*m[0][2],b=x*m[1][0]+y*m[1][1]+z*m[1][2];z=x*m[2][0]+y*m[2][1]+z*m[2][2];x=a;y=b}
 const p=x/r[0],q=y/r[1],s=z/r[2],k=Math.sqrt(p*p+q*q+s*s),u=p/r[0],v=q/r[1],w=s/r[2],g=Math.sqrt(u*u+v*v+w*w);return g<1e-6?-Math.min(r[0],r[1],r[2]):k*(k-1)/g}}
// smooth curve through [x,y,z,r] points
function curve(P,n){const o=[],L=P.length-1;for(let i=0;i<=n;i++){const u=i/n*L,k=Math.min(L-1,Math.floor(u)),t=u-k,a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(L,k+2)];
 o.push([0,1,2,3].map(j=>j>2?mix(b[3],c[3],t):.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}return o}
function segs(list){const A=[];for(const c of list)for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];A.push([a[0],a[1],a[2],e[0],e[1],e[2],1/(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]||1),a[3],b[3]-a[3]])}
 return(x,y,z)=>{let m=1e9;for(let i=0;i<A.length;i++){const s=A[i],X=x-s[0],Y=y-s[1],Z=z-s[2];let t=(X*s[3]+Y*s[4]+Z*s[5])*s[6];t=t<0?0:t>1?1:t;const p=X-t*s[3],q=Y-t*s[4],r=Z-t*s[5],d=Math.sqrt(p*p+q*q+r*r)-s[7]-t*s[8];if(d<m)m=d}return m}}
const boxOf=(list,pad=0)=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const c of list)for(const p of c)for(let i=0;i<3;i++){b[i]=Math.min(b[i],p[i]-p[3]-pad);b[i+3]=Math.max(b[i+3],p[i]+p[3]+pad)}return b};
const tubeO=(P,n=16)=>{const c=curve(P,n);return{f:segs([c]),b:boxOf([c]),c}};
const ellO=(c,r,m)=>{const R=m?Math.max(...r):0;return{f:ell(c,r,m),b:[...c.map((v,i)=>v-(R||r[i])),...c.map((v,i)=>v+(R||r[i]))]}};
const grow=(b,k)=>[b[0]-k,b[1]-k,b[2]-k,b[3]+k,b[4]+k,b[5]+k];

// surface nets: a smooth triangle mesh of f=0 inside box b, n cells on the longest side
function nets(f,b,n){b=grow(b,Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])/n*1.5);
 const s=Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])/n,nx=Math.ceil((b[3]-b[0])/s)+1,ny=Math.ceil((b[4]-b[1])/s)+1,nz=Math.ceil((b[5]-b[2])/s)+1;
 const F=new Float32Array(nx*ny*nz),V=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],st=[1,nx,nx*ny];
 for(let k=0,q=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,q++)F[q]=f(b[0]+i*s,b[1]+j*s,b[2]+k*s);
 const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],g=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const q=i+nx*(j+ny*k);let m=0;for(let c=0;c<8;c++){g[c]=F[q+C[c][0]+nx*(C[c][1]+ny*C[c][2])];if(g[c]<0)m++}
  if(!m||m===8)continue;let x=0,y=0,z=0,w=0;for(const[a,c]of E)if(g[a]<0!==g[c]<0){const t=g[a]/(g[a]-g[c]),A=C[a],B=C[c];x+=A[0]+(B[0]-A[0])*t;y+=A[1]+(B[1]-A[1])*t;z+=A[2]+(B[2]-A[2])*t;w++}
  V[q]=P.length/3;P.push(b[0]+(i+x/w)*s,b[1]+(j+y/w)*s,b[2]+(k+z/w)*s)}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const q=i+nx*(j+ny*k),a=F[q]<0;for(let e=0;e<3;e++){if(a===F[q+st[e]]<0)continue;const u=st[(e+1)%3],v=st[(e+2)%3],A=V[q-u-v],B=V[q-v],D=V[q],G=V[q-u];if(A<0||B<0||D<0||G<0)continue;a?I.push(A,B,D,A,D,G):I.push(A,D,B,A,G,D)}}
 return{P:new Float32Array(P),I}}
// pull vertices onto f=0 and read the normals from the gradient
function settle(f,P,N,it=2){const e=.02;for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1],z=P[i+2],a,b,c;for(let k=0;k<=it;k++){const d=f(x,y,z);a=f(x+e,y,z)-d;b=f(x,y+e,z)-d;c=f(x,y,z+e)-d;const l=Math.sqrt(a*a+b*b+c*c)||1;a/=l;b/=l;c/=l;if(k<it){const s=cl(d,-.25,.25);x-=a*s;y-=b*s;z-=c*s}}
 P[i]=x;P[i+1]=y;P[i+2]=z;N[i]=a;N[i+1]=b;N[i+2]=c}}

// ---- tissues: [grey level, transmission per cm, interface brightness, kind]
// kind 1 = gas (dirty shadow), 2 = bone or stone (clean shadow), 3 = fluid, 4 = air behind a smooth surface (mirror image), 5 = thin bright line, seen best where the beam meets it at 90°
const TI={fat:[.46,.975,.15],muscle:[.26,.97,.2],liver:[.36,.98,.4],spleen:[.52,.98,.45],cortex:[.3,.98,.4],medulla:[.11,.99,.05],sinus:[.78,.86,.2],wall:[.42,.98,.35],serosa:[.7,.98,.1],musc:[.1,.99,0],subm:[.66,.98,0],mucosa:[.12,.99,0],food:[.4,.9,.1],panc:[.38,.98,.12],adrenal:[.17,.98,.3],
 fluid:[.012,1.1,.3,3],blood:[.018,1.02,.3,3],pvwall:[.85,.97,.3],gas:[.95,.02,1,1],bone:[.95,.01,1,2],stone:[1,.01,1,2],myo:[.34,.985,.3],valve:[.9,.98,.45],peri:[1.25,.96,.15,5],surround:[.26,.97,.1],lung:[.95,.02,1,4]};
const TN=Object.keys(TI),TA=TN.map(k=>TI[k]),tid=Object.fromEntries(TN.map((k,i)=>[k,i]));
// Rayleigh-distributed numbers with mean 1: the statistics of ultrasound speckle
const NZ=(()=>{const a=new Float32Array(1<<18);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<a.length;i++)a[i]=Math.min(2.6,Math.sqrt(-2*Math.log(r()+1e-6))*.8);return a})();
const hsh=(i,j,k)=>NZ[((i*73856093)^(j*19349663)^(k*83492791))&262143];
// smooth noise around 1, for tissue texture
const vn=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 const a=hsh(i,j,k),b=hsh(i+1,j,k),c=hsh(i,j+1,k),d=hsh(i+1,j+1,k),e=hsh(i,j,k+1),f=hsh(i+1,j,k+1),g=hsh(i,j+1,k+1),h=hsh(i+1,j+1,k+1);
 const p=a+(b-a)*u,q=c+(d-c)*u,r=e+(f-e)*u,s=g+(h-g)*u,m=p+(q-p)*v,n=r+(s-r)*v;return m+(n-m)*w};

// Simulated B-mode. hit = {o: structure index, t: tissue index, m: brightness factor}, filled by sample(x,y,z,hit)
class Scan{
 constructor(nl=200,ns=288){this.nl=nl;this.ns=ns;const n=nl*ns;this.O=new Int16Array(n);this.Ti=new Uint8Array(n);this.A=new Float32Array(n);this.B=new Float32Array(n);this.M=new Float32Array(n);this.key=''}
 size(c,W){const a=c.angle/2,w=2*(c.R0+c.depth)*Math.sin(a),h=c.R0+c.depth-c.R0*Math.cos(a);return{w,h,W,H:Math.round(W*h/w)}}
 run(sample,c){const{nl,ns,O,Ti,A,B,M}=this,hit={o:-1,t:0,m:1},apex=add(c.o,c.d,-c.R0),k=c.grain||24,wall=c.wall||0,sur=tid.surround,mus=tid.muscle,st=c.depth/(ns-1);
  for(let l=0;l<nl;l++){const a=(l/(nl-1)-.5)*c.angle,s=Math.sin(a),q=Math.cos(a),dx=c.d[0]*q+c.r[0]*s,dy=c.d[1]*q+c.r[1]*s,dz=c.d[2]*q+c.r[2]*s;
   for(let i=0;i<ns;i++){const R=c.R0+i*st,x=apex[0]+dx*R,y=apex[1]+dy*R,z=apex[2]+dz*R,n=l*ns+i;hit.o=-1;hit.t=0;hit.m=1;sample(x,y,z,hit);
    // chest wall in front of the heart: skin, fat, then muscle with bright fascia lines
    if(wall&&hit.t===sur){const u=(R-c.R0)/wall;if(u<1){hit.t=mus;hit.m=u<.1?2.3:u<.36?.6:1+1.6*Math.exp(-(((u-.4)/.03)**2))+1.3*Math.exp(-(((u-.7)/.03)**2))+2*Math.exp(-(((u-.97)/.03)**2))}}
    O[n]=hit.o;Ti[n]=hit.t;M[n]=hit.m;A[n]=hsh(Math.floor((x+40)*k),Math.floor((y+40)*k),Math.floor((z+40)*k))}}
  for(let l=0;l<nl;l++){let tr=1,sh=-1,kind=0,mir=-1,en=-99;for(let i=0;i<ns;i++){const n=l*ns+i,t=Ti[n],T=TA[t],p=i?Ti[n-1]:t;let g=T[0]*M[n]*A[n]*Math.sqrt(Math.min(1.7,tr));
    if(T[3]===5){const u=l>2?Ti[n-3*ns]:t,v=l<nl-3?Ti[n+3*ns]:t;g*=.2+.4*((u===t)+(v===t))}
    if(mir>=0){const j=2*mir-i;g=j>=0?B[l*ns+j]*.5*Math.exp(-(i-mir)*st*.1):.03*A[n]}
    else if(sh>=0){const e=(i-sh)*st;g=kind===1?(.3*Math.exp(-e*.55)*(.55+.45*Math.cos(e*11))+.07*Math.exp(-e*.15))*A[n]:.03*A[n]}
    else if(t!==p){const u=l>2?Ti[n-3*ns]:t,v=l<nl-3?Ti[n+3*ns]:t,f=(u===t)+(v===t);g+=Math.max(T[2],TA[p][2])*(.12+.44*f)*Math.min(1.1,tr);if(T[3]===1||T[3]===2){sh=i+2;kind=T[3]}else if(T[3]===4)mir=i+2}
    // haze just under the near wall of anything filled with fluid
    if(T[3]===3&&sh<0&&mir<0){if(TA[p][3]!==3)en=i;g+=.09*Math.exp(-(i-en)*st/.3)*A[n]*Math.min(1,tr)}
    tr*=Math.pow(T[1],st);B[n]=g}}
  // the beam is wider than it is deep: blur more across the lines than along them
  for(let l=0;l<nl;l++){const a=l?-ns:0,a2=l>1?-2*ns:a,b=l<nl-1?ns:0,b2=l<nl-2?2*ns:b;for(let i=0;i<ns;i++){const n=l*ns+i;M[n]=(3*B[n]+2*(B[n+a]+B[n+b])+B[n+a2]+B[n+b2])/9}}
  // weaker at the edges and in depth, a little electronic noise far away, ring-down at the probe face
  for(let l=0;l<nl;l++){const e=1-.4*Math.pow(Math.abs(l/(nl-1)-.5)*2,8);for(let i=0;i<ns;i++){const n=l*ns+i,q=i/(ns-1),d=i*st;A[n]=(.5*M[n]+.25*((i?M[n-1]:M[n])+(i<ns-1?M[n+1]:M[n])))*e*(1-.15*q*q)+.02*q*NZ[(n*31+7)&262143]+(d<.3?.3*Math.exp(-d/.06):0)}}
  this.c=c}
 lut(W){const c=this.c,z=this.size(c,W),key=[W,c.angle,c.R0,c.depth].join();if(key===this.key)return z;this.key=key;this.L=new Int32Array(W*z.H).fill(-1);this.Fx=new Float32Array(W*z.H);this.Fy=new Float32Array(W*z.H);
  const u=z.w/W,y0=c.R0*Math.cos(c.angle/2);for(let j=0;j<z.H;j++)for(let i=0;i<W;i++){const x=(i+.5)*u-z.w/2,y=y0+(j+.5)*u,R=Math.hypot(x,y),a=Math.atan2(x,y)/c.angle+.5,q=(R-c.R0)/c.depth;if(a<0||a>1||q<0||q>1)continue;const l=a*(this.nl-1),L=Math.min(this.nl-2,Math.floor(l)),r=q*(this.ns-1),I=Math.min(this.ns-2,Math.floor(r));this.L[j*W+i]=L*this.ns+I;this.Fx[j*W+i]=l-L;this.Fy[j*W+i]=r-I}return z}
 paint(ctx,W,hl=-1){const z=this.lut(W);if(ctx.canvas.width!==W||ctx.canvas.height!==z.H){ctx.canvas.width=W;ctx.canvas.height=z.H}
  const im=ctx.createImageData(W,z.H),d=im.data,{L,Fx,Fy,A,O,ns}=this;for(let n=0;n<L.length;n++){const q=L[n],m=n*4;if(q<0){d[m+3]=0;continue}const f=Fx[n],e=Fy[n],a=A[q]+(A[q+1]-A[q])*e,b=A[q+ns]+(A[q+ns+1]-A[q+ns])*e,g=255*Math.pow(cl((a+(b-a)*f)*1.05),.78),h=hl>=0&&O[(f>.5?q+ns:q)+(e>.5?1:0)]===hl;
   d[m]=h?g*.55+112:g;d[m+1]=h?g*.6+52:g*1.0;d[m+2]=h?g*.6+44:Math.min(255,g*1.03+2);d[m+3]=255}ctx.putImageData(im,0,0);return z}
 at(x,y,W){const q=this.L[Math.floor(y)*W+Math.floor(x)];return q===undefined||q<0?-2:this.O[q]}
 centres(W){const H=Math.round(this.L.length/W),s={};for(let j=2;j<H;j+=4)for(let i=2;i<W;i+=4){const q=this.L[j*W+i];if(q<0)continue;const o=this.O[q];if(o<0)continue;const e=s[o]||(s[o]={n:0,x:0,y:0,p:[]});e.n++;e.x+=i;e.y+=j;e.p.push([i,j])}
  for(const o in s){const e=s[o];e.x/=e.n;e.y/=e.n;let b=1e9,c;for(const p of e.p){const d=(p[0]-e.x)**2+(p[1]-e.y)**2;if(d<b){b=d;c=p}}e.x=c[0];e.y=c[1]}return s}
}
