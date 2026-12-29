"use strict";
(function(root){
 const A=typeof module==='object'?require('./atlas.js'):root.RimeAtlas;
 const {front,near,cells,home,towers,key,pos,strike}=A;
 function initial(){
   return {day:1,ap:4,wood:4,iron:1,food:1,hp:3,board:A.map.join(''),phase:'play',nights:[]}
 }
 const links='HprB';
 function online(board){
    const live=new Set([home]),queue=[home];
    while(queue.length){
       const tile=queue.pop();
       for(const n of near(tile))if(links.includes(board[n])&&!live.has(n)){live.add(n);queue.push(n)}
    }
    return live
 }
 function touch(live,i){return live.has(i)||near(i).some(j=>live.has(j))}
 function count(live){return towers.filter(i=>live.has(i)).length}
 function forecast(s){
   const before=online(s.board),g=Array.from(s.board),t=front[s.day-1];
   const impact=cells.filter(i=>strike(i,t)&&g[i]==='p'),save=[],collapse=[],fences=new Set();
   // Collect protection from a snapshot. One fence may shelter several paths in the same storm.
   for(const i of impact){
     const cover=near(i).filter(j=>g[j]==='s');
     if(cover.length){save.push(i);cover.forEach(v=>fences.add(v))}else collapse.push(i);
   }
   for(const i of fences)g[i]='.';
   for(const i of collapse)g[i]='d';
   const board=g.join(''),after=online(board),dark=cells.filter(i=>before.has(i)&&!after.has(i));
   const deficit=Math.max(0,t.heat-s.wood)+(s.food<1?1:0);
   const hp=Math.max(0,s.hp-2*deficit),signals=count(after);
   const phase=hp===0?'cold':s.day<5?'play':signals===2?'rescue':'marooned';
   return {day:s.day,board,hp,wood:Math.max(0,s.wood-t.heat),food:Math.max(0,s.food-1),iron:s.iron,
    impact,save,collapse,spent:[...fences].sort((x,y)=>x-y),dark,deficit,signals,phase}
 }
 const plans={
  T:['采伐',4,0,0,'.'],M:['采矿',0,3,0,'.'],C:['取粮',0,0,3,'.'],
  '.':['铺木栈',-1,0,0,'p'],d:['修断栈',-1,0,0,'p'],p:['加固铁栈',0,-1,0,'r'],
  L:['建信号塔',-1,-2,0,'B'],'*':['建雪篱',-2,0,0,'s'],'-':['撤除',0,0,0,'.']
 };
 const describe=(a,b,c)=>[[a,'木'],[b,'铁'],[c,'粮']].filter(([n])=>n).map(([n,u])=>(n>0?'+':'−')+Math.abs(n)+u).join(' ')||'不返还材料';
 function quote(s,cmd,live=online(s.board)){
   const error=reason=>({ok:false,reason});
   if(s.phase!=='play')return error('本次远征已结束');
   if(cmd==='|')return {ok:true,title:'入夜'};
   if(typeof cmd!=='string'||!/^[-*]?[A-G][1-7]$/.test(cmd))return error('无效的作业指令');
   const i=pos(cmd.slice(-2)),cell=s.board[i],kind=cmd.length===3?cmd[0]:cell;
   if(!s.ap)return error('行动已用完，请入夜或撤回');
   if(!touch(live,i))return error('需要与通电线路相邻');
   if(kind==='*'&&cell!=='.')return error('雪篱仅可建在空地');
   if(kind==='-'&&!'sprd'.includes(cell))return error('仅能撤除栈道、断栈和雪篱');
   if(!plans[kind])return error(A.kinds[cell][1]);
   const [title,dw,di,df,next]=plans[kind];
   const reason=s.wood+dw<0?'木材不足':s.iron+di<0?'铁料不足':'';
   return {ok:!reason,reason,title,dw,di,df,next,i,cost:describe(dw,di,df)}
 }
 function advance(s,cmd){
   const q=quote(s,cmd);
   if(!q.ok)throw Error(q.reason);
   if(cmd==='|'){
     const f=forecast(s);
     const {board,hp,wood,iron,food,phase}=f;
     return {board,hp,wood,iron,food,phase,day:s.day+Number(phase==='play'),ap:phase==='play'?4:0,nights:s.nights.concat(f)}
   }
   const board=s.board.slice(0,q.i)+q.next+s.board.slice(q.i+1);
   return {...s,board,ap:s.ap-1,wood:s.wood+q.dw,iron:s.iron+q.di,food:s.food+q.df}
 }
 function run(sequence){
   if(!Array.isArray(sequence)||sequence.length>25)throw Error('操作记录长度错误');
   return sequence.reduce(advance,initial())
 }
 function history(){
   let commands=[],pointer=0,state=initial();
   const seek=n=>{if(!Number.isInteger(n)||n<0||n>commands.length)return false;state=run(commands.slice(0,n));pointer=n;return true};
   return {
     step(c){const next=advance(state,c);commands=commands.slice(0,pointer).concat(c);pointer++;state=next},
     undo:()=>seek(pointer-1),redo:()=>seek(pointer+1),seek,
     load(seq,n=seq.length){run(seq);if(!Number.isInteger(n)||n<0||n>seq.length)throw Error('回放位置错误');commands=[...seq];seek(n)},
     get state(){return state},get pointer(){return pointer},get commands(){return [...commands]}
   }
 }
 function options(s){
   const a=[],net=online(s.board);
   for(const i of cells)for(const op of ['','*','-']){
     const cmd=op+key(i);if(quote(s,cmd,net).ok)a.push(cmd)
   }
   if(quote(s,'|',net).ok)a.push('|');return a
 }
 const api={initial,online,touch,count,forecast,quote,advance,run,history,options};
 if(typeof module==='object')module.exports=api;else root.Rime=api
})(globalThis);
