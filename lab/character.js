/* character.js: the 16-bit character engine shared by every page in /lab.
   Palette, material map, auto-shading, body, faces and poses. */
/* ================= palette ================= */
const R={
  ink:  ['#0d0a16','#17122a','#221a3a','#2e2450'],
  rose: ['#5c2f47','#8b5a74','#b47a9a','#d79cb8'],
  lilac:['#3f3470','#6a5aa8','#b9a7e8','#d9cdf5'],
  hair: ['#14101f','#241d33','#3b3154','#5a4d7d'],
  skin: ['#8b5648','#c08a72','#e3ab92','#f7d5bf'],
  denim:['#2b3554','#3f4d78','#5b6d9c','#8e9cb0'],
  paper:['#b9b0c4','#dcd6cc','#f2efe9','#f5efe6'],
  gold: ['#7a5320','#b8863f','#d8b26a','#f0d9a8'],
  green:['#1f3a2e','#345c47','#4f8a68','#7fbf9a'],
  warn: ['#5e2632','#9a4452','#e08a8a','#f2b8b0']};
const SITE=new Set(['#b47a9a','#b9a7e8','#f5efe6']);
const NAMES={ink:'night',rose:'rose',lilac:'lilac',hair:'hair',skin:'skin',denim:'denim',paper:'paper',gold:'gold',green:'green',warn:'warn'};

const sp=(r,o={})=>({line:r[0],shade:r[1],base:r[2],light:r[3],...o});
const SKIN={line:R.skin[0],edge:R.skin[1],shade:R.skin[2],base:R.skin[3],light:R.skin[3]};
const COMMON={
  hair:{line:R.ink[0],shade:R.hair[0],base:R.hair[1],light:R.hair[2],dither:true},
  skin:SKIN,
  neck:{line:R.skin[0],edge:R.skin[1],shade:R.skin[1],base:R.skin[2],light:R.skin[2]},
  lid:{line:R.ink[0],shade:R.lilac[0],base:R.lilac[1],light:R.lilac[2]},
  wood:{line:R.ink[0],shade:R.rose[0],base:R.gold[0],light:R.gold[1]},
  gear:{line:R.ink[0],shade:R.ink[1],base:R.ink[3],light:R.hair[3]},
  mug:sp(R.rose)};
const OUTFITS={
  casual:{...COMMON,jacket:sp(R.denim,{dither:true}),top:{line:R.paper[0],shade:R.paper[1],base:R.paper[2],light:R.paper[3]},
    bottom:sp(R.ink),leg:SKIN,shoe:{line:R.paper[0],shade:R.paper[1],base:R.paper[3],light:R.paper[3]}},
  blazer:{...COMMON,jacket:{line:R.ink[0],shade:R.ink[3],base:R.lilac[0],light:R.lilac[1],dither:true},
    top:{line:R.ink[0],shade:R.ink[1],base:R.ink[1],light:R.ink[2]},
    bottom:sp(R.ink),leg:sp(R.ink),shoe:{line:R.ink[0],shade:R.ink[1],base:R.ink[2],light:R.hair[3]}}};
let outfit='blazer', scene='station';

/* ================= sprite canvas (material map) ================= */
const W=48,H=64;
class Spr{
  constructor(){this.M=[];this.Z=[];this.O=[];for(let y=0;y<H;y++){this.M.push(Array(W).fill(null));this.Z.push(Array(W).fill(0));this.O.push(Array(W).fill(null))}}
  put(x,y,m,z){if(x<0||y<0||x>=W||y>=H)return;this.M[y][x]=m;this.Z[y][x]=z;this.O[y][x]=null}
  dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;this.O[y][x]=c}
  dotOn(x,y,c,m){if(this.M[y]?.[x]===m&&this.Z[y][x]<3)this.O[y][x]=c}
  ell(cx,cy,rx,ry,m,z,clip){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
    const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1&&(!clip||clip(x,y)))this.put(x,y,m,z)}}
  rect(x0,y0,x1,y1,m,z){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)this.put(x,y,m,z)}
  poly(p,m,z){const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
    for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++)for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++){
      const px=x+.5,py=y+.5;let ins=false;
      for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];
        if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)ins=!ins}
      if(ins)this.put(x,y,m,z)}}
  seg(a,b,r,m,z){for(let y=Math.floor(Math.min(a[1],b[1])-r);y<=Math.ceil(Math.max(a[1],b[1])+r);y++)
    for(let x=Math.floor(Math.min(a[0],b[0])-r);x<=Math.ceil(Math.max(a[0],b[0])+r);x++){
      const px=x+.5,py=y+.5,vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy||1;
      const t=Math.max(0,Math.min(1,((px-a[0])*vx+(py-a[1])*vy)/L)),dx=px-(a[0]+t*vx),dy=py-(a[1]+t*vy);
      if(dx*dx+dy*dy<=r*r)this.put(x,y,m,z)}}
  line(x0,y0,x1,y1,c){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
    const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
    for(;;){this.dot(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
  bob(){for(let y=46;y>0;y--){this.M[y]=this.M[y-1].slice();this.Z[y]=this.Z[y-1].slice();this.O[y]=this.O[y-1].slice()}
    this.M[0]=Array(W).fill(null);this.Z[0]=Array(W).fill(0);this.O[0]=Array(W).fill(null)}
}
const sym=p=>p.concat(p.slice().reverse().map(([x,y])=>[48-x,y]));
const mir=p=>p.map(([x,y])=>[48-x,y]);
const mArm=a=>Object.fromEntries(Object.entries(a).map(([k,v])=>[k,[48-v[0],v[1]]]));

/* ================= auto-shading: light from the top-left ================= */
function shade(s){
  const mats=OUTFITS[outfit],C=[];
  const same=(x,y,m,z)=>x>=0&&y>=0&&x<W&&y<H&&s.M[y][x]===m&&s.Z[y][x]===z;
  for(let y=0;y<H;y++){const row=[];C.push(row);
    for(let x=0;x<W;x++){
      const m=s.M[y][x];if(!m){row.push(s.O[y][x]);continue}
      const p=mats[m],z=s.Z[y][x];let outer=false,behind=false;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;
        if(X<0||Y<0||X>=W||Y>=H||!s.M[Y][X]){outer=true;break}
        if(s.Z[Y][X]>z+.05)behind=true}
      let c;
      if(outer)c=p.line;else if(behind)c=p.edge||p.line;
      else{let dr=0;while(dr<3&&same(x+dr+1,y+dr+1,m,z))dr++;
        let ul=0;while(ul<2&&same(x-ul-1,y-ul-1,m,z))ul++;
        const dn=same(x,y+1,m,z);
        if(dr<1||!dn)c=p.shade;else if(ul<1)c=p.light;else if(p.dither&&dr===1&&((x+y)&1))c=p.shade;else c=p.base}
      row.push(s.O[y][x]||c)}}
  return C}

/* ================= the body ================= */
const IDLE_L={sh:[14.5,33.5],el:[12.5,40],wr:[13,45],hand:[13.3,46.8]};
function arm(s,a,z=3){s.seg(a.sh,a.el,2.6,'jacket',z);s.seg(a.el,a.wr,2.4,'jacket',z);s.ell(a.hand[0],a.hand[1],2.3,2.3,'skin',z+.2)}
function legs(s,dl,dr){
  const cas=outfit==='casual';
  [[cas?17:16,cas?21:22,15,21,dl],[cas?26:25,cas?30:31,26,32,dr]].forEach(([a,b,sa,sb,d])=>{
    s.rect(a,cas?49:46,b,55-d,'leg',2);s.rect(sa,56-d,sb,60-d,'shoe',2.1);
    s.put(sa,56-d,null,0);s.put(sb,56-d,null,0)});
  if(cas){s.rect(15,44,32,48,'bottom',2);s.rect(16,49,22,49,'bottom',2);s.rect(25,49,31,49,'bottom',2)}
  else s.rect(15,44,32,47,'bottom',2)}
function body(s,A={}){
  const L=A.L||IDLE_L,Rr=A.R||mArm(IDLE_L);
  s.ell(24,16,13.6,13.2,'hair',1);
  s.poly(sym([[24,16],[10.5,16],[10.5,42],[13,45.5]]),'hair',1);
  legs(s,A.dl||0,A.dr||0);
  s.poly(sym([[24,31],[14,31],[11.5,35],[12.5,46.5]]),'jacket',2);
  s.poly(sym([[24,30],[19.5,30],[20.5,46.5]]),'top',2.5);
  s.rect(21,26,26,31,'neck',2.6);
  if(!A.noL)arm(s,L);if(!A.noR)arm(s,Rr);
  s.ell(24,18,10.2,10.6,'skin',4);
  const lock=[[10.5,13],[17,13],[17.5,22],[16.5,30],[17.5,40],[15.5,44],[12.5,42],[10.5,32]];
  s.poly(lock,'hair',5);s.poly(mir(lock),'hair',5);
  s.ell(24,12.5,12.2,9,'hair',5,(x,y)=>y<=12);
  for(const tx of[16.5,19.5,22,26,28.5,31.5])s.poly([[tx-1.6,12.5],[tx+1.6,12.5],[tx,15.6+(tx%2?0:.6)]],'hair',5);
  details(s,A,L);
}
function details(s,A,L){
  // hair shine + part + lock highlights
  [[14,10],[15,9],[16,8],[17,7],[18,7],[19,6],[20,6],[21,6]].forEach(([x,y])=>s.dot(x,y,R.hair[3]));
  [[15,10],[16,9],[17,8],[18,8],[19,7],[20,7]].forEach(([x,y])=>s.dot(x,y,R.hair[2]));
  [[31,7],[32,8],[33,9]].forEach(([x,y])=>s.dot(x,y,R.hair[2]));
  [[24,4],[24,5],[23,6]].forEach(([x,y])=>s.dot(x,y,R.hair[0]));
  [[13,22],[13,23],[14,28],[14,29],[13,35]].forEach(([x,y])=>s.dot(x,y,R.hair[2]));
  if(outfit==='casual'){
    for(let x=15;x<=18;x++){s.dotOn(x,37,R.denim[1],'jacket');s.dotOn(47-x,37,R.denim[1],'jacket')}
    s.dotOn(17,38,R.gold[2],'jacket');s.dotOn(30,38,R.gold[2],'jacket');
    [[19,31],[20,32],[20,33]].forEach(([x,y])=>{s.dotOn(x,y,R.denim[3],'jacket');s.dotOn(47-x,y,R.denim[3],'jacket')});
    [0,1].forEach(side=>{const d=side?(A.dr||0):(A.dl||0);
      [[17,57],[18,58],[19,57],[20,58]].forEach(([x,y])=>s.dotOn(side?47-x:x,y-d,R.ink[1],'shoe'))});
  }else{
    for(let i=0;i<8;i++){s.dotOn(20+Math.floor(i/3),31+i,R.lilac[1],'jacket');s.dotOn(27-Math.floor(i/3),31+i,R.lilac[1],'jacket')}
    const w=L.wr;[-1,0,1].forEach(dx=>s.dot(Math.round(w[0])+dx,Math.round(w[1])+1,R.paper[1]));
  }
}

/* ================= faces ================= */
const K=R.ink[0];
function eye(s,x0,outer,kind){
  if(kind==='closed'){[[0,19],[1,20],[2,20],[3,19]].forEach(([d,y])=>s.dot(x0+d,y,K));return}
  if(kind==='happy'){[[0,20],[1,19],[2,19],[3,20]].forEach(([d,y])=>s.dot(x0+d,y,K));return}
  for(let d=0;d<4;d++)s.dot(x0+d,17,K);s.dot(outer,16,K);
  const I=R.skin[0],P=R.ink[1],i=R.skin[1],Wt=R.paper[3];
  const rows=kind==='wide'?[[Wt,I,I,I],[I,P,P,I],[I,i,i,I]]:[[Wt,P,P,I],[I,P,P,I],[I,i,i,I]];
  rows.forEach((r,j)=>r.forEach((c,d)=>s.dot(x0+d,18+j,c)));
  if(kind==='wide')s.dot(x0+2,21,R.skin[1]);
}
function face(s,eyes='open',mouth='smile',rightEye){
  eye(s,17,16,eyes);eye(s,27,31,rightEye||eyes);
  [16,17,18,29,30,31].forEach(x=>s.dot(x,22,R.rose[3]));
  s.dot(24,22,R.skin[2]);
  const r0=R.rose[0],r1=R.rose[1];
  if(mouth==='smile'){s.dot(22,23,R.skin[1]);s.dot(25,23,R.skin[1]);s.dot(23,24,r1);s.dot(24,24,r1)}
  else if(mouth==='open'){[22,23,24,25].forEach(x=>s.dot(x,23,r0));s.dot(22,24,r0);s.dot(25,24,r0);s.dot(23,24,R.rose[2]);s.dot(24,24,r1);s.dot(23,25,r0);s.dot(24,25,r0)}
  else if(mouth==='o'){s.dot(23,23,r0);s.dot(24,23,r0);s.dot(22,24,r0);s.dot(25,24,r0);s.dot(23,24,r1);s.dot(24,24,r1);s.dot(23,25,r0);s.dot(24,25,r0)}
}
function headset(s){
  for(let a=200;a<=340;a+=2){const t=a*Math.PI/180;s.dot(23.5+14.2*Math.cos(t),15.5+13.8*Math.sin(t),R.ink[3])}
  s.ell(10.6,19,2.3,3.4,'gear',6);s.ell(37.4,19,2.3,3.4,'gear',6);
  s.seg([36.5,22.5],[30.5,25.5],.7,'gear',6);s.dot(30,25,R.rose[2])}

/* ================= poses ================= */
const blinkAt=(t,p=3200)=>t%p<150;
const POSES={
  idle:{cap:'idle',use:'standing by',f(t){const s=new Spr();body(s);face(s,blinkAt(t)?'closed':'open');if(Math.floor(t/550)%2)s.bob();return s}},
  walk:{cap:'walk',use:'moving around the world',f(t){
    const k=Math.floor(t/200)%4,sw=k===1?1.2:k===3?-1.2:0;
    const L={...IDLE_L,wr:[13+sw,45],hand:[13.3+sw,46.8]},Rr=mArm({...IDLE_L,wr:[13-sw,45],hand:[13.3-sw,46.8]});
    const s=new Spr();body(s,{L,R:Rr,dl:k===1?2:0,dr:k===3?2:0});face(s,blinkAt(t)?'closed':'open');if(k%2)s.bob();return s}},
  desk:{cap:'desk ops',use:'calendar + digest clips',f(t,o={}){
    const L={sh:[14.5,33.5],el:[12.5,39.5],wr:[15.5,43.5],hand:[17,44.5]};
    const s=new Spr();body(s,{L,R:mArm(L)});face(s,blinkAt(t,2800)?'closed':'open');headset(s);
    s.rect(11,37,36,48,'lid',6);if(!o.noDesk){s.rect(0,49,47,63,'wood',7);
    for(let x=1;x<47;x++)s.dot(x,50,R.gold[1]);}
    [[23,41],[25,41],[22,42],[23,42],[24,42],[25,42],[26,42],[23,43],[24,43],[25,43],[24,44]].forEach(([x,y])=>s.dot(x,y,R.rose[3]));
    const k=Math.floor(t/180)%2;s.dot(k?14:33,35,R.paper[3]);s.dot(k?13:34,34,R.paper[2]);return s}},
  field:{cap:'field check',use:'sales-prep research',f(t){
    const L={sh:[14.5,33.5],el:[11.5,39],wr:[14.5,41],hand:[16.3,40.5]};
    const s=new Spr();body(s,{L,R:mArm(L)});face(s,blinkAt(t,3000)?'closed':'open');
    s.rect(16,35,31,45,'gear',6);
    for(let y=37;y<=43;y++)for(let x=18;x<=29;x++)s.dot(x,y,(x%4===0||y===40)?R.green[1]:R.green[0]);
    const k=Math.floor(t/120)%12;for(let y=37;y<=43;y++)s.dot(18+k,y,R.green[3]);
    if(Math.floor(t/600)%2)s.dot(26,39,R.rose[3]);
    s.ell(16.3,40.5,2.3,2.3,'skin',7);s.ell(31.7,40.5,2.3,2.3,'skin',7);return s}},
  brief:{cap:'briefing',use:'SOP walkthrough',f(t){
    const Rr={sh:[33.5,33.5],el:[39,36.5],wr:[42,33],hand:[43.2,31.5]};
    const s=new Spr();body(s,{R:Rr});face(s,blinkAt(t,3000)?'closed':'open',Math.floor(t/260)%2?'open':'smile');
    s.line(44,29,47,22,R.gold[1]);s.dot(47,21,R.gold[3]);return s}},
  alert:{cap:'alert',use:'the “problem found” moment',tint:true,f(t){
    const L={sh:[14.5,33.5],el:[10.5,39],wr:[11.5,34],hand:[12.5,32]};
    const s=new Spr();body(s,{L,R:mArm(L)});face(s,'wide','o');headset(s);
    [[34,11],[33,12],[34,12],[33,13],[34,13]].forEach(([x,y],i)=>s.dot(x,y,i?R.lilac[2]:R.lilac[3]));
    if(Math.floor(t/300)%2){
      for(let y=1;y<=11;y++)for(let x=41;x<=44;x++)s.dot(x,y,K);
      for(let y=2;y<=7;y++){s.dot(42,y,R.warn[2]);s.dot(43,y,R.warn[2])}
      [[42,9],[43,9],[42,10],[43,10]].forEach(([x,y])=>s.dot(x,y,R.warn[2]));s.dot(42,2,R.warn[3])}
    return s}},
  coffee:{cap:'coffee',use:'the quiet early morning',f(t){
    const L={sh:[14.5,33.5],el:[11.5,40],wr:[14.5,40.5],hand:[15.8,39.5]};
    const s=new Spr();body(s,{L});face(s,'happy','smile');
    s.ell(22.3,39.5,1.8,2.5,'mug',5.9);s.rect(15,35,21,43,'mug',6);
    for(let x=16;x<=20;x++)s.dot(x,38,R.gold[2]);
    s.ell(15.8,39.5,2.3,2.3,'skin',7);
    const k=Math.floor(t/300)%2;
    [[17,33],[18,32],[17,31],[18,30],[20,33],[19,32],[20,31]].forEach(([x,y],i)=>s.dot(x+(i<4?k:-k),y,i%2?R.paper[2]:R.paper[3]));
    return s}},
  approve:{cap:'approval',use:'the “approve” moment',f(t){
    const Rr={sh:[33.5,33.5],el:[39.5,35],wr:[39.5,28.5],hand:[39.5,26]};
    const s=new Spr();body(s,{R:Rr});face(s,'open','open','happy');
    s.ell(39.5,25.8,2.6,2.5,'skin',7);s.rect(38,20,39,23,'skin',7);
    const big=Math.floor(t/400)%2,c=R.gold[3],c2=R.gold[2];
    s.dot(5,16,R.paper[3]);[[5,15],[5,17],[4,16],[6,16]].forEach(([x,y])=>s.dot(x,y,c));
    if(big)[[5,13],[5,14],[5,18],[5,19],[2,16],[3,16],[7,16],[8,16]].forEach(([x,y])=>s.dot(x,y,c2));
    return s}}
};
POSES.back={cap:'from behind',use:'looking out over the city',f(t){
  const s=new Spr(),sway=Math.floor(t/700)%2;
  legs(s,0,0);
  s.poly(sym([[24,29],[13,29.5],[9.8,33.5],[11,46.5]]),'jacket',2);
  arm(s,{sh:[12.8,33],el:[11.6,40],wr:[12.4,45],hand:[12.8,46.8]});arm(s,mArm({sh:[12.8,33],el:[11.6,40],wr:[12.4,45],hand:[12.8,46.8]}));
  s.ell(24,15.5,11.6,12.2,'hair',6);
  s.poly(sym([[24,19],[13.4,19],[14.6,30],[15.2,39],[17.2,44.5],[24,45.5]]),'hair',6);
  [17.5,21,24,27,30.5].forEach((tx,i)=>s.poly([[tx-1.8,44],[tx+1.8,44],[tx+((i+sway)%2?.7:-.7),47.6]],'hair',6));
  [[18,6],[19,5],[20,5],[21,4],[22,4],[23,4],[24,4],[25,4],[26,4],[27,5],[28,5],[29,6]].forEach(([x,y])=>s.dot(x,y,R.hair[3]));
  [[16,8],[17,7],[18,7],[19,6],[20,6],[28,6],[29,7],[30,7],[31,8]].forEach(([x,y])=>s.dot(x,y,R.hair[2]));
  [[18,10,20,40],[22,9,25,43],[26,9,23,43],[30,11,21,38]].forEach(([x,y0,len,y1],i)=>{for(let y=y0;y<Math.min(y0+len,y1);y++){if((y+i)%5)s.dot(x+(y>30&&i===0?-1:0),y,y<18?R.hair[3]:R.hair[2])}});
  for(let y=14;y<42;y+=2){s.dot(20,y,R.hair[0]);s.dot(28,y+1,R.hair[0])}
  if(Math.floor(t/600)%2)s.bob();return s}};
const ORDER=['idle','walk','desk','field','brief','alert','coffee','approve'];

function painter(c){
  const px=(x,y,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,1,1)};
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const ell=(cx,cy,rx,ry,col,f)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
    const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1&&(!f||f(x,y)))px(x,y,col)}};
  const poly=(p,col)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  const dither=(x0,y0,w,h,col,ph=0)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)if(((x+y)&1)===ph)px(x,y,col)};
  return{px,rect,ell,poly,dither}}
function blit(ctx,grid,ox,oy){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=grid[y][x];if(c){ctx.fillStyle=c;ctx.fillRect(ox+x,oy+y,1,1)}}}

/* rim light: colour the top and side edges of a shaded sprite, for backlit scenes */
function rim(g,col){const H2=g.length,W2=g[0].length,out=g.map(r=>r.slice());
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){if(!g[y][x])continue;
    const up=!g[y-1]?.[x],lf=!g[y][x-1],rt=!g[y][x+1];if((up||lf||rt)&&y<52)out[y][x]=col}
  return out}
