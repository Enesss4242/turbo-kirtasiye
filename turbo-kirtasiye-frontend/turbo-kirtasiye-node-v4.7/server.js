'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {defaults,normalize}=require('./public/shared.js');
const port=Number(process.env.PORT||3000);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Geçersiz PORT');
const file=process.env.STOKLY_DB||path.join(__dirname,'data','kirtasiye.sqlite');
fs.mkdirSync(path.dirname(file),{recursive:true});
const db=new DatabaseSync(file);
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA synchronous=FULL;');
const tables=['products','sales','history','cash','suppliers','purchases','staff'];
db.exec('CREATE TABLE IF NOT EXISTS app_meta (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, settings TEXT NOT NULL CHECK(json_valid(settings)))');
for(const name of tables)db.exec('CREATE TABLE IF NOT EXISTS '+name+' (position INTEGER PRIMARY KEY, payload TEXT NOT NULL CHECK(json_valid(payload)))');
db.prepare('INSERT OR IGNORE INTO app_meta(id,revision,settings) VALUES(1,0,?)').run(JSON.stringify(defaults().settings));
const meta=db.prepare('SELECT revision, settings FROM app_meta WHERE id=1');
const update=db.prepare('UPDATE app_meta SET revision=revision+1,settings=? WHERE id=1');
const q=Object.fromEntries(tables.map(t=>[t,{read:db.prepare('SELECT payload FROM '+t+' ORDER BY position'),clear:db.prepare('DELETE FROM '+t),insert:db.prepare('INSERT INTO '+t+'(position,payload) VALUES(?,?)')}]));
function snapshot(){
  const m=meta.get(),state={settings:JSON.parse(m.settings)};
  for(const t of tables)state[t]=q[t].read.all().map(r=>JSON.parse(r.payload));
  return {revision:m.revision,state};
}
function readState(){db.exec('BEGIN');try{let x=snapshot();db.exec('COMMIT');return x}catch(e){db.exec('ROLLBACK');throw e}}
function fail(status,message){let e=Error(message);e.status=status;return e}
function saveState(raw,revision){
  if(!Number.isSafeInteger(revision)||revision<0)throw fail(400,'Geçersiz sürüm numarası.');
  let state;
  try{state=normalize(raw);for(const t of tables)if(state[t].length>100000)throw Error('Kayıt sınırı aşıldı.');}
  catch(e){throw fail(400,e.message||'Geçersiz kayıt.')}
  db.exec('BEGIN IMMEDIATE');
  try{
    if(meta.get().revision!==revision)throw fail(409,'Veriler değişti, sayfayı yenileyin.');
    for(const t of tables){q[t].clear.run();for(let i=0;i<state[t].length;i++)q[t].insert.run(i,JSON.stringify(state[t][i]));}
    update.run(JSON.stringify(state.settings));
    const result=snapshot();
    db.exec('COMMIT');return result;
  }catch(e){db.exec('ROLLBACK');throw e}
}
const limit=25*1024*1024;
async function body(req){
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw fail(415,'JSON bekleniyor.');
  if(Number(req.headers['content-length'])>limit)throw fail(413,'Veri boyutu çok büyük.');
  let parts=[],size=0;
  for await(const chunk of req){size+=chunk.length;if(size>limit)throw fail(413,'Veri boyutu çok büyük.');parts.push(chunk);}
  try{return JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{throw fail(400,'Geçersiz JSON.')}
}
const assets={'/':['index.html','text/html; charset=utf-8'],'/index.html':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/shop2d.js':['shop2d.js','text/javascript; charset=utf-8'],'/shared.js':['shared.js','text/javascript; charset=utf-8'],'/app.css':['app.css','text/css; charset=utf-8'],'/leaf.svg':['leaf.svg','image/svg+xml']};
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))}
const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  try{
    const hosts=['127.0.0.1:'+port,'localhost:'+port];
    if(!hosts.includes(req.headers.host))throw fail(403,'Sadece yerel erişim.');
    if(req.headers.origin&&!hosts.map(x=>'http://'+x).includes(req.headers.origin))throw fail(403,'Bu kaynağa izin verilmedi.');
    if(req.headers['sec-fetch-site']==='cross-site')throw fail(403,'Çapraz site isteği engellendi.');
    const url=new URL(req.url,'http://localhost').pathname;
    if(url==='/api/state'){
      if(req.method==='GET')return send(res,200,readState());
      if(req.method==='PUT'){
        if(req.headers['x-stokly-request']!=='1')throw fail(403,'Geçersiz istek.');
        const data=await body(req);
        if(!data||typeof data!=='object')throw fail(400,'Geçersiz istek.');
        return send(res,200,saveState(data.state,data.revision));
      }
      throw fail(405,'Desteklenmeyen yöntem.');
    }
    if(req.method!=='GET')throw fail(404,'Bulunamadı.');
    let item=assets[url];
    if(!item&&/^\/assets\/products\/[a-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/.test(url)){
      const ext=path.extname(url).slice(1);
      item=[url.slice(1),'image/'+(ext==='jpg'?'jpeg':ext)];
    }
    if(!item||!fs.existsSync(path.join(__dirname,'public',item[0])))throw fail(404,'Bulunamadı.');
    const [name,type]=item;res.writeHead(200,{'Content-Type':type});
    res.end(fs.readFileSync(path.join(__dirname,'public',name)));
  }catch(e){if(!e.status)console.error(e);if(!res.headersSent)send(res,e.status||500,{error:e.status?e.message:'Sunucu kayıt hatası.'});else res.end();}
});
server.listen(port,'127.0.0.1',()=>console.log('TURBO KIRTASIYE: http://localhost:'+port+' | SQLite: '+file));
server.on('error',e=>{console.error('Sunucu başlatılamadı:',e.message);process.exitCode=1;db.close()});
function stop(){server.close(()=>{db.close();process.exit(0)})}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
