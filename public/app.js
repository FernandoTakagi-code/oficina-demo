const $=s=>document.querySelector(s)
function site(){
 const labels=['Troca de óleo e manutenção dos filtros.','Avaliação de ruídos e desgaste ao frear.','Investigação de batidas e vibrações.','Correia dentada e bomba d’água.','Revisão e reparos no seu veículo.','Descreva o que está acontecendo.']
 const paths=['M3 14h25v11l-5 4H10L3 22ZM9 14V9h9m-12 0h14m8 8 8-6 2 2-10 12M12 21h7m17 0q-5 7 0 7t0-7Z','M34 22A15 15 0 1 1 18 5M22 4a16 16 0 0 1 14 14h-7a10 10 0 0 0-7-7ZM27 21a7 7 0 1 1-14 0 7 7 0 1 1 14 0M20 20v2M9 18v1m4-7v1m10 18v1','M12 9h16m-16 22h16M20 9V6m0 25v3M12 15l16-4m-16 9 16-4m-16 9 16-4m-16 9 16-4M22 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 36a2 2 0 1 1-4 0 2 2 0 1 1 4 0','M21 8A10 10 0 1 0 8 22l16 12a8 8 0 1 0 11-11ZM18 14a4 4 0 1 0-8 0 4 4 0 0 0 8 0M31 28a3 3 0 1 0-6 0 3 3 0 0 0 6 0','M34 6l-7 7-4-1-1-4 5-5a10 10 0 0 0-11 14L4 29a5 5 0 0 0 7 7l12-13A10 10 0 0 0 34 6ZM9 31l1-1','M36 20A16 16 0 1 1 4 20a16 16 0 0 1 32 0M15 15a5 5 0 1 1 8 4q-3 2-3 5m0 5v-1']
 const form=$('form'),box=$('dialog'),fields=form.elements
 fields.year.max=new Date().getFullYear()+1
 services.forEach((s,i)=>{
  fields.service.add(new Option(s,s))
  const b=document.createElement('button');b.className='service'
  b.innerHTML='<svg viewBox="0 0 40 40"><path d="'+paths[i]+'"/></svg><div><strong>'+s+'</strong><small>'+labels[i]+'</small></div><svg><use href="#arrow"/></svg>'
  b.onclick=()=>openForm(s);$('#list').append(b)
 })
 function menu(show){$('nav').classList.toggle('open',show);$('.toggle').setAttribute('aria-expanded',String(show))}
 $('.toggle').onclick=()=>menu(!$('nav').classList.contains('open'))
 $('nav').onclick=()=>menu(false)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
 function openForm(service=''){
  menu(false);form.reset();fields.service.value=service;form.hidden=false;$('#result').hidden=true;$('#heading').textContent='Solicitar orçamento';$('#error').textContent='';box.showModal()
 }
 function fill(){const i=fields.service.selectedIndex||2
 Object.entries({name:'Alex Demo',phone:'11900000000',car:'Chevrolet Onix',year:2019,service:services[i-1],detail:['Preciso trocar o óleo e os filtros.','O carro chia ao frear, principalmente de manhã.','Escuto batidas ao passar em lombadas.','Gostaria de revisar a correia e a bomba d’água.','Quero fazer uma revisão antes de viajar.','Ouço um barulho ao ligar o carro.'][i-1]}).forEach(([k,v])=>fields[k].value=v)}
 function result(title,info,msg){
  menu(false);form.hidden=true;$('#result').hidden=false;$('#heading').textContent=title;$('#info').textContent=info;$('#message').textContent=msg
  document.getElementById('send').onclick=()=>openForm()
  if(!box.open)box.showModal();$('.close').focus()
 }
 $('.fill').onclick=fill;$('#example').onclick=()=>{openForm();fill()}
 document.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>openForm())

 $('.close').onclick=()=>box.close()
 form.onsubmit=async e=>{
  e.preventDefault();let btn=$('[type=submit]');btn.disabled=true;$('#error').textContent=''
  try{
   const d=normalize(Object.fromEntries(new FormData(form)))
   const linked=new URLSearchParams(location.search).get('oficina')
   btn.textContent='Enviando…'
   const shop=linked||(await ownShop()).shop
   const r=await call('order',{order:d,shop})
   $('#panelLink').hidden=!!linked
   result(r.duplicate?'Pedido já recebido':'Pedido recebido','Protocolo #'+String(r.number).padStart(3,'0')+' · Disponível no painel da oficina.',
   d.car+' • '+d.year+'\n'+d.service+'\n'+d.detail)
  }catch(e){$('#error').textContent=e.message}finally{btn.disabled=false;btn.textContent='Enviar pedido'}
 }
}
site()