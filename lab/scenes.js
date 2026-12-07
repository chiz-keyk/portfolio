/* scenes.js: backdrops for the character (workstation + open world). Needs character.js. */
/* ================= scenes ================= */
function rng(seed){return()=>((seed=Math.imul(seed^seed>>>15,seed|1)+0x6d2b79f5|0)>>>0)%1000/1000}
function panel(p,x,y,w,h){p.rect(x,y,w,h,R.lilac[0]);p.rect(x+1,y+1,w-2,h-2,R.ink[1]);p.rect(x+1,y+1,w-2,3,R.lilac[0]);
  p.px(x+2,y+2,R.rose[3]);p.px(x+4,y+2,R.gold[3]);p.px(x+6,y+2,R.green[3]);p.px(x,y,R.lilac[1]);p.px(x+w-1,y,R.lilac[1])}
const CAL=[[0,16,6,'rose'],[1,20,4,'lilac'],[2,16,3,'green'],[2,24,8,'lilac'],[3,18,5,'gold'],[3,21,5,'warn'],[4,15,4,'rose'],[4,27,6,'green'],[1,29,5,'gold'],[0,31,4,'lilac']];
function station(c,w,h,full){
  const p=painter(c);
  p.rect(0,0,w,h,R.ink[2]);p.rect(0,0,w,4,R.ink[1]);p.dither(0,4,w,4,R.ink[1]);
  for(let x=6;x<w;x+=12)for(let y=9;y<h;y+=2)p.px(x,y,R.ink[3]);
  if(!full){
    panel(p,3,6,22,15);
    for(let i=0;i<4;i++){p.rect(5+i*5,11,4,1,R.lilac[1]);for(let j=0;j<2;j++)p.rect(5+i*5,13+j*4,4,3,R[['rose','lilac','green','gold'][(i+j)%4]][2])}
    panel(p,33,8,20,12);[3,6,4,7,5].forEach((b,i)=>p.rect(36+i*3,18-b,2,b,i%2?R.lilac[2]:R.green[2]));
    p.rect(0,h-14,w,14,R.ink[3]);p.rect(0,h-14,w,1,R.lilac[0]);p.dither(0,h-13,w,2,R.ink[2]);
    return}
  // calendar wall panel
  panel(p,6,8,34,32);
  for(let i=0;i<5;i++)p.rect(8+i*6,13,5,1,R.lilac[1]);
  for(let y=15;y<=37;y+=4)for(let x=8;x<38;x+=2)p.px(x,y,R.ink[3]);
  CAL.forEach(([d,y,hh,k])=>{if(k==='warn')return;p.rect(8+d*6,y,5,hh,R[k][2]);p.rect(8+d*6,y,1,hh,R[k][3])});
  // inbox wall panel
  panel(p,80,8,34,32);
  for(let i=0;i<5;i++){const y=13+i*5;p.ell(84,y+1.5,1.6,1.6,[R.rose[2],R.lilac[2],R.gold[2],R.green[2],R.denim[3]][i]);
    p.rect(87,y,10+((i*7)%12),1,R.paper[1]);p.rect(87,y+2,6+((i*5)%9),1,R.ink[3])}
  // status bar + chart
  panel(p,44,2,32,7);
  panel(p,82,42,24,16);
  // desk monitor
  p.rect(3,43,19,18,R.ink[0]);p.rect(4,44,17,16,R.ink[3]);p.rect(5,45,15,13,R.ink[1]);p.rect(11,61,3,1,R.ink[3]);p.rect(9,62,7,1,R.ink[3]);
  // router on the right
  p.rect(108,49,10,13,R.ink[0]);p.rect(109,50,8,11,R.ink[1]);for(let y=52;y<60;y+=2)p.rect(112,y,4,1,R.ink[3]);
}
function stationAnim(c,t){
  const p=painter(c),k=Math.floor(t/90);
  // a conflicting meeting blinks on the calendar
  if(Math.floor(t/450)%2){p.rect(26,21,5,5,R.warn[2]);p.rect(26,21,1,5,R.warn[3])}else{p.rect(26,21,5,5,R.ink[1]);for(let x=26;x<31;x+=2)p.px(x,23,R.ink[3])}
  // inbox scan: one row at a time gets read
  const row=Math.floor(t/700)%5;for(let i=0;i<5;i++){const y=13+i*5;p.rect(81,y-1,2,4,i===row?R.lilac[2]:R.ink[1]);p.px(111,y+1,i>row?R.rose[3]:R.ink[1])}
  // progress bar
  const pw=Math.floor((t/60)%28);p.rect(46,5,28,2,R.ink[0]);p.rect(46,5,pw,2,R.lilac[2]);p.rect(46+pw-1,5,1,2,R.lilac[3]);
  // live chart
  p.rect(83,46,22,11,R.ink[1]);for(let i=0;i<5;i++){const b=3+Math.round(3*(1+Math.sin(t/500+i*1.3)));p.rect(84+i*4,56-b,3,b,i%2?R.lilac[2]:R.green[2]);p.rect(84+i*4,56-b,3,1,i%2?R.lilac[3]:R.green[3])}
  // scrolling code on the desk monitor
  p.rect(5,45,15,13,R.ink[1]);const cols=[R.lilac[2],R.green[3],R.rose[3],R.paper[1],R.gold[2],R.lilac[3]];
  for(let j=0;j<6;j++){const n=(j+Math.floor(t/400))%9;p.rect(6+(n%3),46+j*2,4+((n*5)%8),1,cols[n%6])}
  if(Math.floor(t/500)%2)p.rect(6,57,2,1,R.paper[3]);
  // router lights
  [[110,52,R.green[3]],[110,55,R.gold[3]],[110,58,R.green[3]]].forEach(([x,y,col],i)=>p.px(x,y,((k>>i)&1)?col:R.ink[3]));
}
function stationFront(c,t){
  const p=painter(c);
  p.rect(0,62,120,22,R.ink[1]);p.rect(0,62,120,4,R.ink[3]);p.rect(0,62,120,1,R.lilac[1]);
  p.dither(0,66,120,1,R.lilac[0]);p.rect(0,67,120,1,R.ink[0]);p.dither(0,68,120,2,R.ink[2]);
  p.rect(32,68,56,16,R.ink[0]);p.dither(32,68,56,3,R.ink[1]);
  p.rect(59,72,2,8,R.ink[3]);p.rect(51,80,18,1,R.ink[3]);[51,59,68].forEach(x=>p.rect(x,81,2,2,R.ink[2]));
  [[4,28],[92,116]].forEach(([a,b])=>{p.rect(a,69,b-a,15,R.ink[3]);p.rect(a+1,70,b-a-2,6,R.ink[2]);p.rect(a+1,77,b-a-2,7,R.ink[2]);
    p.rect(a+(b-a)/2-3,72,6,1,R.lilac[1]);p.rect(a+(b-a)/2-3,79,6,1,R.lilac[1])});
  p.rect(5,46,4,4,R.gold[3]);p.rect(5,49,4,1,R.gold[2]);
  // mug + steam
  p.rect(26,56,6,7,R.rose[0]);p.rect(27,57,4,5,R.rose[2]);p.rect(27,57,1,5,R.rose[3]);p.rect(32,58,1,3,R.rose[0]);p.rect(27,59,4,1,R.gold[2]);
  const s=Math.floor(t/300)%2;[[28,54],[29,53],[28,52],[30,54],[31,53]].forEach(([x,y],i)=>p.px(x+(i<3?s:-s),y,i%2?R.paper[2]:R.paper[3]));
  // plant
  p.rect(76,57,7,6,R.rose[1]);p.rect(75,56,9,2,R.rose[2]);p.rect(76,57,1,6,R.rose[0]);
  [[77,52,R.green[1]],[81,51,R.green[2]],[79,48,R.green[2]],[83,54,R.green[3]],[76,55,R.green[3]]].forEach(([x,y,col])=>p.ell(x,y,2.6,1.7,col));
  // phone with a notification
  p.rect(99,61,8,2,R.ink[0]);p.rect(100,61,6,1,Math.floor(t/800)%2?R.lilac[3]:R.ink[3]);
}
function world(c,w,h,full){
  const p=painter(c);
  const bands=full?[[0,R.lilac[1]],[10,R.lilac[2]],[20,R.lilac[3]],[30,R.rose[3]],[38,R.gold[3]]]:[[0,R.lilac[2]],[22,R.lilac[3]],[44,R.rose[3]]];
  bands.forEach(([y,col],i)=>{const y2=i+1<bands.length?bands[i+1][0]:h;p.rect(0,y,w,y2-y,col);if(i)p.dither(0,y,w,2,bands[i-1][1])});
  if(full){
    p.ell(90,44,9,9,R.gold[3]);p.ell(90,44,6,6,R.paper[3]);
    [[20,12,7,3],[28,10,6,3],[34,13,5,2],[64,7,6,2],[70,6,5,2]].forEach(([x,y,rx,ry])=>{p.ell(x,y,rx,ry,R.paper[3]);p.ell(x,y+1.6,rx-1,1,R.paper[1])});
    p.poly([[0,48],[14,30],[24,40],[40,25],[58,44],[72,32],[88,46],[100,34],[120,48],[120,56],[0,56]],R.lilac[1]);
    [[14,30],[40,25],[72,32],[100,34]].forEach(([x,y])=>p.poly([[x,y],[x+4,y+5],[x+1,y+4],[x-2,y+6]],R.lilac[3]));
    p.poly([[92,15],[108,15],[100,25]],R.gold[0]);p.poly([[92,15],[100,15],[98,22]],R.gold[1]);
    p.ell(100,14.5,8.5,2.4,R.green[2]);p.ell(98,13.6,6,1.2,R.green[3]);
    p.rect(102,7,1,6,R.ink[1]);p.rect(103,7,3,2,R.rose[2]);p.ell(96,11.5,2,2.5,R.green[1]);
  }
  const hill=(base,amp,f,ph,col)=>{for(let x=0;x<w;x++){const y=Math.round(base+amp*Math.sin(x/f+ph));p.rect(x,y,1,h-y,col)}};
  const g=full?0:-30;
  hill(52+g,3,9,0,R.green[1]);hill(60+g,3,7,1,R.green[2]);hill(68+g+(full?0:8),2,11,2,R.green[3]);
  if(full){
    p.poly([[50,84],[70,84],[66,72],[62,62],[61,56],[59,56],[57,62],[54,72]],R.paper[1]);
    p.poly([[54,84],[66,84],[63,72],[60,62],[60,56],[58,62],[56,72]],R.paper[2]);
    [[14,54],[106,58],[26,60]].forEach(([x,y],i)=>{p.rect(x-1,y,3,5,R.hair[1]);
      p.poly([[x-6,y+1],[x+7,y+1],[x,y-12]],R.green[0]);p.poly([[x-5,y-4],[x+6,y-4],[x,y-15]],R.green[1]);p.poly([[x-5,y-4],[x,y-4],[x,y-15]],R.green[2])});
  }
  const r=rng(7);
  for(let i=0;i<(full?40:12);i++){const x=Math.floor(r()*w),y=Math.floor((full?62:h-14)+r()*(full?22:14));
    if(full&&x>48&&x<72&&y>60)continue;
    const k=r();if(k<.6){p.px(x,y,R.green[1]);p.px(x+2,y,R.green[1]);p.px(x+1,y+1,R.green[1])}else p.px(x,y,k<.8?R.rose[3]:R.gold[3])}
}


/* ================= the city: 256 x 144, her tools are the buildings ================= */
const CITY_W=320,CITY_H=180,CITY_OX=64,CITY_OY=36; // drawn with translate(CITY_OX,CITY_OY); x runs -64..256
// where each tool's building is (scene px); cards on the homepage pin to these
const CITY_PINS={assistants:[20,35],capacity:[63,46],sync:[87,81],finance:[109,63],calendar:[133,25],digest:[156,43],briefing:[176,55],quality:[196,29],email:[217,61],sales:[245,58]};
// thumbnail crops per tool, [x,y,w,h] in the same coordinates
const CITY_CROPS={assistants:[2,30,48,56],capacity:[39,40,48,56],sync:[63,62,48,56],finance:[85,54,48,56],calendar:[109,24,48,56],digest:[132,38,48,56],briefing:[152,48,48,56],quality:[172,24,48,56],email:[193,54,48,56],sales:[208,48,48,56]};
function cityWindows(p,x,y,w,h,seed,odds=.3){const r=rng(seed);
  for(let yy=y;yy<y+h;yy+=3)for(let xx=x;xx<x+w;xx+=2)if(r()<odds)p.px(xx,yy,r()<.6?R.gold[1]:R.lilac[2])}
function bldg(p,x,top,w,body,edge,seed,odds){p.rect(x,top,w,104-top,body);p.rect(x,top,1,104-top,edge);p.rect(x,top,w,1,edge);
  cityWindows(p,x+2,top+3,w-3,100-top-3,seed,odds)}
function cityBack(c){
  c.save();c.translate(CITY_OX,CITY_OY);
  const p=painter(c),W=256,X=-64,FW=320;
  [[-36,R.ink[0]],[18,R.ink[1]],[40,R.ink[2]],[58,R.ink[3]],[70,R.rose[0]]].forEach(([y,col],i,a)=>{
    const y2=i+1<a.length?a[i+1][0]:92;p.rect(X,y,FW,y2-y,col);if(i)p.dither(X,y,FW,2,a[i-1][1])});
  const r=rng(11);for(let i=0;i<110;i++){const x=X+(r()*FW|0),y=-36+(r()*88|0);p.px(x,y,r()<.25?R.paper[2]:R.lilac[1])}
  p.ell(226,18,10,10,R.ink[2]);p.dither(214,8,24,20,R.lilac[0]);p.ell(226,18,6,6,R.paper[3]);p.ell(224,16,1.6,1.6,R.paper[1]);p.ell(228,20,1.2,1.2,R.paper[1]);
  // far skyline (keep this before the buildings)
  let x=X;const r2=rng(3);
  while(x<W){const w=5+(r2()*10|0),h=12+(r2()*34|0);p.rect(x,90-h,w,h+14,R.ink[1]);p.rect(x,90-h,1,h+14,R.ink[2]);
    for(let yy=90-h+3;yy<102;yy+=3)for(let xx=x+2;xx<x+w-1;xx+=2)if(r2()<.16)p.px(xx,yy,r2()<.5?R.gold[0]:R.lilac[0]);x+=w+(r2()*3|0)}
  p.dither(X,88,FW,4,R.rose[0]);
  // mid-ground filler
  [[-62,68,14],[-46,74,12],[-32,62,16],[-14,72,12],[0,76,12],[42,80,10],[240,84,16]].forEach(([x,t,w],i)=>bldg(p,x,t,w,R.ink[2],R.ink[3],40+i,.22));
  // AI assistants: two linked towers with antennas
  [[16,44,8],[30,50,8]].forEach(([x,t,w])=>{p.rect(x,t,w,104-t,R.ink[3]);p.rect(x,t,1,104-t,R.lilac[0]);p.rect(x,t,w,1,R.lilac[1]);cityWindows(p,x+2,t+3,w-3,96-t,60+x,.4)});
  p.rect(24,60,6,2,R.lilac[1]);p.rect(24,74,6,2,R.lilac[1]);p.rect(19,36,1,8,R.hair[3]);p.rect(34,42,1,8,R.hair[3]);
  p.ell(20,37,3,1.2,R.paper[1],(x,y)=>y>=37);p.ell(34,43,3,1.2,R.paper[1],(x,y)=>y>=43);
  // capacity: a water tower with a level gauge
  p.rect(56,70,2,34,R.hair[2]);p.rect(68,70,2,34,R.hair[2]);for(let y=74;y<104;y+=8){p.rect(57,y,12,1,R.hair[1])}
  p.poly([[51,53],[63,45],[75,53]],R.denim[2]);p.rect(53,52,20,18,R.denim[1]);p.rect(53,52,1,18,R.denim[3]);p.rect(53,69,20,1,R.denim[0]);
  p.rect(61,54,4,14,R.ink[0]);p.rect(62,59,2,8,R.green[3]);for(let y=55;y<68;y+=3)p.px(65,y,R.paper[1]);
  // planning sync: a monorail station; the train runs in cityAnim
  p.rect(-64,92,320,2,R.hair[2]);p.rect(-64,92,320,1,R.hair[3]);for(let x=-60;x<256;x+=24)p.rect(x,94,2,10,R.hair[1]);
  p.rect(78,86,18,6,R.ink[3]);p.rect(76,82,22,2,R.lilac[1]);p.rect(78,84,1,2,R.hair[2]);p.rect(95,84,1,2,R.hair[2]);p.rect(84,79,6,3,R.rose[2]);p.rect(85,80,4,1,R.paper[3]);
  // finance: a bank with columns and a gold coin
  p.rect(98,80,22,24,R.ink[3]);p.poly([[96,81],[109,72],[122,81]],R.lilac[0]);p.rect(96,80,26,2,R.lilac[1]);
  for(let cx=100;cx<119;cx+=4)p.rect(cx,83,2,19,R.paper[0]);p.rect(97,102,24,2,R.lilac[0]);
  p.ell(109,68,3.5,3.5,R.gold[2]);p.ell(109,68,2.2,2.2,R.gold[3]);p.rect(109,66,1,4,R.gold[1]);
  // calendar tower
  p.rect(122,34,22,70,R.ink[3]);p.rect(122,34,1,70,R.lilac[0]);p.rect(143,34,1,70,R.ink[1]);p.rect(122,34,22,1,R.lilac[1]);
  p.rect(125,41,16,22,R.paper[0]);p.rect(126,42,14,20,R.ink[1]);p.rect(126,42,14,3,R.rose[2]);
  const cells=['lilac','rose','gold','green',null,'lilac','gold',null,'rose','lilac','green','gold',null,'rose','lilac','gold'];
  cells.forEach((k,i)=>{const cx=127+(i%4)*3,cy=46+Math.floor(i/4)*4;p.rect(cx,cy,2,3,k?R[k][2]:R.ink[3])});
  cityWindows(p,125,66,16,34,77,.35);p.rect(132,26,1,8,R.hair[3]);
  // clock tower: the daily digest, it reads 7:00
  p.rect(150,52,12,52,R.hair[1]);p.rect(150,52,1,52,R.hair[3]);p.poly([[149,53],[156,44],[163,53]],R.lilac[0]);p.rect(155,42,1,3,R.gold[2]);
  p.ell(156,60,4.6,4.6,R.ink[0]);p.ell(156,60,3.8,3.8,R.paper[3]);p.rect(156,57,1,3,R.ink[0]);p.px(155,61,R.ink[0]);p.px(154,62,R.ink[0]);
  cityWindows(p,152,68,8,32,81,.3);
  // attendee briefing: an ID office
  p.rect(166,60,20,44,R.hair[1]);p.rect(166,60,1,44,R.hair[3]);p.poly([[164,61],[176,54],[188,61]],R.lilac[0]);
  p.rect(172,64,9,12,R.ink[0]);p.rect(173,65,7,10,R.paper[3]);p.rect(173,65,7,2,R.rose[2]);p.ell(176.5,70,1.8,1.8,R.ink[2]);p.rect(174,73,5,1,R.hair[3]);
  cityWindows(p,168,80,16,20,99,.35);
  // quality beacon
  p.rect(192,36,8,68,R.ink[3]);p.rect(192,36,1,68,R.lilac[0]);p.rect(190,30,12,7,R.ink[0]);p.rect(191,31,10,5,R.green[1]);
  [[193,33],[194,34],[195,33],[196,32],[197,31]].forEach(([x,y])=>p.px(x,y,R.paper[3]));cityWindows(p,194,40,4,60,91,.3);
  // post office: email triage
  p.rect(204,70,26,34,R.rose[0]);p.rect(204,70,1,34,R.rose[1]);p.poly([[202,71],[217,62],[232,71]],R.rose[1]);p.rect(202,70,30,1,R.rose[2]);
  p.rect(212,74,11,8,R.ink[0]);p.rect(213,75,9,6,R.ink[1]);[[213,75],[214,76],[215,77],[216,78],[217,78],[218,77],[219,76],[220,75],[221,75]].forEach(([x,y])=>p.px(x,y,R.rose[3]));
  p.rect(214,90,7,14,R.ink[0]);cityWindows(p,206,86,6,14,93,.45);cityWindows(p,224,86,5,14,94,.45);
  // observatory: sales-call research
  p.rect(234,70,22,34,R.ink[3]);p.rect(234,70,1,34,R.lilac[0]);
  p.ell(245,70,10,9,R.lilac[0],(x,y)=>y<=69);p.ell(243,67,6,5,R.lilac[1],(x,y)=>y<=66);p.rect(244,61,3,9,R.ink[0]);
  p.poly([[245,64],[252,55],[254,57],[247,66]],R.gold[1]);cityWindows(p,237,74,16,26,95,.35);
  // street + trees
  p.rect(X,104,FW,12,R.ink[1]);p.rect(X,104,FW,1,R.ink[3]);for(let x=X;x<W;x+=8)p.rect(x,109,4,1,R.ink[3]);
  [-52,-24,6,40,72,90,148,170,186,238].forEach(x=>{p.ell(x,102,3.4,2.6,R.green[0]);p.ell(x-1,101,2,1.4,R.green[1])});
  c.restore();
}
function cityAnim(c,t){
  const p=painter(c),k=Math.floor(t/90);
  p.px(132,25,Math.floor(t/600)%2?R.rose[3]:R.rose[0]);
  if(Math.floor(t/900)%2){p.dither(189,27,14,2,R.green[2]);p.dither(189,36,14,1,R.green[2])}
  const neon=Math.floor(t/140)%17!==0;[[213,75],[214,76],[215,77],[216,78],[217,78],[218,77],[219,76],[220,75],[221,75]].forEach(([x,y])=>p.px(x,y,neon?R.rose[3]:R.rose[1]));
  const r=rng(5);for(let i=0;i<14;i++){const x=-64+(r()*320|0),y=50+(r()*40|0);if(((k>>(i%5))&1)&&r()<.7)p.px(x,y,R.gold[2])}
  { const tx=((t/22)%420)-84; for(let k=0;k<3;k++){const x=Math.round(tx-k*11);p.rect(x,88,10,4,R.lilac[2]);p.rect(x,88,10,1,R.lilac[3]);p.rect(x+1,89,8,1,R.paper[3]);p.rect(x,91,10,1,R.lilac[0])} }
  p.px(19,35,Math.floor(t/700)%2?R.green[3]:R.green[0]);p.px(34,41,Math.floor(t/700)%2?R.green[0]:R.green[3]);
  for(let i=0;i<8;i++){const dir=i%2?1:-1,y=i%2?107:112,x=((i*47+dir*t/28)%360+360)%360-84;
    p.px(x,y,dir>0?R.paper[3]:R.rose[3]);p.px(x-dir,y,dir>0?R.paper[1]:R.rose[2]);p.px(x-2*dir,y,dir>0?R.ink[3]:R.rose[0])}
}
function cityFront(c,t){
  const p=painter(c),W=256,X=-64,FW=320;
  p.dither(X,115,FW,8,R.ink[2],1);
  for(let x=X+2;x<W;x+=11){p.rect(x,114,2,13,R.ink[0]);p.rect(x,114,1,13,R.hair[2])}
  p.rect(X,113,FW,2,R.hair[2]);p.rect(X,113,FW,1,R.hair[3]);p.rect(X,122,FW,1,R.ink[0]);
  p.rect(X,127,FW,17,R.ink[3]);for(let y=131;y<144;y+=4)p.rect(X,y,FW,1,R.ink[2]);p.rect(X,127,FW,1,R.lilac[0]);
  p.rect(110,117,22,10,R.rose[0]);p.rect(110,117,22,2,R.rose[1]);
  [[114,113,R.green[1]],[120,111,R.green[2]],[126,113,R.green[1]],[117,109,R.green[3]],[124,108,R.green[2]]].forEach(([x,y,col])=>p.ell(x,y,3.2,2.2,col));
  for(let y=100;y<144;y++)for(let x=222;x<252;x++){const d=Math.hypot(x-237,(y-96)*.8);if(d<15&&d>3&&x%2===0&&y%2===0)p.px(x,y,R.gold[0])}
  p.rect(236,96,2,31,R.hair[2]);p.rect(233,92,8,4,R.ink[0]);p.rect(234,93,6,3,Math.floor(t/2400)%9?R.gold[3]:R.gold[2]);p.rect(234,96,6,1,R.gold[1]);
}
