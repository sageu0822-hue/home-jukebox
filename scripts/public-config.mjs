export function validatePublicConfig(rawUrl,key){
 let url='';
 if(rawUrl){let u;try{u=new URL(rawUrl.trim());}catch{throw Error('VITE_SUPABASE_URL不是有效网址，请复制Supabase项目首页的完整Project URL');}
 if(u.protocol!=='https:'||!/^([a-z0-9-]+)\.supabase\.co$/.test(u.hostname)||u.pathname!=='/'||u.search||u.hash||u.username||u.password||u.port)throw Error('VITE_SUPABASE_URL应为 https://项目ID.supabase.co；不要重复添加https://或.supabase.co');url=u.origin;}
 if(key.startsWith('sb_secret_'))throw Error('禁止将Secret key放入前端配置');
 if(key.split('.').length===3){try{const payload=JSON.parse(Buffer.from(key.split('.')[1],'base64url'));if(payload.role!=='anon')throw Error('role');}catch{throw Error('前端仅允许Publishable或anon key，禁止service_role');}}
 if(key&&!key.startsWith('sb_publishable_')&&key.split('.').length!==3)throw Error('请填写Supabase Publishable Key，不能填写数据库连接串或密码');
 return {url,key};
}
