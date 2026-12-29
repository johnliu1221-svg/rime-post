"use strict";
(function(root){
 const A=RimeAtlas,{W,H,hw,hh,xy,at,art,token,ground,backdrop}=RimeArt;
 function craft(scene,name,w,h,draw){
   const tex=scene.textures.createCanvas(name,w,h),ctx=tex.getContext();
   ctx.save();draw(ctx);ctx.restore();tex.refresh();return tex
 }
 function repaint(tex,fn){
   const c=tex.getContext();c.clearRect(0,0,W,H);c.save();fn(c);c.restore();tex.refresh()
 }
 function overlay(c,view,hot){
   const {diamond,shape,line,rect,text,oval}=art(c);
   for(const i of A.cells){
     const [x,y]=xy(i),hit=A.strike(i,A.front[view.day-1]),cell=view.board[i];
     if(hit){
       diamond(x,y,.977,'#fc906662','#d26d4d',2.2);
       line([x-49,y+3,x-39,y+8],'#da633f',3);
       line([x+49,y-3,x+39,y-8],'#da633f',3);
     }
     if(view.reach?.has(i)&&cell!=='X'&&cell!=='H'){
       diamond(x,y,.9,'#57deb225','#4aada0',2.5);
       oval(x,y+22,4.4,3.2,'#096b66')
     }
     if(i===hot)diamond(x,y,.94,'#fffbaa55','#ffffff',2.5);
     if(i===view.chosen){
        diamond(x,y,.956,'#ffb640a0','#7c360f',6);diamond(x,y,.956,null,'#ffd15c',3.7)
     }
   }
 }
 function above(c,v){
   const {line,oval,rect,text,glow,shape}=art(c),net=v.live;
   if(net){
     for(const i of A.cells)for(const j of A.near(i)){
       if(j<=i||!net.has(i)||!net.has(j))continue;
       const [ax,ay]=xy(i),[bx,by]=xy(j);
       const h=k=>v.board[k]==='H'?.5:v.board[k]==='B'?.31:0;
       const p=[ax+(bx-ax)*h(i),ay+(by-ay)*h(i),bx-(bx-ax)*h(j),by-(by-ay)*h(j)];
       line(p,'#554023',8);line(p,'#ffcb4d',4);line(p,'#fff6a4',1.5)
     }
   }
   for(const i of A.cells){
     const [x,y]=xy(i),k=v.board[i];
     if(net?.has(i)&&'pr'.includes(k)){
       oval(x,y,6,4,'#fff49f','#583927',2);
       if(k==='r')rect(x-5,y-17,11,7,'#31798f',2)
     }
     if(A.towers.includes(i)){
       const active=net?.has(i);
       const label=A.key(i)+(active?' 亮':k==='B'?' 暗':' 塔');
       const bx=x+69,by=i===A.towers[0]?y-115:y+17;
       const link=i===A.towers[0]?[x+5,y-60,x+33,by,bx-23,by]:[x+11,y+1,x+35,by,bx-24,by];
       line(link,'#102c41',3.8);line(link,active?'#ffca5f':'#e7f6ff',1.3);
       rect(bx-28,by-11.5,56,23,active?'#ffcc61':'#172d44',6);text(bx,by,label,14,active?'#47300f':'#fff5dd')
     }
     if(v.warn?.includes(i)||v.saved?.includes(i)){
       const ok=v.saved.includes(i);
       const col=ok?'#126858':'#c94a34';
       oval(x+27,y+7,11,11,col,'#fff',1.8);text(x+27,y+7,ok?'✓':'!',15,'#fff')
     }
     if(v.coords||i===v.chosen){
       const mark=i===v.chosen;
       rect(x-16,y+10,32,19,mark?'#793814':'#15324fdc',5);
       text(x,y+19,A.key(i),14,mark?'#fff6ce':'#e5f6ff')
     }
   }
 }
 function spawn(element,api){
   class Ridge extends Phaser.Scene{
     constructor(){super('ridge')}
     create(){
       const add=(name,z)=>this.add.image(0,0,name).setOrigin(0).setDepth(z);
       craft(this,'vista',W,H,backdrop);add('vista',0);
       craft(this,'shelf',W,H,ground);add('shelf',1);
       for(const n of [...Object.keys(A.kinds),'off'])craft(this,'cell'+n,140,150,c=>token(c,n));
       this.zone=craft(this,'zone',W,H,()=>{});add('zone',2);
       this.parts=A.cells.map(i=>{
         const [x,y]=xy(i);
         return this.add.image(x,y,'cell.').setOrigin(.5,112/150).setDepth(4+y/100)
       });
       this.info=craft(this,'info',W,H,()=>{});add('info',11);
       this.smoke=Array.from({length:5},(_,i)=>this.add.ellipse(0,0,10,10,0xffffff,.4).setDepth(9));
       this.snow=Array.from({length:94},(_,i)=>this.add.ellipse(i*191%W,i*107%H,1.7+i%3,2+i%3,0xffffff,.22+i%4*.13).setDepth(12));
       this.hot=-1;this.fx=[];
       const clear=()=>{if(this.hot!==-1){this.hot=-1;this.base()}};
       this.input.on('pointermove',p=>{const v=at(p.x,p.y);if(v!==this.hot){this.hot=v;this.game.canvas.style.cursor=v<0?'default':'pointer';this.base()}});
       this.input.on('gameout',clear);
       this.input.on('pointerup',p=>{if(p.wasTouch)clear()});
       this.input.on('pointerdown',p=>{
          const i=at(p.x,p.y);
          if(!p.rightButtonDown()&&i>=0)api.select(i)
       });
       // The app combines native dialogs with a Phaser canvas. Consume each DOM event once.
       window.addEventListener('keydown',api.keydown);
       this.events.once('shutdown',()=>window.removeEventListener('keydown',api.keydown));
       const host=document.getElementById(element);
       if(window.ResizeObserver){
        const watcher=new ResizeObserver(()=>this.scale.refresh());
        watcher.observe(host);this.events.once('shutdown',()=>watcher.disconnect());
       }
       this.game.canvas.setAttribute('aria-label','雪原地图，方向键选择地块');
       this.game.canvas.tabIndex=0;
       api.ready(this);
     }
     base(){if(this.view)repaint(this.zone,c=>overlay(c,this.view,this.hot))}
     present(v){
       this.view=v;
       this.base();
       for(const i of A.cells){
         const k=v.board[i];
         this.parts[i].setTexture('cell'+(k==='B'&&!v.live?.has(i)?'off':k));
       }
       repaint(this.info,c=>above(c,v));
     }
     effect(i,msg,bad=false){
       const [x,y]=xy(i),obj=this.add.text(x,Math.max(38,y-63),msg,{fontFamily:'Microsoft YaHei UI, sans-serif',fontSize:'21px',fontStyle:'bold',color:bad?'#ffa284':'#fff3ab',stroke:'#1a3045',strokeThickness:5}).setOrigin(.5).setDepth(18);
       this.fx.push(obj);this.tweens.add({targets:obj,y:obj.y-34,alpha:0,duration:920,ease:'Sine.Out',onComplete:()=>{obj.destroy();this.fx=this.fx.filter(o=>o!==obj)}})
     }
     clearFx(){
       for(const obj of this.fx){this.tweens.killTweensOf(obj);obj.destroy()}
       this.fx=[];
     }
     update(t,dt){
       const [x,y]=xy(A.home);
       this.smoke.forEach((a,i)=>{const p=(t/2910+i*.2)%1;a.setPosition(x-12+p*21+Math.sin(p*6)*4,y-64-p*43).setScale(.4+1.3*p).setAlpha((1-p)*.68)});
       this.snow.forEach((a,i)=>{
         const v=Math.min(dt,75)*.03;a.y=(a.y+v*(1+i%4*.25))%H;a.x=(a.x+W-v*(.56+i%7*.13+Math.cos(t/2411)*.5))%W
       })
     }
   }
   return new Phaser.Game({type:Phaser.CANVAS,width:W,height:H,parent:element,scene:Ridge,
    backgroundColor:'#13344a',banner:false,audio:{noAudio:true},fps:{target:30,forceSetTimeOut:true},
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},input:{keyboard:false,touch:{capture:true}}})
 }
 root.Ridge={spawn}
})(globalThis);
