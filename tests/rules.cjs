"use strict";
const A=require('node:assert/strict'),R=require('../reference/shelter.js'),T=require('../reference/atlas.js'),paths=require('../reference/paths.js');
const {pos,key,cells}=T;
const field=(s,k)=>s.board[pos(k)],set=(s,parts)=>{
 const g=[...s.board];
 for(const k in parts)g[pos(k)]=parts[k];
 return {...s,board:g.join('')}
};
const series=txt=>R.run(txt.split(' '));
let count=0;
function test(name,fn){fn();console.log('T'+String(++count).padStart(2,'0'),name,'OK')}
test('R01 board and forecasts',()=>{
 const s=R.initial();
 A.equal(s.board.length,49);A.deepEqual([s.day,s.ap,s.hp,s.wood,s.iron,s.food],[1,4,3,4,1,1]);
 A.equal(field(s,'D4'),'H');A(T.towers.every(i=>s.board[i]==='L'));
 A.deepEqual(T.front.map(f=>cells.filter(i=>T.strike(i,f)).length),[7,7,7,13,13]);
 for(const i of cells){A.equal(pos(key(i)),i);A(T.near(i).every(j=>T.near(j).includes(i)))}
 A.deepEqual(T.near(pos('G1')).map(key).sort(),['F1','G2'])
});
test('R02 no diagonals, invalid operations are atomic',()=>{
 const s=R.initial(),copy=structuredClone(s);
 for(const c of [null,undefined,false,0,{},[],['D4'],'B2','*D3','~D4','D4','C3','H5','E9','a1','E3','-C4','*C4','D1','-D4','|X']){
   A(!R.quote(s,c).ok,String(c));A.throws(()=>R.advance(s,c))
 }
 A.deepEqual(s,copy);A.deepEqual(R.options(s),['D3','C4','E4','D5','|'])
});
test('R02 powered path, alternative path and island',()=>{
 const s=set(R.initial(),{D3:'p',D2:'r',D1:'B',C4:'p',C3:'r',C2:'p'});
 const t=R.advance(s,'-D3');A(R.online(t.board).has(pos('D1')));
 const u=R.advance(t,'-C3');A.equal(R.count(R.online(u.board)),0);
 A(!R.quote(u,'D2').ok);A(!R.quote(u,'E1').ok);A.equal(field(u,'D1'),'B')
});
test('R03 gathering and action budget',()=>{
 let s=series('C4 D3 D3 E4');A.deepEqual([s.ap,s.wood,s.iron,s.food],[0,7,4,4]);
 A.equal(field(s,'C4'),'.');A.equal(field(s,'D3'),'p');A.equal(field(s,'E4'),'.');
 A.deepEqual(R.options(s),['|']);A.throws(()=>R.advance(s,'E4'));
 const t=R.advance(s,'|');A.deepEqual([t.ap,t.day,t.wood,t.iron,t.food],[4,2,6,4,3])
});
test('R04 upgrade, tower and resource floors',()=>{
 const blown=series('D3 D3 D2 D2 |');A.equal(field(blown,'D2'),'d');
 let s=series('D3 D3 D2 | D2');
 A.equal(field(s,'D2'),'p');A.throws(()=>R.advance(s,'D1'),/铁料/);
 s=R.advance(s,'D5');const t=R.advance(s,'D1');
 A.deepEqual([t.wood,t.iron,R.count(R.online(t.board))],[s.wood-1,s.iron-2,1]);
 const u=R.advance(t,'D2');A.equal(field(u,'D2'),'r');A.equal(u.iron,t.iron-1);
 A.throws(()=>R.advance({...u,ap:1},'D1'));A.throws(()=>R.advance({...u,ap:1,wood:0},'D5'),/木材/)
});
test('R04 break, reconnect and dismantle',()=>{
 let s=set(R.initial(),{D3:'d',D2:'p',D1:'B'});
 A.equal(R.count(R.online(s.board)),0);A(!R.quote(s,'D2').ok);
 s=R.advance(s,'D3');A.equal(s.wood,3);A.equal(R.count(R.online(s.board)),1);
 s=R.advance(s,'-D3');A.equal(s.wood,3);A.equal(field(s,'D3'),'.');A.equal(R.count(R.online(s.board)),0);
 A.throws(()=>R.advance(s,'-D1'));A.throws(()=>R.advance(s,'-D4'))
});
test('R05 storm union and protection snapshot',()=>{
 const s=set({...R.initial(),day:5},{D3:'p',E4:'p',D2:'r',F4:'r',E3:'s',D1:'B',G4:'B'});
 const f=R.forecast(s);
 A.deepEqual(f.impact.map(key),['D3','E4']);A.deepEqual(f.save.map(key),['D3','E4']);
 A.deepEqual(f.spent.map(key),['E3']);A.equal(field(f,'E3'),'.');A.equal(f.signals,2);
 const q=R.forecast(set(s,{C3:'s',F3:'s'}));
 A.deepEqual(q.spent.map(key),['C3','E3']);A.equal(field(q,'F3'),'s')
});
test('R05 unpowered structures still face weather',()=>{
 const s=set(R.initial(),{D2:'p',E2:'r',F2:'p',F3:'s',C2:'B'});
 const f=R.forecast(s);
 A.equal(field(f,'D2'),'d');A.equal(field(f,'E2'),'r');A.equal(field(f,'C2'),'B');
 A.deepEqual(f.dark,[]);A.equal(f.signals,0);A.deepEqual(f.save.map(key),['F2']);
 A.deepEqual(f.spent.map(key),['F3'])
});
test('R06 shortages and independent supplies',()=>{
 const s=R.initial(),t=R.advance(s,'|'),u=R.advance(t,'|'),v=R.advance(u,'|');
 A.deepEqual([t.hp,t.wood,t.food,t.ap],[3,3,0,4]);
 A.deepEqual([u.hp,u.wood,u.food],[1,1,0]);A.equal(v.phase,'cold');A.equal(v.hp,0);
 const f=R.forecast({...s,day:2,food:0,wood:0});A.deepEqual([f.deficit,f.hp,f.wood,f.food],[3,0,0,0])
});
test('R07 death beats rescue, all terminal states freeze',()=>{
 const w=R.run(paths[2].commands.slice(0,-1)),s=R.advance({...w,wood:0,food:0},'|');
 A.equal(R.count(R.online(s.board)),2);A.equal(s.phase,'cold');
 for(const p of paths){
   const t=R.run(p.commands);A.equal(t.ap,0);A.notEqual(t.phase,'play');A.deepEqual(R.options(t),[]);
   A.throws(()=>R.advance(t,'|'));A.throws(()=>R.run(p.commands.concat('|')))
 }
});
test('R08 history rejects overrun and retains redo after failure',()=>{
 const h=R.history();h.load(paths[0].commands);A(h.undo());A(h.undo());
 const v=structuredClone(h.state),prior=h.commands;
 A.throws(()=>h.step('*D4'));A.throws(()=>h.load(['D4']));A.throws(()=>h.load(prior,100));
 A(!h.seek(-1));A(!h.seek(.5));A.deepEqual(h.state,v);A.deepEqual(h.commands,prior);
 A(h.redo());A(h.redo());A.equal(h.state.phase,'rescue');A(!h.redo());
 A(h.seek(22));h.step('*F3');A(!h.redo());h.step('|');A.equal(h.state.phase,'marooned');
 A.deepEqual(h.commands,paths[1].commands);A.throws(()=>R.run(new Array(26).fill('|')))
});
test('R09 only the 23rd choice differs',()=>{
 const [a,b]=paths;
 A.deepEqual(a.commands.flatMap((v,i)=>v===b.commands[i]?[]:[[i+1,v,b.commands[i]]]),[[23,'*E3','*F3']]);
 const check=([p])=>R.run(p.commands.slice(0,-1)),x=check([a]),y=check([b]);
 for(const s of [x,y])A.deepEqual([s.ap,s.wood,s.iron,s.food,s.hp,R.count(R.online(s.board))],[1,2,1,3,3,2]);
 A.deepEqual(R.forecast(y).dark.map(key),['D1','D2','D3','E4','F4','G4']);
 A.equal(R.forecast(x).phase,'rescue');A.equal(R.forecast(y).phase,'marooned')
});
console.log(count,'rule groups passed');
