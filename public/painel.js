const $=id=>document.getElementById(id)
let access=localStorage.getItem('demo-access'), orders=[], busy=false
const actions={
 'Novo':[['Em análise','Iniciar análise'],['Recusado','Recusar pedido']],
 'Em análise':[['Orçamento pronto','Salvar orçamento'],['Recusado','Recusar pedido']],
 'Orçamento pronto':[['Aprovado','Registrar aprovação'],['Recusado','Registrar recusa']],
 'Aprovado':[['Concluído','Concluir serviço']], 'Concluído':[], 'Recusado':[]
}
for(const s of Object.keys(actions))$('filter').add(new Option(s,s))
function add(parent,tag,text){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
}
function render(){
 const rows=orders.filter(o=>!$('filter').value||o.status===$('filter').value)
 $('count').textContent=rows.length+' de '+orders.length+' · Novos: '+orders.filter(o=>o.status==='Novo').length
 $('empty').hidden=rows.length>0
 $('orders').replaceChildren()
 for(const o of rows){
  const card=add($('orders'),'article','')
  const line=add(card,'div','');line.className='line'
  add(line,'small','#'+String(o.number).padStart(3,'0')+' · '+new Date(o.date).toLocaleString('pt-BR'))
  add(line,'strong',o.status)
  add(card,'h2',o.car+' · '+o.year)
  add(card,'h3',o.service)
  add(card,'p',o.detail)
  add(card,'div',o.name+' · ('+o.phone.slice(0,2)+') '+o.phone.slice(2,7)+'-'+o.phone.slice(7))
  let value,items
  if(o.status==='Em análise'){
   value=add(add(card,'label','Valor total em reais'),'input','')
   value.inputMode='decimal';value.placeholder='Ex. 345,90'
   items=add(add(card,'label','Peças e mão de obra'),'textarea','')
   items.maxLength=400;items.placeholder='Descreva os itens do orçamento'
  }
  if(o.cents){
   add(card,'h3',(o.cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}))
   add(card,'p',o.items)
   if(o.status==='Orçamento pronto')add(card,'small','Registre a decisão após conversar com o cliente. Nenhuma mensagem será enviada.')
  }
  const err=add(card,'div','');err.setAttribute('role','alert')
  const group=add(card,'div','');group.className='controls'
  for(const [status,title] of actions[o.status]){
   const b=add(group,'button',title);b.className=status==='Recusado'?'text':'primary'
   b.onclick=async()=>{
    if(busy)return
    const payload={id:o.id,status}
    if(status==='Orçamento pronto'){
     if(!/^\d{1,6}([.,]\d{1,2})?$/.test(value.value.trim())){err.textContent='Informe o valor, por exemplo 345,90.';return}
     payload.cents=Math.round(Number(value.value.replace(',','.'))*100);payload.items=items.value
    }
    if(['Recusado','Concluído','Aprovado'].includes(status)&&!confirm(title+' para o pedido #'+o.number+'?'))return
    busy=true;b.disabled=true
    try{orders=(await call('change',payload,access)).orders;render();$('note').textContent='Pedido #'+o.number+' · '+status}
    catch(e){err.textContent=e.message}finally{busy=false;b.disabled=false}
   }
  }
 }
}
async function enter(key,action='list'){
 if(busy)return
 busy=true;$('error').textContent=''
 try{
  const d=await call(action,{},key)
  access=key;localStorage.setItem('demo-access',key);orders=d.orders
  $('secret').value=key;$('client').value=location.origin+'/?oficina='+d.shop
  $('start').href=$('client').value
  $('login').hidden=true;$('exit').hidden=$('desk').hidden=false
  $('note').textContent=action==='create'?'Oficina criada. Guarde o código em “Acesso em outro aparelho”.':''
  render()
 }catch(e){$('error').textContent=e.message;if($('desk').hidden)$('login').hidden=false}
 finally{busy=false}
}
$('new').onclick=()=>enter(newKey(),'create')
document.querySelector('form').onsubmit=e=>{e.preventDefault();enter($('key').value.trim())}
$('exit').onclick=()=>{if(!busy&&confirm('Guarde o código privado antes de sair. Sair agora?')){localStorage.removeItem('demo-access');location.replace('/painel.html')}}
$('refresh').onclick=()=>enter(access)
$('filter').onchange=render
for(const [id,target] of [['share','client'],['copy','secret']]){
 $(id).onclick=async()=>{
  try{await navigator.clipboard.writeText($(target).value);$(id).textContent='Copiado!';setTimeout(()=>$(id).textContent=id==='share'?'Copiar link do cliente':'Copiar código privado',1800)}
  catch{document.querySelector('details').open=true;$(target).select()}
 }
}
if(access)enter(access);else $('login').hidden=false
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
