'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let paths=0,draws=0,labels=[];const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),fill(){paths++},fillText(s){labels.push(s)},drawImage(){draws++},setTransform(...n){assert(n.every(Number.isFinite))}},{get(t,k){return k in t?t[k]:()=>{}}});
function canvas(){return {clientWidth:1200,clientHeight:610,width:1,height:1,getContext:()=>ctx}}
let c={window:{devicePixelRatio:1},performance:{now:()=>0},document:{createElement:canvas},simPosition:()=>({x:.2,z:6,dx:1,dz:0,moving:true,distance:2}),simCleanerPose:()=>({x:-4.8,z:-2.55,dx:0,dz:1,moving:false,distance:0,cleaning:true,animation:1})};
vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/public/shop2d.js','utf8'),c);
const shop=new c.window.Shop2D(canvas(),'TURBO KIRTASİYE');assert(paths>100);
shop.draw({clock:5,running:true,people:[{color:0,bought:true},{color:3,bought:false}]},{cashier:'Test Kasiyer',cleaner:'Test Temizlikçi',guard:'Test Güvenlik'});assert.equal(draws,6);for (const role of ['Test Kasiyer','Test Temizlikçi','Test Güvenlik'])assert(labels.includes(role));shop.dispose();console.log('PASS: fixed Canvas2D rendering, layered shop furniture, role labels and animated characters.');
