/* iPad/Mac player shell. Media is supplied only by the official YouTube player. */
(function(){
var p=new URLSearchParams(location.search),room=p.get('room'),auth=localStorage.getItem('jukebox-'+room),device=sessionStorage.getItem('jukebox-device')||('tv-'+Math.random().toString(36).slice(2)+Date.now()),player=null,current=null,state=null,working=false,enabled=false,pendingError=null,ended=false,ack=null,executed={},claimed=false;
sessionStorage.setItem('jukebox-device',device);document.getElementById('back').href='/?room='+room;
function status(s){document.getElementById('status').textContent=s;}
function request(method,path,body,cb){window.jukeboxRequest('/rooms/'+room+path,auth,body||undefined).then(function(data){cb(null,data);},function(e){cb(e.message);});}
function action(type,extra,cb){extra=extra||{};extra.type=type;extra.device=device;extra.requestId=device+'-'+Date.now()+'-'+Math.random();request('POST','/action',extra,cb||function(e){if(e)status(e);});}
function tick(){if(document.hidden||working||!claimed)return;working=true;request('GET','?device='+encodeURIComponent(device),null,function(err,s){if(err){status(err);working=false;return;}state=s;document.getElementById('connection').textContent='已连接 · '+s.queue.length+' 首待播';document.getElementById('next').textContent='下一首：'+(s.queue[0]?s.queue[0].title:'等待点歌');document.getElementById('title').textContent=s.playback.current?s.playback.current.title:'等待第一首歌';
if(s.playback.current&&(!current||current.id!==s.playback.current.id)){current=s.playback.current;ended=false;pendingError=null;if(player&&enabled)player.loadVideoById({videoId:current.videoId,startSeconds:s.playback.time||0});}else if(!s.playback.current&&current){current=null;ended=false;pendingError=null;if(player)player.stopVideo();}
if(player&&enabled){var commands=s.pending||[];for(var i=0;i<commands.length;i++){var c=commands[i];if(!executed[c.id]){if(c.control==='play')player.playVideo();if(c.control==='pause')player.pauseVideo();if(c.control==='seek')player.seekTo(c.value,true);if(c.control==='volume')player.setVolume(c.value);executed[c.id]=true;}ack=c.id;}
var st=player.getPlayerState();action('report',{currentId:current?current.id:null,time:player.getCurrentTime(),duration:player.getDuration(),status:pendingError?'error':st===1?'playing':st===2?'paused':st===3?'buffering':'ready',error:pendingError,ended:ended,ack:ack},function(e){if(e){status(e);if(e.indexOf('授权')>=0)claimed=false;}else{if(!pendingError)status(st===1?'正在播放':st===2?'已暂停':'如没有声音或画面，请点击播放器播放按钮');pendingError=null;ended=false;ack=null;}working=false;});}else{action('report',{},function(){working=false;});}});}
action('claim',{},function(err){if(err){status(err);return;}claimed=true;status('已连接，请点击启用官方播放器');tick();});
window.onYouTubeIframeAPIReady=function(){document.getElementById('start').onclick=function(){if(!claimed){status('请先获得播放终端授权');return;}if(player){player.playVideo();return;}player=new YT.Player('player',{width:'100%',height:'480',videoId:current?current.videoId:'',playerVars:{playsinline:1,start:state?Math.floor(state.playback.time||0):0},events:{onReady:function(){enabled=true;if(current)player.playVideo();},onStateChange:function(e){if(e.data===0)ended=true;},onError:function(e){pendingError=e.data;status('YouTube 播放失败，错误码 '+e.data);},onAutoplayBlocked:function(){status('浏览器限制自动播放，请点击官方播放器继续');}}});};};
var script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=function(){status('YouTube 官方播放器无法加载，请检查网络可访问性');};document.head.appendChild(script);
document.getElementById('full').onclick=function(){var el=document.documentElement;var fn=el.requestFullscreen||el.webkitRequestFullscreen;if(fn)fn.call(el);else status('此设备不支持网页全屏，可使用浏览器全屏模式');};
request('GET','',null,function(e,s){if(!e&&s.invite){var url=location.origin+'/?room='+room+'&invite='+s.invite;window.jukeboxQR(url).then(function(data){document.getElementById('qr').src=data;});}});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&claimed)action('claim',{},function(e){if(e){claimed=false;status(e);}else tick();});});
setInterval(tick,5000);
})();


