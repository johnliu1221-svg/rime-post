"use strict";
const A=require('node:assert/strict'),R=require('../reference/shelter.js'),T=require('../reference/atlas.js'),trips=require('../reference/paths.js');
const expected=[
 [24,'rescue',3,0,1,2,2],[24,'marooned',3,0,1,2,0],[23,'rescue',3,2,2,2,2],
 [25,'rescue',3,0,2,2,2],[22,'rescue',1,2,2,0,2],[10,'marooned',3,3,1,2,0],[3,'cold',0,0,1,0,0]
];
let steps=0,nights=0;
trips.forEach(({commands},i)=>{
 const h=R.history(),snapshot=[structuredClone(h.state)];
 commands.forEach((v,j)=>{
   const s=h.state,before=structuredClone(s);
   A(R.options(s).includes(v));
   h.step(v);
   const t=h.state;
   A.deepEqual(s,before);A.deepEqual(t,R.run(commands.slice(0,j+1)));
   A.equal(t.board.length,49);A(t.hp>=0&&t.hp<=3);A(t.ap>=0&&t.ap<=4);
   A(Math.min(t.wood,t.iron,t.food)>=0);
   if(v==='|'){
      const p=R.forecast(s);
      A.deepEqual(p,t.nights.at(-1));
      for(const k of ['hp','wood','food','iron','phase','board'])A.equal(t[k],p[k]);
      nights++
   }else{
      A.equal(t.day,s.day);A.equal(t.ap,s.ap-1);
      const changes=T.cells.filter(a=>t.board[a]!==s.board[a]);A.deepEqual(changes.map(T.key),[v.slice(-2)])
   }
   snapshot.push(structuredClone(t));steps++
 });
 const {phase,hp,wood,iron,food,board}=h.state;
 const result=[h.pointer,phase,hp,wood,iron,food,R.count(R.online(board))];A.deepEqual(result,expected[i]);
 console.log('route',i+1,result.join(' '));
 for(let n=commands.length-1;n>=0;n--){A(h.undo());A.deepEqual(h.state,snapshot[n])}
 for(let n=1;n<=commands.length;n++){A(h.redo());A.deepEqual(h.state,snapshot[n])}
});
console.log('R08 R09 history: steps',steps,'nights',nights,'all prefixes, undo, redo OK');
// Consider every legal continuation of the last two actions, including early nights.
const start=R.run(trips[0].commands.slice(0,22)),result=[[],[],[]];
function run(s,plan){
 for(const v of R.options(s)){
   const t=R.advance(s,v);
   if(v==='|')result[plan.length].push([plan,t.phase,t.hp,R.count(R.online(t.board))]);
   else run(t,plan.concat(v))
 }
}
run(start,[]);
for(const [i,all] of result.entries()){
 const wins=all.filter(x=>x[1]==='rescue');
 console.log('Last day additional actions',i,'legal',all.length,'won',wins.length,'full health',wins.filter(x=>x[2]===3).length)
}
const one=result[1];A.deepEqual(one.filter(x=>x[1]==='rescue'),[[['*E3'],'rescue',3,2]]);
A.equal(one.length,27);A.deepEqual(one.filter(x=>x[0][0].startsWith('*')).map(x=>x[0][0]),['*C1','*C2','*E2','*C3','*E3','*F3','*C4','*E5','*G5']);
A.deepEqual(result.map(all=>[all.length,all.filter(v=>v[1]==='rescue').length,all.filter(v=>v[1]==='rescue'&&v[2]===3).length]),[[1,0,0],[27,1,1],[705,30,14]]);
console.log('After command 22 the sole winning single action is *E3. Nine fence sites tested.')
