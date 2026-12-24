import {it,expect} from 'vitest';
import {pollDelay} from '../src/polling.ts';
it('stops hidden tabs and inactive controllers',()=>{expect(pollDelay(true,0,0)).toBeNull();expect(pollDelay(false,600000,0)).toBeNull();});
it('reduces idle polling and backs off errors with a cap',()=>{expect(pollDelay(false,0,0)).toBe(5000);expect(pollDelay(false,60000,0)).toBe(15000);expect(pollDelay(false,0,2)).toBe(20000);expect(pollDelay(false,0,20)).toBe(60000);});
