import {it,expect} from 'vitest';
import {validatePublicConfig} from '../scripts/public-config.mjs';
it('accepts a single project URL and normalizes slash',()=>{expect(validatePublicConfig('https://example-project.supabase.co/','sb_publishable_example').url).toBe('https://example-project.supabase.co');});
it('rejects duplicated scheme and domain before deployment',()=>{for(const url of ['https://https://project.supabase.co.supabase.co','https://project.supabase.co.supabase.co','https://project.supabase.co/functions/v1','http://project.supabase.co','https://user:pass@project.supabase.co'])expect(()=>validatePublicConfig(url,'sb_publishable_example')).toThrow();});
it('rejects administrator keys in browser configuration',()=>{expect(()=>validatePublicConfig('','sb_secret_private')).toThrow();const jwt='x.'+Buffer.from(JSON.stringify({role:'service_role'})).toString('base64url')+'.x';expect(()=>validatePublicConfig('',jwt)).toThrow();});
