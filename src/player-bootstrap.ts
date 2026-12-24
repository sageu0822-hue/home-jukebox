import {request} from './transport';
import QRCode from 'qrcode';
(window as any).jukeboxRequest=request;
(window as any).jukeboxQR=(text:string)=>QRCode.toDataURL(text,{margin:2,width:180});
const script=document.createElement('script');script.src='/player.js';document.head.appendChild(script);
