/* Fixed 2D illustrated view. All geometry is drawn with Canvas2D. */
(function(){
'use strict';
const W=1300,H=660,project=(x,z,h=0)=>[650+x*43+z*7.5,242+z*27-h*30],clamp=v=>Math.max(0,Math.min(1,v));
const colors=['#577caf','#c17b52','#548e74','#ad6f8b','#626d85','#c7a24c'],skins=['#c99370','#e1b28d','#a87353','#e2b79d','#d4a086','#a97654'],pants=['#344859','#55566b','#394c4a','#51566c','#46515b','#5d5d52'];
function polygon(ctx,pts,fill,stroke=null){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.8;ctx.stroke()}}
function line(ctx,a,b,color,width=1){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineCap='round';ctx.stroke()}
function oval(ctx,x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function round(ctx,x,y,w,h,r,c){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function text(ctx,s,x,y,size,color='#304b48',weight=600,align='center'){ctx.fillStyle=color;ctx.font=(weight>=650?'bold ':'')+size+'px sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function ground(ctx,x,z,w,d,c,h=0){polygon(ctx,[project(x-w/2,z-d/2,h),project(x+w/2,z-d/2,h),project(x+w/2,z+d/2,h),project(x-w/2,z+d/2,h)],c)}
function shade(hex,k){let p=hex.replace('#','');if(p.length!==6)return hex;const v=[0,2,4].map(i=>Math.min(255,Math.max(0,Math.round(parseInt(p.slice(i,i+2),16)*k))));return 'rgb('+v.join(',')+')'}
function box(ctx,x,z,w,d,height,base,col){
 const A=project(x-w/2,z-d/2,base+height),B=project(x+w/2,z-d/2,base+height),C=project(x+w/2,z+d/2,base+height),D=project(x-w/2,z+d/2,base+height);
 const a=project(x-w/2,z-d/2,base),b=project(x+w/2,z-d/2,base),c=project(x+w/2,z+d/2,base),d0=project(x-w/2,z+d/2,base);
 polygon(ctx,[B,C,c,b],shade(col,.79));polygon(ctx,[D,C,c,d0],shade(col,.88));polygon(ctx,[A,B,C,D],col);
}
function shadow(ctx,x,z,rx,ry){let p=project(x,z,.03);oval(ctx,p[0]+5,p[1]+6,rx,ry,'#273f4426')}
const productColors=['#5385ba','#e2a351','#b56f87','#478e79','#8b73b7','#c56751','#e5c365'];
function product(ctx,x,z,base,type,i){
 const C=productColors[i%productColors.length];
 if(type==='book'){for(let k=0;k<3;k++){box(ctx,x,z,.39,.32,.05,base+k*.054,k===2?C:'#e7e9dd');box(ctx,x-.17,z,.045,.32,.052,base+k*.054,C)}let p=project(x,z,base+.17);line(ctx,[p[0]-5,p[1]-2],[p[0]+5,p[1]-2],'#f9f7ed',1.6)}
 else if(type==='pen'){box(ctx,x,z,.31,.28,.11,base,'#d5dad5');for(let k=0;k<5;k++){let a=project(x-.105+k*.052,z,base+.075),b=project(x-.105+k*.052,z,base+.48+(k%2)*.05);line(ctx,a,b,productColors[(i+k)%7],2.7);line(ctx,b,[b[0],b[1]-2.8],'#edc18b',2)}}
 else if(type==='paper'){box(ctx,x,z,.40,.32,.18,base,'#f1efe7');box(ctx,x,z+.16,.4,.012,.055,base+.075,C);box(ctx,x,z,.4,.10,.006,base+.18,C)}
 else if(type==='bag'){box(ctx,x,z,.34,.29,.43,base,C);box(ctx,x,z+.16,.26,.04,.18,base+.08,shade(C,.72));let p=project(x,z,base+.45);line(ctx,[p[0]-4,p[1]],[p[0]+4,p[1]],'#455969',2)}
 else {box(ctx,x,z,.31,.29,.34,base,C);let p=project(x,z+.15,base+.18);round(ctx,p[0]-5,p[1]-3,10,6,1.1,'#ecede5')}
}
function shelf(ctx,x,z,w,category,seed){
 shadow(ctx,x,z, w*19,8);box(ctx,x,z,w,.62,.12,0,'#ad8b68');box(ctx,x,z-.28,w,.09,2.55,.12,'#d1b999');box(ctx,x-w/2+.04,z,.08,.62,2.65,.12,'#b38b64');box(ctx,x+w/2-.04,z,.08,.62,2.65,.12,'#b38b64');
 for(let row=0;row<4;row++){let base=.18+row*.58;box(ctx,x,z,w,.65,.07,base,'#d6b18b');for(let i=0;i<Math.floor(w/.45);i++)product(ctx,x-w/2+.24+i*.45,z+.015,base+.07,['book','pen','paper','box','bag'][(row+seed)%5],i+row+seed);box(ctx,x,z+.345,w,.035,.055,base,'#e6d2b2')}
 let p=project(x,z-.29,2.79);round(ctx,p[0]-w*17,p[1]-9,w*34,18,5,'#e8efe4');text(ctx,category,p[0],p[1],10,'#356e60',750);
}
function table(ctx,x,z,seed){
 shadow(ctx,x,z,47,16);box(ctx,x,z,1.95,1.0,.69,0,'#ad865e');box(ctx,x,z,2.12,1.16,.10,.69,'#e7d4ae');
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)product(ctx,x-.70+i*.47,z-.23+j*.44,.79,(i+seed)%2?'book':'pen',i+j*4);
}
function tree(ctx,x,z){let [a,b]=project(x,z);oval(ctx,a+8,b+7,35,12,'#4b615b2a');line(ctx,[a,b],[a,b-65],'#8a7755',8);oval(ctx,a-15,b-70,22,24,'#6c9871');oval(ctx,a+13,b-73,24,27,'#83aa7d');oval(ctx,a,b-96,27,24,'#79a47a');oval(ctx,a-5,b-98,17,12,'#a8c6a0')}
function building(ctx,x,z,w,d,c){
 shadow(ctx,x,z,w*22,d*12);let left=x-w/2,right=x+w/2,back=z-d/2,front=z+d/2,base=2.8,peak=3.8,roof='#a87765';
 // left, right and front walls; gabled roof rendered as two clear planes.
 box(ctx,x,z,w,d,base,0,c);
 polygon(ctx,[project(left,back,base),project(left,front,base),project(left,front),project(left,back)],shade(c,.82));
 polygon(ctx,[project(left,front,base),project(right,front,base),project(right,front),project(left,front)],shade(c,.96));
 polygon(ctx,[project(left,front,base),project(x,front,peak),project(right,front,base)],shade(c,.96));
 polygon(ctx,[project(left-.14,back-.14,base),project(x,back-.14,peak),project(x,front+.15,peak),project(left-.14,front+.15,base)],shade(roof,1.05));
 polygon(ctx,[project(x,back-.14,peak),project(right+.14,back-.14,base),project(right+.14,front+.15,base),project(x,front+.15,peak)],shade(roof,.83));
 for(let j=1;j<7;j++){let t=j/7;line(ctx,project(left-.13,back+t*d,base),project(x,back+t*d,peak),'#774e4133',1);line(ctx,project(x,back+t*d,peak),project(right+.13,back+t*d,base),'#774e4133',1)}
 line(ctx,project(x,back-.15,peak),project(x,front+.15,peak),'#e0b19b',2.8);
 box(ctx,x+w*.20,z-.55,.40,.46,.48,3.02,'#b6a194');box(ctx,x+w*.20,z-.55,.51,.55,.08,3.50,'#c9b9aa');
 for(let j of [-1,1]){let q=project(x+j*w*.29,front+.015,1.65);round(ctx,q[0]-14,q[1]-20,28,40,3,'#f0eee2');round(ctx,q[0]-10,q[1]-16,20,32,2,'#7e9fae');line(ctx,[q[0],q[1]-16],[q[0],q[1]+16],'#d6e1dd',2);line(ctx,[q[0]-10,q[1]],[q[0]+10,q[1]],'#d6e1dd',2)}
 let p=project(x,front+.02,.80);round(ctx,p[0]-13,p[1]-24,26,48,2,'#735e4d');round(ctx,p[0]-10,p[1]-21,20,44,2,'#9e8063');oval(ctx,p[0]+6,p[1]+2,1.6,1.6,'#e8d29d');
 for(let q of [z-d*.29,z+d*.29]){let a=project(left-.012,q-.29,.96),b=project(left-.012,q+.29,.96),c1=project(left-.012,q+.29,2.02),d1=project(left-.012,q-.29,2.02);polygon(ctx,[a,b,c1,d1],'#e9e5d8');polygon(ctx,[project(left-.03,q-.22,1.04),project(left-.03,q+.22,1.04),project(left-.03,q+.22,1.93),project(left-.03,q-.22,1.93)],'#7696a2')}
}
function parkedCar(ctx,x,z,c){
 shadow(ctx,x,z,52,16);box(ctx,x,z,2.5,.92,.30,.06,c);box(ctx,x-.20,z,1.30,.82,.34,.36,shade(c,1.1));ground(ctx,x-.20,z,1.14,.72,'#627c85',.705);
 for(let t of [-.82,.82]){let p=project(x+t,z+.46,.10);oval(ctx,p[0],p[1],8,7,'#364247');oval(ctx,p[0],p[1],3.5,3.2,'#b9bfbd')}
 box(ctx,x+1.25,z,.026,.61,.12,.16,'#e2dcc7');box(ctx,x-1.25,z,.027,.61,.10,.16,'#b75c50');
}
function counter(ctx){
 shadow(ctx,4.1,2.5,68,21);box(ctx,4.12,2.45,2.65,1.02,.99,.16,'#bc9267');box(ctx,4.12,2.45,2.81,1.12,.11,1.15,'#e8d8bd');box(ctx,4.12,2.99,2.38,.035,.64,.3,'#317464');
 let label=project(4.12,3.025,.67);text(ctx,'KASA',label[0],label[1],13,'#f3f3e9',850);
 box(ctx,4.65,2.38,.42,.31,.12,1.26,'#374c52');box(ctx,4.65,2.40,.55,.10,.36,1.38,'#354a4e');box(ctx,4.65,2.46,.47,.013,.28,1.42,'#a5c8ba');box(ctx,3.35,2.55,.37,.22,.08,1.26,'#526368');
}
function displayStand(ctx,x){shadow(ctx,x,3.65,25,8);box(ctx,x,3.65,1.25,.65,.70,.16,'#b2a087');box(ctx,x,3.65,1.36,.75,.08,.86,'#e8d5b5');product(ctx,x-.32,3.65,.94,'bag',2);product(ctx,x+.31,3.65,.94,'paper',4)}
function paintShop(ctx,title){
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#dbe6e7');bg.addColorStop(1,'#b4c7cb');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ground(ctx,0,3.1,46,26,'#c9cfca');
 // neighborhood sidewalk and asphalt, crosswalk, road markings
 ground(ctx,0,9.2,46,6.3,'#6d7c85');ground(ctx,0,5.93,46,1.9,'#d9d7ca');ground(ctx,0,6.92,46,.13,'#a9aca7');
 for(let x=-23;x<=23;x+=.95)line(ctx,project(x,5),project(x,6.9),'#bfc0b5',.8);
 for(let x=-23;x<=23;x+=3.2)ground(ctx,x,9.9,1.6,.075,'#dfd2a8');
 for(let z=7.3;z<11.9;z+=.58)ground(ctx,-9.7,z,2.6,.31,'#e4e6df');
 building(ctx,-10.65,-1.2,5.1,6.3,'#bdc3b7');building(ctx,10.65,-1.2,5.1,6.3,'#cdbca6');
 tree(ctx,-11.1,4.95);tree(ctx,10.65,4.95);building(ctx,-16.5,-1.4,5.0,6.1,'#b5c1c1');building(ctx,16.5,-1.4,5.0,6.1,'#c4b5a2');
 ground(ctx,0,13.15,46,1.55,'#d6d3c5');ground(ctx,0,12.40,46,.13,'#a9aca7');for(let x=-23;x<23;x+=.94)line(ctx,project(x,12.45),project(x,13.9),'#b9b9ae',.8);ground(ctx,0,15.1,46,2.35,'#a6b8a2');
 parkedCar(ctx,-5.8,11.63,'#50758c');parkedCar(ctx,8.9,11.63,'#b77b67');for(let x of [-12,0,12]){let p=project(x,14.2);round(ctx,p[0]-27,p[1]-12,54,10,4,'#799477');line(ctx,[p[0]-19,p[1]-9],[p[0]+19,p[1]-9],'#b3c2a8',2)}
 // floor plan and patterned flooring
 shadow(ctx,0,.5,295,136);box(ctx,0,0,12.25,8.95,.15,0,'#85a296');ground(ctx,0,0,12,8.7,'#eee8da',.16);
 for(let x=-6;x<6;x+=.82)line(ctx,project(x,-4.35,.16),project(x,4.35,.16),'#ded6c6',.7);
 for(let z=-4.35;z<4.35;z+=.82)line(ctx,project(-6,z,.16),project(6,z,.16),'#ded6c6',.7);
 // rear wall and storefront side trims
 box(ctx,0,-4.40,12.25,.18,3.15,.15,'#e8e8df');box(ctx,-6.03,0,.18,8.7,2.65,.15,'#e0e3d7');box(ctx,6.03,0,.18,8.7,.58,.15,'#d6e2d8');
 box(ctx,0,-4.4,12.35,.27,.14,3.3,'#34756a');box(ctx,-6.03,0,.25,8.7,.12,2.8,'#34756a');
 // shop name integrated into rear fascia
 let sign=project(0,-4.48,3.30);round(ctx,sign[0]-215,sign[1]-15,430,30,8,'#266859');text(ctx,String(title).slice(0,42).toLocaleUpperCase('tr'),sign[0],sign[1]+.5,16,'#f4f5e8',800);
 // back shelves and side displays, grouped by category
 shelf(ctx,-3.9,-3.72,3.5,'DEFTER & KALEMLER',0);shelf(ctx,0,-3.72,3.5,'OKUL MALZEMELERİ',1);shelf(ctx,3.9,-3.72,3.5,'KAĞIT & OFİS',2);
 // entrance, green mat and side window display
 ground(ctx,0,3.83,2.05,1.0,'#71a091',.17);let mat=project(0,3.85,.18);text(ctx,'HOŞ GELDİNİZ',mat[0],mat[1],8,'#f5f6ed',700);
 for(let x of [-5.84,5.84]){box(ctx,x,4.25,.42,.42,.45,.16,'#959f90');let p=project(x,4.25,.58);oval(ctx,p[0],p[1]-7,14,16,'#719c73')}
 // street furniture and signposts
 for(let x of [-7.5,7.7]){let p=project(x,5.05,.1);line(ctx,p,[p[0],p[1]-62],'#596c6b',4);line(ctx,[p[0],p[1]-61],[p[0]+12,p[1]-61],'#596c6b',4);oval(ctx,p[0]+13,p[1]-60,7,3,'#e9dfb8')}
 // margin text is a street label, not an interface control
 let street=project(6.8,11.45);text(ctx,'MAĞAZA SOKAĞI',street[0],street[1],12,'#cdd9de',700);
}
function strokeLimb(ctx,a,b,w,c){line(ctx,a,b,c,w)}
function character(ctx,p,c,running){
 let [x,y]=project(p.x,p.z,p.z<4.36&&Math.abs(p.x)<6?.16:.10);
 let idx=c.color%6,shirt=c.role==='guard'?'#2e4356':c.role==='cleaner'?'#759a59':c.role==='cashier'?'#388a77':colors[idx],skin=skins[idx],trouser=pants[idx],walk=running&&p.moving;
 let phase=walk?p.distance*5.3:0,step=walk?Math.sin(phase):0,lift=walk?Math.cos(phase):0,bob=walk?Math.abs(step)*1.6:0;
 let dir=p.dx>=0?1:-1,side=Math.abs(p.dx)>.15;
 const direction=side?dir:(p.dz>=0?.40:-.40);
 ctx.save();ctx.translate(x,y);oval(ctx,3,1,11,4,'#314a4b36');ctx.translate(0,-bob);
 // outlined clothing details, independent swinging limbs and foot lift
 for(let j of [-1,1]){let f=step*j*7*direction,up=Math.max(0,lift*j)*3,hip=[j*3.5,-18],knee=[j*3.7+f*.48,-9-up*.40],foot=[j*3.8+f,-1-up];strokeLimb(ctx,hip,knee,6.2,trouser);strokeLimb(ctx,knee,foot,5.3,trouser);round(ctx,foot[0]-3.3+direction,-1-up,7.8,3.8,1.8,'#374548')}
 // far arm and torso
 for(let j of [-1,1]){let swing=-step*j*4*direction,sh=[j*7,-31],el=[j*8+swing*.5,-24],ha=[j*8+swing,-18];strokeLimb(ctx,sh,el,5.2,shade(shirt,.88));strokeLimb(ctx,el,ha,4.1,skin);oval(ctx,ha[0],ha[1],2.5,2.8,skin);
 if(c.bought&&j===1){line(ctx,[ha[0]-2,ha[1]],[ha[0]+2,ha[1]+4],'#926b48',1.3);round(ctx,ha[0]-3,ha[1]+3,8,8,1.2,'#dbb586');line(ctx,[ha[0]+3,ha[1]+4],[ha[0]+3,ha[1]+10],'#b58b63',1.2)}}
 round(ctx,-7,-33,14,17,5,shirt);line(ctx,[-4,-19],[4,-19],shade(shirt,.8),1.1);
 // neck, hair and face: small animated characters with individual coloring
 round(ctx,-2.6,-35,5.2,4.6,1.5,skin);oval(ctx,0,-40,6.2,7.2,skin);oval(ctx,-.4,-44,6.3,4.4,idx%2?'#5b4435':'#3d3934');
 if(side){oval(ctx,dir*5.1,-40,1.2,1.7,skin);oval(ctx,dir*2.9,-41.5,.7,.9,'#3e3630')}
 else if(p.dz>=0){oval(ctx,-2,-41,.65,.75,'#51463c');oval(ctx,2,-41,.65,.75,'#51463c')}
 else{oval(ctx,0,-43,5.7,4.5,idx%2?'#5b4435':'#3d3934')}
 if(c.role==='guard'){round(ctx,-7,-47,14,3.5,1.2,'#273a4a');round(ctx,2,-30,3,3,1,'#e9c974')}
 if(c.role==='cleaner'){let sweep=p.cleaning&&running?Math.sin((p.animation||0)*4)*7:0;line(ctx,[8,-18],[17+sweep,2],'#8e7651',2.3);line(ctx,[12+sweep,2],[22+sweep,2],'#c7bda3',4.5);if(p.cleaning&&running){oval(ctx,17+sweep,4,13,3,'#d0e4df7a')}}
 ctx.restore();
}
function nameBadge(ctx,p,name,role){if(!name)return;let [x,y]=project(p.x,p.z,p.z<4.36&&Math.abs(p.x)<6?.16:.10),value=String(name).slice(0,32),w=Math.max(50,Math.min(220,value.length*6.9+16));round(ctx,x-w/2,y-66,w,18,6,role==='guard'?'#263747':role==='cleaner'?'#527843':'#266859');text(ctx,value,x,y-57,10,'#ffffff',700)}
class Shop2D{
 constructor(canvas,title){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas 2D kullanılamıyor');this.base=document.createElement('canvas');this.base.width=W*1.5;this.base.height=H*1.5;const ctx=this.base.getContext('2d');ctx.scale(1.5,1.5);paintShop(ctx,title);this.layers=[[-.22,c=>table(c,-2.7,-.8,0)],[-.52,c=>table(c,2.8,-1.1,1)],[3.01,c=>counter(c)],[4.04,c=>displayStand(c,-4.6)],[4.04,c=>displayStand(c,-3.15)]].map(([z,draw])=>{let layer=document.createElement('canvas');layer.width=W;layer.height=H;draw(layer.getContext('2d'));return {z,layer}});this.lastClock=-1;this.lastTick=performance.now();this.lastSim=null}
 draw(s,names={}){let c=this.canvas;if(c.clientWidth<1||c.clientHeight<1)return;let dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 let now=performance.now();if(this.lastSim!==s||this.lastClock!==s.clock){this.lastSim=s;this.lastClock=s.clock;this.lastTick=now}
 let time=s.clock+(s.running?Math.min(.25,(now-this.lastTick)/1000):0),ctx=this.ctx,scale=Math.min(w/W,h/H),dx=(w-W*scale)/2,dy=(h-H*scale)/2;
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#c9d6da';ctx.fillRect(0,0,w,h);ctx.setTransform(scale,0,0,scale,dx,dy);ctx.drawImage(this.base,0,0,W,H);
 const people=s.people.map(c=>({c,p:simPosition(c,time)}));people.push({c:{color:2,bought:false,role:'cashier',name:names.cashier||'Kasiyer'},p:{x:4.05,z:1.30,dx:0,dz:1,moving:false,distance:0}},{c:{color:1,role:'guard',name:names.guard||'Güvenlik'},p:{x:1.70,z:4.47,dx:0,dz:1,moving:false,distance:0}});
 const cleaner=typeof simCleanerPose==='function'?simCleanerPose(s,time):null;if(cleaner)people.push({c:{color:3,role:'cleaner',name:names.cleaner||'Temizlikçi'},p:cleaner});
 const stack=[...this.layers.map(l=>({z:l.z,layer:l.layer})),...people.map(o=>({...o,z:o.p.z}))].sort((a,b)=>a.z-b.z);
 for(let o of stack){if(o.layer)ctx.drawImage(o.layer,0,0,W,H);else character(ctx,o.p,o.c,s.running)}
 for(let o of people)if(o.c.role)nameBadge(ctx,o.p,o.c.name,o.c.role);
 }
 dispose(){}
}
window.Shop2D=Shop2D;
})();
