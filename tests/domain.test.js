import {describe,it,expect} from 'vitest';
import {createRoom,mutate,snapshot,videoId} from '../server/domain.js';
const id='dQw4w9WgXcQ';
function setup(){const s=createRoom('房主');s.members.guest={nickname:'家人',role:'guest'};return s;}
const act=(s,t,type,extra={})=>mutate(s,t,{type,requestId:Math.random().toString(),...extra});
describe('room authority and consistency',()=>{
it('parses only official video links',()=>{expect(videoId('https://youtu.be/'+id)).toBe(id);expect(videoId('https://evil.com/watch?v='+id)).toBeNull();});
it('blocks cross-room access and management',()=>{const s=setup();expect(()=>act(s,'stranger','clear')).toThrow();expect(()=>act(s,'guest','settings')).toThrow();});
it('serial enqueue and duplicates',()=>{const s=setup();act(s,'guest','enqueue',{videoId:id});act(s,s.owner,'enqueue',{videoId:'abcdefghijk'});expect(s.playback.current.videoId).toBe(id);expect(s.queue).toHaveLength(1);expect(()=>act(s,'guest','enqueue',{videoId:id})).toThrow();});
it('idempotent retry',()=>{const s=setup();const a={type:'enqueue',requestId:'once',videoId:id};mutate(s,s.owner,a);mutate(s,s.owner,a);expect(s.queue).toHaveLength(0);expect(s.version).toBe(1);});
it('simultaneous skips cannot advance twice',()=>{const s=setup();[id,'abcdefghijk','12345678901'].forEach(videoId=>act(s,s.owner,'enqueue',{videoId}));const currentId=s.playback.current.id;act(s,s.owner,'skip',{currentId});expect(()=>act(s,s.owner,'skip',{currentId})).toThrow();expect(s.queue).toHaveLength(1);});
it('guest permissions and own queue',()=>{const s=setup();act(s,s.owner,'enqueue',{videoId:id});act(s,s.owner,'enqueue',{videoId:'abcdefghijk'});expect(()=>act(s,'guest','delete',{id:s.queue[0].id})).toThrow();expect(()=>act(s,'guest','skip',{currentId:s.playback.current.id})).toThrow();});
it('leases restrict terminal and reject forged reports',()=>{const s=setup();act(s,s.owner,'claim',{device:'terminal-one'});expect(()=>act(s,s.owner,'claim',{device:'terminal-two'})).toThrow();expect(()=>act(s,'guest','report',{device:'terminal-two'})).toThrow();});
it('reports end advances, stale end does not',()=>{const s=setup();act(s,s.owner,'enqueue',{videoId:id});act(s,s.owner,'enqueue',{videoId:'abcdefghijk'});act(s,s.owner,'claim',{device:'terminal-one'});const currentId=s.playback.current.id;act(s,s.owner,'report',{device:'terminal-one',currentId,ended:true});act(s,s.owner,'report',{device:'terminal-one',currentId,ended:true});expect(s.playback.current.videoId).toBe('abcdefghijk');expect(s.history).toHaveLength(1);});
it('snapshot contains no member credentials',()=>{const s=setup();act(s,s.owner,'enqueue',{videoId:id});act(s,s.owner,'favorite');const raw=JSON.stringify(snapshot(s,'guest'));expect(raw).not.toContain(s.owner);expect(raw).not.toContain(s.invite);});
it('closed room is inaccessible',()=>{const s=setup();act(s,s.owner,'close');expect(()=>snapshot(s,s.owner)).toThrow();});
});

