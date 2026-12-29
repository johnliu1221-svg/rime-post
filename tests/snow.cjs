"use strict";
// A second implementation for the night transition. Compare components by disjoint sets, not flood fill.
const test=require('node:assert/strict'),R=require('../reference/shelter.js');
const xy=i=>[i%7,Math.floor(i/7)];
const range=Array.from({length:49},(_,i)=>i);
function connected(g){
 const tree=range.slice();
 function head(i){while(i!==tree[i])i=tree[i];return i}
 for(let a=0;a<49;a++){
  if(!/[BprH]/.test(g[a]))continue;
  for(const b of [a-1,a-7]){
   if((b===a-1&&a%7===0)||b<0||!/[BprH]/.test(g[b]))continue;
   tree[head(a)]=head(b)
  }
 }
 return range.filter(i=>head(i)===head(24))
}
const adjacent=range.map(i=>range.filter(j=>Math.abs(i%7-j%7)+Math.abs(Math.floor(i/7)-Math.floor(j/7))===1));
function independent(s){
 const board=s.board.split(''),before=connected(board),n=s.day;
 const affected=[null,(x,y)=>y===1,(x,y)=>x===4,(x,y)=>y===2,(x,y)=>x===5||y===1,(x,y)=>x===3||y===3][n];
 const impact=range.filter(i=>board[i]==='p'&&affected(...xy(i)));
 const spent=range.filter(j=>board[j]==='s'&&adjacent[j].some(i=>impact.includes(i)));
 const save=impact.filter(i=>spent.some(j=>adjacent[j].includes(i)));
 const collapse=impact.filter(i=>!save.includes(i));
 for(const j of spent)board[j]='.';
 for(const i of collapse)board[i]='d';
 const after=connected(board),dark=before.filter(i=>!after.includes(i));
 const signals=Number(after.includes(3))+Number(after.includes(27));
 let wood=s.wood,food=s.food,deficit=0;
 for(let i=0;i<[0,1,2,1,2,2][n];i++)if(wood>0)wood--;else deficit++;
 if(food>0)food--;else deficit++;
 const hp=Math.max(0,s.hp-deficit*2);
 let phase=n===5?(signals===2?'rescue':'marooned'):'play';
 if(hp<1)phase='cold';
 return {board:board.join(''),day:n,wood,food,iron:s.iron,hp,deficit,signals,phase,impact,spent,save,collapse,dark}
}
const origin=R.initial(),states='pr.d',branch=[10,17,25,26],guards=[16,18,19,32,11,9];
let checked=0,multi=0,damage=0,off=0;
const end={play:0,rescue:0,cold:0,marooned:0};
for(let a=0;a<256;a++)for(let mask=0;mask<64;mask++){
 const g=[...origin.board];g[3]=g[27]='B';
 branch.forEach((cell,k)=>g[cell]=states[(a>>2*k)&3]);
 guards.forEach((cell,k)=>g[cell]=mask&(1<<k)?'s':'.');
 const board=g.join(''),pattern=a*64+mask;
 test.deepEqual([...R.online(board)].sort((x,y)=>x-y),connected(g));
 for(let n=1;n<=5;n++){
   const s={...origin,board,day:n,wood:(pattern+n)%4,food:Math.floor(pattern/5)%3,hp:pattern%7?3:1};
   const v=R.forecast(s),u=independent(s);
   test.deepEqual(v,u);test.equal(s.board,board);
   const t=R.advance(s,'|');test.equal(t.board,u.board);test.equal(t.phase,u.phase);
   test.equal(t.day,n+(u.phase==='play'?1:0));test.equal(t.ap,u.phase==='play'?4:0);
   if(u.save.length>=2&&u.spent.length===1)multi++;
   if(u.collapse.length)damage++;
   if(u.dark.some(i=>[3,27].includes(i)))off++;
   checked++;end[u.phase]++
 }
}
test.equal(checked,81920);test(multi>0&&off>0&&damage>0);test(Object.values(end).every(Boolean));
console.log('R02 R05 R06 R07 independent night checks:',checked,'on 16384 boards');
console.log('One fence protects multiple cells:',multi,'nights with breaks:',damage,'tower outages:',off);
console.log('Results:',JSON.stringify(end))
