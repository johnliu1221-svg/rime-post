"use strict";
(()=>{
 const R=Rime,A=RimeAtlas,{near,front,home,key,pos,cells,kinds}=A;
 const $=id=>document.getElementById(id),put=(id,v)=>{$(id).textContent=String(v)};
 const list=indices=>indices.map(key).join('、')||'无';
 const game=R.history(),film=R.history(),pop=$('pop');
 let preview=-1,chosen=pos('C4'),manualChoice=chosen,scene,showAxes=false,endDismiss=false,confirmFn=null,dialogType='',tab=false;
 const guided=()=>preview>=0,history=()=>guided()?film:game;
 const title={play:'继续值守',cold:'体力耗尽',marooned:'搜救机错过驿站',rescue:'双塔引航，成功获救'};
 const fmt=(s)=>s.day+' 晚 · '+R.count(R.online(s.board))+' 座亮塔 · 体力 '+s.hp;
 const note=(s,warn=false)=>{put('notice',s);$('notice').classList.toggle('bad',warn)};
 const first='第五夜后两塔仍需通电。先采伐 C4，再到 D3 取粮、铺栈。';
 function report(f){
  return '<h3>第 '+f.day+' 夜　'+front[f.day-1].name+'　·　'+A.band(front[f.day-1])+'</h3>'+
   '<p>需 '+front[f.day-1].heat+' 木、1 粮。缺 '+f.deficit+' 份。剩余 <b>'+f.wood+' 木　'+f.iron+' 铁　'+f.food+' 粮</b>。</p>'+
   '<p>断栈 <b>'+list(f.collapse)+'</b>，受保护 <b>'+list(f.save)+'</b>，消耗雪篱 '+list(f.spent)+'。新断电 '+list(f.dark)+'。</p>'+
   '<p>体力 <b>'+f.hp+'</b>，亮塔 <b>'+f.signals+' / 2</b>。'+title[f.phase]+'。</p>'
 }
 function close(){pop.close();confirmFn=null;dialogType=''}
 function modal(type,tag,heading,html,button,fn){
   dialogType=type;confirmFn=fn;
   put('tag',tag);put('heading',heading);$('content').innerHTML=html;
   $('cancel').hidden=!fn;put('ok',button||'明白了');
   if(!pop.open)pop.showModal();pop.scrollTop=0
 }
 function confirm(){const f=confirmFn;close();if(f)f()}
 function guide(){modal('guide','FIELD GUIDE','守住两座信号塔',$('manual').innerHTML)}
 function journal(){
   const n=history().state.nights;
   modal('ledger','NIGHT LOG','逐夜夜报',n.length?n.map(report).join(''):'<p>尚未入夜。先检查物资与今晚的风口，再作决定。</p>')
 }
 function restart(){if(guided())return;modal('reset','NEW EXPEDITION','清空当前进度？','<p>撤回和前进记录会一并清空。预设路线仍可使用。</p>','确认重开',()=>{
   game.load([]);chosen=pos('C4');endDismiss=false;scene.clearFx();display(first)
 })}
 function library(){
   modal('routes','FIELD STUDIES','最后一座雪篱放在哪？',
    '<p>两条路线已建好两座塔。最后一夜只改一处建造位置。点选对照，试着向前推进一晚。退出回到自己的现场。</p>'+
    '<div class="pair">'+[0,1].map(i=>{
      const seq=Trips[i].commands,s=R.run(seq.slice(0,-1)),f=R.forecast(s);
      return '<div><strong class="'+(i?'bad':'')+'">'+(i?'F3':'E3')+' 雪篱</strong><p>木 '+s.wood+' · 铁 '+s.iron+' · 粮 '+s.food+'<br>入夜后亮塔 '+f.signals+' / 2</p><button data-pick="'+i+'" data-tail="1">查看第 5 夜前</button></div>'
    }).join('')+'</div><h3>从开局回放</h3><div class="list">'+Trips.map((path,i)=>'<button data-pick="'+i+'">'+path.title+'<span>'+path.hint+'</span></button>').join('')+'</div>','返回');
   for(const b of $('content').querySelectorAll('[data-pick]'))b.onclick=()=>{close();watch(Number(b.dataset.pick),!!b.dataset.tail)}
 }
 function watch(k,tail){
   if(!guided())manualChoice=chosen;
   preview=k;const trip=Trips[k];film.load(trip.commands,tail?trip.commands.length-1:0);endDismiss=true;
   scene.clearFx();showStep()
 }
 function showStep(){
   const seq=film.commands,p=film.pointer,c=seq.slice(0,p).findLast(v=>v!=='|');
   chosen=c?pos(c.slice(-2)):pos('C4');
   let msg=p?'刚完成 '+nameOf(seq[p-1],R.run(seq.slice(0,p-1)))+'。':'从暖房开始。';
   if(p<seq.length)msg+='下一步 '+nameOf(seq[p],film.state)+'。';
   else msg+=title[film.state.phase]+'。';
   display(msg)
 }
 function nameOf(cmd,s){return cmd==='|'?'第 '+s.day+' 夜结算':cmd.slice(-2)+' '+R.quote(s,cmd).title}
 function leave(){preview=-1;chosen=manualChoice;endDismiss=game.state.phase!=='play';display('已回到本局，回放没有改动你的进度。')}
 function adopt(){
   if(!guided())return;
   modal('adopt','TAKE OVER','用这一步替换本局？','<p>将从第 '+film.pointer+' 步的状态继续。旧进度和示例后续操作都会被舍弃。</p>','确认接手',()=>{
     game.load(film.commands.slice(0,film.pointer));preview=-1;endDismiss=false;display('已接手。可撤回到任一步，自行尝试新的路线。')
   })
 }
 function night(){
   if(guided()||game.state.phase!=='play')return;
   const s=game.state,f=R.forecast(s);
   modal('night','END OF DAY','让驿站入夜？',(s.ap?'<p>今天还剩 <b>'+s.ap+' 次行动</b>，入夜会放弃剩余次数。</p>':'')+report(f),'确认入夜',()=>act('|'))
 }
 function act(cmd){
    if(guided())return;
    const old=game.state,q=R.quote(old,cmd);
    if(!q.ok){note(q.reason,true);return}
    game.step(cmd);endDismiss=false;
    if(cmd==='|'){
       scene.clearFx();const f=game.state.nights.at(-1);
       display('第 '+f.day+' 夜结束。受护 '+list(f.save)+'，断栈 '+list(f.collapse)+'。'+title[f.phase]+'。')
    }else{
       const s=game.state;
       scene.effect(chosen,q.cost==='不返还材料'?'撤除':q.cost);
       let msg=key(chosen)+' '+q.title+'，'+q.cost+'。';
       if(!s.ap)msg+='行动用完，请查看预估再入夜。';
       else if(s.day===1&&cmd==='C4')msg+='下一步可在 D3 取粮。';
       else if(s.day===1&&cmd==='D3')msg+=q.next==='.'?'再次作业铺木栈，向 D1 延伸。':'现在可作业的范围扩大了。';
       display(msg)
    }
 }
 function rewind(step){
   if(guided()){if(film.seek(film.pointer+step))showStep();return}
   const v=step<0?game.undo():game.redo();
   if(v){scene.clearFx();endDismiss=false;display((step<0?'撤回':'前进')+'至第 '+game.pointer+' 步，共 '+game.commands.length+' 步。')}
 }
 function select(i){
    if(pop.open||i<0||i>48)return;
    if(!guided()&&!endDismiss&&game.state.phase!=='play')return;
    chosen=i;display()
 }
 function display(message){
   const h=history(),s=h.state,live=R.online(s.board),tour=guided(),done=s.phase!=='play',c=s.board[chosen];
   const f=done?s.nights.at(-1):R.forecast(s),w=front[s.day-1];
   const reach=new Set(cells.filter(i=>R.touch(live,i)));
   scene.present({chosen,day:s.day,board:s.board,live,reach:done?null:reach,coords:showAxes,warn:f.collapse,saved:f.save});
   $('names').setAttribute('aria-pressed',String(showAxes));
   put('day','0'+s.day);put('temp',w.name);
   $('weather').innerHTML=front.map((v,i)=>'<div class="'+(i+1===s.day?'now':i+1<s.day?'past':'')+'"><b><i>0'+(i+1)+'</i>'+v.name+'</b><span>'+A.band(v).replaceAll(' ','')+' · '+v.heat+'木</span></div>').join('');
   for(const k of ['wood','iron','food','ap'])put(k,s[k]);
   $('hearts').innerHTML='♥'.repeat(s.hp)+'<i>'+'♥'.repeat(3-s.hp)+'</i>';$('hearts').setAttribute('aria-label','体力 '+s.hp);
   put('on',R.count(live)+' / 2');[...$('ticks').children].forEach((el,i)=>el.classList.toggle('lit',i<s.ap));
   put('mark',key(chosen));put('kind',kinds[c][0]);
   const reachable=reach.has(chosen)&&c!=='X';
   put('state',live.has(chosen)?'已通电':reachable?(done?'终局':s.ap?'可作业':'行动用完'):'不可达');
   $('state').classList.toggle('off',!reachable);
   const q=R.quote(s,key(chosen),live);
   put('detail',!reachable&&c!=='X'?'先把栈道接到这一格的四邻。':q.cost&&!q.ok?q.reason+'，'+kinds[c][1]:kinds[c][1]);
   put('verb',q.title||(done?'已结束':s.ap?reachable?'无需作业':'不可达':'请入夜'));put('price',q.cost||'');
   $('apply').disabled=tour||!q.ok;
   for(const [id,prefix] of [['shield','*'],['remove','-']])$(id).disabled=tour||!R.quote(s,prefix+key(chosen),live).ok;
   put('tonight',done?'末夜实况':'今夜预估');put('expense','需 '+w.heat+' 木 · 1 粮');
   put('health',f.hp+' / 3');put('broken',f.collapse.length);put('lights',f.signals+' / 2');
   const risk=[f.deficit?'缺 '+f.deficit+' 份物资':'',f.collapse.length?'断栈 '+list(f.collapse):'',f.save.length?'受护 '+list(f.save):''].filter(Boolean).join('，');
   put('danger',done?title[s.phase]+'。'+risk:risk?risk+'。':s.day===5?title[f.phase]+'。':'风口在 '+A.band(w)+'。木栈可加固，雪篱能保护四邻。');
   $('danger').classList.toggle('bad',!!(f.deficit||f.collapse.length||f.phase==='marooned'));
   $('night').disabled=tour||done;
   $('undo').disabled=game.pointer===0;$('redo').disabled=game.pointer===game.commands.length;
   $('live').hidden=tour;$('tour').hidden=!tour;
   $('banner').hidden=!tour;put('banner',tour?Trips[preview].title+' · '+film.pointer+' / '+film.commands.length:'');
   $('prev').disabled=!film.pointer;$('next').disabled=$('end').disabled=film.pointer>=film.commands.length;
   $('ending').hidden=tour||!done||endDismiss;
   if(done){
     put('result-tag',s.phase==='rescue'?'RESCUED':'EXPEDITION OVER');put('result',title[s.phase]);
     put('explain',fmt(s)+'。'+(s.phase==='rescue'?'搜救机看到了你的双塔信号。':s.phase==='cold'?'物资短缺，未能撑过风雪。':'终夜需要两座亮塔，查看夜报找出断电位置。'))
   }
   if(message!==undefined)note(message)
 }
 function commands(k){
   const map={KeyZ:()=>rewind(-1),KeyY:()=>rewind(1),KeyH:guide,KeyL:journal,KeyV:library,KeyR:restart,KeyN:night,KeyC:()=>{showAxes=!showAxes;display()},
    Enter:()=>act(key(chosen)),KeyQ:()=>act('*'+key(chosen)),KeyX:()=>act('-'+key(chosen))};
   return map[k]
 }
 function keydown(e){
    if(e.code==='Tab')tab=true;
    else if(e.code!=='Enter'&&e.code!=='ShiftLeft'&&e.code!=='ShiftRight')tab=false;
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    const k=e.code;
    if(pop.open){
      if(k==='Enter'&&!tab&&!(e.target instanceof HTMLSelectElement)){e.preventDefault();if(!e.repeat)confirm()}
      return
    }
    if(k==='Enter'&&tab&&e.target.tagName==='BUTTON')return;
    if(k==='Escape'&&guided()){leave();return}
    if(!$('ending').hidden&&!['KeyZ','KeyR','KeyL','KeyV','KeyH','Escape'].includes(k))return;
    if(k==='Escape'&&!$('ending').hidden){endDismiss=true;display();return}
    if(guided()&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();if(!e.repeat)rewind(k==='ArrowLeft'?-1:1);return}
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,KeyA:-1,KeyD:1,KeyW:-7,KeyS:7}[k];
    if(d){e.preventDefault();if(near(chosen).includes(chosen+d))select(chosen+d);return}
    const fn=commands(k);if(fn){e.preventDefault();if(!e.repeat)fn()}
 }
 window.addEventListener('pointerdown',()=>tab=false,true);
 window.addEventListener('keydown',e=>{if(e.code==='Tab')tab=true},true);
 pop.oncancel=()=>{confirmFn=null;dialogType=''};
 const actions={
   guide,book:journal,reset:restart,night,undo:()=>rewind(-1),redo:()=>rewind(1),apply:()=>act(key(chosen)),
   shield:()=>act('*'+key(chosen)),remove:()=>act('-'+key(chosen)),routes:library,prev:()=>rewind(-1),next:()=>rewind(1),
   end:()=>{film.seek(film.commands.length);showStep()},exit:leave,take:adopt,
   look:()=>{endDismiss=true;display()},again:restart,retry:()=>rewind(-1),names:commands('KeyC'),
   dismiss:close,cancel:close,ok:confirm
 };
 Ridge.spawn('ridge',{select,keydown,ready:host=>{
   scene=host;
   for(const [id,f] of Object.entries(actions))$(id).onclick=f;
   window.readPost=()=>JSON.parse(JSON.stringify({state:history().state,chosen,preview,pointer:history().pointer,commands:history().commands,dialog:dialogType}));
   display(first)
 }})
})();
