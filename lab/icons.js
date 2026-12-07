/* icons.js: a small animated picture of what each tool does, 48 x 56.
   Needs character.js (palette R + painter). Sample content only, no real data. */
const PXF={'A':'010101111101101','B':'110101110101110','C':'111100100100111','D':'110101101101110','E':'111100110100111','F':'111100110100100',
'G':'111100101101111','H':'101101111101101','I':'111010010010111','J':'001001001101111','K':'101101110101101','L':'100100100100111',
'M':'101111111101101','N':'110101101101101','O':'111101101101111','P':'110101110100100','Q':'111101101111001','R':'110101110101101',
'S':'111100111001111','T':'111010010010010','U':'101101101101111','V':'101101101101010','W':'101101111111101','X':'101101010101101',
'Y':'101101010010010','Z':'111001010100111','0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111',
'4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111',
':':'000010000010000','!':'010010010000010','?':'111001011000010','.':'000000000000010','-':'000000111000000','/':'001001010100100','·':'000000010000000','+':'000010111010000','|':'010010010010010','>':'100010001010100','[':'110100100100110',']':'011001001001011','&':'010101010101011','%':'101001010100101',' ':'000000000000000'};
function ptext(c,str,x,y,col){c.fillStyle=col;[...str].forEach((ch,i)=>{const g=PXF[ch]||PXF[' '];for(let j=0;j<15;j++)if(g[j]==='1')c.fillRect(x+i*4+j%3,y+Math.floor(j/3),1,1)})}
const clamp01=x=>Math.max(0,Math.min(1,x));
const ez=x=>{x=clamp01(x);return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
function frame(P,x,y,w,h,head){P.rect(x,y,w,h,R.lilac[0]);P.rect(x+1,y+1,w-2,h-2,R.ink[1]);if(head)P.rect(x+1,y+1,w-2,5,head)}
function check(P,x,y,col){[[0,2],[1,3],[2,2],[3,1],[4,0]].forEach(([i,j])=>P.px(x+i,y+j,col))}
function ring(P,x,y,w,h,col){P.rect(x-1,y-1,w+2,1,col);P.rect(x-1,y+h,w+2,1,col);P.rect(x-1,y-1,1,h+2,col);P.rect(x+w,y-1,1,h+2,col)}

const ICONS={
  /* a week with a double booking: flagged, then fixed after your pick */
  calendar(c,t){const P=painter(c),k=(t%4000)/4000;
    P.rect(0,0,48,56,R.ink[2]);frame(P,2,3,44,50,R.rose[2]);ptext(c,'WEEK',16,4,R.ink[0]);
    ['MON','TUE','WED'].forEach((d,i)=>ptext(c,d,5+i*14,11,R.lilac[2]));
    for(let y=18;y<=50;y+=6)for(let x=4;x<45;x+=2)P.px(x,y,R.ink[3]);
    const ev=(x,y,w,h,r)=>{P.rect(x,y,w,h,R[r][2]);P.rect(x,y,1,h,R[r][3])};
    ev(4,19,12,5,'lilac');ev(4,32,12,8,'green');ev(32,21,12,6,'gold');ev(32,37,12,6,'lilac');
    const m=ez((k-.45)/.15);
    if(m<1){ev(18,25,6,6,'rose');ev(24,25+Math.round(7*m),6,11,'lilac')}else{ev(18,25,12,6,'rose');ev(18,32,12,11,'lilac')}
    const blink=Math.floor(t/300)%2;
    if(k<.45){if(blink)ring(P,18,25,12,11,R.warn[2]);P.ell(30,24,3.2,3.2,R.warn[2]);ptext(c,'!',29,22,R.ink[0])}
    else if(k>.6){ring(P,18,25,12,18,R.green[3]);P.ell(30,24,3.2,3.2,R.green[3]);check(P,28,23,R.ink[0])}},

  /* the morning report writes itself, then goes out */
  digest(c,t){const P=painter(c),k=(t%4200)/4200;
    P.rect(0,0,48,56,R.ink[2]);P.rect(8,4,32,48,R.paper[3]);P.rect(8,4,1,48,R.paper[1]);P.poly([[34,4],[40,4],[40,10]],R.ink[2]);P.poly([[34,4],[34,10],[40,10]],R.paper[1]);
    ptext(c,'7:00',11,7,R.rose[1]);P.rect(11,13,22,1,R.paper[0]);
    const lines=[20,14,22,18,12,20,16],n=Math.floor(clamp01(k/.7)*lines.length+.0001);
    lines.forEach((w,i)=>{if(i<n)P.rect(11,16+i*4,w,1,i%3===0?R.ink[3]:R.hair[3])});
    if(n<lines.length&&Math.floor(t/250)%2)P.rect(11+(lines[n]||0)/2,16+n*4,2,2,R.rose[2]);
    if(k>.75){P.rect(17,43,22,8,R.green[1]);P.rect(18,44,20,6,R.green[3]);ptext(c,'SENT',20,44,R.ink[0])}},

  /* jargon gets flagged and swapped for a plain word; the facts stay */
  quality(c,t){const P=painter(c),PAIRS=[['WE WILL','LEVERAGE','THE DATA','USE'],['PLEASE','UTILIZE','THE FORM','USE'],['WE NEED','ALIGNMENT','ON THIS','TO AGREE']];
    const i=Math.floor(t/3600)%PAIRS.length,k=(t%3600)/3600,[a,j,b,p]=PAIRS[i];
    P.rect(0,0,48,56,R.ink[2]);frame(P,1,3,46,50,R.lilac[1]);
    ptext(c,a,4,11,R.paper[2]);ptext(c,b,4,31,R.paper[2]);
    if(k<.5){const w=j.length*4+1;P.rect(3,20,w,7,R.warn[0]);ptext(c,j,4,21,R.warn[3]);
      for(let x=3;x<3+w;x+=2)P.px(x,28,R.warn[2]);if(k>.32)P.rect(3,23,w,1,R.paper[3])}
    else{const w=p.length*4+1;P.rect(3,20,w,7,R.green[1]);ptext(c,p,4,21,R.paper[3])}
    ptext(c,'FACTS',4,43,R.hair[3]);if(k>.55){ptext(c,'SAME',27,43,R.green[3])}},

  /* new mail slides in and gets its label */
  email(c,t){const P=painter(c),L=[['BOSS','rose'],['TODO','warn'],['FYI','lilac'],['BILL','gold'],['TEAM','green'],['FYI','lilac'],['TODO','warn']];
    const n=Math.floor(t/1400),f=(t%1400)/1400;
    P.rect(0,0,48,56,R.ink[2]);frame(P,1,2,46,52,R.lilac[1]);ptext(c,'INBOX',3,3,R.ink[0]);
    const e=ez(f/.3);
    for(let r=0;r<5;r++){const y=r===0?10:Math.round(10+r*9-9*(1-e));
      const idx=((n-r)%L.length+L.length)%L.length,[lab,col]=L[idx],x=2+(r===0?Math.round(46*(1-e)):0);
      if(y>46)continue;P.rect(x,y,44,8,r===0&&f<.5?R.ink[3]:R.ink[1]);
      const labelled=r>0||f>.5;P.rect(x+1,y+1,18,6,labelled?R[col][2]:R.hair[1]);ptext(c,labelled?lab:'...',x+2,y+2,labelled?R.ink[0]:R.hair[3]);
      P.rect(x+22,y+2,14+(idx*5)%9,1,R.paper[1]);P.rect(x+22,y+5,8+(idx*3)%7,1,R.ink[3])}},

  /* a profile filled in source by source; the gap is left honest */
  sales(c,t){const P=painter(c),k=(t%4400)/4400;
    P.rect(0,0,48,56,R.ink[2]);frame(P,1,2,46,52,null);
    P.rect(4,5,11,11,R.denim[1]);P.ell(9.5,9,2.6,2.6,R.skin[2]);P.rect(6,13,7,3,R.denim[3]);P.rect(18,6,22,2,R.paper[2]);P.rect(18,10,14,1,R.hair[3]);
    const rows=['ROLE','TEAM','SITE','SCHOOL'],found=Math.floor(clamp01(k/.8)*5);
    rows.forEach((r,i)=>{const y=20+i*7;ptext(c,r,4,y,R.lilac[2]);if(i<found){check(P,29,y+1,R.green[3]);P.rect(36,y+2,8,1,R.paper[1])}});
    const y=48;if(found>=5){ptext(c,'NOT FOUND',4,y,R.hair[3])}else ptext(c,'YEAR',4,y,R.lilac[2]);
    const my=20+Math.min(found,4)*7;P.ell(40,my+1,3,3,R.paper[3]);P.ell(40,my+1,2,2,R.ink[1]);P.rect(42,my+3,2,2,R.gold[2])},

  /* identity checked first, then the badge gets its stamp */
  briefing(c,t){const P=painter(c),k=(t%4000)/4000;
    P.rect(0,0,48,56,R.ink[2]);P.rect(23,0,2,9,R.lilac[1]);P.rect(8,8,32,44,R.paper[3]);P.rect(8,8,32,6,R.rose[2]);P.rect(21,6,6,4,R.hair[2]);
    P.rect(12,18,11,13,R.denim[1]);P.ell(17.5,22.5,3,3,R.skin[3]);P.rect(14,27,7,4,R.ink[3]);
    [18,22,26].forEach((y,i)=>{P.rect(26,y,10-i*2,1,R.ink[3]);if(k>.2+i*.12)P.rect(37,y-1,2,2,R.green[2])});
    P.rect(12,35,24,1,R.hair[3]);P.rect(12,38,18,1,R.hair[3]);
    if(k>.6){P.rect(9,42,32,8,R.green[3]);P.rect(10,43,30,6,R.green[1]);ptext(c,'VERIFIED',9,43,R.paper[3])}},

  /* a request walks through approvals and gets paid */
  finance(c,t){const P=painter(c),k=(t%4500)/4500,ST=['REQUEST','APPROVED','PAID'],at=Math.min(2,Math.floor(k*3.3));
    P.rect(0,0,48,56,R.ink[2]);
    ST.forEach((s,i)=>{const y=4+i*17,on=i<=at;P.rect(3,y,42,11,on?R.green[1]:R.ink[1]);P.rect(3,y,42,1,on?R.green[3]:R.lilac[0]);
      ptext(c,s,6,y+3,on?R.paper[3]:R.hair[3]);if(on&&i<at)check(P,38,y+4,R.green[3]);if(i<2){P.rect(23,y+11,2,6,on?R.green[2]:R.ink[3])}});
    const cy=4+at*17+5+Math.round(Math.sin(t/200));P.ell(44,cy,2.6,2.6,R.gold[2]);P.ell(44,cy,1.6,1.6,R.gold[3])},

  /* tick a task once; it lands on the calendar and in the report */
  sync(c,t){const P=painter(c),k=(t%4000)/4000;
    P.rect(0,0,48,56,R.ink[2]);P.rect(2,20,20,16,R.paper[3]);P.rect(4,24,5,5,R.ink[0]);P.rect(5,25,3,3,k>.25?R.green[3]:R.paper[3]);ptext(c,'TASK',2,38,R.lilac[2]);P.rect(11,25,9,1,R.ink[3]);P.rect(11,29,6,1,R.ink[3]);
    frame(P,30,4,16,16,R.rose[2]);for(let i=0;i<4;i++)P.rect(32+(i%2)*6,12+Math.floor(i/2)*4,4,2,R.ink[3]);
    P.rect(30,34,16,18,R.paper[3]);for(let i=0;i<4;i++)P.rect(32,37+i*3,10-i*2,1,R.ink[3]);
    const f=ez((k-.3)/.35);if(k>.3&&k<.7){P.rect(22+Math.round(10*f),27-Math.round(14*f),3,3,R.lilac[3]);P.rect(22+Math.round(10*f),29+Math.round(14*f),3,3,R.lilac[3])}
    if(k>.68){P.rect(32,12,4,2,R.green[3]);P.rect(32,46,8,1,R.green[3]);if(Math.floor(t/250)%2){ring(P,30,4,16,16,R.green[3]);ring(P,30,34,16,18,R.green[3])}}
    ptext(c,'CAL',32,22,R.hair[3])},

  /* two agents that remember: one plans, one runs the day */
  assistants(c,t){const P=painter(c),k=(t%3000)/3000,talkL=k<.5;
    P.rect(0,0,48,56,R.ink[2]);
    [[4,'PLAN',R.lilac],[26,'STAFF',R.rose]].forEach(([x,l,r],i)=>{P.rect(x,24,18,16,r[1]);P.rect(x+1,25,16,14,r[2]);P.rect(x+8,20,2,4,R.hair[3]);P.px(x+9,19,Math.floor(t/400)%2?R.green[3]:R.green[1]);
      P.rect(x+4,29,3,3,R.ink[0]);P.rect(x+11,29,3,3,R.ink[0]);P.rect(x+6,35,6,1,R.ink[1]);ptext(c,l,x+(l.length===4?1:-1),43,R.hair[3])});
    const bx=talkL?4:24;P.rect(bx,6,20,9,R.paper[3]);P.poly([[bx+(talkL?6:12),15],[bx+(talkL?10:16),15],[bx+(talkL?8:14),18]],R.paper[3]);
    for(let i=0;i<3;i++)if(Math.floor(t/200)%4>i)P.rect(bx+4+i*5,10,2,2,R.ink[1]);
    P.rect(19,49,10,6,R.gold[1]);P.rect(20,50,8,4,R.gold[3]);for(let x=20;x<28;x+=2){P.px(x,48,R.gold[1]);P.px(x,55,R.gold[1])}},

  /* a voice memo becomes an SOP; the unknown field stays flagged */
  sop(c,t){const P=painter(c),k=(t%4600)/4600;
    P.rect(0,0,48,56,R.ink[2]);
    if(k<.38){frame(P,2,10,44,30,null);P.rect(5,14,5,8,R.gold[2]);P.rect(6,22,3,3,R.gold[1]);P.rect(4,25,7,1,R.gold[1]);ptext(c,'MEMO',14,14,R.paper[2]);
      for(let i=0;i<15;i++){const h=2+Math.round(4*Math.abs(Math.sin(t/160+i*.9)));P.rect(5+i*2.6|0,34-h,2,h*2-2,R.lilac[2])}
      ptext(c,'4:12',30,14,R.hair[3])}
    else{const f=clamp01((k-.38)/.4);P.rect(6,3,36,50,R.paper[3]);P.rect(6,3,36,7,R.lilac[1]);ptext(c,'SOP',18,4,R.paper[3]);
      const rows=[['1','g'],['2','g'],['3','g'],['?','f']],n=Math.floor(f*4.999);
      rows.forEach(([lab,kind],i)=>{if(i>n)return;const y=14+i*9;
        if(kind==='f'){P.rect(9,y-1,30,7,R.gold[3]);ptext(c,'FLAG',11,y,R.ink[0]);P.rect(29,y+2,8,1,R.gold[0])}
        else{P.rect(9,y,5,5,R.ink[0]);ptext(c,lab,10,y,R.paper[3]);P.rect(16,y+1,14+(i*4)%8,1,R.ink[3]);P.rect(16,y+3,9,1,R.hair[3]);if(f>.9)check(P,34,y,R.green[2])}});
      if(k>.85){P.rect(10,46,28,5,R.green[1]);ptext(c,'SAVED',12,46,R.paper[3])}}}
};
