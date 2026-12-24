import {writeFileSync} from 'node:fs';
import {validatePublicConfig} from './public-config.mjs';
const url=process.env.VITE_SUPABASE_URL||'',key=process.env.VITE_SUPABASE_PUBLISHABLE_KEY||'';
if(key.startsWith('sb_secret_'))throw Error('禁止将 secret key 放入前端配置');
if(key.split('.').length===3){try{const payload=JSON.parse(Buffer.from(key.split('.')[1],'base64url'));if(payload.role!=='anon')throw Error('only anon');}catch{throw Error('前端仅允许 publishable 或 anon key，禁止 service_role');}}
if(process.env.NETLIFY&&(!url||!key))throw Error('请先设置 VITE_SUPABASE_URL 和 VITE_SUPABASE_PUBLISHABLE_KEY，避免部署无法工作的页面');
writeFileSync('public/runtime-config.js','window.JUKEBOX_CONFIG='+JSON.stringify(validatePublicConfig(url,key))+';\n');
