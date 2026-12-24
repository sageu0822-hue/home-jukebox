import {useState,useEffect} from 'react';
export function RemoteRange({label,value,max,disabled=false,onCommit}:{label:string,value:number,max:number,disabled?:boolean,onCommit:(value:number)=>void}){
 const [draft,setDraft]=useState(value);
 useEffect(()=>setDraft(value),[value]);
 return <input aria-label={label} type="range" min="0" max={Math.max(0,max)} value={Math.min(draft,max)} disabled={disabled}
 onChange={e=>setDraft(+e.currentTarget.value)} onPointerUp={e=>onCommit(+e.currentTarget.value)}
 onKeyUp={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))onCommit(+e.currentTarget.value);}}/>;
}
