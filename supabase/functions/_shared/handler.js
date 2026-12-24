import {createRoom,token,member,snapshot,mutate,fail} from './domain.js';
export function backendFailure(error){
 const messages={
  CONFIG_DB_MISSING:'后台未配置 JUKEBOX_DATABASE_URL。请在 Supabase 函数 Secrets 中保存此项。',
  CONFIG_DB_PLACEHOLDER:'数据库连接串仍含 YOUR-PASSWORD 占位文字，尚未填入实际数据库密码。',
  '28P01':'数据库密码验证失败。请核对 Supabase 函数 JUKEBOX_DATABASE_URL 中的数据库密码；特殊字符需要 URL 编码。',
  '42P01':'点歌台数据库表不存在。请确认函数连接的是执行了001和002迁移的同一个项目。',
  '42501':'数据库账号缺少点歌台表访问权限，请检查连接账号。',
  ENOTFOUND:'数据库服务器地址无法解析。请重新核对 Transaction pooler 连接串的服务器地址。',
  EAI_AGAIN:'数据库服务器域名暂时无法解析，请稍后重试。',
  ECONNREFUSED:'数据库连接被拒绝。请核对 Transaction pooler 的地址和端口。',
  UNABLE_TO_VERIFY_LEAF_SIGNATURE:'数据库 TLS 证书链验证失败，需要修正后台证书配置。',
  SELF_SIGNED_CERT_IN_CHAIN:'数据库 TLS 证书链包含未信任证书，需要修正后台证书配置。',
  DEPTH_ZERO_SELF_SIGNED_CERT:'数据库 TLS 证书未被信任，需要修正后台证书配置。',
  CERT_HAS_EXPIRED:'数据库 TLS 证书已过期。',
  ERR_TLS_CERT_ALTNAME_INVALID:'数据库 TLS 证书与服务器地址不匹配。',
  '53300':'数据库连接数已达到上限，请关闭闲置终端后稍后重试。',
  '57014':'数据库操作等待超时，请检查连接池和锁等待。'
 };
 const code=String(error?.code||'');
 if(messages[code])return {code,error:messages[code]};
 if(/timeout|timed out/i.test(error?.message||''))return {code:'DB_TIMEOUT',error:'后台连接超时。需要检查数据库连接池地址、端口与项目运行状态。'};
 return {code:'BACKEND_UNEXPECTED',error:'后台发生未分类错误，需要查看 Supabase 函数日志；请勿继续修改前端配置。'};
}
export function createHandler({transact,authorize,bind,env,fetcher=fetch}) {
 const inflight=new Map();
 return async function(req){
 const origin=req.headers.get('origin');const allowed=(env('PUBLIC_ORIGIN')||'').split(',').map(x=>x.trim());
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Origin':allowed.includes(origin)?origin:allowed[0]||'','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-room-token','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
 const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
 try{
 if(origin&&!allowed.includes(origin))fail('此网址未获授权，请使用正式网站地址',403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 const user=await authorize(req);if(!user)fail('匿名身份认证失效，请重新打开页面',401);
 const url=new URL(req.url),path=url.pathname.replace(/^.*\/jukebox(?=\/|$)/,'')||'/';
 const t=req.headers.get('x-room-token')||'';
 let body={};if(req.method==='POST'){const raw=await req.text();if(raw.length>16000)fail('请求过大',413);try{body=JSON.parse(raw);}catch{fail('请求格式错误');}}
 if(path==='/rooms'&&req.method==='POST'){
 await transact('room-create-budget',s=>{const day=new Date().toISOString().slice(0,10);if(!s||s.day!==day)s={day,count:0};if(s.count>=50)fail('今日创建房间上限已到',429);s.count++;return {state:s};});
 const id=token(),s=createRoom(String(body.nickname||'房主'));await transact(id,()=>({state:s}));await bind(id,user);return json({id,token:s.owner,invite:s.invite});}
 const match=path.match(/^\/rooms\/([\w-]+)(?:\/(join|action|search))?$/);if(!match)fail('接口不存在',404);const [,id,op]=match;
 if(op==='join'&&req.method==='POST'){const result=await transact(id,s=>{if(!s||s.closed||s.invite!==body.invite)fail('加入链接无效',403);if(Object.keys(s.members).length>=100)fail('成员已满');const key=token();s.members[key]={nickname:String(body.nickname||'家人').slice(0,24),role:'guest',seen:Date.now()};return {state:s,result:{token:key}};});await bind(id,user);return json(result);}
 if(!op&&req.method==='GET'){const result=await transact(id,s=>{member(s,t).seen=Date.now();const out=snapshot(s,t);if(url.searchParams.get('device')===s.playback.lease)out.pending=s.commands.filter(c=>Date.now()-c.created<15000);return {state:s,result:out};});await bind(id,user);return json(result);}
 if(op==='action'&&req.method==='POST'){const result=await transact(id,s=>{mutate(s,t,body);const out=s.closed?{closed:true}:snapshot(s,t);if(body.device===s.playback.lease)out.pending=s.commands.filter(c=>Date.now()-c.created<15000);return {state:s,result:out,notify:body.type!=='report'||body.ended||body.error};});return json(result);}
 if(op==='search'&&req.method==='POST'){
 await transact(id,s=>{member(s,t);return {state:s};});const keyApi=env('YOUTUBE_API_KEY');if(!keyApi)fail('在线搜索未配置，请先使用 YouTube 链接点歌',503);
 const q=String(body.q||'').trim().slice(0,100);if(q.length<2)fail('请输入至少两个字');const key=q+(body.original?' 原唱 official':' KTV 伴奏 Karaoke');
 const cached=await transact('search-budget',s=>{const date=new Date().toISOString().slice(0,10);if(!s||s.date!==date)s={date,count:0,rates:{},cache:{}};const now=Date.now();if(s.cache[key]&&now-s.cache[key].at<3600000)return {state:s,result:s.cache[key].items};if(now-(s.rates[user]||0)<5000)fail('请等待5秒后再搜索',429);if(s.count>=Number(env('SEARCH_DAILY_BUDGET')||60))fail('今日搜索预算已用完，请使用链接或收藏',429);s.rates[user]=now;s.count++;return {state:s};});if(cached)return json(cached);
 if(!inflight.has(key))inflight.set(key,(async()=>{const u=new URL('https://www.googleapis.com/youtube/v3/search');Object.entries({part:'snippet',type:'video',videoEmbeddable:'true',maxResults:'12',q:key,key:keyApi}).forEach(([k,v])=>u.searchParams.set(k,v));const r=await fetcher(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)fail('YouTube 搜索失败或额度耗尽，请用链接点歌',503);const d=await r.json();const items=d.items.map(x=>({videoId:x.id.videoId,title:x.snippet.title,channel:x.snippet.channelTitle,version:'标题推断，版本未经人工验证'}));await transact('search-budget',s=>{s.cache[key]={at:Date.now(),items};return {state:s};});return items;})().finally(()=>inflight.delete(key)));return json(await inflight.get(key));}
 fail('不支持的请求',405);
 }catch(e){if(e.status)return json({error:e.message},e.status);const safe=backendFailure(e);console.error('jukebox_backend_failure',safe.code);return json(safe,503);}
 };
}
