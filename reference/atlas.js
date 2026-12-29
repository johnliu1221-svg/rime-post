"use strict";
(function(root){
 const map=[
  'XT.LT.X',
  '.CTTM.T',
  '.MCC..X',
  'T.THMTL',
  '.C.M.T.',
  'X.T.CM.',
  'TX..T.X'
 ];
 const front=[
   {name:'初雪',row:2,col:'',heat:1},
   {name:'东风',row:0,col:'E',heat:2},
   {name:'雪崩',row:3,col:'',heat:1},
   {name:'冰雹',row:2,col:'F',heat:2},
   {name:'白夜',row:4,col:'D',heat:2}
 ];
 const kinds={
   '.':['空地','可铺设木栈或雪篱'],X:['断崖','此处无法通行或作业'],T:['松林','采伐可得 4 木材'],M:['矿脉','采矿可得 3 铁料'],C:['物资箱','打开可得 3 口粮'],
   H:['暖房','供电起点，风雪中安全'],L:['灯塔遗址','修建后成为供电节点'],B:['信号塔','终夜仍连通暖房才有效'],
   p:['木栈','可加固抵抗所有风雪'],r:['铁栈','永久防雪，可传电'],s:['雪篱','保护四邻受袭木栈一次'],d:['断栈','已断电，可修复或拆除']
 };
 const key=i=>i>=0&&i<49?String.fromCharCode(65+i%7)+(Math.floor(i/7)+1):'?';
 const pos=k=>typeof k==='string'&&/^[A-G][1-7]$/.test(k)?k.charCodeAt(0)-65+7*(Number(k[1])-1):-1;
 const cells=Array.from({length:49},(_,i)=>i);
 const near=i=>[i-7,i+7,i%7>0?i-1:-1,i%7<6?i+1:-1].filter(j=>j>=0&&j<49);
 const strike=(i,t)=>key(i)[0]===t.col||Number(key(i)[1])===t.row;
 const band=t=>[t.col&&t.col+' 列',t.row?t.row+' 行':''].filter(Boolean).join(' + ');
 const api={map,front,kinds,key,pos,cells,near,strike,band,home:pos('D4'),towers:[pos('D1'),pos('G4')]};
 if(typeof module==='object')module.exports=api;else root.RimeAtlas=api
})(globalThis);
