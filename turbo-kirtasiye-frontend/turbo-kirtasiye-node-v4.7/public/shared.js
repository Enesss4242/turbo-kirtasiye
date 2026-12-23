const defaults=()=>({products:[],history:[],sales:[],cash:[],suppliers:[],purchases:[],staff:[],settings:{name:'TURBO KIRTASİYE',accent:'#6950d8',logo:'',layout:'list',theme:'light',catalogInitialized:false,catalogV31:false}});
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const money=n=>Number(n||0).toLocaleString('tr-TR',{style:'currency',currency:'TRY'}), num=n=>Number(n||0).toLocaleString('tr-TR'), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10), now=()=>new Date().toISOString(), dateLabel=x=>{let d=new Date(x);return Number.isNaN(+d)?String(x||''):d.toLocaleString('tr-TR')}, dayKey=x=>{let d=new Date(x);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}, rnd=n=>Math.round((n+Number.EPSILON)*100)/100, lower=x=>String(x??'').toLocaleLowerCase('tr');
const validImg=x=>typeof x==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x)&&x.length<700000, finiteNonneg=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0, whole=x=>Number.isInteger(x)&&x>=0;
function staffDetails(x){
  const text=(v,max)=>{if(v==null)return '';if(typeof v!=='string'||v.length>max)throw Error('Personel bilgileri geçersiz.');return v.trim()};
  let phone=text(x.phone,32),birthDate=text(x.birthDate,10),address=text(x.address,300),identityLast4=text(x.identityLast4,4);
  if(phone&&!/^[0-9+() .-]{3,32}$/.test(phone))throw Error('Telefon numarasını kontrol edin.');
  if(birthDate){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate))throw Error('Doğum tarihini kontrol edin.');
    let dt=new Date(birthDate+'T00:00:00Z');
    if(!Number.isFinite(+dt)||dt.toISOString().slice(0,10)!==birthDate||birthDate>new Date().toISOString().slice(0,10))throw Error('Doğum tarihini kontrol edin.');
  }
  if(identityLast4&&!/^\d{4}$/.test(identityLast4))throw Error('Kimlik bilgisi geçersiz.');
  return {phone,birthDate,address,identityLast4};
}
function normalize(raw){if(!raw||!Array.isArray(raw.products)||!Array.isArray(raw.history))throw Error('Geçersiz yedek dosyası.');let d=defaults();for(let k of ['sales','cash','suppliers','purchases','staff'])if(raw[k]!==undefined&&!Array.isArray(raw[k]))throw Error('Geçersiz '+k+' verisi.');Object.assign(d,raw);d.settings={...defaults().settings,...(raw.settings||{})};if(typeof d.settings.name!=='string'||!d.settings.name.trim())d.settings.name='Stokly';if(!/^#[0-9a-f]{6}$/i.test(d.settings.accent))d.settings.accent='#6950d8';if(!validImg(d.settings.logo))d.settings.logo='';if(!['list','grid'].includes(d.settings.layout))d.settings.layout='list';if(!['light','dark'].includes(d.settings.theme))d.settings.theme='light';
let ids=new Set(),codes=new Set();d.products=d.products.map(p=>{if(!p||typeof p.name!=='string'||!p.name.trim()||typeof p.id!=='string'||ids.has(p.id)||!finiteNonneg(p.price)||!whole(p.stock)||!whole(p.limit))throw Error('Geçersiz ürün kaydı.');ids.add(p.id);let barcode=String(p.barcode??'').trim();if(barcode&&codes.has(barcode))throw Error('Tekrarlanan barkod.');if(barcode)codes.add(barcode);return {...p,barcode,category:String(p.category||'Diğer'),cost:finiteNonneg(p.cost)?p.cost:null,supplier:String(p.supplier||''),image:validImg(p.image)?p.image:'',pricePending:p.pricePending===true}});
let staffIds=new Set();d.staff=d.staff.map(x=>{if(!x||typeof x.id!=='string'||staffIds.has(x.id)||typeof x.name!=='string'||!x.name.trim()||typeof x.role!=='string'||typeof x.active!=='boolean')throw Error('Geçersiz personel kaydı.');staffIds.add(x.id);return {id:x.id,name:x.name,role:x.role,active:x.active,...staffDetails(x)}});
const simRoles=d.settings.simRoles&&typeof d.settings.simRoles==='object'?d.settings.simRoles:{};let assigned=new Set();d.settings.simRoles={};for(const key of ['cashier','cleaner','guard']){let id=typeof simRoles[key]==='string'?simRoles[key]:'';if(!d.staff.some(p=>p.id===id&&p.active)||assigned.has(id))id='';d.settings.simRoles[key]=id;if(id)assigned.add(id)}
for(let s of d.sales){if(!s||typeof s.id!=='string'||typeof s.date!=='string'||!['cash','card'].includes(s.payment)||!Array.isArray(s.items)||!finiteNonneg(s.total)||s.items.some(i=>!i||typeof i.name!=='string'||!whole(i.qty)||i.qty===0||!finiteNonneg(i.price)||!(i.cost==null||finiteNonneg(i.cost))))throw Error('Geçersiz satış kaydı.');}
for(let c of d.cash)if(!c||typeof c.id!=='string'||typeof c.date!=='string'||!['income','expense'].includes(c.type)||!finiteNonneg(c.amount)||typeof c.note!=='string')throw Error('Geçersiz kasa kaydı.');
for(let s of d.suppliers)if(!s||typeof s.id!=='string'||typeof s.name!=='string')throw Error('Geçersiz tedarikçi.');
for(let p of d.purchases)if(!p||typeof p.id!=='string'||typeof p.name!=='string'||typeof p.date!=='string'||!whole(p.qty)||p.qty<=0||!finiteNonneg(p.cost)||!finiteNonneg(p.total)||typeof p.supplier!=='string')throw Error('Geçersiz ürün alım kaydı.');for(let h of d.history)if(!h||typeof h.name!=='string'||typeof h.action!=='string'||!Number.isFinite(h.qty)||typeof h.date!=='string')throw Error('Geçersiz hareket kaydı.');return d}

if(typeof module!=='undefined')module.exports={defaults,normalize};
