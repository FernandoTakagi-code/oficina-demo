const services=['Óleo e filtros','Freios','Suspensão','Correia e arrefecimento','Mecânica geral','Não sei identificar']
function normalize(input){
 const data={}
 for(const [k,label,min,max] of [['car','o modelo do carro',2,65],['year','o ano do veículo',4,4],['detail','o motivo do pedido',5,420],['service','o serviço',2,40],['name','seu nome',2,60],['phone','seu celular com DDD',11,18]]){
  let v=typeof input?.[k]==='string'?input[k].trim().replace(/\s+/g,' '):''
  if(v.length<min||v.length>max)throw Error('Confira '+label+'.')
  data[k]=v
 }
 data.phone=data.phone.replace(/[ ()-]/g,'')
 if(!/^[1-9]\d9\d{8}$/.test(data.phone))throw Error('Use um celular com DDD, como (11) 90000-0000.')
 if(!/^\d{4}$/.test(data.year)||+data.year<1900||+data.year>new Date().getFullYear()+1)throw Error('Confira o ano do veículo.')
 if(!services.includes(data.service))throw Error('Escolha um serviço da lista.')
 return data
}

if(typeof module!=='undefined')module.exports={normalize,services}
