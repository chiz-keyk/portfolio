/* cursor.js: 8-bit mouse pointer (arrow, and a hand over anything clickable).
   Mouse and trackpad only; touch screens and keyboards are unaffected. */
(()=>{
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const ARROW=['1','11','121','1221','12221','122221','1222221','12222221','122222221','1222222221','12222211111','1221221','121 1221','11  1221','1    1221','      1221','       11'];
  const HAND=['    11','   1221','   1221','   1221','   122111','   12212211','11 122122121','1211222222221','1221222222221',' 122222222221','  12222222221','  1222222221','   122222221','   12222221','    1222221','    1111111'];
  const png=(rows,fill)=>{const s=2,w=Math.max(...rows.map(r=>r.length)),c=document.createElement('canvas');c.width=w*s;c.height=rows.length*s;const g=c.getContext('2d');
    rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch===' ')return;g.fillStyle=ch==='1'?'#0d0a16':fill;g.fillRect(x*s,y*s,s,s)}));return c.toDataURL('image/png')};
  const arrow=png(ARROW,'#f5efe6'),hand=png(HAND,'#d79cb8');
  const st=document.createElement('style');
  st.textContent=`html,body{cursor:url(${arrow}) 0 0,auto}
a,button,summary,label,select,[data-tool],[role="button"],.pin,input[type="checkbox"]{cursor:url(${hand}) 9 0,pointer}
input:not([type="checkbox"]),textarea{cursor:text}`;
  document.head.appendChild(st);
})();
