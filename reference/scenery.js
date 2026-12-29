"use strict";
(function(root){
 const {cells,key,near,strike}=RimeAtlas;
 const W=960,H=644,hw=61,hh=32,top=123;
 const xy=i=>[480+hw*(i%7-Math.floor(i/7)),top+hh*(i%7+Math.floor(i/7))];
 const at=(x,y)=>{
    const a=(x-480)/hw,b=(y-top)/hh,i=Math.floor((a+b+1)/2),j=Math.floor((b-a+1)/2);
    return i>=0&&i<7&&j>=0&&j<7?j*7+i:-1
 };
 function art(c){
   const path=(p,fill,stroke,width=1,loop=false)=>{
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(loop)c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineJoin=c.lineCap='round';c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
   };
   const shape=(p,f,s,w=1)=>path(p,f,s,w,true);
   const line=(p,s,w=1)=>path(p,null,s,w);
   function oval(x,y,rx,ry,f,s,w=1){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
   }
   function rect(x,y,w,h,f,r=0){
    c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
   }
   function text(x,y,str,size,col,weight=700){
    c.font=weight+' '+size+'px "Segoe UI", "Microsoft YaHei UI", sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(String(str),x,y);
   }
   function diamond(x,y,sz,fill,edge,width=1){
    shape([x-hw*sz,y,x,y-hh*sz,x+hw*sz,y,x,y+hh*sz],fill,edge,width)
   }
   function place(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
   function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    oval(x,y,r,r,g)
   }
   return {shape,line,oval,rect,text,diamond,place,glow}
 }
 function seeded(seed=35){return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
 function backdrop(c){
   const {line,oval,rect,shape,glow,place}=art(c),rnd=seeded();
   const g=c.createLinearGradient(0,0,0,H);
   [[0,'#5a80a2'],[.12,'#f8ab89'],[.21,'#ffe5ba'],[.43,'#789db9'],[.64,'#456987'],[1,'#142d43']].forEach(([t,col])=>g.addColorStop(t,col));
   rect(0,0,W,H,g);
   glow(724,90,164,'#ffd99e97');oval(724,90,49,49,'#ffefcf');
   for(let i=0;i<75;i++){
     const x=rnd()*960,y=rnd()*126;line([x,y,x+10+rnd()*131,y],'#ffe6c23d',.75+rnd()*4)
   }
   for(let i=0;i<17;i++){
     const x=i*74-90,y=70+rnd()*125;
     shape([x-115,265,x-75,y+70,x-33,y+32,x,y,x+47,y+34,x+122,269],i%2?'#9c96a2':'#b7a4a5');
     shape([x-65,y+63,x,y,x+37,y+27,x+10,y+20,x+18,y+41,x-4,y+24,x-18,y+45,x-13,y+28],i%2?'#f7c9aa':'#ffddbc')
   }
   for(const [x,y,s] of [[38,81,1.18],[334,67,1.1],[614,110,.89],[897,52,1.37],[149,155,1.23],[760,168,1.3]]){
    place(x,y,s,()=>{
     shape([-160,207,-85,79,-60,62,-46,33,-24,28,0,0,32,39,48,41,117,108,151,206],'#53728f');
     shape([0,0,32,39,48,41,117,108,151,206,75,159,48,104,26,86,23,50],'#385b7b');
     shape([-111,122,-85,79,-60,62,-46,33,-24,28,0,0,32,39,48,41,85,78,40,55,32,64,6,29,13,56,-9,44,-40,92,-32,57,-62,80,-52,66],'#ffdfbd');
     shape([0,0,-12,36,-25,44,-52,90,-24,65,-10,52,9,24,13,44,26,35],'#a7b7c3');
     shape([-160,207,-97,133,-65,116,-40,94,-17,116,3,108,42,144,79,202],'#305570');
    })
   }
   const fog=c.createLinearGradient(0,189,0,386);
   fog.addColorStop(0,'#759bb600');fog.addColorStop(.46,'#9bb8c9');fog.addColorStop(1,'#4a748d');rect(0,189,W,230,fog);
   for(let j=0;j<3;j++){
     const h=342+80*j,color=['#486c86','#264d67','#17374d'][j];
     const lineY=x=>h+24*Math.sin(.014*x+j*1.1)-.08*Math.abs(x-480);
     for(let x=-10;x<=975;x+=6){
        const y=lineY(x),w=8+rnd()*(6+j*3),height=(26+rnd()*66)*(1+j*.27);
        rect(x-6,y,15,H-y,color);
        shape([x-w,y+14,x-w*.49,y-height*.18,x-w*.81,y-height*.13,x-w*.32,y-height*.41,x-w*.59,y-height*.37,x,y-height,x+w*.54,y-height*.37,x+w*.34,y-height*.4,x+w*.76,y-height*.1,x+w*.48,y-height*.15,x+w,y+12],color);
     }
   }
   const shade=c.createLinearGradient(0,390,0,H);shade.addColorStop(0,'#13334800');shade.addColorStop(1,'#0c2034');rect(0,390,W,260,shade);
   for(let i=0;i<200;i++){const x=rnd()*W,y=rnd()*H;oval(x,y,rnd()*1.3+.38,.97,'#e2faff88')}
   oval(474,478,348,105,'#0d223930')
 }
 function ground(c){
   const {line,shape,oval,place,diamond,text,rect}=art(c),rnd=seeded(78);
   for(const i of cells){
    const [x,y]=xy(i),u=i%7,v=Math.floor(i/7);
    if(u===6||v===6)place(x,y,1,()=>{
      const h=36+rnd()*18;
      for(const d of [-1,1]){
       c.save();c.scale(d,1);
       shape([0,22,61,-9,61,h-6,0,h+32],d===1?'#386181':'#567f97');
       shape([0,24,61,-5,61,h*.55,42,h*.5+7,29,h+7,15,h*.68+20,0,h+20],d===1?'#6389a0':'#91b2c2');
       shape([0,29,61,-4,61,10,42,18,34,36,19,29,9,48,0,44],d===1?'#99c4d8':'#c4e4ec');
       for(let k=0;k<4;k++){
         const a=5+rnd()*50,b=28-a*.52;
         shape([a,b,a+5,b-3,a+2,b+10+rnd()*22],d===1?'#9ccfe4':'#c0ecfa')
       }
       c.restore()
      }
    });
   }
   for(const i of cells){
     const [x,y]=xy(i);
     diamond(x,y,1.005,['#dcecf2','#eaf4f6','#e1eff6','#e4f0f3'][Math.floor(rnd()*4)],'#94b7c8',1.85);
     line([x-57,y,x,y-29.8,x+55,y-1],'#ffffffbf',2);
     for(let k=0;k<8;k++){
       const a=(rnd()-.5)*74,b=(rnd()-.5)*(41-Math.abs(a)*.8);
       oval(x+a,y+b,1+rnd()*3,1+rnd()*.6,k%2?'#b3d0dc80':'#ffffffc9')
     }
   }
   for(let j=0;j<7;j++)for(const side of [-1,1]){
     const x=480+side*(j*hw+41),y=top+j*hh-26;
     rect(x-13,y-13,26,24,'#112e43c9',7);text(x,y-1,side===1?'ABCDEFG'[j]:j+1,16,'#fff4cd')
   }
 }
 function token(c,type){
   const {line,shape,oval,rect,place,glow,diamond,text}=art(c);
   if(type==='.')return;
   c.translate(70,112);
   const ink='#172f40',dark='#334d61',white='#f7faf5',gold='#ffaf43',red='#c44832';
   function pine(){
     oval(5,1,18,6,'#53788d55');rect(-3,-22,6,24,'#765542');
     for(let j=0;j<3;j++){
       const w=18-j*3,y=-5-j*12;
       shape([-w,y,-w*.35,y-17,0,y-34,w,y,w*.13,y+4],'#154853',ink,1.3);
       shape([-w,y,0,y-34,1,y+4,-8,y+2],'#247568');
       shape([-w+1,y-4,0,y-34,w-1,y-4,w*.35,y-7,w*.17,y-4,-w*.15,y-9,-w*.45,y-5],'#cde6ec');
       shape([-w+2,y-6,0,y-34,-2,y-12,-w*.4,y-9],'#fff8e4')
     }
   }
   function stone(x,y,s){
     place(x,y,s,()=>{
       shape([-18,-1,-13,-17,-6,-24,7,-23,19,-6,11,4,-5,5],'#385267',ink,1.7);
       shape([-17,-2,-12,-17,-6,-24,7,-23,2,-10],'#849eb3');
       shape([7,-23,19,-6,3,-10],'#59768b');
       shape([-12,-17,-6,-24,7,-23,11,-18,5,-18,0,-13,-5,-16],'#ecf4f3');
       line([-10,0,1,-8,14,-4],'#6b9db0',2)
     })
   }
   oval(5,4,35,11,'#3d678438');
   if(type==='X'){
      stone(-13,1,1.16);stone(9,-3,1.42);stone(19,8,.68);
      line([-6,11,0,17,11,8],'#405e72',2)
   }else if(type==='T'){
      place(10,-3,.88,pine);place(-10,5,.72,pine)
   }else if(type==='M'){
      stone(7,-3,1.08);stone(-14,4,.82);
      for(const [x,y,z] of [[16,7,1],[3,10,.83],[-10,-1,1.21]])place(x,y,z,()=>{
        shape([-8,-1,-5,-21,1,-29,8,-19,6,0,-1,3],'#16557a','#204963',1.9);
        shape([-8,-1,-5,-21,1,-29,0,-6],'#13b4c6');shape([-5,-21,1,-29,8,-19,1,-15],'#b6fff4');
        line([0,-6,1,-15,8,-19],'#65e1eb',1.75)
      })
   }else if(type==='C'){
      shape([-21,-18,0,-8,0,12,-21,2],'#c67427',ink,2);shape([0,-8,21,-18,21,2,0,12],'#8e512f',ink,2);
      shape([-22,-18,0,-29,22,-18,0,-7],'#ffd366',ink,2);
      line([-12,6,-12,-13,9,-24],'#fff5ca',5);line([12,6,12,-13,-9,-24],'#f59631',4);
      oval(0,-17,6,4,'#fff5cb');line([-19,-10,-3,-2],'#8d4727',2)
   }else if(type==='H'){
      glow(-3,-12,53,'#ffb65c94');
      shape([-34,-29,8,-14,8,10,-34,-4],'#b25331',ink,2);
      shape([8,-14,34,-26,34,-2,8,10],'#7c3929',ink,2);
      for(let j=0;j<4;j++)line([-34,-24+j*6,8,-10+j*6,33,-21+j*6],'#481e235e',2);
      shape([5,-15,20,-49,38,-25,34,-21,8,-9],'#a44830',ink,2);
      shape([-41,-27,-20,-55,22,-45,6,-11],'#be402b',ink,2);
      shape([-42,-28,-20,-57,24,-47,41,-22,35,-21,20,-41,5,-17,-5,-20,-15,-19,-27,-27],'#f6f6ee',ink,2);
      line([-18,-54,21,-44,37,-22],'#bed6e2',4);
      rect(-17,-61,9,20,'#823c2c',1);rect(-19,-64,13,6,ink,1);rect(-19,-65,13,3,white,1);
      for(const x of [-25,-11]){
        const y=-17+(x+25)*.36;rect(x-2,y-2,12,13,ink,1);rect(x,y,8,9,'#ffdc72');glow(x+4,y+4,13,'#ffae4777')
      }
      shape([14,-8,24,-12,24,3,14,8],ink);rect(17,-7,5,6,'#ffd269');
      line([-37,0,8,15,36,0],'#f9fbfb',3)
   }else if(['L','B','off'].includes(type)){
      const lit=type==='B',built=type!=='L';
      diamond(0,0,.44,'#8696a0',ink,2);diamond(0,-4,.39,'#b3c5c8',ink,2);
      for(const j of [-1,1]){
        line([j*15,0,j*5,-48],ink,5);line([j*14,-1,j*5,-48],built?'#e16b35':'#8396a4',2);
        line([j*12,-6,-j*9,-26,j*6,-39],dark,2.8)
      }
      line([-16,-37,15,-37],ink,4);rect(-10,-55,20,18,dark,3);
      rect(-7,-53,14,13,lit?'#ffdf67':built?'#c16b46':'#506e7d',2);
      shape([-14,-54,0,-65,14,-54],built?red:dark,ink,2);
      if(lit){glow(0,-47,37,'#ffbf47da');for(const j of [-1,1])line([j*17,-57,j*21,-49,j*17,-41],'#ffef9e',3)}
      if(!built){line([-7,-49,8,-44],'#d3e1e3',3);line([6,-50,-6,-44],'#d3e1e3',3)}
   }else if(type==='p'||type==='r'||type==='d'){
      const hard=type==='r',broken=type==='d';
      if(broken)diamond(0,0,.76,'#526b79');
      for(let j=0;j<5;j++){
        const x=-28+j*14,y=14-j*7;
        if(broken&&j===2)continue;
        place(x,y+((broken&&j===3)?7:0),1,()=>{
          if(broken)c.rotate(j%2?-.16:.28);
          shape([-21,-9,-10,-15,23,4,12,10],hard?'#568da6':'#c17e43',ink,1.65);
          line([-17,-9,-10,-13,20,4],hard?'#b1e3ec':'#f5b767',2)
        })
      }
      if(hard){line([-12,18,40,-9],'#c7ecf8',4);line([-42,4,10,-22],'#c7ecf8',4)}
      if(broken){line([-7,-11,7,4],'#f75c36',5);line([7,-11,-7,4],'#f75c36',5)}
   }else if(type==='s'){
      for(let k=-1;k<=1;k++)rect(k*20-3,k*8-28,6,34,ink,2);
      for(let y of [-23,-11]){
        line([-25,y-10,25,y+10],ink,10);line([-25,y-10,25,y+10],'#e8733a',6);
        for(let i=-2;i<3;i+=2)line([i*9-2,y+i*3.6-3,i*9+1,y+i*3.6+2],'#fff3ce',3)
      }
   }
 }
 root.RimeArt={W,H,hw,hh,xy,at,art,backdrop,ground,token}
})(globalThis);
