// No requests while hidden or after ten minutes without user interaction.
export function pollDelay(hidden:boolean, idleMs:number, failures:number):number|null {
  if(hidden||idleMs>=600000)return null;
  return Math.min(60000,Math.max(idleMs>=60000?15000:5000,5000*2**Math.min(failures,4)));
}
