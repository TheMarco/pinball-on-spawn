// Only offer tips while the machine is idle. The store handles amounts and confirmation.
let button = null, bounds = null, last = '', count = null, thanksUntil = 0;
export function onJar(x,y) {
  return bounds && x>=bounds[0]-4 && x<=bounds[2]+4 && y>=bounds[1]-4 && y<=bounds[3]+4;
}
export function tipJar(visible,now) {
  if (!me) return;
  const owned = me.owns;
  if (owned) {
    const n=owned.filter(k=>k==='tip').length;
    if (count!==null && n>count) thanksUntil=now+3;
    count=n;
  }
  if (!visible) {
    if (button) destroy(button);
    bounds=button=null; last=''; return;
  }
  const [sx,sy,w,h]=canvas.safeArea, x=Math.round(sx+w-142), y=Math.round(sy+h-64);
  const thanks=now<thanksUntil, key=x+':'+y+':'+thanks;
  if (last!==key) {
    if (button) destroy(button);
    bounds=[x,y,x+128,y+48]; last=key;
    button=spawn({seat:true,player:me,press:{},class:'tipJar',style:`position:absolute;left:${x}px;top:${y}px;width:128px;height:48px;border:2px solid #ffcc69;border-radius:11px;background:#110c1bf5;box-shadow:0 3px 0 #854216;display:flex;align-items:center;gap:8px;padding-left:5px;cursor:pointer;z-index:6; &:hover{background:#412313} &:active{transform:translateY(2px);box-shadow:none}`,children:[
      {style:'width:34px;height:34px;border-radius:7px;background:center / cover url("cdn/value.2609c685db5a8d62be6206c6c9b80805aa41ab21606c1fe8a4e1cedc598e58b2.webp");'},
      {text:thanks?'THANKS!':'TIP JAR',style:'font:italic 850 15px system-ui,sans-serif;letter-spacing:.035em;color:#ffda8c;'}
    ]});
  }
  if (button.press.pressed && !thanks) open('spawn:buy/tip');
}
