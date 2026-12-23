import {test} from 'node:test'
import assert from 'node:assert/strict'
import {handle} from '../netlify/functions/pedidos.mjs'
const owner='1'.repeat(32), other='2'.repeat(32)
const data=new Map()
const store={getWithMetadata:k=>structuredClone(data.get(k)),setJSON(k,d,o){
 if(o.onlyIfNew?data.has(k):data.get(k)?.etag!==o.onlyIfMatch)return {modified:false}
 data.set(k,{etag:Math.random().toString(),data:structuredClone(d)});return {modified:true}
}}
async function api(action,key='',body={},status=200){
 const req=new Request('https://demo.example/api/pedidos',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({action,...body})})
 const r=await handle(req,store);assert.equal(r.status,status);return r.json()
}
test('Pedido, duplicidade, separação de acesso e ciclo de atendimento',async()=>{
 const {shop}=await api('create',owner)
 await api('create',other)
 await api('list','',{},401)
 await api('list',shop,{},404)
 const order={name:'Alex',phone:'11900000000',car:'Onix',year:'2019',service:'Freios',detail:'Chiado ao frear'}
 await api('order','',{shop,order:{...order,year:'1800'}},400)
 assert.equal((await api('order','',{shop,order})).number,1)
 assert.equal((await api('order','',{shop,order})).duplicate,true)
 assert.deepEqual((await api('list',other)).orders,[])
 const {id}= (await api('list',owner)).orders[0]
 await api('change',other,{id,status:'Em análise'},409)
 await api('change',owner,{id,status:'Aprovado'},409)
 await api('change',owner,{id,status:'Em análise'})
 await api('change',owner,{id,status:'Orçamento pronto',cents:-10},400)
 for(const status of ['Orçamento pronto','Aprovado','Concluído']){
  const r=await api('change',owner,{id,status,cents:34590,items:'Pastilhas e mão de obra'})
  assert.equal(r.orders[0].status,status)
 }
})
