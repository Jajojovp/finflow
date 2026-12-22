export async function request(path, token, options={}) {
  const response=await fetch('/api/finflow/v1'+path,{...options,headers:{'content-type':'application/json',authorization:'Bearer '+token,...options.headers},cache:'no-store'});
  let body;try{body=await response.json()}catch{throw new Error('El servidor de integración no está disponible.');}
  if(!response.ok)throw new Error(body.error||'Error de conexión '+response.status);
  return body;
}
