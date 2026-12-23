import {getStore} from '@netlify/blobs'
import {createHash,randomBytes} from 'node:crypto'
import rules from '../../public/rules.js'
const id=()=>randomBytes(16).toString('hex')
const hash=s=>createHash('sha256').update(s).digest('hex')
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>reply({error},status)
const transitions={Novo:['Em análise','Recusado'],'Em análise':['Orçamento pronto','Recusado'],'Orçamento pronto':['Aprovado','Recusado'],Aprovado:['Concluído'],Concluído:[],Recusado:[]}
export async function handle(req,store){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Formato inválido.',415)
 if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return fail('Origem inválida.',403)
 const raw=await req.text()
 if(raw.length>4500)return fail('Texto muito longo.',413)
 let v
 try{v=JSON.parse(raw)}catch{return fail('Dados inválidos.')}
 if(!v||!['create','list','order','change'].includes(v.action))return fail('Ação inválida.')
 const key=req.headers.get('authorization')?.replace(/^Bearer /,'')||''
 const read=v.action!=='order'
 if(read&&!/^[a-f0-9]{32}$/.test(key))return fail('Confira o código de acesso.',401)
 const owner=hash(key)
 const shop=read?hash(owner).slice(0,32):v.shop
 if(typeof shop!=='string'||!/^[a-f0-9]{32}$/.test(shop))return fail('Link inválido.')
 const path='oficinas/'+shop
 const rec=await store.getWithMetadata(path,{type:'json'})
 if(!rec&&v.action==='create'){
  const created=await store.setJSON(path,{owner,orders:[],created:Date.now()},{onlyIfNew:true})
  if(!created.modified)return fail('Tente novamente.',409)
  return reply({shop,orders:[]})
 }
 if(!rec||(read&&rec.data.owner!==owner))return fail('Código ou link da oficina não encontrado.',404)
 const data=rec.data,orders=data.orders
 if(v.action==='list'||v.action==='create')return reply({shop,orders})
 let result
 if(v.action==='order'){
  let d
  try{d=rules.normalize(v.order)}catch(e){return fail(e.message)}
  const found=orders.find(o=>Date.now()-o.date<600000&&Object.keys(d).every(k=>o[k]===d[k]))
  if(found)return reply({number:found.number,duplicate:true})
  if(orders.length>=50)return fail('Esta demonstração atingiu 50 pedidos. Crie outra oficina de teste.')
  const order={...d,id:id(),number:orders.length+1,status:'Novo',date:Date.now()}
  orders.unshift(order)
  result={number:order.number}
 }else{
  const o=orders.find(item=>item.id===v.id)
  if(!o||!transitions[o.status].includes(v.status))return fail('Etapa inválida. Atualize o painel.',409)
  if(v.status==='Orçamento pronto'){
   if(!Number.isSafeInteger(v.cents)||v.cents<1||v.cents>99999999||typeof v.items!=='string'||v.items.trim().length<5||v.items.length>400)return fail('Informe um valor positivo e descreva os itens do orçamento.')
   o.cents=v.cents;o.items=v.items.trim()
  }
  o.status=v.status
  result={shop,orders}
 }
 const saved=await store.setJSON(path,data,{onlyIfMatch:rec.etag})
 return saved.modified?reply(result):fail('Houve outra alteração. Tente novamente.',409)
}
export default async req=>{
 try{return await handle(req,getStore({name:'pedidos-demo',consistency:'strong'}))}
 catch{return fail('Não foi possível acessar os pedidos. Tente novamente.',503)}
}
export const config={path:'/api/pedidos',rateLimit:{windowSize:60,windowLimit:60,aggregateBy:['ip']}}
