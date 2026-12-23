import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {handle} from './netlify/functions/pedidos.mjs'
const db=new DatabaseSync(process.env.DEMO_DB||'oficinas.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS lojas(k TEXT PRIMARY KEY,v TEXT,rev INTEGER)')
const store={
 getWithMetadata(k){
  const r=db.prepare('SELECT * FROM lojas WHERE k=?').get(k)
  return r?{data:JSON.parse(r.v),etag:r.rev}:null
 },
 setJSON(k,v,opts){
  const body=JSON.stringify(v)
  const r=opts.onlyIfNew?db.prepare('INSERT OR IGNORE INTO lojas VALUES(?,?,1)').run(k,body):db.prepare('UPDATE lojas SET v=?,rev=rev+1 WHERE k=? AND rev=?').run(body,k,opts.onlyIfMatch)
  return {modified:r.changes===1}
 }
}
const port=Number(process.env.PORT||4318),origin='http://127.0.0.1:'+port
http.createServer(async(req,res)=>{
 try{
 if(req.headers.host!==origin.slice(7))throw Error()
 if(req.url==='/api/pedidos'&&req.method==='POST'){
  const r=await handle(new Request(origin+req.url,{method:'POST',headers:req.headers,body:req,duplex:'half'}),store)
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text());return
 }
 const name=new URL(req.url,origin).pathname.slice(1)||'index.html'
 if(!/^[a-z0-9]+\.(html|css|js|woff2|jpg)$/.test(name))throw Error()
 const type={html:'text/html',css:'text/css',js:'text/javascript',woff2:'font/woff2',jpg:'image/jpeg'}[name.split('.')[1]]
 res.setHeader('Content-Type',type);res.end(readFileSync('public/'+name))
 }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log(origin))
