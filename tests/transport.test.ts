import {it,expect,vi} from 'vitest';
it('sets realtime user token before opening room subscription',async()=>{
 const sequence:string[]=[];
 const channel:any={on:vi.fn(()=>channel),subscribe:vi.fn(()=>{sequence.push('subscribe');return channel;})};
 const mock={auth:{getSession:vi.fn(async()=>({data:{session:{access_token:'user-session'}},error:null}))},realtime:{setAuth:vi.fn(async()=>{sequence.push('setAuth');})},channel:vi.fn(()=>channel),removeChannel:vi.fn()};
 vi.stubGlobal('window',{JUKEBOX_CONFIG:{url:'https://test.supabase.co',key:'sb_publishable_example'}});
 vi.doMock('@supabase/supabase-js',()=>({createClient:()=>mock}));vi.resetModules();
 try{const {watchRoom}=await import('../src/transport');const stop=await watchRoom('room',()=>{});expect(mock.realtime.setAuth).toHaveBeenCalledWith('user-session');expect(sequence).toEqual(['setAuth','subscribe']);stop();expect(mock.removeChannel).toHaveBeenCalledWith(channel);}finally{vi.doUnmock('@supabase/supabase-js');vi.unstubAllGlobals();}
});
