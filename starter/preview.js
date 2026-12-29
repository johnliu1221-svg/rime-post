"use strict";
(()=>{
 const A=RimeAtlas,$=id=>document.getElementById(id),board=A.map.join('');
 let scene,chosen=A.home,day=1,coords=false;
 function show(){
  scene.present({chosen,day,coords,board});
  const weather=A.front[day-1];
  $('tile').textContent=A.key(chosen)+'　'+A.kinds[board[chosen]][0];
  $('data').textContent=A.band(weather)+'　'+A.cells.filter(i=>A.strike(i,weather)).length+' 个风口　需 '+weather.heat+' 木、1 粮';
  $('labels').setAttribute('aria-pressed',String(coords));
  [...$('days').children].forEach((v,i)=>v.setAttribute('aria-pressed',String(i===day-1)))
 }
 function select(i){chosen=i;show()}
 function keydown(e){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(/^[1-5]$/.test(e.key)){day=Number(e.key);show();return}
    if(e.code==='KeyC'&&!e.repeat){$('labels').click();return}
    const delta={ArrowUp:-7,ArrowLeft:-1,ArrowDown:7,ArrowRight:1}[e.code];
    if(delta){e.preventDefault();if(A.near(chosen).includes(chosen+delta))select(chosen+delta)}
 }
 Ridge.spawn('atlas',{ready(host){
   scene=host;A.front.forEach((w,i)=>{
     const button=document.createElement('button');button.textContent=(i+1)+' '+w.name;
     button.onclick=()=>{day=i+1;show()};$('days').appendChild(button)
   });
   $('labels').onclick=()=>{coords=!coords;show()};show()
 },select,keydown})
})();
