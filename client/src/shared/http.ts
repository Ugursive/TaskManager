import axios from 'axios';
export const http=axios.create({baseURL:'/api',timeout:10000,headers:{'Content-Type':'application/json'}});
http.interceptors.request.use(config=>{console.info('[HTTP]',config.method?.toUpperCase(),config.url);return config;});
http.interceptors.response.use(r=>r,(error:unknown)=>Promise.reject(error));
export function errorMessage(error:unknown):string{
  if(axios.isAxiosError(error)){
    if(!error.response)return 'Нет связи с сервером. Проверьте соединение.';
    const data:unknown=error.response.data;
    const message=typeof data==='object'&&data!==null&&'message' in data&&typeof data.message==='string'?data.message:'Ошибка запроса.';
    return 'HTTP '+error.response.status+': '+message;
  }
  return error instanceof Error?error.message:'Неизвестная ошибка.';
}
