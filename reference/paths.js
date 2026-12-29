"use strict";
(function(root){
 const pair='C4 D3 D3 E4 | D2 E4 *E3 F4 | *E3 D2 F4 D2 | F4 E2 C2 C3 | D1 G4 ';
 const steel='C4 D3 D3 E4 | D2 E4 E4 F4 | D3 D2 E2 F4 | F4 D2 D5 ';
 const data=[
  ['一篱双护','仅在最后一晚把雪篱放在 E3。',pair+'*E3 |'],
  ['错开一格','把同一座雪篱向右挪到 F3。',pair+'*F3 |'],
  ['全线加固','走铁栈路线，不建雪篱。',steel+'C3 | D1 G4 |'],
  ['抢修断栈','让两次风雪穿过栈道，再抢修。','C4 D3 D3 E4 | D2 E4 F4 D2 | E4 F4 F4 D2 | D3 D3 D5 C3 | E4 E2 D1 G4 |'],
  ['最后一餐','省下一次取粮，带伤获救。',steel+'| D1 G4 |'],
  ['错过搜救','温饱无忧，五晚后没有信号。','C4 D3 D3 | C3 D2 | | | |'],
  ['空等三夜','不做任何准备，直接入夜。','| | |']
 ].map(([title,hint,s])=>({title,hint,commands:s.split(' ')}));
 if(typeof module==='object')module.exports=data;else root.Trips=data
})(globalThis);
