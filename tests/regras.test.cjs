const {test}=require('node:test')
const assert=require('node:assert/strict')
const {normalize,services}=require('../public/rules.js')
const pedido={name:'Alex Demo',phone:'11900000000',service:'Freios',car:'Onix',year:'2019',detail:'Ruído ao frear'}
test('Aceita cada serviço e normaliza espaços',()=>{
  for(const service of services) assert.equal(normalize({...pedido,service,car:'  Onix  '}).car,'Onix')
})
test('Rejeita ano inválido, relato curto, veículo vazio e serviço desconhecido',()=>{
  for(const campo of [{year:'1800'},{year:'2999'},{detail:'a'},{car:' '},{service:'Teste'}])assert.throws(()=>normalize({...pedido,...campo}))
})
test('Interface delega comunicações ao módulo de API',()=>{
  const fs=require('node:fs')
  for(const file of ['index.html','app.js','rules.js']){
    const src=fs.readFileSync(require('node:path').join(__dirname,'../public',file),'utf8')
    assert.doesNotMatch(src,/fetch\s*\(|XMLHttpRequest|wa\.me|sendBeacon|localStorage|<form[^>]*action=/i)
  }
})

