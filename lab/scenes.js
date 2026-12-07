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

