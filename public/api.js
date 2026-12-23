async function call(action,body={},key=''){
 const response=await fetch('/api/pedidos',{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify({action,...body})})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Servidor indisponível. Tente novamente.')
 const data=await response.json()
 if(!response.ok)throw Error(data.error||'Tente novamente em alguns instantes.')
 return data
}
function newKey(){
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
}
async function ownShop(){
 const key=localStorage.getItem('demo-access')||newKey()
 const data=await call('create',{},key)
 localStorage.setItem('demo-access',key)
 return data
}
