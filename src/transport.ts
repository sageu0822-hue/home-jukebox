import {createClient} from '@supabase/supabase-js';
declare global { interface Window { JUKEBOX_CONFIG?:{url:string,key:string}; } }
const config=window.JUKEBOX_CONFIG;
export const cloud=!!config?.url&&!!config?.key;
export const client=cloud?createClient(config!.url,config!.key):null;
let signing:Promise<string>|undefined;
async function accessToken(){
 if(!client)return '';
 signing||=(async()=>{const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session)return data.session.access_token;const result=await client.auth.signInAnonymously();if(result.error)throw Error('匿名身份创建失败：请在 Supabase 开启匿名登录，或稍后重试');return result.data.session!.access_token;})().finally(()=>{signing=undefined;});
 return signing;
}
export async function request(path:string,credential:string,body?:any,signal?:AbortSignal){
 if(!cloud&&!['localhost','127.0.0.1'].includes(location.hostname))throw Error('网站尚未配置 Supabase 连接，请先设置公开项目地址和 Publishable Key 后构建');
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});
 try{
 const headers:Record<string,string>={'Content-Type':'application/json'};
 if(cloud){const token=await Promise.race([accessToken(),new Promise<string>((_,reject)=>{const stop=()=>reject(new DOMException('Timed out','AbortError'));if(controller.signal.aborted)stop();else controller.signal.addEventListener('abort',stop,{once:true});})]);headers.Authorization='Bearer '+token;headers.apikey=config!.key;headers['X-Room-Token']=credential;}else headers.Authorization='Bearer '+credential;
 const response=await fetch((cloud?config!.url+'/functions/v1/jukebox':'/api')+path,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,signal:controller.signal});
 const text=await response.text();let data;try{data=JSON.parse(text);}catch{throw Error('后台没有返回有效响应，请检查 Supabase 函数部署和网站访问权限');}
 if(!response.ok)throw Object.assign(Error(data.error||'服务请求失败（'+response.status+'）'),{status:response.status});return data;
 }catch(e:any){if(e.name==='AbortError')throw Error('连接超时，请检查网络和 Supabase 函数、数据库配置');throw e;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
export async function watchRoom(room:string,onChange:()=>void){
 if(!client)return ()=>{};
 await client.realtime.setAuth(await accessToken());const channel=client.channel('room-'+room).on('postgres_changes',{event:'*',schema:'public',table:'jukebox_events',filter:'room_id=eq.'+room},onChange).subscribe(status=>{if(status==='SUBSCRIBED')onChange();});
 return ()=>{void client.removeChannel(channel);};
}
