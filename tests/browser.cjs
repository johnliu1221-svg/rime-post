"use strict";
const A=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const R=require('../reference/shelter.js'),T=require('../reference/atlas.js'),paths=require('../reference/paths.js');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..'),shots=process.argv.includes('--capture');
const problems=[];
async function open(b,start=false,mobile=false){
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},offline:true,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
 p.setDefaultTimeout(8000);
 p.on('pageerror',e=>problems.push(e.message));p.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,250))});
 p.on('request',r=>{if(!r.url().startsWith('file:'))problems.push(r.url())});
 await p.goto(pathToFileURL(path.join(root,start?'starter':'reference','index.html')).href);
 await p.waitForFunction(initial=>initial?document.querySelectorAll('#days button').length===5:!!window.readPost,start);
 A.equal(await p.evaluate(()=>Phaser.VERSION),'3.90.0');
 const pause=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
 await pause();
 const read=()=>p.evaluate(()=>readPost()),get=sel=>p.locator(sel).textContent();
 const press=k=>p.keyboard.press(k),click=sel=>mobile?p.locator(sel).tap():p.locator(sel).click();
 async function tile(k){
   const box=await p.locator('canvas').boundingBox();A(box&&box.width>0);
   const x=k.charCodeAt(0)-65,y=+k[1]-1;
   const xx=box.x+(480+(x-y)*61)*box.width/960,yy=box.y+(123+(x+y)*32)*box.height/644;
   if(mobile)await p.touchscreen.tap(xx,yy);else await p.mouse.click(xx,yy);
   A((await get(start?'#tile':'#mark')).startsWith(k),k+' at '+xx+' '+yy)
 }
 async function snap(name){
   await pause();
   A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+name);
   A(await p.evaluate(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect();return c.width===960&&c.height===644&&r.width>250&&Math.abs(r.width*644/960-r.height)<2}),'canvas size '+name);
   if(shots)await p.screenshot({fullPage:true,path:path.join(root,'evidence',name+'.png')})
 }
 async function match(s){
   const v=await read();A.deepEqual(v.state,s);
   for(const k of ['wood','iron','food','ap'])A.equal(Number(await get('#'+k)),s[k]);
   A.equal(await get('#on'),R.count(R.online(s.board))+' / 2');
   const f=s.phase==='play'?R.forecast(s):s.nights.at(-1);
   A.equal(await get('#lights'),f.signals+' / 2');A.equal(await get('#broken'),String(f.collapse.length));A.equal(await get('#health'),f.hp+' / 3');
   return v
 }
 return {p,read,tile,click,press,snap,get,match,pause}
}
async function atlas(b){
 const {p,tile,press,get,snap}=await open(b,true);
 A(await p.evaluate(()=>!window.Rime&&!window.readPost));
 for(let n=1;n<=5;n++){await press(String(n));A((await get('#data')).includes((n>3?'13':'7')+' 个风口'))}
 await tile('D1');await press('ArrowDown');A((await get('#tile')).startsWith('D2'));
 await press('c');await snap('01-atlas');await p.close();console.log('R01 offline starter: five weather fronts, selection, axes OK')
}
async function desktop(b){
 const {p,tile,press,click,get,snap,read,match}=await open(b);
 await match(R.initial());await snap('02-ready');
 for(const i of T.cells)await tile(T.key(i));
 await tile('C4');await press('h');await snap('03-guide');await press('Escape');
 await press('Enter');await press('d');await press('w');await press('Enter');await press('Enter');
 const s=R.run(['C4','D3','D3']);await match(s);
 await press('n');A.equal((await read()).dialog,'night');await press('Escape');await match(s);
 await press('z');A.equal((await read()).pointer,2);await press('y');await match(s);
 await press('r');await click('#cancel');await match(s);await press('r');await press('Enter');await match(R.initial());
 console.log('R02 R03 R08 R10 all 49 tile centers, rapid keyboard input, dialogs and undo/redo OK');
 const script=paths[0].commands;
 const frames={4:'04-supplies',8:'05-fence',13:'06-network',19:'07-iron',22:'08-two-paths',23:'09-covered',24:'10-rescued'};
 for(let j=0;j<script.length;j++){
   const k=script[j];
   if(k==='|'){
      await click('#night');A.equal((await read()).dialog,'night');await match(R.run(script.slice(0,j)));
      if(j===23)await snap('11-night');await click('#ok')
   }else{
     await tile(k.slice(-2));await click(k[0]==='*'?'#shield':'#apply')
   }
   const v=await match(R.run(script.slice(0,j+1)));A.equal(v.pointer,j+1);
   if(frames[j+1])await snap(frames[j+1])
 }
 A.equal((await read()).state.phase,'rescue');await click('#look');await click('#book');A.equal(await p.locator('#content h3').count(),5);await snap('12-log');await click('#ok');
 await click('#undo');await click('#undo');await tile('F3');await click('#shield');A(await p.locator('#redo').isDisabled());
 await match(R.run(paths[1].commands.slice(0,-1)));await snap('13-exposed');await press('n');await press('Enter');
 await match(R.run(paths[1].commands));await snap('14-missed');await click('#look');await snap('15-outage');
 await click('#reset');await click('#ok');await tile('D5');await click('#apply');const prior=await read();
 await click('#routes');await snap('16-library');await click('[data-pick="0"][data-tail]');
 await match(R.run(script.slice(0,23)));await click('#prev');await press('ArrowRight');await click('#next');await match(R.run(script));
 await click('#exit');A.deepEqual(await read(),prior);
 for(let i=0;i<paths.length;i++){
   await click('#routes');await click('.list [data-pick="'+i+'"]');await match(R.initial());
   await click('#end');await match(R.run(paths[i].commands));await click('#exit');A.deepEqual(await read(),prior)
 }
 await click('#routes');await click('[data-pick="1"][data-tail]');await click('#prev');await click('#take');await click('#cancel');A.equal((await read()).preview,1);
 await click('#take');await click('#ok');A.equal((await read()).preview,-1);A.equal((await read()).commands.length,22);
 A(await p.locator('#redo').isDisabled());await tile('E3');await press('q');await press('n');await press('Enter');await match(R.run(script));
 await click('#again');await click('#ok');
 for(let j=0;j<3;j++){await press('n');await press('Enter')}
 await match(R.run(paths[6].commands));await snap('17-cold');
 await click('#retry');A.equal((await read()).pointer,2);
 await p.close();
 console.log('R04-R10 mouse campaign, fork by undo, ledger, 7 read-only tours, explicit takeover, death and retry OK')
}
async function touch(b){
 const {p,tile,press,click,snap,read,match,pause}=await open(b,false,true);
 await snap('18-mobile');
 const seq=paths[3].commands;
 for(let j=0;j<seq.length;j++){
   const op=seq[j];
   if(op==='|'){await click('#night');await click('#ok')}
   else{await tile(op.slice(-2));await click('#apply')}
   await match(R.run(seq.slice(0,j+1)));
   if(j===10)await snap('19-repair')
 }
 await snap('20-touch-win');await click('#look');await click('#undo');
 await p.setViewportSize({width:844,height:390});await pause();await p.evaluate(()=>window.scrollTo(0,0));await snap('21-wide');
 A(await p.evaluate(()=>document.querySelector('#night').getBoundingClientRect().bottom<=innerHeight&&document.querySelector('#reset').getBoundingClientRect().bottom<=innerHeight),'landscape main actions');
 await tile('D4');A.equal((await read()).chosen,T.home);
 await p.setViewportSize({width:390,height:844});await pause();await p.evaluate(()=>window.scrollTo(0,0));
 await tile('G4');A.equal((await read()).chosen,T.pos('G4'));
 await p.close();
 console.log('R10 touch emulation: 25 actions including two repairs, 390x844 and 844x390 layout, full health rescue OK')
}
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try{await atlas(b);await desktop(b);await touch(b);A.deepEqual(problems,[]);console.log('Phaser 3.90.0, no page/console errors, no external requests')}
 finally{await b.close()}
})().catch(e=>{console.error(e,problems);process.exitCode=1});
