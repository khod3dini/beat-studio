// Beat Studio Core Editor Engine — extracted verbatim from verified single-file v7.
// Connected to modular Auth, Cloud Sync, Proxy, Observability, and Share services via `hooks`.
import { esc, safeName, isHex, safeThumb, normPal, validPal, mergeSpans, validateTemplate } from '../core/validators.js';

export function initBeatStudio(hooks = {}) {
const $=id=>document.getElementById(id),SW=1080;let SH=1920,KK=1;
const PAL={pink:{bg:'#fdf0fa',a:'#ee5fa7',b:'#b9a4f0',d:'#6b4f9e',ink:'#3d3470',card:'255,255,255',op:.8},mint:{bg:'#eefbf5',a:'#3fc79a',b:'#9fd8f0',d:'#2f7a78',ink:'#1f4a4d',card:'255,255,255',op:.8},peach:{bg:'#fff3ec',a:'#ff8f70',b:'#ffcfa3',d:'#b4573f',ink:'#5a3328',card:'255,255,255',op:.8},sky:{bg:'#eef6ff',a:'#5aa7ff',b:'#b9c6ff',d:'#3a5aa8',ink:'#243a6b',card:'255,255,255',op:.8},lilac:{bg:'#f5f0ff',a:'#a47bff',b:'#f2a8e0',d:'#5d3fa0',ink:'#3a2a6e',card:'255,255,255',op:.8},butter:{bg:'#fffbe9',a:'#f2b632',b:'#f7a6a6',d:'#9a6a1d',ink:'#5a4318',card:'255,255,255',op:.8},aero:{bg:'#bfe9ff',a:'#1e90ff',b:'#58d68d',d:'#0a4d8c',ink:'#073b6b',card:'255,255,255',op:.55},metro:{bg:'#f3f3f3',a:'#0078d7',b:'#e3008c',d:'#1f1f1f',ink:'#1f1f1f',card:'255,255,255',op:.95},chrome:{bg:'#dfe5f1',a:'#6f8cff',b:'#ff9ee3',d:'#2d3350',ink:'#1b1f33',card:'255,255,255',op:.5},y2kpop:{bg:'#ffd6f3',a:'#ff2fb3',b:'#6cd9ff',d:'#6a1fa8',ink:'#3a0d63',card:'255,255,255',op:.65},metropop:{bg:'#ff2fb3',a:'#ff4fc4',b:'#ffe0f6',d:'#ffffff',ink:'#ffffff',card:'20,0,16',op:.7}};
const h2r=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},r2h=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const A=h2r(a),B=h2r(b);return r2h(A.map((v,i)=>v+(B[i]-v)*t))};
const nightify=p=>({bg:mix(p.d,'#0b0716',.86),a:mix(p.a,'#ffffff',.08),b:mix(p.b,'#000000',.12),d:mix(p.b,'#ffffff',.6),ink:mix(p.b,'#ffffff',.82),card:h2r(mix(p.d,'#0b0716',.5)).join(','),op:.7});
let BASE={...PAL.pink},C={...BASE};
const defO=()=>({icon:'♥',bg:0,card:0,rad:22,op:.8,labels:true,night:false,f1:'Barlow Condensed',f2:'Barlow Condensed',title:'LOVE BLUR',prod:'prod. yourname',bpmT:'150 BPM',bpm:150,key:'E MAJ',tag:'',tsz:100,off:0,win:10,len:0,tstroke:0,theme:''});const O=defO();
const FONTS=['Barlow Condensed','Bebas Neue','Space Grotesk','Playfair Display','Pacifico','Caveat','Nunito','Open Sans','Orbitron','Audiowide','Righteous'];
FONTS.forEach(f=>{['f1','f2'].forEach(s=>$(s).add(new Option(f,f)))});
let fontsLoaded=false;function loadFonts(){if(fontsLoaded)return;fontsLoaded=true;FONTS.forEach(f=>document.fonts.load(`700 30px "${f}"`).catch(()=>{}))}
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const UF=()=>`"${O.f1}","Arial Narrow",sans-serif`,TF=()=>`"${O.f2}","Arial Narrow",sans-serif`;
let dur=25,t=0,playing=false,hasAudio=false,SND=[],peaks=[],IM=null,ac,an,an2,gain,srcs=[],t0=0,EX=null,score=0,PID=null,PNAME='Untitled',MIDmid=null,COVmid=null,lastDur=0;
const MEDIA={},VIDS={},IMGS={},OBJURLS={},uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const graveSnd=c=>{if(c&&c.id)GRAVE[c.id]=c};
const revokeUrl=mid=>{if(mid&&OBJURLS[mid]){try{URL.revokeObjectURL(OBJURLS[mid])}catch(_){}delete OBJURLS[mid]}};
const pauseUnusedVideos=()=>{const used=new Set(P.filter(p=>p.type==='video'&&p.mid).map(p=>p.mid));for(const[mid,V]of Object.entries(VIDS)){if(!used.has(mid)&&V&&V.el&&!V.el.paused){try{V.el.pause()}catch(_){}}}};
const disposeVideo=mid=>{const V=VIDS[mid];if(V){try{V.el.pause();V.el.removeAttribute('src');V.el.load()}catch(_){}if(V.node){try{V.node.disconnect()}catch(_){}}if(V.g){try{V.g.disconnect()}catch(_){}}delete VIDS[mid]}revokeUrl(mid)};
const disposeImage=mid=>{delete IMGS[mid];revokeUrl(mid)};
const revokeMedia=mid=>{if(!mid)return;if(VIDS[mid])disposeVideo(mid);if(IMGS[mid])disposeImage(mid);revokeUrl(mid)};
const disposeAllMedia=()=>{Object.keys(VIDS).forEach(disposeVideo);Object.keys(IMGS).forEach(disposeImage);Object.keys(OBJURLS).forEach(revokeUrl);Object.keys(MEDIA).forEach(k=>delete MEDIA[k]);IM=null};
const smooth=a=>{for(let k=0;k<2;k++){const o=a.slice();for(let i=1;i<a.length-1;i++)a[i]=(o[i-1]+2*o[i]+o[i+1])/4}return a};
let waveVer=0;const demoPeaks=()=>{const r=rng(7),a=[];for(let i=0;i<600;i++)a.push(Math.min(1,.2+.55*r()+(Math.floor(i/60)%2?.2:0)));return smooth(a)};peaks=demoPeaks();
const fd2=new Uint8Array(2048),GRAVE={},fd=new Uint8Array(512),HS={m:[],me:[],hi:[],k:[],sn:[]},mxs=new Array(8).fill(0),S={t:0,beat:0,lo:.3,mi:.3,hi:.3,all:.3,dt:.016,lastN:performance.now(),acc:0,eq:[],pk:[]};
function gen(s){const r=rng(s),n=[];for(let i=0;i<64;i++)if(r()<.38)n.push({b:i/4,l:(1+Math.floor(r()*6))/4,p:Math.floor(r()*12)});return n}
let MT=[];const GEN=[{notes:gen(11),min:0,max:11,loop:16},{notes:gen(29),min:0,max:11,loop:16}];
const trk=p=>{const a=MT.length?MT:GEN;return a[p.src%a.length]};
const stc=i=>[C.a,C.b,C.d,mix(C.a,C.b,.5)][i%4];
// ---------- layout
const mk=(type,w,h,label,v=0,src=0,on=true)=>({type,fw:w,fh:h,label,v,src,on,x:0,y:0,w:300,h:200,txt:'Your text',fs:64,col:0,t0:0,t1:null,mid:null,vin:0,vol:1,mute:false,loopOn:false,loopBars:4,names:false,master:true,sid:'',an:'none',as:1,ai:1,ap:0});
const DEF={tl:[1000,200],rd:[300,300],ob:[300,300],tk:[600,110],mid:[600,200],wv:[500,230],mx:[300,230],pg:[800,60],cover:[300,300],title:[560,300],text:[500,120],video:[600,900],image:[400,400],sticker:[260,260]};
const PRE_P=()=>[mk('tl',1,1.4,'ARRANGEMENT'),mk('rd',.5,1.3,'RADIAL'),mk('ob',.5,1.3,'ORBIT'),mk('tk',1,.7,'TRACK'),mk('mid',1,1.1,'MIDI 2',0,0),mk('mid',1,1.1,'MIDI 3',0,1),mk('wv',.67,1.5,'WAVE'),mk('mx',.33,1.5,'MATRIX'),mk('pg',1,.3,''),mk('cover',.33,1.4,''),mk('title',.67,1.4,'')];
const PRE_L=()=>[mk('cover',.25,1.3,''),mk('title',.5,1.3,''),mk('mx',.25,1.3,'MATRIX'),mk('rd',.25,1,'RADIAL'),mk('ob',.25,1,'ORBIT'),mk('mid',.5,1,'MIDI 2',0,0),mk('tl',.5,1,'ARRANGEMENT'),mk('wv',.5,1,'WAVE'),mk('pg',1,.28,''),mk('tk',1,.7,'TRACK',0,0,false),mk('mid',1,1,'MIDI 3',0,1,false)];
const NOCARD={cover:1,title:1,pg:1,text:1,video:1,image:1,sticker:1},VC={video:2,image:2,tl:2,rd:3,ob:3,mid:2,wv:7,mx:3,cover:2,title:3,text:3},TN={tl:'Arrangement',rd:'Radial',ob:'Orbit',tk:'Track',mid:'MIDI',wv:'Wave',mx:'Matrix',pg:'Progress',cover:'Cover',title:'Title',text:'Text',video:'Video',image:'Image',sticker:'Sticker'},EM={tl:'🎚',rd:'◎',ob:'⚛',tk:'🎮',mid:'🎹',wv:'〰',mx:'⣿',pg:'➖',cover:'🖼',title:'🔤',text:'T',video:'🎬',image:'🖼',sticker:'✦'},LBL={tl:'ARRANGEMENT',rd:'RADIAL',ob:'ORBIT',tk:'TRACK',mid:'MIDI',wv:'WAVE',mx:'MATRIX'};
function flow(arr){const on=arr.filter(p=>p.on),pad=36,gap=22,rows=[];let cur=[],sw=0;
 for(const p of on){if(sw+p.fw>1.01&&cur.length){rows.push(cur);cur=[];sw=0}cur.push(p);sw+=p.fw}if(cur.length)rows.push(cur);
 const rh=rows.map(r=>Math.max(...r.map(p=>p.fh))),sum=rh.reduce((a,b)=>a+b,0)||1,av=SH-2*pad-gap*(rows.length-1);let y=pad;
 rows.forEach((r,i)=>{const h=av*rh[i]/sum,tw=r.reduce((a,p)=>a+p.fw,0),aw=SW-2*pad-gap*(r.length-1);let xx=pad;r.forEach(p=>{const w=aw*p.fw/tw;Object.assign(p,{x:xx,y,w,h});xx+=w+gap});y+=h+gap});
 arr.filter(p=>!p.on).forEach(p=>{const[w,h]=DEF[p.type];Object.assign(p,{w,h,x:(SW-w)/2,y:(SH-h)/2})})}
let P=PRE_P(),dirty=false,sel=-1,land=false,RP=null,IMM=false,SNAP=true,GUIDES=[],D=null,Z=1;
flow(P);
const vis=p=>p.on&&t>=p.t0&&(p.t1==null||t<p.t1);
const layout=()=>P.filter(vis).map(p=>({p,x:p.x,y:p.y,w:p.w,h:p.h}));
// ---------- drawing helpers
function rr(x,a,b,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
const rg=(x,x0,y0,r0,x1,y1,r1,st)=>{const g=x.createRadialGradient(x0,y0,r0,x1,y1,r1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g};
const lgr=(x,x0,y0,x1,y1,st)=>{const g=x.createLinearGradient(x0,y0,x1,y1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g};
const CHROME=[[0,'#ffffff'],[.26,'#a9c0ff'],[.5,'#f3f6ff'],[.74,'#7d8fc4'],[1,'#ffffff']];
function star4p(x,cx,cy,r,k){x.beginPath();const d=[[0,-1],[1,0],[0,1],[-1,0]];x.moveTo(cx,cy-r);for(let i=0;i<4;i++){const a=d[i],b=d[(i+1)%4];x.quadraticCurveTo(cx+(a[0]+b[0])*r*k,cy+(a[1]+b[1])*r*k,cx+b[0]*r,cy+b[1]*r)}x.closePath()}
function heartp(x,cx,cy,r){x.beginPath();x.moveTo(cx,cy+r*.95);x.bezierCurveTo(cx-r*1.5,cy-r*.05,cx-r*.75,cy-r*1.15,cx,cy-r*.4);x.bezierCurveTo(cx+r*.75,cy-r*1.15,cx+r*1.5,cy-r*.05,cx,cy+r*.95);x.closePath()}
function cloudBlob(x,cx,cy,sz,al){const parts=[[-.35,.1,.34],[-.12,-.08,.42],[.18,-.04,.38],[.4,.12,.28],[0,.14,.36]];for(const[dx,dy,r0]of parts){const r=r0*sz;x.fillStyle=rg(x,cx+dx*sz,cy+dy*sz,0,cx+dx*sz,cy+dy*sz,r,[[0,`rgba(255,255,255,${al})`],[.6,`rgba(255,255,255,${al*.55})`],[1,'rgba(255,255,255,0)']]);x.beginPath();x.arc(cx+dx*sz,cy+dy*sz,r,0,7);x.fill()}}
function bubbleDot(x,cx,cy,r){x.fillStyle=rg(x,cx,cy,r*.5,cx,cy,r,[[0,'rgba(255,255,255,0)'],[.85,'rgba(170,225,255,.22)'],[1,'rgba(255,255,255,.65)']]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(cx-r*.35,cy-r*.4,r*.2,r*.11,-.7,0,7);x.fill()}
function hill(x,y0,c1,c2,ph){const g=lgr(x,0,y0-80,0,SH,[[0,c1],[1,c2]]);x.fillStyle=g;x.beginPath();x.moveTo(0,SH);x.lineTo(0,y0);for(let i=0;i<=24;i++){const u=i/24;x.lineTo(u*SW,y0-Math.sin(u*Math.PI*1.4+ph*2)*70-Math.sin(u*Math.PI*3+ph)*26)}x.lineTo(SW,SH);x.closePath();x.fill()}
function sparkle(x,cx,cy,r,col){x.save();x.shadowColor=col||'#fff';x.shadowBlur=r*.9*KK;x.fillStyle=col||'#fff';star4p(x,cx,cy,r,.1);x.fill();x.restore()}
const STK={
 orb:{n:'Aero orb',g:'Aero',d(x,cx,cy,s){const r=s*.46;x.save();x.shadowColor='rgba(0,110,255,.45)';x.shadowBlur=s*.1*KK;x.shadowOffsetY=s*.03*KK;x.fillStyle=rg(x,cx-r*.3,cy-r*.35,r*.05,cx,cy,r,[[0,'#e6fbff'],[.3,'#5fd0ff'],[.7,'#0b7be0'],[1,'#064a9e']]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();
  x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();x.fillStyle=rg(x,cx,cy+r*.95,0,cx,cy+r*.95,r*.8,[[0,'rgba(170,255,225,.9)'],[1,'rgba(170,255,225,0)']]);x.fillRect(cx-r,cy-r,2*r,2*r);x.restore();
  x.fillStyle=lgr(x,cx,cy-r,cx,cy,[[0,'rgba(255,255,255,.95)'],[1,'rgba(255,255,255,.06)']]);x.beginPath();x.ellipse(cx,cy-r*.5,r*.68,r*.4,0,0,7);x.fill()}},
 bubble:{n:'Bubble',g:'Aero',d(x,cx,cy,s){const r=s*.46;x.fillStyle=rg(x,cx,cy,r*.55,cx,cy,r,[[0,'rgba(200,240,255,0)'],[.85,'rgba(150,215,255,.35)'],[1,'rgba(255,255,255,.85)']]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=Math.max(1,s*.015);x.stroke();
  x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(cx-r*.38,cy-r*.45,r*.22,r*.12,-.7,0,7);x.fill();x.fillStyle='rgba(255,190,240,.35)';x.beginPath();x.ellipse(cx+r*.35,cy+r*.45,r*.2,r*.1,-.7,0,7);x.fill()}},
 drop:{n:'Water drop',g:'Aero',d(x,cx,cy,s){const r=s*.3,top=cy-s*.46;x.save();x.shadowColor='rgba(0,120,220,.35)';x.shadowBlur=s*.08*KK;x.beginPath();x.moveTo(cx,top);x.bezierCurveTo(cx+r*.25,top+s*.22,cx+r,cy-r*.15,cx+r,cy+r*.35);x.arc(cx,cy+r*.35,r,0,Math.PI,false);x.bezierCurveTo(cx-r,cy-r*.15,cx-r*.25,top+s*.22,cx,top);x.closePath();
  x.fillStyle=rg(x,cx-r*.3,cy,r*.1,cx,cy+r*.3,r*1.3,[[0,'#ddf8ff'],[.45,'#44c0ff'],[1,'#0a6fd0']]);x.fill();x.restore();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(cx-r*.38,cy+r*.1,r*.14,r*.34,.25,0,7);x.fill()}},
 cloud:{n:'Cloud',g:'Aero',d(x,cx,cy,s){const u=s/10;x.save();x.shadowColor='rgba(60,140,220,.3)';x.shadowBlur=s*.06*KK;x.fillStyle=lgr(x,0,cy-3*u,0,cy+3*u,[[0,'#ffffff'],[1,'#cdeaff']]);x.beginPath();[[-2.6,.6,2.2],[-.8,-.6,2.8],[1.6,-.3,2.5],[3,.9,1.8],[0,1.3,2.4]].forEach(([dx,dy,r0])=>{x.moveTo(cx+(dx+r0)*u,cy+dy*u);x.arc(cx+dx*u,cy+dy*u,r0*u,0,7)});x.fill();x.restore()}},
 leaf:{n:'Leaf',g:'Aero',d(x,cx,cy,s){x.save();x.translate(cx,cy);x.rotate(-.6);const L=s*.5;x.beginPath();x.moveTo(-L,0);x.bezierCurveTo(-L*.4,-L*.8,L*.5,-L*.7,L,0);x.bezierCurveTo(L*.5,L*.7,-L*.4,L*.8,-L,0);x.closePath();x.fillStyle=lgr(x,0,-L*.6,0,L*.6,[[0,'#b6f58a'],[.5,'#3fbf4a'],[1,'#157a35']]);x.fill();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=Math.max(1,s*.015);x.beginPath();x.moveTo(-L,0);x.quadraticCurveTo(0,-L*.08,L,0);x.stroke();x.restore()}},
 sun:{n:'Lens flare',g:'Aero',d(x,cx,cy,s){const r=s*.5;x.fillStyle=rg(x,cx,cy,0,cx,cy,r,[[0,'rgba(255,255,255,1)'],[.18,'rgba(255,248,190,.9)'],[.5,'rgba(255,220,100,.28)'],[1,'rgba(255,200,60,0)']]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=Math.max(1,s*.012);for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.2,cy+Math.sin(a)*r*.2);x.lineTo(cx+Math.cos(a)*r*(i%2?.7:.98),cy+Math.sin(a)*r*(i%2?.7:.98));x.stroke()}}},
 pill:{n:'Glossy button',g:'Aero',d(x,cx,cy,s){const w=s*.92,h=s*.38;x.save();x.shadowColor='rgba(0,150,90,.4)';x.shadowBlur=s*.07*KK;x.shadowOffsetY=s*.025*KK;rr(x,cx-w/2,cy-h/2,w,h,h/2);x.fillStyle=lgr(x,0,cy-h/2,0,cy+h/2,[[0,'#8df0b4'],[.5,'#27c46a'],[1,'#0f8f4c']]);x.fill();x.restore();rr(x,cx-w/2+h*.1,cy-h/2+h*.07,w-h*.2,h*.46,h*.23);x.fillStyle=lgr(x,0,cy-h/2,0,cy,[[0,'rgba(255,255,255,.85)'],[1,'rgba(255,255,255,.12)']]);x.fill()}},
 tile:{n:'Metro tile',g:'Metro',d(x,cx,cy,s){const a=s*.86;x.fillStyle=C.a;x.fillRect(cx-a/2,cy-a/2,a,a);x.fillStyle='#fff';x.font=`${a*.42}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(O.icon&&O.icon[0]!='@'?O.icon:'★',cx,cy)}},
 tilew:{n:'Wide tile',g:'Metro',d(x,cx,cy,s){const w=s*.95,h=s*.46;x.fillStyle=C.b;x.fillRect(cx-w/2,cy-h/2,w,h);x.fillStyle='rgba(255,255,255,.9)';x.fillRect(cx-w/2+h*.18,cy+h*.12,w*.42,h*.07);x.fillRect(cx-w/2+h*.18,cy+h*.28,w*.28,h*.05);x.font=`700 ${h*.3}px sans-serif`;x.textAlign='left';x.textBaseline='alphabetic';x.fillText('Aa',cx-w/2+h*.18,cy-h*.08)}},
 ring:{n:'Flat ring',g:'Metro',d(x,cx,cy,s){x.strokeStyle=C.a;x.lineWidth=s*.12;x.beginPath();x.arc(cx,cy,s*.38,0,7);x.stroke();x.strokeStyle=C.b;x.lineWidth=s*.12;x.beginPath();x.arc(cx,cy,s*.38,-1.2,.6);x.stroke()}},
 plus:{n:'Plus',g:'Metro',d(x,cx,cy,s){const l=s*.8,t=s*.16;x.fillStyle=C.a;x.fillRect(cx-l/2,cy-t/2,l,t);x.fillRect(cx-t/2,cy-l/2,t,l)}},
 bars:{n:'Menu bars',g:'Metro',d(x,cx,cy,s){const l=s*.8,t=s*.12;x.fillStyle=C.d;for(let i=-1;i<=1;i++)x.fillRect(cx-l/2,cy+i*t*2-t/2,l,t)}},
 arrow:{n:'Arrow button',g:'Metro',d(x,cx,cy,s){x.strokeStyle=C.ink;x.lineWidth=s*.06;x.beginPath();x.arc(cx,cy,s*.4,0,7);x.stroke();x.beginPath();x.moveTo(cx-s*.18,cy);x.lineTo(cx+s*.18,cy);x.moveTo(cx+s*.04,cy-s*.14);x.lineTo(cx+s*.18,cy);x.lineTo(cx+s*.04,cy+s*.14);x.stroke()}},
 star4:{n:'Chrome star',g:'Y2K',d(x,cx,cy,s){const r=s*.48;x.save();x.shadowColor='rgba(255,120,220,.55)';x.shadowBlur=s*.1*KK;star4p(x,cx,cy,r,.12);x.fillStyle=lgr(x,cx-r,cy-r,cx+r,cy+r,CHROME);x.fill();x.restore();x.strokeStyle='rgba(70,80,120,.7)';x.lineWidth=Math.max(1,s*.012);star4p(x,cx,cy,r,.12);x.stroke();x.strokeStyle='rgba(255,255,255,.8)';x.beginPath();x.moveTo(cx,cy-r*.8);x.lineTo(cx,cy+r*.8);x.moveTo(cx-r*.8,cy);x.lineTo(cx+r*.8,cy);x.stroke()}},
 heart:{n:'Chrome heart',g:'Y2K',d(x,cx,cy,s){const r=s*.36;x.save();x.shadowColor='rgba(255,100,200,.5)';x.shadowBlur=s*.1*KK;heartp(x,cx,cy,r);x.fillStyle=lgr(x,cx-r,cy-r,cx+r,cy+r,CHROME);x.fill();x.restore();x.strokeStyle='rgba(70,80,120,.7)';x.lineWidth=Math.max(1,s*.012);heartp(x,cx,cy,r);x.stroke();x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.ellipse(cx-r*.5,cy-r*.45,r*.22,r*.12,-.6,0,7);x.fill()}},
 sparkle:{n:'Sparkle',g:'Y2K',d(x,cx,cy,s){sparkle(x,cx,cy,s*.46,'#ffffff');sparkle(x,cx+s*.3,cy-s*.28,s*.17,'#ffd1f5');sparkle(x,cx-s*.3,cy+s*.3,s*.13,'#bfe9ff')}},
 smiley:{n:'Smiley',g:'Y2K',d(x,cx,cy,s){const r=s*.44;x.save();x.shadowColor='rgba(255,170,0,.4)';x.shadowBlur=s*.08*KK;x.fillStyle=rg(x,cx-r*.3,cy-r*.4,r*.1,cx,cy,r,[[0,'#fff7a0'],[.6,'#ffd21f'],[1,'#f0a000']]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();x.fillStyle='#3a2a00';x.beginPath();x.ellipse(cx-r*.33,cy-r*.15,r*.09,r*.16,0,0,7);x.ellipse(cx+r*.33,cy-r*.15,r*.09,r*.16,0,0,7);x.fill();x.strokeStyle='#3a2a00';x.lineWidth=r*.09;x.lineCap='round';x.beginPath();x.arc(cx,cy+r*.05,r*.55,.25,Math.PI-.25);x.stroke();x.fillStyle='rgba(255,255,255,.65)';x.beginPath();x.ellipse(cx-r*.35,cy-r*.62,r*.28,r*.12,-.5,0,7);x.fill()}},
 butterfly:{n:'Butterfly',g:'Y2K',d(x,cx,cy,s){const u=s*.5,wing=(sx,sy,rx,ry,rot)=>{x.save();x.translate(cx+sx*u,cy+sy*u);x.rotate(rot);x.fillStyle=rg(x,0,0,0,0,0,rx,[[0,'#fff0ff'],[.5,'#ff9be0'],[1,'#8a5cff']]);x.beginPath();x.ellipse(0,0,rx,ry,0,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=Math.max(1,s*.012);x.stroke();x.restore()};
  wing(-.5,-.28,u*.55,u*.34,-.55);wing(.5,-.28,u*.55,u*.34,.55);wing(-.38,.32,u*.4,u*.26,.5);wing(.38,.32,u*.4,u*.26,-.5);x.strokeStyle='#4a2a8c';x.lineWidth=Math.max(2,s*.035);x.lineCap='round';x.beginPath();x.moveTo(cx,cy-u*.5);x.lineTo(cx,cy+u*.5);x.moveTo(cx,cy-u*.5);x.quadraticCurveTo(cx-u*.2,cy-u*.8,cx-u*.3,cy-u*.82);x.moveTo(cx,cy-u*.5);x.quadraticCurveTo(cx+u*.2,cy-u*.8,cx+u*.3,cy-u*.82);x.stroke()}},
 disc:{n:'CD disc',g:'Y2K',d(x,cx,cy,s){const r=s*.46;x.save();x.shadowColor='rgba(80,60,160,.4)';x.shadowBlur=s*.07*KK;x.fillStyle=lgr(x,cx-r,cy-r,cx+r,cy+r,CHROME);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.restore();for(let i=0;i<24;i++){x.fillStyle=`hsla(${i*15},95%,72%,.38)`;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r*.94,i*Math.PI/12,(i+1)*Math.PI/12);x.closePath();x.fill()}x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(cx,cy,r*.22,0,7);x.fill();x.fillStyle='rgba(120,130,170,.8)';x.beginPath();x.arc(cx,cy,r*.08,0,7);x.fill()}},
 bolt:{n:'Chrome bolt',g:'Y2K',d(x,cx,cy,s){const u=s*.5;x.save();x.shadowColor='rgba(120,160,255,.6)';x.shadowBlur=s*.09*KK;x.beginPath();x.moveTo(cx+u*.15,cy-u);x.lineTo(cx-u*.55,cy+u*.1);x.lineTo(cx-u*.05,cy+u*.1);x.lineTo(cx-u*.2,cy+u);x.lineTo(cx+u*.55,cy-u*.15);x.lineTo(cx+u*.05,cy-u*.15);x.closePath();x.fillStyle=lgr(x,cx-u,cy-u,cx+u,cy+u,CHROME);x.fill();x.restore();x.strokeStyle='rgba(70,80,120,.7)';x.lineWidth=Math.max(1,s*.012);x.stroke()}}
};
Object.assign(STK,{
 gstar:{n:'Glossy star',g:'Metro',d(x,cx,cy,s){const R=s*.46,r=R*.46,path=()=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r:R;x.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}x.closePath()};
  x.save();x.lineJoin='round';x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=s*.05*KK;x.shadowOffsetY=s*.03*KK;path();x.fillStyle='#14000e';x.fill();x.lineWidth=s*.07;x.strokeStyle='#14000e';x.stroke();x.restore();
  path();x.fillStyle=lgr(x,0,cy-R,0,cy+R,[[0,'#ffd6f2'],[.45,'#ff4fc2'],[1,'#c4006e']]);x.fill();
  x.save();path();x.clip();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(cx-R*.1,cy-R*.38,R*.72,R*.4,-.3,0,7);x.fill();x.restore();
  x.lineJoin='round';path();x.lineWidth=s*.018;x.strokeStyle='rgba(255,255,255,.75)';x.stroke()}},
 speaker:{n:'Speaker',g:'Metro',d(x,cx,cy,s){const R=s*.46,ring=(r,c)=>{x.fillStyle=c;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()};
  x.save();x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=s*.05*KK;x.shadowOffsetY=s*.03*KK;ring(R,'#14000e');x.restore();
  ring(R*.9,lgr(x,0,cy-R,0,cy+R,[[0,'#ff9be0'],[1,'#d1007a']]));ring(R*.74,'#14000e');ring(R*.66,rg(x,cx-R*.2,cy-R*.25,R*.05,cx,cy,R*.66,[[0,'#ffd0f2'],[.5,'#ff3fbe'],[1,'#a3005c']]));
  ring(R*.36,'#14000e');ring(R*.28,rg(x,cx-R*.08,cy-R*.1,R*.02,cx,cy,R*.28,[[0,'#ffd0f2'],[1,'#e0138f']]));
  x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=Math.max(1,s*.015);x.beginPath();x.arc(cx,cy,R*.58,Math.PI*1.08,Math.PI*1.7);x.stroke();x.beginPath();x.arc(cx,cy,R*.83,Math.PI*1.12,Math.PI*1.6);x.stroke()}},
 swoosh:{n:'Ribbon swoosh',g:'Metro',d(x,cx,cy,s){const p=()=>{x.beginPath();x.moveTo(cx-s*.48,cy+s*.14);x.bezierCurveTo(cx-s*.1,cy-s*.52,cx+s*.1,cy+s*.52,cx+s*.48,cy-s*.14)};x.lineCap='round';
  p();x.strokeStyle='#14000e';x.lineWidth=s*.24;x.stroke();p();x.strokeStyle='#ff4fc4';x.lineWidth=s*.2;x.stroke();p();x.strokeStyle='#ffffff';x.lineWidth=s*.15;x.stroke();p();x.strokeStyle='#ffc4ec';x.lineWidth=s*.045;x.stroke()}},
 halftone:{n:'Halftone',g:'Metro',d(x,cx,cy,s){const R=s*.47,sp=s/13;x.fillStyle='#14000e';x.beginPath();for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const px=cx+i*sp+(j%2?sp/2:0),py=cy+j*sp*.866;if(Math.hypot(px-cx,py-cy)>R)continue;const f=1.15-(py-(cy-R))/(2*R),r0=sp*.52*Math.max(0,f);if(r0>.6){x.moveTo(px+r0,py);x.arc(px,py,r0,0,7)}}x.fill()}},
 pxcross:{n:'Pixel cross',g:'Metro',d(x,cx,cy,s){const u=s/5;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{x.fillStyle=d[0]||d[1]?'rgba(255,226,246,.92)':'#ffffff';x.fillRect(cx+d[0]*u-u/2+1,cy+d[1]*u-u/2+1,u-2,u-2)})}},
 notes:{n:'Music note',g:'Metro',d(x,cx,cy,s){x.font=`800 ${s*.85}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=s*.07;x.strokeStyle='#14000e';x.strokeText('\u266B',cx,cy);x.fillStyle='#ffe0f6';x.fillText('\u266B',cx,cy)}}
});

Object.assign(STK,{
 ring4:{n:'Color ring',g:'Hyper',d(x,cx,cy,s){const r=s*.44,cols=['#ff1e1e','#1e5bff','#16c60c','#ff00c8','#ffe600'];x.lineWidth=s*.012;x.strokeStyle='#111';x.beginPath();x.arc(cx,cy,r+s*.035,0,7);x.stroke();x.beginPath();x.arc(cx,cy,r-s*.035,0,7);x.stroke();cols.forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=s*.05;x.beginPath();x.arc(cx,cy,r,i*Math.PI*2/5,(i+1)*Math.PI*2/5);x.stroke()})}},
 orange:{n:'Orange shape',g:'Hyper',d(x,cx,cy,s){const X=v=>cx-s/2+v*s,Y=v=>cy-s/2+v*s;x.fillStyle='#ff8a00';x.beginPath();x.moveTo(X(.08),Y(.62));x.lineTo(X(.3),Y(.18));x.lineTo(X(.48),Y(.18));x.lineTo(X(.6),Y(.34));x.lineTo(X(.92),Y(.34));x.lineTo(X(.92),Y(.7));x.lineTo(X(.62),Y(.7));x.lineTo(X(.56),Y(.8));x.lineTo(X(.3),Y(.8));x.lineTo(X(.24),Y(.7));x.closePath();x.fill();
  x.fillStyle='#fff';[[.36,.62,.035],[.7,.52,.03],[.5,.3,.025]].forEach(c=>{x.beginPath();x.arc(X(c[0]),Y(c[1]),c[2]*s,0,7);x.fill()});x.strokeStyle='#fff';x.lineWidth=s*.022;x.beginPath();x.moveTo(X(.3),Y(.7));x.lineTo(X(.85),Y(.4));x.stroke()}},
 winbox:{n:'Window box',g:'Hyper',d(x,cx,cy,s){const w=s*.9,h=s*.62,a=cx-w/2,b=cy-h/2;x.fillStyle='#c0c0c0';x.fillRect(a,b,w,h);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(a+1,b+1,w-2,h-2);x.strokeStyle='#404040';x.beginPath();x.moveTo(a,b+h);x.lineTo(a+w,b+h);x.lineTo(a+w,b);x.stroke();
  const th=h*.17;x.fillStyle=lgr(x,a,0,a+w,0,[[0,'#0a246a'],[1,'#a6caf0']]);x.fillRect(a+4,b+4,w-8,th);x.fillStyle='#fff';x.font=`700 ${th*.62}px sans-serif`;x.textAlign='left';x.textBaseline='middle';x.fillText('loading...',a+10,b+4+th/2);
  x.fillStyle='#c0c0c0';x.fillRect(a+w-4-th,b+6,th-4,th-4);x.fillStyle='#111';x.fillText('x',a+w-th+2,b+4+th/2);x.fillStyle='#fff';x.fillRect(a+8,b+th+14,w-16,h*.3);x.strokeStyle='#808080';x.strokeRect(a+8,b+th+14,w-16,h*.3);x.fillStyle='#0a246a';x.fillRect(a+10,b+th+16,(w-20)*.62,h*.3-4)}},
 crosshair:{n:'Crosshair',g:'Hyper',d(x,cx,cy,s){const r=s*.4;x.strokeStyle='#fff';x.lineWidth=Math.max(1.5,s*.018);x.beginPath();x.arc(cx,cy,r,0,7);x.moveTo(cx-r*1.25,cy);x.lineTo(cx-r*.35,cy);x.moveTo(cx+r*.35,cy);x.lineTo(cx+r*1.25,cy);x.moveTo(cx,cy-r*1.25);x.lineTo(cx,cy-r*.35);x.moveTo(cx,cy+r*.35);x.lineTo(cx,cy+r*1.25);x.stroke();x.fillStyle='#ff8a00';x.beginPath();x.arc(cx,cy,s*.03,0,7);x.fill()}},
 solid:{n:'Solid color',g:'Hyper',d(x,cx,cy,s){x.fillStyle='#9fe5ff';x.fillRect(cx-s*.45,cy-s*.45,s*.9,s*.9)}}
});

const RGB={};
function hsh(n){n=Math.sin(n*127.1)*43758.5453;return n-Math.floor(n)}
function rgbSplit(x,a,b,w,h,dr,off){const k=KK,W=Math.max(1,Math.ceil(w*k)),H=Math.max(1,Math.ceil(h*k));
 if(!RGB.c||RGB.c.width!==W||RGB.c.height!==H){RGB.c=document.createElement('canvas');RGB.c.width=W;RGB.c.height=H;RGB.d=document.createElement('canvas');RGB.d.width=W;RGB.d.height=H}
 const g=RGB.c.getContext('2d'),g2=RGB.d.getContext('2d');g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);dr(g,0,0,w,h);
 x.save();x.fillStyle='#000';x.fillRect(a,b,w,h);x.globalCompositeOperation='lighter';
 for(let c=0;c<3;c++){g2.setTransform(1,0,0,1,0,0);g2.globalCompositeOperation='source-over';g2.clearRect(0,0,W,H);g2.drawImage(RGB.c,0,0);g2.globalCompositeOperation='multiply';g2.fillStyle=['#f00','#0f0','#00f'][c];g2.fillRect(0,0,W,H);x.drawImage(RGB.d,a+(c-1)*off,b+(c==1?off*.3:0),w,h)}
 x.restore()}
function vfx(x,p,a,b,w,h,dr){const fx=p.fx,amt=fx.amt==null?1:fx.amt,beat=S.beat,ph=beat%1,kick=Math.exp(-ph*7),bi=Math.floor(beat),seg=Math.max(.2,(p.t1==null?dur:p.t1)-p.t0),prog=Math.min(1,Math.max(0,(t-p.t0)/seg));
 let sc=1+prog*.07*amt+(fx.punch?(kick*.13+S.lo*.07)*amt:0),dx=0,dy=0;if(fx.shake){const m=(kick*14+S.lo*9)*amt;dx=Math.sin(t*67+bi)*m;dy=Math.cos(t*59+bi*2)*m}
 x.save();const cx=a+w/2,cy=b+h/2;x.translate(cx+dx,cy+dy);x.scale(sc,sc);x.translate(-cx,-cy);
 if(fx.slice&&kick>.45&&hsh(bi*3.1)>.35){const n=9,sh=h/n,sd=Math.floor(t*30);for(let i=0;i<n;i++){x.save();x.beginPath();x.rect(a,b+i*sh,w,sh+1);x.clip();x.translate((hsh(sd+i*7.7)-.5)*w*.14*amt*kick,0);dr(x,a,b,w,h);x.restore()}}
 else if(fx.rgb&&kick>.25&&hsh(bi*1.7)>.3)rgbSplit(x,a,b,w,h,dr,kick*18*amt);else dr(x,a,b,w,h);
 x.restore();
 if(fx.wash){x.save();x.globalCompositeOperation='soft-light';x.globalAlpha=.4*amt*(.4+.6*kick);x.fillStyle=[C.a,C.b,'#ffffff'][((bi%3)+3)%3];x.fillRect(a,b,w,h);x.restore()}
 if(fx.inv&&((ph<.14&&hsh(bi*5.3)>.72)||(S.lo>.8&&hsh(Math.floor(t*20))>.75))){x.save();x.globalCompositeOperation='difference';x.fillStyle='#fff';x.fillRect(a,b,w,h);x.restore()}}

function bgFancy(x,m){const r=rng(m*97+3);
 if(m==4){x.fillStyle=lgr(x,0,0,0,SH,[[0,'#1f8fe8'],[.5,'#8fdcff'],[1,'#e6fbff']]);x.fillRect(0,0,SW,SH);
  x.fillStyle=rg(x,SW*.82,SH*.1,0,SW*.82,SH*.1,SW*.95,[[0,'rgba(255,255,255,.95)'],[.3,'rgba(255,255,255,.34)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,SW,SH);
  x.save();x.translate(SW*.82,SH*.1);for(let i=0;i<9;i++){x.rotate(.28);x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.moveTo(0,0);x.lineTo(-70,SH*1.3);x.lineTo(100,SH*1.3);x.closePath();x.fill()}x.restore();
  for(let i=0;i<7;i++)cloudBlob(x,r()*SW,SH*(.08+r()*.5),170+r()*230,.8);
  hill(x,SH*.8,'#86e878','#2f9d3a',0);hill(x,SH*.88,'#5fd05d','#1e7d34',1.7);for(let i=0;i<14;i++)bubbleDot(x,r()*SW,r()*SH*.85,18+r()*62)}
 else if(m==5){x.fillStyle=lgr(x,0,0,0,SH,[[0,'#0a62b0'],[.45,'#2bb8d4'],[1,'#bff4ee']]);x.fillRect(0,0,SW,SH);
  x.save();x.translate(SW*.3,-60);for(let i=0;i<7;i++){x.rotate(.13);x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.moveTo(0,0);x.lineTo(-90,SH*1.2);x.lineTo(120,SH*1.2);x.closePath();x.fill()}x.restore();
  for(let i=0;i<22;i++){x.fillStyle='rgba(255,255,255,.08)';x.beginPath();x.ellipse(r()*SW,SH*(.2+r()*.75),40+r()*120,12+r()*30,0,0,7);x.fill()}
  for(let i=0;i<30;i++)bubbleDot(x,r()*SW,r()*SH,10+r()*55)}
 else if(m==6){x.fillStyle=C.bg;x.fillRect(0,0,SW,SH);const T=210,G=14,cols=[C.a,C.b,C.d];for(let i=0;i*(T+G)<SW;i++)for(let j=0;j*(T+G)<SH;j++){if(r()<.45)continue;const w=r()<.2?2*T+G:T;x.fillStyle=hexA(cols[Math.floor(r()*3)],.1+r()*.12);x.fillRect(i*(T+G)+20,j*(T+G)+20,Math.min(w,SW-i*(T+G)-20),T)}
  x.fillStyle=C.a;x.globalAlpha=.9;x.fillRect(0,0,SW,10);x.globalAlpha=1}
 else if(m==7){x.fillStyle=lgr(x,0,0,SW,SH,[[0,'#f4f7ff'],[.3,'#b5c0d8'],[.55,'#eef2fb'],[.8,'#9aa8c6'],[1,'#f7f9ff']]);x.fillRect(0,0,SW,SH);
  for(let i=0;i<8;i++){x.fillStyle=`hsla(${i*45},95%,76%,.11)`;x.beginPath();const o=i*SW/5-SW*.3;x.moveTo(o,0);x.lineTo(o+SW*.2,0);x.lineTo(o+SW*.2-SH*.5,SH);x.lineTo(o-SH*.5,SH);x.closePath();x.fill()}
  const hy=SH*.64;x.strokeStyle='rgba(80,110,255,.4)';x.lineWidth=2;x.beginPath();for(let i=0;i<14;i++){const yy=hy+Math.pow(i/13,2)*(SH-hy);x.moveTo(0,yy);x.lineTo(SW,yy)}for(let i=-12;i<=12;i++){x.moveTo(SW/2+i*14,hy);x.lineTo(SW/2+i*120,SH)}x.stroke();
  x.fillStyle=lgr(x,0,hy-80,0,hy,[[0,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.7)']]);x.fillRect(0,hy-80,SW,80);
  for(let i=0;i<16;i++)sparkle(x,r()*SW,r()*SH*.7,10+r()*26,i%3?'#ffffff':'#ffc7f2')}
 else if(m==8){x.fillStyle=lgr(x,0,0,0,SH,[[0,'#ff7ad9'],[.55,'#c79bff'],[1,'#ffe3f7']]);x.fillRect(0,0,SW,SH);
  x.fillStyle='rgba(255,255,255,.2)';for(let i=0;i<SW;i+=64)for(let j=(i/64%2)*32;j<SH;j+=64){x.beginPath();x.arc(i+16,j+16,9,0,7);x.fill()}
  for(let i=0;i<22;i++)sparkle(x,r()*SW,r()*SH,12+r()*30,i%2?'#ffffff':'#fff0a8');
  for(let i=0;i<8;i++){x.save();x.globalAlpha=.55;x.fillStyle='#fff';heartp(x,r()*SW,r()*SH,14+r()*22);x.fill();x.restore()}}
 else if(m==9){x.fillStyle=lgr(x,0,0,SW,SH,[[0,'#ffc2ec'],[.22,'#d7c2ff'],[.45,'#bfe7ff'],[.68,'#c9ffe6'],[.85,'#fff3b8'],[1,'#ffc2ec']]);x.fillRect(0,0,SW,SH);
  x.fillStyle=rg(x,SW*.3,SH*.25,0,SW*.3,SH*.25,SW*.8,[[0,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,SW,SH);
  x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<900;i++)x.fillRect(r()*SW,r()*SH,2,2)}
 else if(m==10){x.fillStyle=lgr(x,0,0,SW,SH,[[0,'#ff1aa6'],[.5,'#ff5cc5'],[1,'#ff2aad']]);x.fillRect(0,0,SW,SH);
  x.fillStyle=rg(x,SW*.78,SH*.34,0,SW*.78,SH*.34,SW*.45,[[0,'rgba(255,255,255,.22)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,SW,SH);
  const sp=24,fld=(px,py)=>Math.min(1,Math.max(0,1-Math.hypot(px-SW*.02,py-SH*.1)/(SW*.95))*1.15+Math.max(0,1-Math.hypot(px-SW*.05,py-SH*.96)/(SW*1.05))*1.25+Math.max(0,1-Math.hypot(px-SW*1.02,py-SH*.6)/(SW*.8))*.95);
  x.fillStyle='#14000e';x.beginPath();for(let j=0;j*sp*.866<SH+sp;j++)for(let i=0;i*sp<SW+sp;i++){const px=i*sp+(j%2?sp/2:0),py=j*sp*.866,r0=sp*.56*fld(px,py);if(r0>1.2){x.moveTo(px+r0,py);x.arc(px,py,r0,0,7)}}x.fill();
  const rib=(q,bw,pal)=>{x.lineCap='round';x.lineJoin='round';const path=()=>{x.beginPath();x.moveTo(q[0],q[1]);x.bezierCurveTo(q[2],q[3],q[4],q[5],q[6],q[7])};
   path();x.strokeStyle='#14000e';x.lineWidth=bw;x.stroke();path();x.strokeStyle=pal[0];x.lineWidth=bw*.86;x.stroke();path();x.strokeStyle=pal[1];x.lineWidth=bw*.66;x.stroke();path();x.strokeStyle=pal[2];x.lineWidth=bw*.2;x.stroke()};
  rib([-140,SH*.2,SW*.35,SH*.02,SW*.5,SH*.4,SW+140,SH*.3],150,['#ff4fc4','#ffffff','#ffc4ec']);rib([-140,SH*.64,SW*.3,SH*.52,SW*.6,SH*.8,SW+140,SH*.68],120,['#ff4fc4','#ffe0f6','#ff7ed6']);
  x.strokeStyle='#14000e';x.lineWidth=7;for(let rr0=90;rr0<=300;rr0+=42){x.globalAlpha=.9;x.beginPath();x.arc(SW*.92,SH*.07,rr0,0,7);x.stroke()}x.globalAlpha=.55;for(let rr0=120;rr0<=330;rr0+=48){x.beginPath();x.arc(SW*.85,SH*.9,rr0,0,7);x.stroke()}x.globalAlpha=1;
  x.fillStyle='rgba(255,226,246,.8)';for(let i=0;i<26;i++){const px=r()*SW,py=r()*SH,u=5;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>x.fillRect(px+d[0]*u,py+d[1]*u,u-1,u-1))}}
}
function icon(x,cx,cy,s,col){const ic=String(O.icon||'');if(!ic)return;if(ic[0]=='@'){const st=STK[ic.slice(1)];if(st){st.d(x,cx,cy,s*1.3);return}}x.font=`${s}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col||C.a;x.fillText(ic,cx,cy)}
function bg(x){x.fillStyle=C.bg;x.fillRect(0,0,SW,SH);
 if(O.bg==0){x.fillStyle=hexA(C.a,.2);for(let i=7;i<SW;i+=14)for(let j=7;j<SH;j+=14)x.fillRect(i,j,2,2)}
 else if(O.bg==1){x.strokeStyle=hexA(C.b,.3);x.lineWidth=1.5;x.beginPath();for(let i=0;i<SW;i+=48){x.moveTo(i,0);x.lineTo(i,SH)}for(let j=0;j<SH;j+=48){x.moveTo(0,j);x.lineTo(SW,j)}x.stroke()}
 else if(O.bg==2){const g=x.createLinearGradient(0,0,SW,SH);g.addColorStop(0,hexA(C.b,.45));g.addColorStop(1,hexA(C.a,.3));x.fillStyle=g;x.fillRect(0,0,SW,SH)}
 else if(O.bg>=4)bgFancy(x,O.bg)}
function card(x,a,b,w,h){const st=O.card;if(st==3)return;let rad=O.rad;if(st==5)rad=0;if(st==7)rad=Math.min(w,h)*.2;rr(x,a,b,w,h,rad);
 if(st==1){x.strokeStyle=hexA(C.d,.55);x.lineWidth=2;x.stroke();return}
 if(st==4){x.save();x.shadowColor='rgba(20,110,200,.38)';x.shadowBlur=26*KK;x.shadowOffsetY=8*KK;x.fillStyle=lgr(x,0,b,0,b+h,[[0,`rgba(255,255,255,${.3+O.op*.55})`],[.5,`rgba(215,240,255,${.18+O.op*.4})`],[1,`rgba(150,210,255,${.25+O.op*.4})`]]);x.fill();x.restore();
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2.5;rr(x,a+1,b+1,w-2,h-2,rad);x.stroke();
  x.save();rr(x,a,b,w,h,rad);x.clip();x.fillStyle=lgr(x,0,b,0,b+h*.5,[[0,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,.06)']]);x.beginPath();x.moveTo(a,b);x.lineTo(a+w,b);x.lineTo(a+w,b+h*.34);x.quadraticCurveTo(a+w/2,b+h*.5,a,b+h*.34);x.closePath();x.fill();x.restore();return}
 if(st==5){x.save();x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=14*KK;x.shadowOffsetY=4*KK;x.fillStyle=`rgba(${C.card},.97)`;x.fill();x.restore();x.fillStyle=C.a;x.fillRect(a,b,w,Math.min(10,h*.12));x.strokeStyle=hexA(C.d,.35);x.lineWidth=2;x.strokeRect(a+1,b+1,w-2,h-2);return}
 if(st==6){x.save();x.shadowColor=hexA(C.a,.35);x.shadowBlur=22*KK;x.shadowOffsetY=6*KK;x.fillStyle=lgr(x,a,b,a+w,b+h,[[0,'#ffffff'],[.3,'#a9b7d4'],[.5,'#f2f5fc'],[.75,'#7f90b8'],[1,'#ffffff']]);x.fill();x.restore();
  rr(x,a+5,b+5,w-10,h-10,Math.max(0,rad-4));x.fillStyle=`rgba(${C.card},${.5+O.op*.45})`;x.fill();return}
 if(st==7){x.save();x.shadowColor=hexA(C.a,.35);x.shadowBlur=24*KK;x.shadowOffsetY=8*KK;x.fillStyle=`rgba(${C.card},${O.op})`;x.fill();x.restore();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;rr(x,a+1.5,b+1.5,w-3,h-3,rad);x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(a+w*.28,b+h*.14,w*.16,h*.05,-.15,0,7);x.fill();return}
 if(st==8){x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=18*KK;x.shadowOffsetY=6*KK;x.fillStyle=`rgba(${C.card},${.5+O.op*.45})`;x.fill();x.restore();
  x.strokeStyle=C.a;x.lineWidth=6;rr(x,a+3,b+3,w-6,h-6,Math.max(0,rad-3));x.stroke();x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=2;rr(x,a+10,b+10,w-20,h-20,Math.max(0,rad-9));x.stroke();
  x.save();rr(x,a,b,w,h,rad);x.clip();x.fillStyle=lgr(x,0,b,0,b+h*.35,[[0,'rgba(255,255,255,.2)'],[1,'rgba(255,255,255,0)']]);x.fillRect(a,b,w,h*.35);x.restore();return}
 x.save();x.shadowColor=hexA(C.a,.28);x.shadowBlur=(st==0?28:0)*KK;x.shadowOffsetY=7*KK;x.fillStyle=`rgba(${C.card},${st==2?1:O.op})`;x.fill();x.restore()}
function band(a,b){let s=0;for(let i=a;i<b;i++)s+=fd[i];return s/(b-a)/255}
// ---------- panels
const DR={
sticker(x,a,b,w,h,p){if(p.sid==='solid'){x.fillStyle=isHex(p.col)?p.col:'#9fe5ff';x.fillRect(a-4,b-4,w+8,h+8);return}const st=STK[p.sid];if(st)st.d(x,a+w/2,b+h/2,Math.min(w,h))},
tl(x,a,b,w,h,p){const Ls=SND.filter(c=>c.kind!='sfx'&&(p.master!==false||c.kind!='song'));if(p.v==1||!Ls.length)return DR.tlR(x,a,b,w,h,p);
 const lh=h/Ls.length,cx=a+w/2,pps=w/O.win,gap=Math.min(4,lh*.12),sp=60/O.bpm;
 x.fillStyle=hexA(C.ink,.07);for(let q=Math.max(0,Math.ceil((t-O.win/2)/sp));q*sp<t+O.win/2;q++){const xx=cx+(q*sp-t)*pps;x.fillRect(xx,b,q%4?1:2,h)}
 Ls.forEach((c,i)=>{const y=b+i*lh,bh=lh-gap,col=c.kind=='song'?C.d:stc(c.ci);x.fillStyle=hexA(col,.1);x.fillRect(a,y,w,bh);
  for(let px=0;px<w;px+=2){const t1=t+(px-w/2)/pps,t2=t+(px+2-w/2)/pps;if(t2<c.start||t1>c.start+c.len)continue;const i1=Math.floor((t1-c.start+c.in)*100),i2=Math.max(i1+1,Math.floor((t2-c.start+c.in)*100));let m=0;
   for(let j=Math.max(0,i1);j<i2&&j<c.pk.length;j++)if(c.pk[j]>m)m=c.pk[j];if(m<.012)continue;
   const past=px<w/2;x.fillStyle=col;x.globalAlpha=past?.2:.12;x.fillRect(a+px,y,2,bh);x.globalAlpha=past?1:.55;const v=Math.max(1.5,m*(bh-4));x.fillRect(a+px,y+bh/2-v/2,1.6,v)}
  if(p.names){x.globalAlpha=.85;x.font=`700 ${Math.max(11,Math.min(18,bh*.4))}px ${UF()}`;x.textAlign='left';x.textBaseline='top';x.fillStyle=C.ink;x.fillText(c.name,a+6,y+3);x.globalAlpha=1}});
 x.fillStyle=C.a;x.fillRect(cx-1,b,2.5,h)},
text(x,a,b,w,h,p){const fs=p.fs||64,al=p.v,ax=al==0?a:al==1?a+w/2:a+w;x.font=`800 ${fs}px ${TF()}`;x.fillStyle=[C.ink,C.a,C.d][p.col||0];x.textAlign=['left','center','right'][al];x.textBaseline='top';
 String(p.txt||'').split('\n').forEach((ln,i)=>x.fillText(ln,ax,b+i*fs*1.12))},
video(x,a,b,w,h,p){const V=VIDS[p.mid];if(p.fx&&p.fx.full){x.beginPath();x.rect(a,b,w,h)}else rr(x,a,b,w,h,O.rad*.6);x.save();x.clip();if(V&&V.el.readyState>=2){const dr=(g,aa,bb,ww,hh)=>fitDraw(g,V.el,V.w,V.h,aa,bb,ww,hh,p.v==0);if(p.fx)vfx(x,p,a,b,w,h,dr);else dr(x,a,b,w,h)}else{x.fillStyle=p.fx&&p.fx.full?'#000':hexA(C.d,.25);x.fillRect(a,b,w,h)}x.restore()},
image(x,a,b,w,h,p){const I=IMGS[p.mid];rr(x,a,b,w,h,O.rad*.6);x.save();x.clip();if(I)fitDraw(x,I,I.width,I.height,a,b,w,h,p.v==0);x.restore()},
mid(x,a,b,w,h,p){const T=trk(p),kw=34,gw=w-kw,top=26,rows=12,rh=(h-top)/rows,L=p.loopOn?Math.max(1,p.loopBars||4)*4:T.loop,ba0=Math.max(0,S.beat-O.off*O.bpm/60),ba=L?ba0%L:ba0,wb=L&&L<=16?L:16,ws=L&&L<=16?0:Math.floor(ba/16)*16,cu=ba-ws,sw=gw/wb;
 x.font=`700 16px ${UF()}`;x.textBaseline='top';x.textAlign='left';
 for(let q=0;q<Math.ceil(wb/4);q++){const bx=a+kw+q*4*sw;x.fillStyle=hexA(C.d,.25);x.fillRect(bx,b+top-2,2,h-top+2);x.fillStyle=C.ink;x.fillText(ws/4+q+1,bx+5,b)}
 x.textAlign='right';x.fillStyle=C.ink;x.fillText(p.loopOn?'LOOP '+(1+Math.floor(ba0/L)):'BAR '+(1+Math.floor(ba0/4)),a+w,b);
 for(let r=0;r<rows;r++){x.fillStyle=hexA(C.d,r%2?.55:.85);x.fillRect(a,b+top+r*rh+1,kw-6,rh-2)}
 const kb=T.secs?O.bpm/60:1;for(const n0 of T.notes){const n=T.secs?{b:n0.b*kb,l:n0.l*kb,p:n0.p}:n0;if(L&&n.b>=L)continue;const nb=n.b-ws;if(nb>=wb||nb+n.l<=0)continue;const r=Math.min(rows-1,Math.floor((n.p-T.min)/(T.max-T.min+1)*rows)),on=cu>=nb&&cu<nb+n.l,x0=a+kw+Math.max(0,nb)*sw,ww=Math.max(4,(Math.min(wb,nb+n.l)-Math.max(0,nb))*sw-2),y=b+top+(rows-1-r)*rh+1;
  x.fillStyle=on?C.d:hexA(C.a,.55);if(on){x.shadowColor=C.a;x.shadowBlur=14*KK}
  if(p.v==1){rr(x,x0,y,ww,rh-2,(rh-2)/2);x.fill()}else x.fillRect(x0,y,ww,rh-2);x.shadowBlur=0}
 const px=a+kw+Math.min(wb,Math.max(0,cu))*sw;x.fillStyle=C.ink;x.fillRect(px,b+top-4,2.5,h-top+4)},
tlR(x,a,b,w,h,p){const L=[['m',C.d],['me',C.a],['hi',C.b],['k',C.d],['sn',C.d]],lh=h/5,cx=a+w/2;
 L.forEach(([k,c],i)=>{const y=b+i*lh,A=HS[k];x.fillStyle=c;x.globalAlpha=.16;x.fillRect(a,y+2,w,lh-4);x.globalAlpha=.9;
  for(let j=A.length-1,xx=cx;j>=0&&xx>a;j--,xx-=3){const v=Math.max(1.5,Math.min(1,A[j])*(lh-5));x.fillRect(xx,y+lh/2-v/2,2,v)}
  x.globalAlpha=.3;for(let q=1;q<26;q++){const xx=cx+(q-S.beat%1)*(w/24);if(xx<a+w&&(i>2||q%2))x.fillRect(xx,y+lh/2-6,2,12)}});
 x.globalAlpha=1;x.fillStyle=C.a;x.fillRect(cx-1,b,2,h)},
rd(x,a,b,w,h,p){const cx=a+w/2,cy=b+h/2,r0=Math.min(w,h)*.27,n=72;x.lineWidth=3;
 if(p.v==2){x.strokeStyle=C.a;x.beginPath();for(let i=0;i<=n;i++){const q=i/n*Math.PI*2-Math.PI/2,r=r0+3+fd[2+(i%n)*2]/255*r0*.7;i?x.lineTo(cx+Math.cos(q)*r,cy+Math.sin(q)*r):x.moveTo(cx+Math.cos(q)*r,cy+Math.sin(q)*r)}x.stroke()}
 else for(let i=0;i<n;i++){const q=i/n*Math.PI*2-Math.PI/2,v=fd[2+Math.floor(i/n*140)]/255,l=4+v*r0*.9,r1=r0+6;
  if(p.v==1){x.fillStyle=i%3?C.a:C.b;x.beginPath();x.arc(cx+Math.cos(q)*(r1+l),cy+Math.sin(q)*(r1+l),3.5,0,7);x.fill()}
  else{x.strokeStyle=i%3?C.a:C.b;x.beginPath();x.moveTo(cx+Math.cos(q)*r1,cy+Math.sin(q)*r1);x.lineTo(cx+Math.cos(q)*(r1+l),cy+Math.sin(q)*(r1+l));x.stroke()}}
 x.strokeStyle=C.ink;x.lineWidth=2.5;x.beginPath();x.arc(cx,cy,r0-2,0,7);x.stroke();icon(x,cx,cy,r0*.7+S.lo*r0*.5)},
ob(x,a,b,w,h,p){const cx=a+w/2,cy=b+h/2,R=Math.min(w,h)*.4;x.lineWidth=1.8;
 if(p.v==1){[S.lo,S.mi,S.hi,S.all].forEach((v,i)=>{x.strokeStyle=i%2?C.b:C.a;x.globalAlpha=.9-i*.15;x.beginPath();x.arc(cx,cy,R*(.3+i*.2+v*.25),0,7);x.stroke()});x.globalAlpha=1}
 else if(p.v==2){for(let i=0;i<60;i++){const q=i*.5+S.t*1.2,r=R*(i/60)*(1+S.lo*.3);x.fillStyle=i%2?C.a:C.b;x.beginPath();x.arc(cx+Math.cos(q)*r,cy+Math.sin(q)*r,3+i/20,0,7);x.fill()}}
 else{x.strokeStyle=C.b;x.globalAlpha=.6;x.beginPath();x.arc(cx,cy,R*1.05,0,7);x.stroke();x.globalAlpha=1;
  for(let i=0;i<3;i++){const rot=i*Math.PI/3+S.beat*.05;x.strokeStyle=C.a;x.beginPath();x.ellipse(cx,cy,R,R*.38,rot,0,7);x.stroke();
   const q=S.beat*(.9+i*.35)+i*2,ex=R*Math.cos(q),ey=R*.38*Math.sin(q);x.fillStyle=C.d;x.beginPath();x.arc(cx+ex*Math.cos(rot)-ey*Math.sin(rot),cy+ex*Math.sin(rot)+ey*Math.cos(rot),6,0,7);x.fill()}}
 icon(x,cx,cy,R*.3+S.lo*R*.35)},
tk(x,a,b,w,h){x.font=`700 20px ${UF()}`;x.textBaseline='top';x.textAlign='left';x.fillStyle=C.ink;x.fillText('SCORE  '+String(Math.floor(score)).padStart(7,'0'),a,b);
 x.fillStyle=C.a;x.textAlign='right';x.fillText((Math.floor(S.beat)%999)+' COMBO x'+(1+Math.floor(S.beat/16)%8),a+w,b);
 const y=b+h*.68,sg=Math.floor(S.beat%4),sw=w/4;x.fillStyle=hexA(C.a,.4);x.fillRect(a,y-1,w,2);
 for(let i=0;i<4;i++){const on=i==sg,f=on?S.beat%1:i<sg?1:0,bw=sw*.5,bx=a+i*sw+sw*.25;x.fillStyle=hexA(C.b,.6);x.fillRect(bx,y-18,bw,9);x.fillStyle=C.a;x.fillRect(bx,y-18,bw*f,9);
  x.strokeStyle=C.ink;x.lineWidth=2;x.fillStyle=on?C.a:C.bg;x.beginPath();x.arc(bx+bw/2,y,7,0,7);x.fill();x.stroke()}},
wv(x,a,b,w,h,p){const n=peaks.length,v=p.v,f=dur?t/dur:0,px=a+f*w,hh=Math.max(4,(h-30)/2),my0=(h-12)/2;
 const at=u=>{const q=Math.min(1,Math.max(0,u))*(n-1),i=Math.floor(q),fr=q-i;return Math.max(.03,(peaks[i]||0)*(1-fr)+(peaks[Math.min(n-1,i+1)]||0)*fr)};
 if(v==5){const win=14,bw=6,gp=4,nb=Math.floor(w/(bw+gp)),cx=a+w/2,my=b+my0;for(let i=0;i<nb;i++){const xx=a+i*(bw+gp),tt=t+((xx+bw/2-a)-w/2)/(w/win);if(tt<0||tt>dur)continue;const hv=at(tt/dur)*hh*(1+.3*S.all*Math.exp(-Math.pow((xx-cx)/(w*.1),2)));x.fillStyle=xx<cx?C.a:C.b;x.globalAlpha=xx<cx?1:.45;rr(x,xx,my-hv,bw,hv*2,bw/2);x.fill()}x.globalAlpha=1;x.fillStyle=C.ink;x.fillRect(cx-1,b,2,h-12);return}
 const key=[KK.toFixed(3),Math.round(w),Math.round(h),v,waveVer,C.a,C.b].join('|');let e=WC.get(p);
 if(!e||e.key!==key){const mkc=()=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*KK));c.height=Math.max(1,Math.ceil(h*KK));const g=c.getContext('2d');g.setTransform(KK,0,0,KK,0,0);return[c,g]};
  const[cb,gb]=mkc(),[ca,ga]=mkc();
  const shape=(g,col)=>{g.fillStyle=col;g.strokeStyle=col;
   if(v==0||v==6){const bw=v==0?5:11,gp=v==0?3:6,nb=Math.floor(w/(bw+gp));for(let i=0;i<nb;i++){const xx=i*(bw+gp),hv=at(i/nb)*hh;rr(g,xx,my0-hv,bw,hv*2,bw/2);g.fill()}}
   else if(v==2){const nb=Math.floor(w/8);g.beginPath();for(let i=0;i<nb;i++){const xx=i*8+4,hv=at(i/nb)*hh;for(let y=0;y<=hv;y+=9){g.moveTo(xx+2.6,my0-y);g.arc(xx,my0-y,2.6,0,7);if(y>0){g.moveTo(xx+2.6,my0+y);g.arc(xx,my0+y,2.6,0,7)}}}g.fill()}
   else if(v==4){g.lineWidth=2;g.lineCap='round';const nb=Math.floor(w/5);g.beginPath();for(let i=0;i<nb;i++){const xx=i*5+2,hv=at(i/nb)*hh;g.moveTo(xx,my0-hv);g.lineTo(xx,my0+hv)}g.stroke()}
   else{const m=Math.max(8,Math.floor(w/3)),up=[];for(let i=0;i<=m;i++)up.push([i/m*w,at(i/m)*hh]);
    if(v==3){g.beginPath();up.forEach((q,i)=>i?g.lineTo(q[0],my0-q[1]):g.moveTo(q[0],my0-q[1]));for(let i=m;i>=0;i--)g.lineTo(up[i][0],my0+up[i][1]);g.closePath();g.fill()}
    else{g.lineWidth=3;g.lineJoin='round';for(const sg of[-1,1]){g.beginPath();up.forEach((q,i)=>i?g.lineTo(q[0],my0+sg*q[1]):g.moveTo(q[0],my0+sg*q[1]));g.stroke()}}}};
  shape(gb,C.b);shape(ga,C.a);e={key,b:cb,a:ca};if(!isThumbRender)WC.set(p,e)}
 x.save();x.globalAlpha=.32;x.drawImage(e.b,a,b,w,h);x.restore();
 x.save();x.beginPath();x.rect(a-2,b,px-a+2,h);x.clip();x.drawImage(e.a,a,b,w,h);x.restore();
 const py=b+h-12;x.fillStyle=C.ink;x.fillRect(px-1,b,2,h-12);x.globalAlpha=.2+.45*S.all;x.fillStyle=C.a;x.beginPath();x.arc(px,py,5+7*S.all,0,7);x.fill();x.globalAlpha=1;x.fillStyle=C.ink;x.beginPath();x.arc(px,py,4,0,7);x.fill()},
mx(x,a,b,w,h,p){const Cn=12,R=12,dx=w/Cn,dy=h/R,v=p.v;
 for(let c=0;c<Cn;c++){const m=Math.max(S.eq[c*2]||0,S.eq[c*2+1]||0),pk=Math.max(S.pk[c*2]||0,S.pk[c*2+1]||0),cx=a+c*dx+dx/2;
  if(v==1){const bh=Math.max(3,m*h),g=x.createLinearGradient(0,b+h,0,b);g.addColorStop(0,C.b);g.addColorStop(.6,C.a);g.addColorStop(1,C.d);x.fillStyle=g;rr(x,a+c*dx+dx*.14,b+h-bh,dx*.72,bh,dx*.2);x.fill();x.fillStyle=C.ink;x.fillRect(a+c*dx+dx*.14,b+h-pk*h-3,dx*.72,3)}
  else for(let r=0;r<R;r++){const lit=m>(r+.4)/R,mn=Math.min(dx,dy),cy=b+h-(r*dy+dy/2);x.fillStyle=r>=R-2?C.d:r>=R*.5?C.a:C.b;x.globalAlpha=lit?1:.18;
   if(v==2){const s=mn*(lit?.78:.4);x.fillRect(cx-s/2,cy-s/2,s,s)}else{x.beginPath();x.arc(cx,cy,mn*(lit?.38:.14),0,7);x.fill()}
   if(!lit&&Math.floor(pk*R-.001)==r){x.globalAlpha=.9;x.strokeStyle=C.ink;x.lineWidth=1.5;x.beginPath();x.arc(cx,cy,mn*.38,0,7);x.stroke()}}}
 x.globalAlpha=1},
pg(x,a,b,w,h){const y=b+h*.6,f=dur?t/dur:0;x.fillStyle=C.ink;x.fillRect(a,y-1,w,2.5);x.fillStyle=C.a;x.beginPath();x.arc(a+f*w,y,8,0,7);x.fill();x.fillStyle=C.d;x.font=`600 18px ${UF()}`;x.textAlign='right';x.textBaseline='bottom';x.fillText(fmt(t)+' / '+fmt(dur),a+w,y-12)},
cover(x,a,b,w,h,p){const s=Math.min(w,h),cx=a+w/2,cy=b+h/2;x.save();
 if(p.v==1){x.translate(cx,cy);x.rotate(S.t*.9);x.beginPath();x.arc(0,0,s/2,0,7);x.clip();x.translate(-s/2,-s/2)}else{rr(x,cx-s/2,cy-s/2,s,s,O.rad);x.clip();x.translate(cx-s/2,cy-s/2)}
 if(IM){const m=Math.min(IM.width,IM.height);x.drawImage(IM,(IM.width-m)/2,(IM.height-m)/2,m,m,0,0,s,s)}else{const g=x.createLinearGradient(0,0,s,s);g.addColorStop(0,C.b);g.addColorStop(1,C.a);x.fillStyle=g;x.fillRect(0,0,s,s);icon(x,s/2,s/2,s*.4,'#fff')}
 x.restore();if(p.v==1){x.fillStyle=C.bg;x.beginPath();x.arc(cx,cy,s*.06,0,7);x.fill()}},
title(x,a,b,w,h,p){const al=p.v,ax=al==0?a+w:al==1?a:a+w/2,sc=O.tsz/100;x.textAlign=al==0?'right':al==1?'left':'center';x.textBaseline='alphabetic';
 const fitF=(txt,wt,sz,fam)=>{let f=sz;x.font=`${wt} ${f}px ${fam}`;const mw=x.measureText(txt).width;if(mw>w&&mw>0)f*=w/mw;return f};
 let fs=fitF(O.title,800,Math.min(120*sc,h*.5),TF());
 const f3=fs*.36,tot=fs*.95+f3*2.4+(O.tag?f3*1.2:0);let y=b+(h-tot)/2+fs*.85;
 x.font=`800 ${fs}px ${TF()}`;if(O.tstroke>0){x.lineJoin='round';x.lineWidth=O.tstroke;x.strokeStyle='#14000e';x.strokeText(O.title,ax,y)}x.fillStyle=C.d;x.fillText(O.title,ax,y);y+=f3*1.35;
 const fp=fitF(O.prod,700,f3*1.1,TF());x.font=`700 ${fp}px ${TF()}`;if(O.tstroke>0){x.lineJoin='round';x.lineWidth=O.tstroke*.6;x.strokeStyle='#14000e';x.strokeText(O.prod,ax,y)}x.fillStyle=C.a;x.fillText(O.prod,ax,y);y+=f3*1.15;
 let fm=f3;x.font=`700 ${fm}px ${UF()}`;let wb=x.measureText(O.bpmT).width,wk=x.measureText(O.key).width,g=fm,tw=wb+g+wk;if(tw>w&&tw>0){const q=w/tw;fm*=q;wb*=q;wk*=q;g*=q;tw=w;x.font=`700 ${fm}px ${UF()}`}
 const sx=al==0?ax-tw:al==1?ax:ax-tw/2;x.textAlign='left';x.fillStyle=C.ink;x.fillText(O.bpmT,sx,y);x.fillText(O.key,sx+wb+g,y);
 if(O.tag){y+=f3*1.2;const ft=fitF(O.tag,700,f3,UF());x.font=`700 ${ft}px ${UF()}`;x.textAlign=al==0?'right':al==1?'left':'center';x.fillStyle=C.ink;x.globalAlpha=.7;x.fillText(O.tag,ax,y);x.globalAlpha=1}}
};
const BGC=new Map(),SPR=new Map(),WC=new WeakMap();let isThumbRender=false;
function bgLayer(k){const key=[k.toFixed(3),SH,O.bg,C.bg,C.a,C.b,C.d].join('|');let c=BGC.get(key);if(c)return c;c=document.createElement('canvas');c.width=Math.ceil(SW*k);c.height=Math.ceil(SH*k);const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);bg(g);BGC.set(key,c);if(BGC.size>10)BGC.delete(BGC.keys().next().value);return c}
function cardSprite(k,w,h){const key=[k.toFixed(3),Math.round(w),Math.round(h),O.card,O.rad,O.op,C.card,C.a,C.d].join('|');let c=SPR.get(key);if(c)return c;const m=40;c=document.createElement('canvas');c.width=Math.ceil((w+2*m)*k);c.height=Math.ceil((h+2*m)*k);const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);card(g,m,m,w,h);SPR.set(key,c);if(SPR.size>80)SPR.delete(SPR.keys().next().value);return c}
const ANIMS=[['none','None'],['float','Float'],['pulse','Pulse (music)'],['bounce','Bounce (beat)'],['spin','Spin'],['wiggle','Wiggle'],['twinkle','Twinkle'],['drift','Drift'],['orbit','Orbit'],['shake','Shake (bass)']];
function anim(p){if(!p.an||p.an==='none')return null;const sp=p.as||1,it=p.ai==null?1:p.ai,T=S.t*sp+(p.ap||0);let dx=0,dy=0,sc=1,rot=0,al=1;
 switch(p.an){case'float':dy=Math.sin(T*2)*22*it;dx=Math.cos(T*1.3)*8*it;rot=Math.sin(T*1.5)*.04*it;break;
  case'pulse':sc=1+(.04+S.lo*.38)*it;break;
  case'bounce':dy=-Math.abs(Math.sin(S.beat*Math.PI*sp+(p.ap||0)))*46*it;break;
  case'spin':rot=T*.8;break;
  case'wiggle':rot=Math.sin(T*6)*.16*it;break;
  case'twinkle':{const q=.5+.5*Math.sin(T*5);al=.5+.5*q;sc=1+(q-.5)*.22*it;break}
  case'drift':dx=Math.sin(T*.8)*42*it;dy=Math.cos(T*.6)*30*it;rot=Math.sin(T*.5)*.08*it;break;
  case'orbit':dx=Math.cos(T*1.2)*52*it;dy=Math.sin(T*1.2)*52*it;break;
  case'shake':dx=Math.sin(T*43)*S.lo*18*it;dy=Math.cos(T*37)*S.lo*12*it;sc=1+S.lo*.12*it;break}
 return{dx,dy,sc,rot,al}}
let FTC=null;
function fadeCtx(w,h,k){if(!FTC||FTC.width!==w||FTC.height!==h){FTC=document.createElement('canvas');FTC.width=w;FTC.height=h}const g=FTC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(k,0,0,k,0,0);return g}
function drawPanel(x,k,L,live){const p=L.p,nc=NOCARD[p.type],dr=DR[p.type],A=anim(p);
 if(A){x.save();const cx=L.x+L.w/2,cy=L.y+L.h/2;x.translate(cx+A.dx,cy+A.dy);x.rotate(A.rot);x.scale(A.sc,A.sc);x.translate(-cx,-cy);x.globalAlpha=A.al}
 if(!nc&&O.card!=3){if(p===live)card(x,L.x,L.y,L.w,L.h);else x.drawImage(cardSprite(k,L.w,L.h),L.x-40,L.y-40,L.w+80,L.h+80)}
 let a=L.x,b=L.y,w=L.w,h=L.h;
 if(!nc){a+=18;b+=16;w-=36;h-=32;if(O.labels&&p.label){icon(x,a+9,b+9,22);x.font=`700 20px ${UF()}`;x.fillStyle=C.ink;x.textAlign='left';x.textBaseline='top';x.fillText(p.label,a+26,b);b+=28;h-=28}}
 else if(p.type=='pg'){a+=6;w-=12}
 x.save();x.beginPath();x.rect(a-4,b-4,w+8,h+8);x.clip();dr(x,a,b,w,h,p);x.restore();
 if(A)x.restore()}
function render(x,k){KK=k;x.setTransform(k,0,0,k,0,0);x.globalAlpha=1;x.drawImage(bgLayer(k),0,0,SW,SH);const live=D&&D.h&&P[sel];
 for(const L of layout()){const p=L.p;if(!DR[p.type])continue;const fm=fadeMul(p);
  if(fm>=.999)drawPanel(x,k,L,live);
  else if(fm>.001){const cv=x.canvas,g=fadeCtx(cv.width,cv.height,k);drawPanel(g,k,L,live);x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=fm;x.drawImage(FTC,0,0);x.restore();x.setTransform(k,0,0,k,0,0)}}}
// ---------- audio engine
function actx(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=.78;gain=ac.createGain();an.connect(gain);gain.connect(ac.destination);an2=ac.createAnalyser();an2.fftSize=4096;an2.smoothingTimeConstant=.55;an2.minDecibels=-90;an2.maxDecibels=-28;an.connect(an2);Object.values(VIDS).forEach(wireVideo)}return ac}
function stopSrc(){srcs.forEach(s=>{s.onended=null;try{s.stop()}catch(_){}try{s.disconnect()}catch(_){}});srcs=[]}
const audible=c=>c.kind!='stem'||!SND.some(x=>x.kind=='song');
function startAt(o){stopSrc();for(const c of SND){if(!audible(c)||c.mute)continue;const cs=c.start,ce=cs+c.len;if(ce<=o)continue;const off=c.in+Math.max(0,o-cs);if(off>=c.buf.duration)continue;const pd=Math.min(ce-Math.max(o,cs),c.buf.duration-off);if(pd<=0)continue;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=c.buf;s.connect(g);g.connect(an);const base=ac.currentTime;fadeGain(g.gain,base,o,cs,ce,c.vol,c.fi||0,c.fo||0);s.start(base+Math.max(0,cs-o),off,pd);srcs.push(s)}t0=ac.currentTime-o}
function play(){REV=0;const c0=actx();c0.resume();if(hasAudio){if(t>=dur-.05)t=0;startAt(t)}else if(t>=dur-.05)t=0;playing=true;$('pb').textContent='❚❚'}
function pause(){stopSrc();playing=false;REV=0;RP=null;Object.values(VIDS).forEach(V=>{try{if(!V.el.paused)V.el.pause();if(V.g)V.g.gain.value=0}catch(_){}});$('xp').textContent='▶ Preview range';$('pb').textContent='▶'}
function setT(v){t=Math.max(0,Math.min(dur,v));if(playing&&hasAudio)startAt(t)}
$('pb').onclick=()=>playing?pause():play();
function peaks100(b){const d=b.getChannelData(0),s=Math.max(1,Math.floor(b.sampleRate/100)),n=Math.ceil(d.length/s),o=new Float32Array(n),st=Math.max(1,s>>4);let mx=0;
 for(let i=0;i<n;i++){let m=0;const e=Math.min(d.length,(i+1)*s);for(let j=i*s;j<e;j+=st){const v=d[j]<0?-d[j]:d[j];if(v>m)m=v}o[i]=m;if(m>mx)mx=m}if(mx)for(let i=0;i<n;i++)o[i]/=mx;return o}
function rebuildPeaks(){const L=SND.filter(c=>c.kind!='sfx');if(!L.length){peaks=demoPeaks();waveVer++;return}const n=600,out=[];let mx=0;
 for(let i=0;i<n;i++){const a=i/n*dur,b=(i+1)/n*dur;let m=0;for(const c of L){if(b<c.start||a>c.start+c.len)continue;const i1=Math.floor((a-c.start+c.in)*100),i2=Math.max(i1+1,Math.floor((b-c.start+c.in)*100));for(let j=Math.max(0,i1);j<i2&&j<c.pk.length;j+=2)if(c.pk[j]>m)m=c.pk[j]}out.push(m);if(m>mx)mx=m}peaks=smooth(out.map(v=>v/(mx||1)));waveVer++}
function recalc(){hasAudio=SND.some(audible);let m=0;SND.forEach(c=>m=Math.max(m,c.start+c.len));P.forEach(p=>{if(p.t1!=null)m=Math.max(m,p.t1)});dur=O.len>0?O.len:(m||25);t=Math.min(t,dur);
 rebuildPeaks();if(dur!==lastDur){if(IO.o==null)$('xe').value=Math.floor(dur*10)/10;lastDur=dur}renderSnd();buildTL();if(playing&&hasAudio)startAt(t)}
async function addAudio(blob,name,kind,start,mid){actx();const b=await ac.decodeAudioData(await blob.arrayBuffer());mid=mid||uid();if(!MEDIA[mid])MEDIA[mid]={blob,name,type:'audio',saved:false};
 const c={id:uid(),name:name.replace(/\.[^.]+$/,''),kind,start,in:0,len:b.duration,vol:1,buf:b,pk:peaks100(b),mid,ci:SND.filter(x=>x.kind=='stem').length};SND.push(c);return c}
function renderSnd(){renderExtSrc();$('stl').innerHTML=SND.length?SND.map(c=>`<div class="srow" data-id="${esc(c.id)}"><span class="dot" data-a="c" style="background:${c.kind=='stem'?stc(c.ci):c.kind=='song'?C.d:C.a}" title="Change color"></span><input type="text" data-a="n" value="${esc(c.name)}"><button data-a="x" aria-label="Remove audio">✕</button><div class="sub"><small>${c.kind}</small><input type="range" data-a="v" min="0" max="2" step="0.05" value="${c.vol}"></div></div>`).join(''):'<p class="hint">No audio yet.</p>'}
$('stl').oninput=e=>{const r=e.target.closest('.srow');if(!r)return;const c=SND.find(x=>x.id==r.dataset.id);if(!c)return;if(e.target.dataset.a=='n'){c.name=e.target.value}else if(e.target.dataset.a=='v')c.vol=+e.target.value};
$('stl').onchange=e=>{if(e.target.dataset.a=='v'&&playing&&hasAudio)startAt(t);buildTL()};
$('stl').onclick=e=>{const r=e.target.closest('.srow');if(!r)return;const c=SND.find(x=>x.id==r.dataset.id),a=e.target.dataset.a;if(!c)return;if(a=='c'){c.ci++;renderSnd()}else if(a=='x'){pushH();graveSnd(c);SND=SND.filter(x=>x!=c);if(selA==c.id)selA=null;recalc()}};
// ---------- midi parse
function parseMidi(buf){const d=new DataView(buf),sz=buf.byteLength;if(sz<14)throw new Error('MIDI file is too short');
 const tag4=o=>String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3));
 if(tag4(0)!=='MThd')throw new Error('Not a valid MIDI file (missing MThd)');
 const hdrLen=d.getUint32(4);if(hdrLen<6||8+hdrLen>sz)throw new Error('Invalid MIDI header length');
 const nt=d.getUint16(10),div=d.getUint16(12);if(div&0x8000)throw new Error('SMPTE MIDI time division is not supported');
 const ppq=div||480,rawTr=[],tempos=[],dec=new TextDecoder('utf-8',{fatal:false});let p=8+hdrLen;
 const readVlq=end=>{let v=0,b,n=0;do{if(p>=end||n++>=4)return null;b=d.getUint8(p++);v=(v<<7)|(b&127)}while(b&128);return v};
 for(let i=0;i<nt&&p+8<=sz;i++){const id=tag4(p);p+=4;const len=d.getUint32(p);p+=4;const end=Math.min(sz,p+len);
  if(id!=='MTrk'){p=end;i--;continue}
  let tick=0,rs=0,on={},notes=[],name='';
  while(p<end){const dl=readVlq(end);if(dl==null)break;tick+=dl;if(p>=end)break;
   let s=d.getUint8(p);if(s<128){if(!rs)break;s=rs}else p++;
   if(s===0xff){if(p>=end)break;const ty=d.getUint8(p++),l=readVlq(end);if(l==null||p+l>end)break;
    if(ty===0x51&&l===3){const uspq=(d.getUint8(p)<<16)|(d.getUint8(p+1)<<8)|d.getUint8(p+2);if(uspq>0)tempos.push({tick,uspq})}
    else if(ty===0x03)name=dec.decode(new Uint8Array(buf,p,l));
    p+=l;rs=0}
   else if(s===0xf0||s===0xf7){const l=readVlq(end);if(l==null||p+l>end)break;p+=l;rs=0}
   else if(s>=0xf8){/* realtime event, ignore without clearing running status */}
   else if(s>=0xf1&&s<=0xf6){const skip=s===0xf2?2:(s===0xf1||s===0xf3)?1:0;p=Math.min(end,p+skip);rs=0}
   else{rs=s;const ty=s>>4,ch=s&15;if(p>=end)break;const a=d.getUint8(p++);let v=0;
    if(ty!==12&&ty!==13){if(p>=end)break;v=d.getUint8(p++)}
    const key=ch+':'+a;
    if(ty===9&&v>0){if(!on[key])on[key]=[];on[key].push(tick)}
    else if(ty===8||(ty===9&&v===0)){const q=on[key];if(q&&q.length){const st=q.shift();notes.push({st,len:Math.max(1,tick-st),p:a})}}}}
  p=end;if(notes.length)rawTr.push({name:name||'Track '+(rawTr.length+1),notes})}
 tempos.sort((a,b)=>a.tick-b.tick);const tm=[];for(const x of tempos){const l=tm[tm.length-1];if(l&&l.tick===x.tick)l.uspq=x.uspq;else tm.push(x)}
 const bpm=tm.length?Math.round(6e7/tm[0].uspq):0,varTempo=tm.length>1;let tr;
 if(!varTempo)tr=rawTr.map(T=>({name:T.name,notes:T.notes.map(n=>({b:n.st/ppq,l:Math.max(.06,n.len/ppq),p:n.p})),secs:false}));
 else{const segs=[];let curT=0,curSec=0,curU=tm[0].tick===0?tm[0].uspq:500000;
  for(const e of tm){if(e.tick>curT){segs.push({t0:curT,s0:curSec,u:curU});curSec+=(e.tick-curT)*curU/(ppq*1e6);curT=e.tick}curU=e.uspq}
  segs.push({t0:curT,s0:curSec,u:curU});
  const t2s=tk=>{let sg=segs[0];for(let j=1;j<segs.length;j++){if(segs[j].t0<=tk)sg=segs[j];else break}return sg.s0+(tk-sg.t0)*sg.u/(ppq*1e6)};
  tr=rawTr.map(T=>({name:T.name,notes:T.notes.map(n=>{const b=t2s(n.st),e=t2s(n.st+n.len);return{b,l:Math.max(.03,e-b),p:n.p}}),secs:true}))}
 return{tr,bpm}}
// ---------- loaders
let mt_;function msg(s){const el=$('st');el.textContent=s;el.classList.add('show');clearTimeout(mt_);mt_=setTimeout(()=>el.classList.remove('show'),3800)}
function fitDraw(x,s,sw,sh,a,b,w,h,cover){const k=cover?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;x.drawImage(s,a+(w-dw)/2,b+(h-dh)/2,dw,dh)}
const files=e=>{const f=[...e.target.files];e.target.value='';$('upm').hidden=true;return f};
async function loadSong(e){const f=files(e)[0];if(!f)return;msg('Reading song…');
 try{pause();const before=snapAll(),prev=SND.filter(c=>c.kind=='song'),c=await addAudio(f,f.name,'song',0);prev.forEach(graveSnd);graveSnd(c);SND=SND.filter(x=>x.kind!='song'||x===c);H.push(before);if(H.length>80)H.shift();HR=[];updUR();t=0;if(O.title==='LOVE BLUR'){O.title=c.name.toUpperCase();$('x_t').value=O.title}recalc();msg('Song loaded ✓');play()}catch(err){msg('Could not read the song: '+(err.message||err))}}
async function loadStems(e){const fl=files(e);if(!fl.length)return;msg('Reading stems…');const before=snapAll();let ok=0;
 for(const f of fl){try{const c=await addAudio(f,f.name,'stem',0);graveSnd(c);ok++}catch(err){msg('Could not read '+f.name)}}if(ok){H.push(before);if(H.length>80)H.shift();HR=[];updUR();recalc();msg(`${ok} stem${ok==1?'':'s'} added ✓`)}}
async function loadSfx(e){const fl=files(e);if(!fl.length)return;msg('Reading sound…');const before=snapAll();let ok=0;
 for(const f of fl){try{const c=await addAudio(f,f.name,'sfx',t);graveSnd(c);selA=c.id;sel=-1;ok++}catch(err){msg('Could not read '+f.name)}}if(ok){H.push(before);if(H.length>80)H.shift();HR=[];updUR();recalc();syncSel();msg('Sound added at the playhead ✓')}}
function wireVideo(V){if(!ac||V.node)return;try{V.node=ac.createMediaElementSource(V.el);V.g=ac.createGain();V.node.connect(V.g);V.g.connect(an)}catch(_){}}
function mkVideo(mid,blob,preloadMode){return new Promise(res=>{actx();revokeUrl(mid);const el=document.createElement('video'),url=URL.createObjectURL(blob);OBJURLS[mid]=url;el.src=url;el.preload=preloadMode||'metadata';el.playsInline=true;
 el.onloadedmetadata=()=>{if(OBJURLS[mid]!==url){try{el.pause();el.removeAttribute('src');el.load()}catch(_){}res(null);return}const V={el,dur:el.duration,w:el.videoWidth,h:el.videoHeight,node:null,g:null};VIDS[mid]=V;wireVideo(V);try{el.currentTime=.001}catch(_){}res(V)};
 el.onerror=()=>{if(OBJURLS[mid]!==url){res(null);return}revokeUrl(mid);msg('This video format is not supported by your browser. Try an MP4 (H.264) file.');res(null)}})}
function mkImage(mid,blob){return new Promise(res=>{revokeUrl(mid);const im=new Image(),url=URL.createObjectURL(blob);OBJURLS[mid]=url;im.onload=()=>{if(OBJURLS[mid]!==url){res(null);return}IMGS[mid]=im;res(im)};im.onerror=()=>{if(OBJURLS[mid]!==url){res(null);return}revokeUrl(mid);res(null)};im.src=url})}
async function loadVideo(e){const fl=files(e);if(!fl.length)return;msg('Reading video…');const before=snapAll();let added=0;
 for(const f of fl){const mid=uid();MEDIA[mid]={blob:f,name:f.name,type:'video',saved:false};const V=await mkVideo(mid,f);if(!V||!Number.isFinite(V.dur)||V.dur<=0||!V.w||!V.h){if(V){msg('Could not read video duration or size for '+f.name);disposeVideo(mid)}delete MEDIA[mid];continue}
  const ar=V.h/V.w;let w=SW*.8,h=w*ar;if(h>SH*.8){h=SH*.8;w=h/ar}
  const st=Math.round(t*10)/10;P.unshift({...mk('video',1,1,'',0,0),mid,t0:st,t1:st+V.dur,w,h,x:(SW-w)/2,y:(SH-h)/2});sel=0;selA=null;added++}
 if(added){H.push(before);if(H.length>80)H.shift();HR=[];updUR();dirty=true;recalc();list();msg('Video added at the playhead (placed at the back) ✓')}}
async function loadImage(e){const fl=files(e);if(!fl.length)return;msg('Reading image…');const before=snapAll();let added=0;
 for(const f of fl){const mid=uid();MEDIA[mid]={blob:f,name:f.name,type:'image',saved:false};const im=await mkImage(mid,f);if(!im){delete MEDIA[mid];msg('Could not read '+f.name);continue}
  const ar=im.height/im.width;let w=Math.min(SW*.5,im.width),h=w*ar;if(h>SH*.5){h=SH*.5;w=h/ar}
  const st=Math.round(t*10)/10;P.push({...mk('image',1,1,'',0,1),mid,t0:st,t1:st+5,w,h,x:(SW-w)/2,y:(SH-h)/2});sel=P.length-1;selA=null;added++}
 if(added){H.push(before);if(H.length>80)H.shift();HR=[];updUR();dirty=true;recalc();list();msg('Image added at the playhead ✓ (5 s — drag its edges in the timeline to change)')}}
function applyMidi(ab,keepSrc){const r=parseMidi(ab),keep=MT.filter(m=>m.ext);MT=r.tr.map(T=>({name:T.name,notes:T.notes,min:Math.min(...T.notes.map(n=>n.p)),max:Math.max(...T.notes.map(n=>n.p)),loop:0,secs:!!T.secs}));
 if(!MT.length)throw new Error('no notes found');MT=MT.concat(keep);if(r.bpm){O.bpm=r.bpm;O.bpmT=r.bpm+' BPM';$('x_b').value=O.bpmT;$('bp').value=r.bpm}
 if(!keepSrc){let k=0;P.forEach(p=>{if(p.type=='mid')p.src=Math.min(k++,MT.length-1)})}return r}
async function loadMidi(e){const f=files(e)[0];if(!f)return;try{const ab=await f.arrayBuffer(),r=applyMidi(ab);MIDmid=uid();MEDIA[MIDmid]={blob:f,name:f.name,type:'midi',saved:false};list();msg(`MIDI loaded ✓ ${MT.length} track${MT.length==1?'':'s'}${r.bpm?' · '+r.bpm+' BPM':''}`)}catch(err){msg('MIDI error: '+(err.message||err))}}
async function loadCover(e){const f=files(e)[0];if(!f)return;const old=COVmid;COVmid=uid();MEDIA[COVmid]={blob:f,name:f.name,type:'image',saved:false};const im=await mkImage(COVmid,f);if(!im){delete MEDIA[COVmid];COVmid=old;msg('Could not read cover image.');return}IM=im;if(old&&old!==COVmid&&!P.some(p=>p.mid===old)){disposeImage(old);delete MEDIA[old]}msg('Cover added ✓')}
const UP={song:loadSong,stems:loadStems,sfx:loadSfx,video:loadVideo,image:loadImage,midi:loadMidi,cover:loadCover};
document.querySelectorAll('input[data-up]').forEach(i=>i.onchange=e=>UP[i.dataset.up](e));
// ---------- timeline
let PVQ=0,PVA=innerWidth<=800?640:900,PVT=0,PVN=0,PXS=60,selA=null,TD=null,TS=false,LW=innerWidth<=800?96:148,PR={width:1,height:1,left:0,top:0},FR=0;const COLL=[true,false,false,false],COARSE=matchMedia('(pointer:coarse)').matches,PVW=()=>PVQ>0?PVQ:Math.round(PVA);
document.documentElement.style.setProperty('--lw',LW+'px');
addEventListener('resize',()=>{const n=innerWidth<=800?96:148;if(n!==LW){LW=n;document.documentElement.style.setProperty('--lw',n+'px');buildTL()}});
let TOOL='v',SNAPT=true,HAND=null,MQ=null,REV=0,LOOPIO=false,LPR=null,LASTAREA='canvas',CBI=null;
const MK=[],IO={i:null,o:null},TCF=30,MINL=.1;
const GROUPS=[['ELEMENTS','#7d2ae8'],['VIDEO','#e8742a'],['IMAGE','#1aa37a'],['SOUND','#2d7be8']];
const grpOf=p=>p.type=='video'?1:p.type=='image'?2:0;
const pad2=n=>String(n).padStart(2,'0');
function tcs(v){v=Math.max(0,v||0);return Math.floor(v/60)+':'+pad2(Math.floor(v)%60)+':'+pad2(Math.floor(v*TCF+1e-6)%TCF)}
function parseTime(s){s=String(s).trim();if(!s)return null;if(s.includes(':')){const p=s.split(':').map(Number);if(p.some(isNaN))return null;if(p.length==2)return p[0]*60+p[1];if(p.length==3)return p[0]*60+p[1]+p[2]/TCF;if(p.length==4)return p[0]*3600+p[1]*60+p[2]+p[3]/TCF;return null}const n=parseFloat(s);return isNaN(n)?null:n}
// ----- items
function rowsTL(){const R=[[],[],[],[]];
 P.forEach((p,i)=>R[grpOf(p)].push({k:'p'+i,kind:'p',ref:p,i,label:p.type=='text'?'\u201c'+String(p.txt).slice(0,20)+'\u201d':(p.type=='video'||p.type=='image')?(MEDIA[p.mid]?MEDIA[p.mid].name:TN[p.type]):p.type=='sticker'?(STK[p.sid]?STK[p.sid].n:'Sticker'):(p.label||TN[p.type])}));
 SND.forEach(c=>R[3].push({k:'s'+c.id,kind:'s',ref:c,label:c.name+(c.kind=='stem'?' (stem)':c.kind=='sfx'?' (fx)':'')}));return R}
const cs_=r=>r.kind=='s'?r.ref.start:r.ref.t0;
const ce_=r=>r.kind=='s'?r.ref.start+r.ref.len:(r.ref.t1==null?dur:r.ref.t1);
const isVid=r=>r.kind=='p'&&r.ref.type=='video';
const hasMedia=r=>r.kind=='s'||isVid(r);
const mdur=r=>r.kind=='s'?r.ref.buf.duration:(VIDS[r.ref.mid]?VIDS[r.ref.mid].dur:1e9);
const cin=r=>r.kind=='s'?r.ref.in:(isVid(r)?r.ref.vin:0);
function setClip(ref,kind,t0,t1,in0){const origT0=t0;t0=Math.max(0,t0);const len=Math.max(MINL,t1-origT0);t1=t0+len;if(kind=='s'){ref.start=t0;ref.len=len;if(in0!=null)ref.in=Math.max(0,in0)}else{ref.t0=t0;ref.t1=t1;if(in0!=null&&ref.type=='video')ref.vin=Math.max(0,in0)}}
const rowFor=k=>rowsTL().flat().find(x=>x.k==k);
// ----- selection (panels and sound clips, several at once)
const valid=x=>P.includes(x)||SND.includes(x);
function selItems(){const o=new Set(XS),p=P[sel];if(p)o.add(p);const c=selA&&SND.find(x=>x.id==selA);if(c)o.add(c);return[...o].filter(valid)}
function setPrimary(it){if(!it){sel=-1;selA=null;return}if(P.includes(it)){sel=P.indexOf(it);selA=null}else{selA=it.id;sel=-1}}
function selectRow(r){XS.clear();setPrimary(r.ref);syncSel()}
function toggleItem(it){if(!XS.size)selItems().forEach(x=>XS.add(x));if(XS.has(it)){XS.delete(it);const rest=[...XS];setPrimary(rest.length?rest[rest.length-1]:null)}else{XS.add(it);setPrimary(it)}syncSel()}
function selectedRows(){const S_=new Set(selItems());return rowsTL().flat().filter(r=>S_.has(r.ref))}
function selectAll(){XS.clear();P.forEach(p=>{if(!p.lock)XS.add(p)});SND.forEach(c=>{if(!c.lock)XS.add(c)});const l=[...XS];setPrimary(l.length?l[l.length-1]:null);syncSel()}
function syncSel(){const pr=P[sel]||(selA&&SND.find(c=>c.id==selA))||null;if(pr!==LPR){if(!pr||!XS.has(pr))XS.clear();LPR=pr}
 for(const q of[...XS])if(!valid(q))XS.delete(q);
 const ps=selPanels(),n=selItems().length;$('ft').hidden=IMM||ps.length!==1||n!==1;
 document.querySelectorAll('#pl2 .pr').forEach(e=>e.classList.toggle('sel',ps.includes(P[+e.dataset.i])));tlSel();if(typeof arUpd=='function')arUpd();propsUpd()}
// ----- build
function buildTL(){const inn=$('tlin');if(!inn)return;const R=rowsTL(),SS=new Set(selItems()),W=LW+Math.max(dur,1)*PXS+80,step=PXS>=100?1:PXS>=50?2:PXS>=25?5:PXS>=12?10:30;
 let h=`<div class="ruler" id="ruler" style="width:${W}px">`;
 if(IO.i!=null||IO.o!=null){const a=IO.i==null?0:IO.i,b=IO.o==null?dur:IO.o;h+=`<i class="wa" style="left:${LW+a*PXS}px;width:${Math.max(2,(b-a)*PXS)}px"></i>`}
 for(let s=0;s<=dur;s+=step)h+=`<span style="left:${LW+s*PXS}px">${fmt(s)}</span>`;
 MK.forEach((m,i)=>h+=`<b class="mkr" data-i="${i}" title="${esc(m.name)} (Alt+click to delete)" style="left:${LW+m.t*PXS}px">\u2691</b>`);
 if(IO.i!=null)h+=`<b class="ioi" style="left:${LW+IO.i*PXS}px">[</b>`;if(IO.o!=null)h+=`<b class="ioo" style="left:${LW+IO.o*PXS}px">]</b>`;h+='</div>';
 R.forEach((rs,gi)=>{const col=GROUPS[gi][1],co=COLL[gi]&&rs.length>0;
  h+=`<div class="grp" data-g="${gi}" style="--c:${col}"><b>${rs.length?(co?'\u25b8 ':'\u25be '):''}${GROUPS[gi][0]} <i>${rs.length||''}</i></b></div>`;
  if(!rs.length){h+=`<div class="lane"><div class="lbl" style="color:#aaa">empty</div></div>`;return}
  if(co){const a0=Math.min(...rs.map(r=>cs_(r))),b0=Math.max(...rs.map(r=>ce_(r)));h+=`<div class="lane"><div class="lbl">${rs.length} item${rs.length>1?'s':''}</div><div class="clip sumclip" data-g="${gi}" style="--c:${col};left:${LW+a0*PXS}px;width:${Math.max(6,(b0-a0)*PXS)}px"><span>Tap to expand</span></div></div>`;return}
  rs.forEach(r=>{const ref=r.ref,off=r.kind=='p'&&!ref.on,s0=cs_(r),e0=ce_(r),ctl=r.kind=='p'?`<b data-a="eye" class="${ref.on?'':'off'}" title="Show / hide">\ud83d\udc41</b>${isVid(r)?`<b data-a="mute" class="${ref.mute?'on':''}" title="Mute">\ud83d\udd07</b>`:''}`:`<b data-a="mute" class="${ref.mute?'on':''}" title="Mute">\ud83d\udd07</b>`;
   h+=`<div class="lane"><div class="lbl" data-k="${r.k}" title="${esc(r.label)}"><span class="ln">${esc(r.label)}</span><span class="lc">${ctl}<b data-a="lock" class="${ref.lock?'on':''}" title="Lock">\ud83d\udd12</b></span></div><div class="clip${SS.has(ref)?' sel':''}${off?' off':''}${ref.lock?' lk':''}${(r.kind=='s'||isVid(r))&&ref.mute?' mt':''}" data-k="${r.k}" style="--c:${col};left:${LW+s0*PXS}px;width:${Math.max(6,(e0-s0)*PXS)}px"><i class="h l"></i>${r.kind=='s'?'<canvas class="wf"></canvas>':''}${ref.fi>0?`<u class="fl" style="width:${Math.min(ref.fi,e0-s0)*PXS}px"></u>`:''}${ref.fo>0?`<u class="fr" style="width:${Math.min(ref.fo,e0-s0)*PXS}px"></u>`:''}<span>${esc(r.label)}</span><i class="h r"></i></div></div>`})});
 h+='<div id="rz" hidden></div><div id="tph"></div>';inn.style.width=W+'px';inn.innerHTML=h;
 inn.querySelectorAll('.clip[data-k]').forEach(el=>{const r=R.flat().find(x=>x.k==el.dataset.k);if(r&&r.kind=='s')drawWf(el.querySelector('canvas'),r.ref)})}
function drawWf(cv,c){const w=Math.min(4000,Math.max(8,Math.round((c.len)*PXS))),h=22;cv.width=w;cv.height=h;const x=cv.getContext('2d');x.fillStyle='#fff';
 for(let i=0;i<w;i+=2){const a=c.in+i/w*c.len,b=c.in+(i+2)/w*c.len;let m=0;for(let j=Math.floor(a*100);j<Math.max(Math.floor(a*100)+1,Math.floor(b*100))&&j<c.pk.length;j++)if(c.pk[j]>m)m=c.pk[j];const v=Math.max(1,m*h*.9);x.fillRect(i,(h-v)/2,1.5,v)}}
function posClips(){const M={};rowsTL().flat().forEach(r=>M[r.k]=r);document.querySelectorAll('#tlin .clip[data-k]').forEach(el=>{const r=M[el.dataset.k];if(r){el.style.left=LW+cs_(r)*PXS+'px';el.style.width=Math.max(6,(ce_(r)-cs_(r))*PXS)+'px'}})}
function tlSel(){const SS=new Set(selItems()),M={};rowsTL().flat().forEach(r=>M[r.k]=r);document.querySelectorAll('#tlin .clip[data-k]').forEach(el=>{const r=M[el.dataset.k];el.classList.toggle('sel',!!r&&SS.has(r.ref))})}
// ----- snapping
const pxT=e=>(e.clientX-$('tlin').getBoundingClientRect().left-LW)/PXS;
const tAt=e=>Math.max(0,Math.min(dur,pxT(e)));
function snapTimes(excl){const c=[0,t,dur];MK.forEach(m=>c.push(m.t));if(IO.i!=null)c.push(IO.i);if(IO.o!=null)c.push(IO.o);rowsTL().flat().forEach(x=>{if(excl&&excl.has(x.ref))return;c.push(cs_(x),ce_(x))});return c}
function snapTo(v,cs,th){let b=null,bd=th;for(const c of cs){const d=Math.abs(c-v);if(d<bd){bd=d;b=c}}return b}
// ----- editing primitives
function cutRow(x,tc){const ref=x.ref;if(x.kind=='p'){const q=JSON.parse(JSON.stringify(ref));q.t0=tc;q.t1=ref.t1;if(ref.type=='video')q.vin=ref.vin+(tc-ref.t0);q.fi=0;ref.t1=tc;ref.fo=0;P.splice(P.indexOf(ref)+1,0,q);return q}
 const c2={...ref,id:uid(),start:tc,in:ref.in+(tc-ref.start),len:ref.start+ref.len-tc,fi:0};ref.len=tc-ref.start;ref.fo=0;SND.push(c2);return c2}
function cutAt(rows,tc){const tg=rows.filter(x=>!x.ref.lock&&tc>cs_(x)+.05&&tc<ce_(x)-.05);if(!tg.length)return 0;pushH();tg.forEach(x=>cutRow(x,tc));dirty=true;recalc();list();syncSel();return tg.length}
function splitSel(all){const rows=selectedRows(),base=(rows.length&&!all)?rows:rowsTL().flat();if(!cutAt(base,t))msg(rows.length&&!all?'Move the playhead inside a selected clip first.':'No clip under the playhead.')}
function razor(e,r){let tc=pxT(e);if(SNAPT!==e.altKey){const s=snapTo(tc,snapTimes(null),7/PXS);if(s!=null)tc=s}
 const base=e.shiftKey?rowsTL().flat():[r];if(!cutAt(base,tc))msg(r.ref.lock?'This clip is locked.':'Click inside a clip to cut it.')}
const grpKeyOf=x=>x.kind==='s'?'s:'+x.ref.kind:'p:'+grpOf(x.ref);
function delSel(ripple){const rows=selectedRows().filter(r=>!r.ref.lock);if(!rows.length){msg(selItems().length?'The selected clips are locked.':'Select a clip first.');return}pushH();
 const byGrp={};for(const r of rows){const gk=grpKeyOf(r);(byGrp[gk]=byGrp[gk]||[]).push([cs_(r),ce_(r)]);if(r.kind=='s')graveSnd(r.ref)}
 for(const r of rows){if(r.kind=='p'){const i=P.indexOf(r.ref);if(i>=0)P.splice(i,1)}else SND=SND.filter(c=>c!==r.ref)}
 pauseUnusedVideos();
 if(ripple){for(const[gk,raw]of Object.entries(byGrp)){const spans=mergeSpans(raw).sort((a,b)=>b[0]-a[0]);
  for(const[a,b]of spans){const rem=rowsTL().flat().filter(x=>grpKeyOf(x)===gk);
   const floorT=rem.reduce((mx,x)=>(cs_(x)<b-1e-6&&ce_(x)>a+1e-6)?Math.max(mx,ce_(x)):mx,a),effL=Math.max(0,b-floorT);if(effL<=1e-6)continue;
   rem.forEach(x=>{if(x.ref.lock||(x.kind=='p'&&x.ref.t1==null))return;if(cs_(x)>=b-1e-6){const ns=Math.max(0,cs_(x)-effL),ln=ce_(x)-cs_(x);setClip(x.ref,x.kind,ns,ns+ln)}})}}}
 XS.clear();sel=-1;selA=null;dirty=true;recalc();list();syncSel()}
function selectForward(r){const s0=cs_(r);XS.clear();rowsTL().flat().forEach(x=>{if(!x.ref.lock&&cs_(x)>=s0-1e-6)XS.add(x.ref)});setPrimary(r.ref);syncSel()}
function nudgeClips(df){const rows=selectedRows().filter(r=>!r.ref.lock);if(!rows.length)return;pushH();const d=df/TCF,mn=Math.min(...rows.map(cs_)),dd=Math.max(d,-mn);rows.forEach(r=>{if(r.kind=='p'&&r.ref.t1==null)r.ref.t0=Math.max(0,Math.min(Math.max(0,dur-MINL),r.ref.t0+dd));else setClip(r.ref,r.kind,cs_(r)+dd,ce_(r)+dd)});dirty=true;recalc();syncSel()}
function copySel(){const it=selItems();if(!it.length){msg('Nothing selected.');return}CBI=it.map(x=>P.includes(x)?{k:'p',d:JSON.parse(JSON.stringify(x)),s:x.t0}:{k:'s',d:{...x},s:x.start});msg(it.length+' clip'+(it.length>1?'s':'')+' copied')}
function pasteSel(){if(!CBI)return;pushH();const base=Math.min(...CBI.map(c=>c.s)),off=t-base,nw=[];
 for(const c of CBI){if(c.k=='p'){const q=JSON.parse(JSON.stringify(c.d));q.t0=Math.max(0,c.d.t0+off);if(q.t1!=null)q.t1=q.t0+(c.d.t1-c.d.t0);q.x+=30;q.y+=30;q.lock=false;P.push(q);nw.push(q)}else{const q={...c.d,id:uid(),start:Math.max(0,c.d.start+off),lock:false};SND.push(q);nw.push(q)}}
 XS.clear();nw.forEach(x=>XS.add(x));setPrimary(nw[nw.length-1]);dirty=true;recalc();list();syncSel()}
function dupSel(){const it=selItems();if(!it.length)return;pushH();const nw=it.map(x=>{if(P.includes(x)){const q=JSON.parse(JSON.stringify(x));q.x+=30;q.y+=30;q.lock=false;P.push(q);return q}const q={...x,id:uid(),start:x.start+x.len,lock:false};SND.push(q);return q});XS.clear();nw.forEach(x=>XS.add(x));setPrimary(nw[nw.length-1]);dirty=true;recalc();list();syncSel()}
// ----- markers, in/out, navigation
function addMarker(){if(MK.some(m=>Math.abs(m.t-t)<.01))return;const mx=MK.reduce((m,x)=>{const k=/^Marker (\d+)$/.exec(x.name||'');return k?Math.max(m,+k[1]):m},0);MK.push({t,name:'Marker '+(mx+1)});MK.sort((a,b)=>a.t-b.t);dirty=true;buildTL()}
const nextMk=()=>{const m=MK.find(m=>m.t>t+1e-3);if(m)setT(m.t)};const prevMk=()=>{const l=MK.filter(m=>m.t<t-1e-3);if(l.length)setT(l[l.length-1].t)};
function ioSync(){$('xs').value=(IO.i==null?0:IO.i).toFixed(2);$('xe').value=(IO.o==null?dur:IO.o).toFixed(2);dirty=true;buildTL()}
function setIn(){IO.i=t;if(IO.o!=null&&IO.o<=t)IO.o=null;ioSync()}
function setOut(){IO.o=t;if(IO.i!=null&&IO.i>=t)IO.i=null;ioSync()}
function clearIO(){IO.i=IO.o=null;ioSync()}
function markSel(){const rows=selectedRows();if(!rows.length)return;IO.i=Math.min(...rows.map(cs_));IO.o=Math.max(...rows.map(ce_));ioSync()}
function editPts(){const a=new Set([0,+dur.toFixed(4)]);rowsTL().flat().forEach(x=>{a.add(+cs_(x).toFixed(4));a.add(+ce_(x).toFixed(4))});MK.forEach(m=>a.add(m.t));return[...a].sort((x,y)=>x-y)}
const nextEdit=()=>{const e=editPts().find(v=>v>t+1e-3);setT(e==null?dur:e)};const prevEdit=()=>{const l=editPts().filter(v=>v<t-1e-3);setT(l.length?l[l.length-1]:0)};
function selAtPlayhead(){XS.clear();const rows=rowsTL().flat().filter(x=>!x.ref.lock&&t>=cs_(x)&&t<ce_(x));rows.forEach(x=>XS.add(x.ref));setPrimary(rows.length?rows[rows.length-1].ref:null);syncSel()}
// ----- zoom / tools
function zoomAt(f,clientX){const sc=$('tls'),rc=$('tlin').getBoundingClientRect(),tt=clientX==null?t:(clientX-rc.left-LW)/PXS,old=PXS;PXS=Math.max(4,Math.min(400,PXS*f));$('tz').value=Math.min(240,PXS);buildTL();const ref=clientX==null?(LW+tt*old-sc.scrollLeft):(clientX-sc.getBoundingClientRect().left);sc.scrollLeft=Math.max(0,LW+tt*PXS-ref)}
function fitAll(){const avail=$('tls').clientWidth||$('tlw').clientWidth||innerWidth;PXS=Math.max(4,Math.min(400,(avail-LW-60)/Math.max(.5,dur)));$('tz').value=Math.max(8,Math.min(240,PXS));buildTL();$('tls').scrollLeft=0}
function fitSel(){const rows=selectedRows();if(!rows.length){fitAll();return}const a=Math.min(...rows.map(cs_)),b=Math.max(...rows.map(ce_));PXS=Math.max(4,Math.min(400,($('tls').clientWidth-LW-60)/Math.max(.3,b-a)));$('tz').value=Math.min(240,PXS);buildTL();$('tls').scrollLeft=Math.max(0,a*PXS)}
function setTool(k){TOOL=k;if(!['v','c'].includes(k)&&$('tlpro')&&$('tlpro').hidden){$('tlpro').hidden=false;$('tlmore').classList.add('on')}document.querySelectorAll('#tbar [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool==k));$('tlin').className='tool-'+k}
function toggleSnap(){SNAPT=!SNAPT;$('tsn').classList.toggle('on',SNAPT);msg('Snapping '+(SNAPT?'on':'off'))}
function jumpFrames(n){setT(t+n/TCF)}
function rev(){if(playing)pause();REV=REV>-1?-1:REV==-1?-2:-4;$('pb').textContent='\u25c0'}
function stopRev(){REV=0;if(!playing)$('pb').textContent='\u25b6'}
// ----- clip properties bar
function propsUpd(){const el=$('cp');if(!el)return;const it=selItems();if(it.length!==1){el.hidden=true;return}const r=rowsTL().flat().find(x=>x.ref===it[0]);if(!r){el.hidden=true;return}
 const ref=r.ref,s=cs_(r),e=ce_(r),snd=r.kind=='s',vid=isVid(r);el.hidden=false;$('cpn').textContent=r.label;$('cps').value=s.toFixed(2);$('cpl').value=(e-s).toFixed(2);$('cpi').value=(ref.fi||0).toFixed(1);$('cpo').value=(ref.fo||0).toFixed(1);$('cpvw').hidden=!(snd||vid);if(snd||vid)$('cpv').value=ref.vol==null?1:ref.vol}
function cpApply(w){const it=selItems();if(it.length!==1)return;const r=rowsTL().flat().find(x=>x.ref===it[0]);if(!r)return;if(r.ref.lock){msg('This clip is locked.');propsUpd();return}pushH();const ref=r.ref,s=cs_(r),e=ce_(r),len=e-s;
 if(w==='s'){const ns=Math.max(0,+$('cps').value||0);setClip(ref,r.kind,ns,ns+len)}
 else if(w==='l'){let nl=Math.max(MINL,+$('cpl').value||len);if(hasMedia(r))nl=Math.min(nl,mdur(r)-cin(r));setClip(ref,r.kind,s,s+nl)}
 else if(w==='i')ref.fi=Math.max(0,Math.min(len,+$('cpi').value||0));else if(w==='o')ref.fo=Math.max(0,Math.min(len,+$('cpo').value||0));
 else if(w==='v'){const v=parseFloat($('cpv').value);if(Number.isFinite(v))ref.vol=Math.max(0,Math.min(2,v))}
 dirty=true;recalc();list();syncSel()}
[['cps','s'],['cpl','l'],['cpi','i'],['cpo','o'],['cpv','v']].forEach(([id,w])=>$(id).onchange=()=>cpApply(w));
// ----- pointer interaction
const cap=e=>{try{$('tlin').setPointerCapture(e.pointerId)}catch(_){}};
function lcClick(b){const r=rowFor(b.closest('.lbl').dataset.k);if(!r)return;pushH();const a=b.dataset.a,ref=r.ref;if(a==='eye')ref.on=!ref.on;else if(a==='mute'){ref.mute=!ref.mute;if(playing&&hasAudio)startAt(t)}else if(a==='lock')ref.lock=!ref.lock;dirty=true;buildTL();list();syncSel()}
$('tlin').onpointerdown=e=>{LASTAREA='timeline';hideCM();if(e.button===2)return;
 const lc=e.target.closest('.lc b');if(lc){lcClick(lc);return}
 const gh=e.target.closest('.grp');if(gh){COLL[+gh.dataset.g]=!COLL[+gh.dataset.g];buildTL();return}
 const sm=e.target.closest('.sumclip');if(sm){COLL[+sm.dataset.g]=false;buildTL();return}
 const mk_=e.target.closest('.mkr');if(mk_){const i=+mk_.dataset.i;if(e.altKey){MK.splice(i,1);dirty=true;buildTL()}else setT(MK[i].t);return}
 if(e.target.closest('.ruler')){TS=true;cap(e);setT(tAt(e));return}
 if(TOOL==='h'){HAND={x:e.clientX,y:e.clientY,sl:$('tls').scrollLeft,st:$('tls').scrollTop};cap(e);return}
 if(TOOL==='z'){zoomAt(e.altKey?1/1.6:1.6,e.clientX);return}
 const el=e.target.closest('.clip[data-k]');
 if(!el){const lane=e.target.closest('.lane');if(lane&&!e.target.closest('.lbl')){MQ={x0:e.clientX,y0:e.clientY,add:e.shiftKey||e.ctrlKey||e.metaKey,moved:false,el:null};cap(e)}return}
 const r=rowFor(el.dataset.k);if(!r)return;
 if(TOOL==='c'){razor(e,r);return}
 if(e.shiftKey||e.ctrlKey||e.metaKey){toggleItem(r.ref);return}
 if(!selItems().includes(r.ref)){XS.clear();setPrimary(r.ref);syncSel()}
 if(TOOL==='a')selectForward(r);
 if(r.ref.lock){msg('This clip is locked. Unlock it with the \ud83d\udd12 button.');return}
 const rc=el.getBoundingClientRect(),xx=e.clientX-rc.left,hz=COARSE?16:9;let mode=TOOL==='y'?'slip':TOOL==='a'?'m':(xx<hz?'l':xx>rc.width-hz?'r':'m');
 if(mode==='slip'&&!hasMedia(r)){msg('Slip works on video and audio clips.');return}
 const grp=(mode==='m')?selectedRows().filter(x=>!x.ref.lock):[r],dr=new Set(grp.map(x=>x.ref)),gk=grpKeyOf(r);
 TD={mode,tool:TOOL,x0:e.clientX,pushed:false,grpKey:gk,rows:grp.map(x=>({r:x,t0:cs_(x),t1:ce_(x),in:cin(x)})),
  others:(TOOL==='b'&&mode!=='m')?rowsTL().flat().filter(x=>!dr.has(x.ref)&&grpKeyOf(x)===gk&&!x.ref.lock&&!(x.kind=='p'&&x.ref.t1==null)).map(x=>({ref:x.ref,kind:x.kind,t0:cs_(x),t1:ce_(x)})):[],
  sameGrpFixed:(TOOL==='b'&&mode!=='m')?rowsTL().flat().filter(x=>!dr.has(x.ref)&&grpKeyOf(x)===gk).map(x=>({ref:x.ref,t0:cs_(x),t1:ce_(x)})):[]};cap(e)};
function doDrag(dt,e){const T=TD,snapOn=SNAPT!==e.altKey,th=7/PXS,cs=snapOn?snapTimes(new Set(T.rows.map(q=>q.r.ref))):[];
 if(!T.pushed){pushH();T.pushed=true;if(T.mode==='l'||T.mode==='r')T.rows.forEach(q=>{if(q.r.kind=='p'&&q.r.ref.t1==null)q.r.ref.t1=q.t1})}
 const it=T.rows[0],ref=it.r.ref,kind=it.r.kind,media=hasMedia(it.r),sn=v=>{if(!snapOn)return v;const s=snapTo(v,cs,th);return s==null?v:s};
 const shiftOthers=(from,sh)=>{const mv=T.others.filter(o=>o.t0>=from-1e-6),mvRefs=new Set(mv.map(m=>m.ref));if(sh<0&&mv.length){for(const o of mv){let lim=0;for(const b of T.sameGrpFixed){if(!mvRefs.has(b.ref)&&b.t1<=o.t0+1e-6)lim=Math.max(lim,b.t1)}sh=Math.max(sh,lim-o.t0)}}for(const o of mv)setClip(o.ref,o.kind,Math.max(0,o.t0+sh),Math.max(MINL,o.t1+sh));return sh};
 if(T.mode==='m'){let best=dt,bd=th;if(snapOn)for(const q of T.rows)for(const v of[q.t0+dt,q.t1+dt]){const s=snapTo(v,cs,th);if(s!=null&&Math.abs(s-v)<bd){bd=Math.abs(s-v);best=dt+(s-v)}}
  const d=Math.max(best,-Math.min(...T.rows.map(q=>q.t0)));T.rows.forEach(q=>{if(q.r.kind=='p'&&q.r.ref.t1==null)q.r.ref.t0=Math.max(0,Math.min(Math.max(0,dur-MINL),q.t0+d));else setClip(q.r.ref,q.r.kind,q.t0+d,q.t1+d)})}
 else if(T.mode==='slip'){const len=it.t1-it.t0,ni=Math.max(0,Math.min(mdur(it.r)-len,it.in-dt));setClip(ref,kind,it.t0,it.t1,ni)}
 else if(T.mode==='l'){const n0=sn(it.t0+dt);
  if(T.tool==='b'){let d=n0-it.t0;d=Math.max(media?-it.in:0,Math.min(it.t1-it.t0-MINL,d));const sh=shiftOthers(it.t1,-d);d=Math.max(media?-it.in:0,Math.min(it.t1-it.t0-MINL,-sh));setClip(ref,kind,it.t0,it.t1-d,media?it.in+d:undefined)}
  else{const lo=media?Math.max(0,it.t0-it.in):0,m0=Math.max(lo,Math.min(it.t1-MINL,n0));setClip(ref,kind,m0,it.t1,media?it.in+(m0-it.t0):undefined)}}
 else{let n1=sn(it.t1+dt);n1=Math.max(it.t0+MINL,n1);if(media)n1=Math.min(n1,it.t0+(mdur(it.r)-it.in));
  if(T.tool==='b'){const sh=shiftOthers(it.t1,n1-it.t1);n1=Math.max(it.t0+MINL,it.t1+sh)}setClip(ref,kind,it.t0,n1)}
 posClips();propsUpd()}
$('tlin').onpointermove=e=>{
 if(HAND){$('tls').scrollLeft=HAND.sl-(e.clientX-HAND.x);$('tls').scrollTop=HAND.st-(e.clientY-HAND.y);return}
 if(TS){setT(tAt(e));return}
 if(MQ){mqMove(e);return}
 if(TD){doDrag((e.clientX-TD.x0)/PXS,e);return}
 const rz=$('rz');if(rz){if(TOOL==='c'&&e.target.closest('.lane')){rz.hidden=false;rz.style.left=(e.clientX-$('tlin').getBoundingClientRect().left)+'px'}else rz.hidden=true}};
$('tlin').onpointerleave=()=>{const rz=$('rz');if(rz)rz.hidden=true};
function mqMove(e){const m=MQ;if(!m.moved&&Math.hypot(e.clientX-m.x0,e.clientY-m.y0)<5)return;m.moved=true;const inn=$('tlin');if(!m.el){m.el=document.createElement('div');m.el.id='mq';inn.appendChild(m.el)}
 const r=inn.getBoundingClientRect(),x1=Math.min(e.clientX,m.x0)-r.left,x2=Math.max(e.clientX,m.x0)-r.left,y1=Math.min(e.clientY,m.y0)-r.top,y2=Math.max(e.clientY,m.y0)-r.top;m.el.style.cssText=`left:${x1}px;top:${y1}px;width:${x2-x1}px;height:${y2-y1}px`}
function mqEnd(e){const m=MQ;MQ=null;if(!m)return;if(m.el)m.el.remove();if(!m.moved){if(!m.add){XS.clear();setPrimary(null);syncSel()}return}
 const L=Math.min(e.clientX,m.x0),R=Math.max(e.clientX,m.x0),T_=Math.min(e.clientY,m.y0),B=Math.max(e.clientY,m.y0),hits=[];
 document.querySelectorAll('#tlin .clip[data-k]').forEach(el=>{const q=el.getBoundingClientRect();if(q.right>=L&&q.left<=R&&q.bottom>=T_&&q.top<=B){const r=rowFor(el.dataset.k);if(r&&!r.ref.lock)hits.push(r.ref)}});
 if(!m.add)XS.clear();hits.forEach(h=>XS.add(h));if(hits.length)setPrimary(hits[hits.length-1]);else if(!m.add)setPrimary(null);syncSel()}
$('tlin').onpointerup=$('tlin').onpointercancel=e=>{if(HAND){HAND=null;return}if(TS){TS=false;return}if(MQ){mqEnd(e);return}if(TD){const ch=TD.pushed;TD=null;if(ch){dirty=true;recalc()}}};
// ----- context menu
function hideCM(){const m=$('cm');if(m)m.hidden=true}
$('tlin').oncontextmenu=e=>{const el=e.target.closest('.clip[data-k]');if(!el)return;e.preventDefault();const r=rowFor(el.dataset.k);if(!r)return;if(!selItems().includes(r.ref)){XS.clear();setPrimary(r.ref);syncSel()}
 const m=$('cm'),ref=r.ref;m.innerHTML=[['cut','Cut at playhead (Ctrl+K)'],['copy','Copy (Ctrl+C)'],['dup','Duplicate (Ctrl+D)'],['del','Delete (lift)'],['rdel','Ripple delete (Shift+Delete)'],['fwd','Select all clips after this (A)'],['lock',ref.lock?'Unlock':'Lock'],...(r.kind=='s'||isVid(r)?[['mute',ref.mute?'Unmute':'Mute']]:[])].map(a=>`<button data-c="${a[0]}">${a[1]}</button>`).join('');
 m.hidden=false;const mw=m.offsetWidth||210,mh=m.offsetHeight||260,bot=innerWidth<=800?68:8;m.style.left=Math.max(8,Math.min(e.clientX,innerWidth-mw-8))+'px';m.style.top=Math.max(8,Math.min(e.clientY,innerHeight-mh-bot))+'px';m._r=r};
$('cm').onclick=e=>{const c=e.target.dataset.c;if(!c)return;const r=$('cm')._r;hideCM();
 if(c==='cut')splitSel();else if(c==='copy')copySel();else if(c==='dup')dupSel();else if(c==='del')delSel(false);else if(c==='rdel')delSel(true);else if(c==='fwd'&&r)selectForward(r);
 else if(c==='lock'||c==='mute'){const rows=selectedRows();pushH();rows.forEach(x=>{if(c==='lock')x.ref.lock=!x.ref.lock;else x.ref.mute=!x.ref.mute});if(playing&&hasAudio)startAt(t);dirty=true;buildTL();list();syncSel()}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#cm'))hideCM()},true);
$('pv').addEventListener('pointerdown',()=>{LASTAREA='canvas'},true);
// ----- toolbar wiring
$('tbar').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b)setTool(b.dataset.tool)});
$('tsn').onclick=toggleSnap;$('tmk').onclick=addMarker;$('tin').onclick=setIn;$('tout').onclick=setOut;$('tsp').onclick=()=>splitSel();$('tdl').onclick=()=>delSel(false);$('trd').onclick=()=>delSel(true);
$('tlp').onclick=()=>{LOOPIO=!LOOPIO;$('tlp').classList.toggle('on',LOOPIO);msg(LOOPIO?(IO.i!=null&&IO.o!=null?'Loop on (in \u2192 out)':'Loop on \u2014 set In and Out points first (I / O)'):'Loop off')};
$('tlt').onclick=()=>{const col=document.body.classList.toggle('tlc');$('tlt').textContent=col?'\u25b4':'\u25be';requestAnimationFrame(()=>{fit();if(!col&&PXS<=4.1)fitAll()})};
$('tz').oninput=e=>{PXS=+e.target.value;buildTL()};$('tf').onclick=fitAll;
$('tls').addEventListener('wheel',e=>{if(e.ctrlKey||e.altKey||e.metaKey){e.preventDefault();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX)}else if(e.shiftKey&&!e.deltaX){e.preventDefault();$('tls').scrollLeft+=e.deltaY}},{passive:false});
$('tm').onclick=()=>{const i=$('tci');$('tm').hidden=true;i.hidden=false;i.value=tcs(t);i.focus();i.select()};
const tcDone=ok=>{const i=$('tci');if(ok){const v=parseTime(i.value);if(v!=null)setT(v);else msg('Type a time like 1:23, 1:23:10 or 83.5')}i.hidden=true;$('tm').hidden=false};
$('tci').onkeydown=e=>{if(e.key==='Enter')tcDone(true);else if(e.key==='Escape')tcDone(false);e.stopPropagation()};$('tci').onblur=()=>{if(!$('tci').hidden)tcDone(false)};
setTool('v');

// ---------- UI
const pvc=$('pv');
document.querySelectorAll('#rail button').forEach(b=>b.onclick=()=>{const was=b.classList.contains('on'),open=document.body.classList.contains('sheet');document.querySelectorAll('#rail button').forEach(x=>x.classList.toggle('on',x==b));document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x.id=='t-'+b.dataset.t));if(innerWidth<=800)document.body.classList.toggle('sheet',!(was&&open))});
$('shc').onclick=()=>document.body.classList.remove('sheet');
$('cl').onclick=()=>{IMM=!IMM;$('cl').classList.toggle('on',IMM);syncSel()};
function applyPal(){C=O.night?nightify(BASE):{...BASE};O.op=C.op;$('op').value=C.op*100;['bg','a','b','d','ink'].forEach(k=>$('c_'+k).value=C[k]);renderSnd()}
function setPal(n){BASE={...PAL[n]};applyPal();[...$('sw').children].forEach(b=>b.classList.toggle('on',b.dataset.n==n))}
Object.keys(PAL).forEach(n=>{const b=document.createElement('button');b.dataset.n=n;b.style.background=`linear-gradient(135deg,${PAL[n].a} 50%,${PAL[n].b} 50%)`;b.title=n;b.onclick=()=>setPal(n);$('sw').appendChild(b)});
$('nm').onchange=e=>{O.night=e.target.checked;applyPal()};
['bg','a','b','d','ink'].forEach(k=>$('c_'+k).oninput=e=>{C[k]=e.target.value;if(!O.night)BASE[k]=e.target.value;[...$('sw').children].forEach(b=>b.classList.remove('on'))});
$('ic').onchange=e=>O.icon=e.target.value;$('bgs').onchange=e=>O.bg=+e.target.value;$('cs').onchange=e=>O.card=+e.target.value;
$('rad').oninput=e=>O.rad=+e.target.value;$('op').oninput=e=>O.op=e.target.value/100;$('lb').onchange=e=>O.labels=e.target.checked;
$('f1').onchange=e=>O.f1=e.target.value;$('f2').onchange=e=>O.f2=e.target.value;
$('x_t').value=O.title;$('x_p').value=O.prod;$('x_b').value=O.bpmT;$('x_k').value=O.key;
$('x_t').oninput=e=>O.title=e.target.value;$('x_p').oninput=e=>O.prod=e.target.value;$('x_k').oninput=e=>O.key=e.target.value;$('x_g').oninput=e=>O.tag=e.target.value;
function setBpm(v){if(v>30&&v<400){O.bpm=v}}
$('x_b').oninput=e=>{O.bpmT=e.target.value;setBpm(parseFloat(e.target.value));$('bp').value=O.bpm};
$('bp').oninput=e=>{setBpm(+e.target.value);O.bpmT=O.bpm+' BPM';$('x_b').value=O.bpmT};
$('tsz').oninput=e=>O.tsz=+e.target.value;$('mo').oninput=e=>O.off=+e.target.value||0;$('sn').onchange=e=>SNAP=e.target.checked;$('win').oninput=e=>O.win=+e.target.value;
// history (panels + sound clips)
let H=[],HR=[];
const snapAll=()=>JSON.stringify({P,snd:SND.map(c=>({id:c.id,name:c.name,kind:c.kind,mid:c.mid,start:c.start,in:c.in,len:c.len,vol:c.vol,ci:c.ci,mute:c.mute,lock:c.lock,fi:c.fi,fo:c.fo})),O:{...O},BASE:{...BASE},MK:MK.map(m=>({...m})),IO:{...IO},GD:{...GD,v:[...GD.v],h:[...GD.h],sz:{...GD.sz}},credits:AE.credits.slice(0,120)});
const updUR=()=>{$('un').disabled=!H.length;$('re').disabled=!HR.length};
function pushH(){H.push(snapAll());if(H.length>80)H.shift();HR=[];updUR()}
function restoreAll(js){const o=JSON.parse(js);SND.forEach(graveSnd);P=o.P;SND=o.snd.map(m=>{const c=GRAVE[m.id];return c?Object.assign(c,m):null}).filter(Boolean);if(o.O){Object.keys(O).forEach(k=>delete O[k]);Object.assign(O,defO(),o.O)}if(o.BASE){BASE={...o.BASE};C=O.night?nightify(BASE):{...BASE}}if(Array.isArray(o.MK)){MK.length=0;o.MK.forEach(m=>MK.push({...m}))}if(o.IO){IO.i=o.IO.i;IO.o=o.IO.o;ioSync()}if(o.GD)applyGuides(o.GD);if(Array.isArray(o.credits)){AE.credits=o.credits.slice();if(typeof aeCredits==='function')aeCredits()}const started=new Set();P.forEach(p=>{if(!p.mid||started.has(p.mid)||!MEDIA[p.mid])return;if(p.type==='video'&&!VIDS[p.mid]){started.add(p.mid);mkVideo(p.mid,MEDIA[p.mid].blob,p.auto?'metadata':'auto')}else if(p.type==='image'&&!IMGS[p.mid]){started.add(p.mid);mkImage(p.mid,MEDIA[p.mid].blob)}});pauseUnusedVideos();XS.clear();sel=-1;selA=null;syncInputs();[...$('sw').children].forEach(b=>b.classList.toggle('on',!O.night&&!!PAL[b.dataset.n]&&PAL[b.dataset.n].bg===BASE.bg&&PAL[b.dataset.n].a===BASE.a&&PAL[b.dataset.n].b===BASE.b));recalc();list()}
function undo(){if(!H.length)return;HR.push(snapAll());restoreAll(H.pop());updUR()}
function redo(){if(!HR.length)return;H.push(snapAll());restoreAll(HR.pop());updUR()}
// zoom / fit
function fit(){const ws=$('ws'),pad=innerWidth<=800?12:30;if(ws.clientWidth<60||ws.clientHeight<60)return;const s=Math.min((ws.clientWidth-pad*2)/SW,(ws.clientHeight-pad*2)/SH)*Z;if(!(s>0))return;$('stage').style.width=SW*s+'px';$('stage').style.height=SH*s+'px';$('zl').textContent=Math.round(Z*100)+'%'}
new ResizeObserver(fit).observe($('ws'));
$('zi').onclick=()=>{Z=Math.min(4,Z*1.25);fit()};$('zo').onclick=()=>{Z=Math.max(.25,Z/1.25);fit()};$('zf').onclick=()=>{Z=1;fit()};
$('ws').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();Z=Math.min(4,Math.max(.25,Z*(e.deltaY<0?1.1:.9)));fit()}},{passive:false});
function setAs(v){const old=SH;SH=Math.round(SW*v);const nl=v<.8;
 if(nl!==land&&!dirty){land=nl;P=nl?PRE_L():PRE_P();flow(P);if(MT.length){let k=0;P.forEach(p=>{if(p.type=='mid')p.src=Math.min(k++,MT.length-1)})}sel=-1}
 else{land=nl;P.forEach(p=>{p.y*=SH/old;p.h*=SH/old})}
 GD.h=GD.h.map(y=>y*SH/old);if(typeof renderGuides=='function')renderGuides();
 pvc.width=PVW();pvc.height=Math.round(PVW()*SH/SW);fit();list()}
$('as').onchange=e=>setAs(+e.target.value);
$('rs').onclick=()=>{pushH();P=land?PRE_L():PRE_P();flow(P);dirty=false;sel=-1;list()};
// layers
function vlab(p,v){return p.type=='title'?['Right','Left','Center'][v]:p.type=='text'?['Left','Center','Right'][v]:p.type=='wv'?['Bars','Smooth line','Dots','Area','Sticks','Scroll','Capsules'][v]:p.type=='tl'?['Stems','Reactive'][v]:(p.type=='video'||p.type=='image')?['Fill','Fit'][v]:'Style '+(v+1)}
function list(){const el=$('pl2');el.innerHTML='';for(let i=P.length-1;i>=0;i--){const p=P[i],d=document.createElement('div');d.className='pr';d.dataset.i=i;
 const nm=(p.type=='video'||p.type=='image')?(MEDIA[p.mid]?MEDIA[p.mid].name:TN[p.type]):TN[p.type];
 d.innerHTML=`<div class="r1"><input type="checkbox" data-a="on" ${p.on?'checked':''} aria-label="Visible"><b>${esc(String(nm).slice(0,24))}</b>${NOCARD[p.type]?'<span style="flex:1"></span>':`<input type="text" data-a="label" value="${esc(p.label)}">`}<button data-a="up" title="Forward" aria-label="Bring forward">↑</button><button data-a="dn" title="Backward" aria-label="Send backward">↓</button><button data-a="del" title="Delete" aria-label="Delete layer">✕</button></div>
 <div class="r2">${VC[p.type]?`<select data-a="v">${[...Array(VC[p.type]).keys()].map(v=>`<option value="${v}" ${v==p.v?'selected':''}>${vlab(p,v)}</option>`).join('')}</select>`:''}
 ${p.type=='mid'&&MT.length>1?`<select data-a="src">${MT.map((m,j)=>`<option value="${j}" ${j==p.src?'selected':''}>${esc(m.name)}</option>`).join('')}</select>`:''}
 ${p.type=='tl'?`<label><input type="checkbox" data-a="names" ${p.names?'checked':''}>Names</label><label><input type="checkbox" data-a="master" ${p.master!==false?'checked':''}>Song lane</label>`:''}
 ${p.type=='video'?`<label><input type="checkbox" data-a="mute" ${p.mute?'checked':''}>Mute</label><label>Vol <input type="range" data-a="vol" min="0" max="2" step="0.05" value="${p.vol}"></label>`:''}
 ${p.type=='sticker'&&p.sid==='solid'?`<label>Color <input type="color" data-a="col" value="${isHex(p.col)?p.col:'#9fe5ff'}"></label>`:''}
 ${p.type=='text'?`<textarea data-a="txt" rows="2">${esc(p.txt)}</textarea><label>Size <input type="range" data-a="fs" min="16" max="300" value="${p.fs}"></label><select data-a="col"><option value="0" ${p.col==0?'selected':''}>Text</option><option value="1" ${p.col==1?'selected':''}>Main</option><option value="2" ${p.col==2?'selected':''}>Deep</option></select>`:''}</div><div class="r2"><label>Animation <select data-a="an">${ANIMS.map(a=>`<option value="${a[0]}" ${(p.an||'none')==a[0]?'selected':''}>${a[1]}</option>`).join('')}</select></label>${p.an&&p.an!='none'?`<label>Speed <input type="range" data-a="as" min="0.2" max="3" step="0.1" value="${p.as||1}"></label><label>Amount <input type="range" data-a="ai" min="0" max="2.5" step="0.1" value="${p.ai==null?1:p.ai}"></label>`:''}</div>`;el.appendChild(d)}
 renderMidi();buildTL();syncSel()}
function renderMidi(){const el=$('mdl');renderMtl();if(!el)return;const rs=[];P.forEach((p,i)=>{if(p.type=='mid')rs.push(`<div class="pr" data-i="${i}"><div class="r1"><b>${esc(p.label||'MIDI')}</b>${MT.length>1?`<select data-a="src">${MT.map((m,j)=>`<option value="${j}" ${j==p.src?'selected':''}>${esc(m.name)}</option>`).join('')}</select>`:''}</div><div class="r2"><label><input type="checkbox" data-a="loopOn" ${p.loopOn?'checked':''}>🔁 Loop</label><label>every <input type="number" data-a="loopBars" min="1" max="64" value="${p.loopBars||4}" style="width:56px"> bars</label></div></div>`)});el.innerHTML=rs.join('')||'<p class="hint">Add a MIDI panel from Elements first.</p>'}
const mdlEdit=(e,isChg)=>{const t_=e.target,a=t_.dataset.a;if(!a)return;const p=P[t_.closest('.pr').dataset.i];if(!p)return;if(p.lock){msg('This element is locked.');renderMidi();return}if(t_._hp!==p){pushH();t_._hp=p}if(a=='loopOn')p.loopOn=t_.checked;else if(a=='src')p.src=+t_.value;else p.loopBars=Math.max(1,+t_.value||4);dirty=true;if(isChg)delete t_._hp};
$('mdl').oninput=e=>mdlEdit(e,false);
$('mdl').onchange=e=>mdlEdit(e,true);
const plEdit=(e,isChg)=>{const t_=e.target,a=t_.dataset.a;if(!a||['up','dn','del'].includes(a))return;const p=P[t_.closest('.pr').dataset.i];if(!p)return;
 if(p.lock){msg('This element is locked.');list();return}
 if(t_._hp!==p){pushH();t_._hp=p}
 if(['on','mute','names','master'].includes(a))p[a]=t_.checked;else if(a=='label'||a=='txt'||a=='an'||(a=='col'&&p.type=='sticker'))p[a]=t_.value;else p[a]=+t_.value;dirty=true;
 if(['on','mute','label','txt'].includes(a))buildTL();
 if(isChg)delete t_._hp;
 if(a=='an'&&isChg)list()};
$('pl2').oninput=e=>plEdit(e,false);
$('pl2').onchange=e=>plEdit(e,true);
$('pl2').onclick=e=>{const r=e.target.closest('.pr');if(!r)return;const i=+r.dataset.i,a=e.target.dataset.a;
 if(!['up','dn','del'].includes(a)){if(!e.target.closest('input,select,textarea')){if(e.shiftKey||e.ctrlKey||e.metaKey)toggleCanvasSel(P[i]);else{XS.clear();sel=i;selA=null;syncSel()}}return}
 if(P[i]&&P[i].lock){msg('This element is locked.');return}
 pushH();dirty=true;if(a=='del'){P.splice(i,1);pauseUnusedVideos();sel=-1;recalc()}else{const j=a=='up'?i+1:i-1;if(j<0||j>=P.length)return;[P[i],P[j]]=[P[j],P[i]];sel=j}list()};
// add elements (click or drag)
function addPanel(type,cx,cy,ex){pushH();const[w,h]=DEF[type],p={...mk(type,1,1,LBL[type]||'',0,P.length%2),w,h,x:cx-w/2,y:cy-h/2,...(ex||{})};
 if(SNAP){const c=cands(-1),th=16*SW/pvc.getBoundingClientRect().width,dx=snap1([p.x,p.x+w/2,p.x+w],c.X,th),dy=snap1([p.y,p.y+h/2,p.y+h],c.Y,th);p.x+=dx||0;p.y+=dy||0}
 P.push(p);sel=P.length-1;dirty=true;list()}
Object.keys(TN).filter(k=>!['video','image','sticker'].includes(k)).forEach(k=>{const b=document.createElement('div');b.className='chip';b.dataset.t=k;b.innerHTML=`<span>${EM[k]}</span><small>${TN[k]}</small>`;$('chips').appendChild(b)});
$('addt').onclick=()=>addPanel('text',SW/2,SH/2);
const chipDown=e=>{const c=e.target.closest('.chip');if(!c)return;e.preventDefault();const type=c.dataset.t,ex=c.dataset.sid?{sid:c.dataset.sid}:null,sx=e.clientX,sy=e.clientY;let moved=false;
 const gh=document.createElement('div');gh.className='ghost';
 if(c.dataset.sid&&STK[c.dataset.sid]){const scv=document.createElement('canvas');scv.width=88;scv.height=88;scv.style.cssText='width:44px;height:44px;display:block';const sg=scv.getContext('2d'),ok=KK;KK=2;try{STK[c.dataset.sid].d(sg,44,44,80)}catch(_){}KK=ok;gh.appendChild(scv)}else gh.textContent=EM[type];
 document.body.appendChild(gh);
 const mv=ev=>{gh.style.left=ev.clientX+'px';gh.style.top=ev.clientY+'px';if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;document.body.classList.add('dragging')}};mv(e);
 const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);gh.remove();document.body.classList.remove('dragging');document.body.classList.remove('sheet');const r=pvc.getBoundingClientRect();
  if(moved&&ev.type=='pointerup'&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom)addPanel(type,(ev.clientX-r.left)*SW/r.width,(ev.clientY-r.top)*SH/r.height,ex);
  else if(!moved)addPanel(type,SW/2,SH/2,ex)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)};
$('chips').onpointerdown=$('stk').onpointerdown=chipDown;
// floating toolbar + keys
const cur=()=>P[sel];
$('sv').onclick=()=>{const p=cur();if(!p)return;if(p.lock){msg('This element is locked.');return}if(VC[p.type]){pushH();p.v=(p.v+1)%VC[p.type];dirty=true;list()}};
$('sfw').onclick=()=>{const p=cur();if(!p)return;if(p.lock){msg('This element is locked.');return}pushH();P.push(P.splice(sel,1)[0]);sel=P.length-1;dirty=true;list()};
$('sbk').onclick=()=>{const p=cur();if(!p)return;if(p.lock){msg('This element is locked.');return}pushH();P.unshift(P.splice(sel,1)[0]);sel=0;dirty=true;list()};
$('slp').onclick=()=>{const p=cur();if(!p)return;if(p.lock){msg('This element is locked.');return}if(p.type=='mid'){pushH();p.loopOn=!p.loopOn;if(!p.loopBars)p.loopBars=4;dirty=true;renderMidi();placeFT()}};
const typing=el=>el&&((el.tagName=='INPUT'&&!['range','checkbox','color','button','file'].includes(el.type))||el.tagName=='TEXTAREA'||el.tagName=='SELECT');
addEventListener('keydown',e=>{if(e.key=='Escape'&&(!$('md').hidden||!$('nm_md').hidden)){$('md').hidden=true;$('nm_md').hidden=true;return}
 if(!document.body.classList.contains('ed')||typing(e.target))return;
 if(!$('md').hidden||!$('nm_md').hidden)return;
 const mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),sh=e.shiftKey,pd=()=>e.preventDefault();
 if(mod){
  if(k=='z'){sh?redo():undo();pd();return}if(k=='y'){redo();pd();return}
  if(k=='s'){saveProject(true);pd();return}if(k=='e'){$('md').hidden=false;pd();return}
  if(k=='k'){splitSel(sh);pd();return}
  if(k=='a'){selectAll();pd();return}
  if(k=='c'){const gs=window.getSelection();if(gs&&gs.toString().trim()&&LASTAREA!=='timeline'&&LASTAREA!=='canvas')return;copySel();pd();return}
  if(k=='v'){pasteSel();pd();return}if(k=='d'){dupSel();pd();return}
  if(sh&&k=='x'){clearIO();pd();return}if(sh&&k=='m'){prevMk();pd();return}
  return}
 if(e.altKey&&e.key.startsWith('Arrow')){if(e.key=='ArrowLeft')nudgeClips(-(sh?5:1));else if(e.key=='ArrowRight')nudgeClips(sh?5:1);pd();return}
 if(e.code=='Space'){pd();if(REV)stopRev();playing?pause():play();return}
 const tools={v:1,c:1,b:1,a:1,y:1,h:1,z:1};if(tools[k]&&!sh){setTool(k);return}
 if(k=='s'&&!sh){toggleSnap();return}
 if(k=='m'){sh?nextMk():addMarker();return}
 if(k=='i'&&!sh){setIn();return}if(k=='o'&&!sh){setOut();return}if(k=='x'&&!sh){markSel();return}if(k=='d'&&!sh){selAtPlayhead();return}
 if(k=='j'&&!sh){rev();return}if(k=='k'&&!sh){if(REV)stopRev();if(playing)pause();return}if(k=='l'&&!sh){if(REV)stopRev();if(!playing)play();return}
 if(k=='='||k=='+'){zoomAt(1.25);return}if(k=='-'){zoomAt(1/1.25);return}if(e.key=='\\'){sh?fitSel():fitAll();return}
 if(e.key=='Home'){setT(0);pd();return}if(e.key=='End'){setT(dur);pd();return}
 if(e.key=='Escape'){sel=-1;selA=null;XS.clear();syncSel();hideCM();$('upm').hidden=true;if($('topm'))$('topm').classList.remove('open');return}
 if(e.key=='Delete'||e.key=='Backspace'){if(selItems().length){delSel(sh);pd()}return}
 if(e.key.startsWith('Arrow')){if(e.target&&e.target.tagName=='INPUT'&&e.target.type=='range')return;const ps=selPanels().filter(p=>!p.lock),s=sh?10:1;
  if(LASTAREA==='canvas'&&ps.length){pushH();ps.forEach(p=>{if(e.key=='ArrowLeft')p.x-=s;else if(e.key=='ArrowRight')p.x+=s;else if(e.key=='ArrowUp')p.y-=s;else p.y+=s});dirty=true}
  else if(e.key=='ArrowLeft')jumpFrames(-(sh?5:1));else if(e.key=='ArrowRight')jumpFrames(sh?5:1);else if(e.key=='ArrowUp')prevEdit();else nextEdit();pd()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.blur()});
$('un').onclick=undo;$('re').onclick=redo;updUR();
function placeFT(){const f=$('ft'),p=P[sel];if(IMM||!p||!vis(p)||D||selPanels().length>1||selItems().length!==1){f.hidden=true;return}const rc=PR,k=rc.width/SW,cw=rc.width,hw=(f.offsetWidth||230)/2+4;let x=(p.x+p.w/2)*k,y=p.y*k-50;if(y<-6)y=(p.y+p.h)*k+10;f.style.left=Math.max(hw,Math.min(cw-hw,x))+'px';f.style.top=y+'px';$('slp').style.display=p.type=='mid'?'':'none';$('slp').classList.toggle('on',!!p.loopOn);f.hidden=false}
// snapping + direct manipulation (multi-select, guides)
const XS=new Set(),GD={v:[],h:[],grid:false,gsz:60,thirds:false,safe:false,sz:{ig:false,tt:false,yt:false,all:false},center:false,show:true,lock:false};
const selPanels=()=>{const o=new Set(XS),p=P[sel];if(p)o.add(p);return P.filter(q=>o.has(q))};
const bnd=L=>{const x0=Math.min(...L.map(p=>p.x)),y0=Math.min(...L.map(p=>p.y));return{x:x0,y:y0,w:Math.max(...L.map(p=>p.x+p.w))-x0,h:Math.max(...L.map(p=>p.y+p.h))-y0}};
function toggleCanvasSel(p){if(!XS.size)selPanels().forEach(q=>XS.add(q));if(XS.has(p)){XS.delete(p);const r=[...XS];sel=r.length?P.indexOf(r[r.length-1]):-1}else{XS.add(p);sel=P.indexOf(p)}selA=null;syncSel()}
function cands(skip){const sk=skip instanceof Set?skip:new Set([skip]),X=[0,SW/2,SW,36,SW-36],Y=[0,SH/2,SH,36,SH-36];
 P.forEach(p=>{if(sk.has(p)||!p.on)return;X.push(p.x,p.x+p.w/2,p.x+p.w);Y.push(p.y,p.y+p.h/2,p.y+p.h)});
 if(GD.show){GD.v.forEach(v=>X.push(v));GD.h.forEach(v=>Y.push(v))}
 if(GD.grid&&GD.show){for(let v=GD.gsz;v<SW;v+=GD.gsz)X.push(v);for(let v=GD.gsz;v<SH;v+=GD.gsz)Y.push(v)}
 return{X,Y}}
function snap1(pts,Cs,th){let b=null;for(const v of pts)for(const c of Cs){const d=c-v;if(Math.abs(d)<=th&&(b===null||Math.abs(d)<Math.abs(b)))b=d}return b}
function lines(pts,Cs,key){for(const v of pts)for(const c of Cs)if(Math.abs(c-v)<.7&&!GUIDES.some(g=>g[key]===c))GUIDES.push({[key]:c})}
function lp(e){const r=pvc.getBoundingClientRect();return{x:(e.clientX-r.left)*SW/r.width,y:(e.clientY-r.top)*SH/r.height,s:SW/r.width,r:e.pointerType=='touch'?28:14}}
function hit(m,hOnly){const ps=selPanels();
 if(ps.length===1&&ps[0].on&&!ps[0].lock){const p=ps[0],r=(m.r||14)*m.s;for(const hy of[-1,0,1])for(const hx of[-1,0,1]){if(!hx&&!hy)continue;if(Math.abs(m.x-(p.x+(hx+1)*p.w/2))<=r&&Math.abs(m.y-(p.y+(hy+1)*p.h/2))<=r)return{i:P.indexOf(p),h:[hx,hy]}}}
 if(hOnly)return null;for(let i=P.length-1;i>=0;i--){const p=P[i];if(vis(p)&&m.x>=p.x&&m.x<=p.x+p.w&&m.y>=p.y&&m.y<=p.y+p.h)return{i,h:null}}return null}
function ghit(m){if(!GD.show||GD.lock)return null;const th=7*m.s;for(let i=0;i<GD.v.length;i++)if(Math.abs(m.x-GD.v[i])<=th)return{k:'v',i};for(let i=0;i<GD.h.length;i++)if(Math.abs(m.y-GD.h[i])<=th)return{k:'h',i};return null}
pvc.onpointerdown=e=>{if(innerWidth<=800)document.body.classList.remove('sheet');if(IMM)return;const m=lp(e);let h=hit(m,true);
 if(!h){const g=ghit(m);if(g){D={guide:g};pvc.setPointerCapture(e.pointerId);return}h=hit(m)}
 if(!h){sel=-1;selA=null;XS.clear();syncSel();return}
 const p=P[h.i],mod=e.shiftKey||e.ctrlKey||e.metaKey;
 if(mod&&!h.h){toggleCanvasSel(p);return}
 if(!selPanels().includes(p)){XS.clear();sel=h.i;selA=null}else if(!h.h){sel=h.i;selA=null}
 syncSel();if(p.lock){msg('This element is locked.');return}
 const grp=h.h?[p]:selPanels().filter(q=>!q.lock);
 D={h:h.h,m0:m,items:grp.map(q=>({p:q,x:q.x,y:q.y,w:q.w,h:q.h})),skip:new Set(grp),u:bnd(grp),pushed:false};pvc.setPointerCapture(e.pointerId)};
pvc.onpointermove=e=>{const m=lp(e);
 if(!D){if(IMM){pvc.style.cursor='default';return}const h=hit(m,true);if(h){pvc.style.cursor=h.h[0]&&h.h[1]?(h.h[0]==h.h[1]?'nwse-resize':'nesw-resize'):h.h[0]?'ew-resize':'ns-resize';return}
  const g=ghit(m);if(g){pvc.style.cursor=g.k=='v'?'col-resize':'row-resize';return}pvc.style.cursor=hit(m)?'move':'default';return}
 if(D.guide){const g=D.guide,arr=g.k=='v'?GD.v:GD.h;let v=g.k=='v'?m.x:m.y;if(SNAP&&!e.altKey){const c=cands(new Set()),s=snap1([v],g.k=='v'?c.X:c.Y,8*m.s);v+=s||0}arr[g.i]=v;return}
 if(!D.items.length)return;if(!D.pushed){pushH();D.pushed=true}dirty=true;GUIDES=[];
 const dx=m.x-D.m0.x,dy=m.y-D.m0.y,c=cands(D.skip),th=(SNAP&&!e.altKey)?8*m.s:-1;
 if(!D.h){const u=D.u;let nx=u.x+dx,ny=u.y+dy;if(th>0){const sx=snap1([nx,nx+u.w/2,nx+u.w],c.X,th),sy=snap1([ny,ny+u.h/2,ny+u.h],c.Y,th);nx+=sx||0;ny+=sy||0;lines([nx,nx+u.w/2,nx+u.w],c.X,'x');lines([ny,ny+u.h/2,ny+u.h],c.Y,'y')}
  const ddx=nx-u.x,ddy=ny-u.y;for(const it of D.items){it.p.x=it.x+ddx;it.p.y=it.y+ddy}}
 else{const it=D.items[0],p=it.p;let L=it.x,T=it.y,Rr=it.x+it.w,B=it.y+it.h;const[hx,hy]=D.h;if(hx<0)L+=dx;if(hx>0)Rr+=dx;if(hy<0)T+=dy;if(hy>0)B+=dy;
  if(th>0){if(hx<0)L+=snap1([L],c.X,th)||0;if(hx>0)Rr+=snap1([Rr],c.X,th)||0;if(hy<0)T+=snap1([T],c.Y,th)||0;if(hy>0)B+=snap1([B],c.Y,th)||0;
   lines([hx<0?L:hx>0?Rr:1e9],c.X,'x');lines([hy<0?T:hy>0?B:1e9],c.Y,'y')}
  if(Rr-L<50){if(hx<0)L=Rr-50;else Rr=L+50}if(B-T<50){if(hy<0)T=B-50;else B=T+50}Object.assign(p,{x:L,y:T,w:Rr-L,h:B-T})}};
pvc.onpointerup=pvc.onpointercancel=()=>{if(D&&D.guide){const g=D.guide,arr=g.k=='v'?GD.v:GD.h,lim=g.k=='v'?SW:SH;if(arr[g.i]<0||arr[g.i]>lim)arr.splice(g.i,1);if(typeof renderGuides=='function')renderGuides()}D=null;GUIDES=[]};
function overlay(x,k){if(IMM)return;const ps=SW/PR.width;x.setTransform(k,0,0,k,0,0);x.setLineDash([]);
 if(GD.show){
  if(GD.grid){x.strokeStyle='rgba(110,130,255,.2)';x.lineWidth=ps;x.beginPath();for(let v=GD.gsz;v<SW;v+=GD.gsz){x.moveTo(v,0);x.lineTo(v,SH)}for(let v=GD.gsz;v<SH;v+=GD.gsz){x.moveTo(0,v);x.lineTo(SW,v)}x.stroke()}
  if(GD.thirds){x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.2*ps;x.setLineDash([8*ps,6*ps]);x.beginPath();for(const f of[1/3,2/3]){x.moveTo(SW*f,0);x.lineTo(SW*f,SH);x.moveTo(0,SH*f);x.lineTo(SW,SH*f)}x.stroke();x.setLineDash([])}
  if(GD.center){x.strokeStyle='rgba(255,90,160,.7)';x.lineWidth=1.2*ps;x.beginPath();x.moveTo(SW/2,0);x.lineTo(SW/2,SH);x.moveTo(0,SH/2);x.lineTo(SW,SH/2);x.stroke()}
  drawSafe(x,ps)
  x.strokeStyle='#18c8ff';x.lineWidth=1.3*ps;x.beginPath();for(const v of GD.v){x.moveTo(v,0);x.lineTo(v,SH)}for(const v of GD.h){x.moveTo(0,v);x.lineTo(SW,v)}x.stroke()}
 const sp=selPanels();x.strokeStyle='rgba(45,155,255,.12)';x.lineWidth=ps;P.forEach(p=>{if(vis(p)&&!sp.includes(p))x.strokeRect(p.x,p.y,p.w,p.h)});
 x.strokeStyle='#ff2d7a';x.lineWidth=1.5*ps;for(const g of GUIDES){x.beginPath();if(g.x!=null){x.moveTo(g.x,0);x.lineTo(g.x,SH)}else{x.moveTo(0,g.y);x.lineTo(SW,g.y)}x.stroke()}
 if(!sp.length)return;x.strokeStyle='rgba(45,155,255,.55)';x.lineWidth=1.2*ps;x.setLineDash([6*ps,5*ps]);sp.forEach(p=>x.strokeRect(p.x,p.y,p.w,p.h));
 if(sp.length>1){const u=bnd(sp);x.strokeStyle='rgba(45,155,255,.9)';x.strokeRect(u.x-4*ps,u.y-4*ps,u.w+8*ps,u.h+8*ps);x.setLineDash([]);return}
 const p=sp[0];x.setLineDash([]);const hs=(COARSE?15:9)*ps;
 for(const hy of[-1,0,1])for(const hx of[-1,0,1]){if(!hx&&!hy)continue;const cx=p.x+(hx+1)*p.w/2-hs/2,cy=p.y+(hy+1)*p.h/2-hs/2;x.fillStyle='#fff';x.strokeStyle='rgba(45,155,255,.7)';x.fillRect(cx,cy,hs,hs);x.strokeRect(cx,cy,hs,hs)}}
// ---------- export
$('xo').onclick=()=>$('md').hidden=false;$('xc').onclick=()=>$('md').hidden=true;
$('xs2').onclick=()=>$('xs').value=t.toFixed(1);$('xe2').onclick=()=>$('xe').value=t.toFixed(1);
$('xp').onclick=()=>{if(RP){pause();return}const s=+$('xs').value||0,e=Math.min(dur,+$('xe').value||dur);if(e-s<.5)return;pause();t=s;setT(s);RP={s,e};play();$('xp').textContent='■ Stop preview';$('md').hidden=true};
function exportLive(){
 xResetRes();
 const long=+$('xr').value,fps=+$('xf').value,ar=SH/SW;let w,h;if(SH>=SW){h=long;w=Math.round(long/ar)}else{w=long;h=Math.round(long*ar)}w&=~1;h&=~1;
 const s0=Math.max(0,+$('xs').value||0),s1=Math.min(dur,+$('xe').value||dur);if(s1-s0<.5){$('xm').textContent='Pick a range of at least half a second.';return}
 if(!window.MediaRecorder){$('xm').textContent='This browser cannot record video. Use Chrome, Edge or Safari 16+.';return}
 const ec=document.createElement('canvas');ec.width=w;ec.height=h;const cx=ec.getContext('2d',{alpha:false,desynchronized:true});let stream=ec.captureStream(0),vt=stream.getVideoTracks()[0];if(!(vt&&vt.requestFrame)){stream=ec.captureStream(fps);vt=null}
 let dest=null;
 function cleanupLive(){if(dest){try{an.disconnect(dest)}catch(_){}dest=null}if(gain)gain.gain.value=1;EX=null;$('xb').textContent='Export video'}
 const mp4t=['video/mp4;codecs=avc1.640033,mp4a.40.2','video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.4d4028,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2'].find(m=>MediaRecorder.isTypeSupported(m)),mt=mp4t||['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
 if(!mp4t)$('xm').textContent='This browser cannot record H.264 + AAC MP4, so the real-time engine will save a WebM (not Gallery / Instagram compatible).';
 let rec;const ch=[];
 try{
  if(hasAudio||Object.keys(VIDS).length){actx();dest=ac.createMediaStreamDestination();an.connect(dest);gain.gain.value=0;dest.stream.getAudioTracks().forEach(k=>stream.addTrack(k))}
  rec=new MediaRecorder(stream,{...(mt?{mimeType:mt}:{}),videoBitsPerSecond:Math.min(60e6,Math.round(w*h*fps*.1)),audioBitsPerSecond:256000});
  rec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
  rec.onerror=e=>{cleanupLive();pause();$('xm').textContent='Export error: '+(e&&e.error&&e.error.message||'recording failed')};
  rec.onstop=async()=>{const E=EX;if(!E)return;cleanupLive();pause();
   try{const base=safeName(O.title,'beat-visual'),res=await finishExport(new Blob(ch,{type:rec.mimeType||mt}),base,{w,h,fps,dur:((E.tEnd!=null?E.tEnd:E.s1)-E.s0),engine:'live'});
    const af=Math.round(E.n/Math.max(.1,(performance.now()-E.tStart)/1000));
    $('xm').textContent=`Done ✓ ${res.kind.toUpperCase()} ${w}×${h} · target ${fps} fps · rendered ~${af} fps${af<fps*.85?' (your computer could not keep up — try a lower fps or HD for a smoother result)':''}${res.info&&!res.info.ok?' — see the warning below':''}.`}catch(err){$('xm').textContent='Export finish failed: '+(err&&err.message||err)}};
  const E={cx,w,h,k:w/SW,s0,s1,fps,iv:1000/fps,stop:false,rec,vt,n:0,next:0,tStart:0,lastUI:0};EX=E;
  pause();t=s0;setT(s0);S.lastN=performance.now();step(S.lastN);render(cx,E.k);if(vt)vt.requestFrame();
  rec.start(2000);play();E.tStart=performance.now();E.next=E.tStart;$('xb').textContent='Stop & save';$('xm').textContent='Rendering… keep this tab open.';expTick()
 }catch(err){cleanupLive();pause();$('xm').textContent='Export failed: '+(err&&err.message||err)}}
const MCH=new MessageChannel();let mcf=null;MCH.port1.onmessage=()=>{const f=mcf;mcf=null;if(f)f()};
function expTick(){if(!EX)return;const E=EX,now=performance.now();
 if(now>=E.next){if(now-E.next>E.iv*3)E.next=now;E.next+=E.iv;step(now);render(E.cx,E.k);if(E.vt)E.vt.requestFrame();E.n++;
  if(now-E.lastUI>300){E.lastUI=now;$('xm').textContent=`Rendering ${Math.round(Math.min(1,(t-E.s0)/(E.s1-E.s0))*100)}% · ${Math.round(E.n/((now-E.tStart)/1000))} fps — keep this tab open`}
  if(t>=E.s1-.02||E.stop||!playing){E.tEnd=Math.min(t,E.s1);E.stop=true;if(E.rec.state!='inactive')E.rec.stop();return}}
 const wait=E.next-performance.now();if(wait>4)setTimeout(expTick,wait-3);else{mcf=expTick;MCH.port2.postMessage(0)}}
let DLC=null;(async()=>{try{DLC=window.claude?await claude.use('downloads'):null}catch(_){}})();
// ---------- export finishing: container sniffing, MP4 validation, Share / Save, download fallback
let LASTEXP=null;
const rdb=async(blob,pos,len)=>new Uint8Array(await blob.slice(pos,Math.min(blob.size,pos+len)).arrayBuffer());
const b4=(a,o)=>((a[o]<<24)|(a[o+1]<<16)|(a[o+2]<<8)|a[o+3])>>>0,s4=(a,o)=>String.fromCharCode(a[o],a[o+1],a[o+2],a[o+3]);
async function sniffContainer(blob){const h=await rdb(blob,0,16);if(h.length>=12&&s4(h,4)==='ftyp')return'mp4';if(h[0]===0x1A&&h[1]===0x45&&h[2]===0xDF&&h[3]===0xA3)return'webm';return'unknown'}
function BX(buf){const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength),u32=o=>dv.getUint32(o),u64=o=>dv.getUint32(o)*4294967296+dv.getUint32(o+4),tag=o=>String.fromCharCode(buf[o],buf[o+1],buf[o+2],buf[o+3]);
 const kids=(s,e)=>{const out=[];let p=s;while(p+8<=e){let sz=u32(p),hl=8;const t=tag(p+4);if(sz===1){if(p+16>e)break;sz=u64(p+8);hl=16}else if(sz===0)sz=e-p;if(sz<hl||p+sz>e)break;out.push({t,p,s:p+hl,e:p+sz});p+=sz}return out};
 const find=(b,t)=>kids(b.s,b.e).find(x=>x.t===t);
 const desc=i=>{const tg=buf[i++];let len=0,c;do{c=buf[i++];len=(len<<7)|(c&127)}while((c&128)&&i<buf.length);return{tag:tg,len,start:i}};
 const asc=es=>{try{const d3=desc(es.s+4);if(d3.tag!==3)return null;let i3=d3.start+2;if(i3>=buf.length)return null;const fl=buf[i3++];if(fl&0x80)i3+=2;if(fl&0x40){if(i3>=buf.length)return null;i3+=1+buf[i3]}if(fl&0x20)i3+=2;const d4=desc(i3);if(d4.tag!==4)return null;const d5=desc(d4.start+13);if(d5.tag!==5||d5.start+d5.len>buf.length)return null;return buf.slice(d5.start,d5.start+d5.len)}catch(_){return null}};
 const tracks=moov=>{const out=[];for(const tk of kids(moov.s,moov.e).filter(b=>b.t==='trak')){try{
   const tkhd=find(tk,'tkhd'),mdia=find(tk,'mdia'),mdhd=find(mdia,'mdhd'),hdlr=find(mdia,'hdlr'),minf=find(mdia,'minf'),stbl=find(minf,'stbl'),stsd=find(stbl,'stsd'),stsz=find(stbl,'stsz'),ent=kids(stsd.s+8,stsd.e)[0];
   const tv=buf[tkhd.s],mv=buf[mdhd.s],ts=u32(mdhd.s+(mv?20:12)),du=mv?u64(mdhd.s+24):u32(mdhd.s+16);
   const T={id:u32(tkhd.s+(tv?20:12)),ht:tag(hdlr.s+8),ts,dur:ts?du/ts:0,fourcc:ent.t,count:stsz?u32(stsz.s+8):0,samples:[],dts:0};
   if(T.ht==='vide'){T.w=dv.getUint16(ent.s+24);T.h=dv.getUint16(ent.s+26);const ac=kids(ent.s+78,ent.e).find(b=>b.t==='avcC');if(ac){T.avcC=buf.slice(ac.s,ac.e);T.profile=buf[ac.s+1];T.level=buf[ac.s+3]}}
   else if(T.ht==='soun'){T.ch=dv.getUint16(ent.s+16);T.sr=dv.getUint16(ent.s+24);const es=kids(ent.s+28,ent.e).find(b=>b.t==='esds');if(es)T.asc=asc(es)}
   out.push(T)}catch(_){}}return out};
 return{kids,find,u32,u64,tag,dv,tracks}}
const PROF={66:'Baseline',77:'Main',88:'Extended',100:'High',110:'High 10',122:'High 4:2:2',244:'High 4:4:4'};
async function inspectMp4(blob,expectDur,exp){
 const r={ok:false,video:null,audio:null,faststart:null,frag:false,dur:0,w:0,h:0,problems:[],brand:'',vdesc:'',adesc:''};
 const head=await rdb(blob,0,32);if(head.length<12||s4(head,4)!=='ftyp'){r.problems.push('Not an MP4 file (no ftyp box).');return r}
 r.brand=s4(head,8);let pos=0,moovPos=-1,moovSize=0,mdatPos=-1,guard=0;
 while(pos+8<=blob.size&&guard++<20000){const h=await rdb(blob,pos,16);let size=b4(h,0);const type=s4(h,4);if(size===1){if(h.length<16){r.problems.push('Truncated 64-bit box header at byte '+pos+'.');break}size=b4(h,8)*4294967296+b4(h,12)}else if(size===0)size=blob.size-pos;
  if(size<8){r.problems.push('Corrupt box header at byte '+pos+'.');break}
  if(pos+size>blob.size){r.problems.push('The file is truncated (a '+type+' box runs past the end).');break}
  if(type==='moov'){moovPos=pos;moovSize=size}else if(type==='mdat'&&mdatPos<0)mdatPos=pos;else if(type==='moof'){r.frag=true;if(moovPos>=0&&mdatPos>=0)break}
  pos+=size}
 if(moovPos<0){r.problems.push('No moov box: the file is incomplete or not a real MP4.');return r}
 if(moovSize>64*1048576){r.problems.push('The MP4 header is unusually large.');return r}
 r.faststart=mdatPos<0||moovPos<mdatPos;
 const moov=await rdb(blob,moovPos+8,moovSize-8),bx=BX(moov),T=bx.tracks({s:0,e:moov.length}),V=T.find(x=>x.ht==='vide'),A=T.find(x=>x.ht==='soun');
 const mv=bx.find({s:0,e:moov.length},'mvhd');if(mv){const v=moov[mv.s],ts=bx.u32(mv.s+(v?20:12)),d=v?bx.u64(mv.s+24):bx.u32(mv.s+16);r.dur=ts?d/ts:0}
 if(V){const f=V.fourcc;r.video=(f==='avc1'||f==='avc3')?'H.264':(f==='hvc1'||f==='hev1')?'H.265':f==='vp09'?'VP9':f==='av01'?'AV1':f;r.w=V.w;r.h=V.h;r.vdesc=r.video==='H.264'?'H.264 '+(PROF[V.profile]||('profile '+V.profile))+'@'+((V.level||0)/10):r.video}
 if(A){const f=A.fourcc;if(f==='mp4a'){const ot=A.asc?A.asc[0]>>3:0;r.audio=ot===2?'AAC-LC':ot?'AAC (object type '+ot+')':'AAC';r.adesc=r.audio+' '+(A.sr/1000)+' kHz '+(A.ch===2?'stereo':A.ch+' ch')}else{r.audio=f==='Opus'?'Opus':f==='fLaC'?'FLAC':f==='ac-3'?'AC-3':f;r.adesc=r.audio}}
 if(!V)r.problems.push('No video track.');else if(r.video!=='H.264')r.problems.push('Video is '+r.video+', not H.264.');
 if(A&&r.audio!=='AAC-LC')r.problems.push('Audio is '+r.audio+', not AAC-LC.');
 if(r.frag)r.problems.push('Fragmented MP4: some Android galleries and Instagram\u2019s picker cannot read these.');
 else{if(mdatPos<0)r.problems.push('No media data (mdat box).');if(V&&!V.count)r.problems.push('The video track has no frames.');if(A&&!A.count)r.problems.push('The audio track has no samples.')}
 if(r.dur&&expectDur&&Math.abs(r.dur-expectDur)>Math.max(.4,expectDur*.03))r.problems.push('Duration is '+r.dur.toFixed(2)+'s but the exported range is '+expectDur.toFixed(2)+'s.');
 if(exp&&exp.w&&V&&(V.w!==exp.w||V.h!==exp.h))r.problems.push('Size is '+V.w+'\u00d7'+V.h+' but '+exp.w+'\u00d7'+exp.h+' was requested.');
 r.ok=!r.problems.length;return r}
// Converts a fragmented MP4 (what MediaRecorder writes) into a standard progressive, fast-start MP4 (H.264 + AAC only)
async function remuxFragmented(blob){
 const buf=new Uint8Array(await blob.arrayBuffer()),bx=BX(buf),{kids,u32,u64,dv}=bx,top=kids(0,buf.length),moov=top.find(b=>b.t==='moov');if(!moov)throw new Error('no moov box');
 const T=bx.tracks(moov),V=T.find(x=>x.ht==='vide'&&(x.fourcc==='avc1'||x.fourcc==='avc3')),A=T.find(x=>x.ht==='soun'),byId={};T.forEach(x=>byId[x.id]=x);
 if(!V||!V.avcC)throw new Error('no H.264 track');if(A&&(A.fourcc!=='mp4a'||!A.asc||(A.asc[0]>>3)!==2))throw new Error('audio is not AAC-LC');
 for(const mf of top.filter(b=>b.t==='moof')){let prevEnd=mf.p;
  for(const tf of kids(mf.s,mf.e).filter(x=>x.t==='traf')){const k=kids(tf.s,tf.e),tfhd=k.find(x=>x.t==='tfhd');if(!tfhd)continue;const fl=u32(tfhd.s)&0xffffff,tr0=byId[u32(tfhd.s+4)];let o=tfhd.s+8,base;
   if(fl&1){base=u64(o);o+=8}else if(fl&0x20000)base=mf.p;else base=prevEnd;if(fl&2)o+=4;let dD=0,dS=0,dF=0;if(fl&8){dD=u32(o);o+=4}if(fl&16){dS=u32(o);o+=4}if(fl&32){dF=u32(o);o+=4}
   if(!tr0)continue;const tfdt=k.find(x=>x.t==='tfdt');if(tfdt)tr0.dts=buf[tfdt.s]?u64(tfdt.s+4):u32(tfdt.s+4);
   for(const tr of k.filter(x=>x.t==='trun')){const ver=buf[tr.s],f=u32(tr.s)&0xffffff;let q=tr.s+4;const n=u32(q);q+=4;let dOff=0;if(f&1){dOff=dv.getInt32(q);q+=4}let ff=null;if(f&4){ff=u32(q);q+=4}let pos=base+dOff;
    for(let i=0;i<n;i++){let sd=dD,ss=dS,sf=(i===0&&ff!=null)?ff:dF,co=0;if(f&0x100){sd=u32(q);q+=4}if(f&0x200){ss=u32(q);q+=4}if(f&0x400){sf=u32(q);q+=4}if(f&0x800){co=ver?dv.getInt32(q):u32(q);q+=4}
     if(pos<0||pos+ss>buf.length)throw new Error('sample data runs past the end of the file');tr0.samples.push({data:buf.subarray(pos,pos+ss),dts:tr0.dts,dur:sd,key:!(sf&0x10000),cto:co});pos+=ss;tr0.dts+=sd}
    prevEnd=pos}}}
 if(!V.samples.length)throw new Error('no video samples');
 const first=Math.min(V.samples[0].dts/V.ts,A&&A.samples.length?A.samples[0].dts/A.ts:1e9),mux=Mp4Mux({w:V.w,h:V.h,sampleRate:A?A.sr:48000,channels:A?A.ch:2});mux.setVideo(V.avcC);
 const f9=x=>Math.round((x/V.ts-first)*90000),d9=x=>Math.round(x*90000/V.ts);
 V.samples.forEach(s=>mux.addVideo(s.data,f9(s.dts),Math.max(1,d9(s.dur)),s.key,d9(s.cto)));
 if(A&&A.samples.length){mux.setAudio(A.asc,A.sr,A.ch,'aac');const fa=x=>Math.round((x/A.ts-first)*A.sr),da=x=>Math.round(x*A.sr/A.ts);A.samples.forEach(s=>mux.addAudio(s.data,fa(s.dts),Math.max(1,da(s.dur))))}
 return mux.finish()}
function canShareFiles(type){try{if(!navigator.share||!navigator.canShare)return false;const ext=type==='video/mp4'?'mp4':type==='video/webm'?'webm':'bin';return!!navigator.canShare({files:[new File([new Uint8Array(1)],'x.'+ext,{type})]})}catch(_){return false}}
const isMobileUA=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||!!(navigator.userAgentData&&navigator.userAgentData.mobile);
function xResetRes(){LASTEXP=null;const r=$('xres');if(r)r.hidden=true}
function showExportResult(){const L=LASTEXP;if(!L)return;const o=L.o||{},mb=(L.blob.size/1048576).toFixed(1)+' MB',lines=[];
 if(L.kind==='mp4'){const i=L.info||{problems:[]};lines.push((i.ok?'\u2713 Valid MP4':'\u26a0 MP4 with problems')+' \u00b7 '+(i.vdesc||i.video||'no video')+' \u00b7 '+(i.adesc||(i.video?'no audio':''))+' \u00b7 '+(i.w||o.w)+'\u00d7'+(i.h||o.h)+' \u00b7 '+o.fps+' fps \u00b7 '+(i.dur?i.dur.toFixed(1)+' s \u00b7 ':'')+mb+(i.faststart?' \u00b7 fast-start':'')+(L.note==='converted'?' \u00b7 converted from fragmented MP4':''));
  if(i.problems.length)lines.push(...i.problems.map(p=>'\u26a0 '+p),'This file may not play in Android Gallery or appear in Instagram\u2019s picker. Try again with the Smooth engine in Chrome.')}
 else if(L.kind==='webm'){lines.push('\u26a0 Saved as WebM ('+mb+'). This browser could not record H.264 + AAC MP4, and WebM is not supported by Android Gallery or Instagram\u2019s picker. Use Chrome on Android or desktop with the Smooth engine for a Gallery-ready MP4.')}
 else lines.push('\u26a0 Unknown file format ('+mb+').');
 $('xrt').innerHTML=lines.map(esc).join('<br>');const sh=canShareFiles(L.type);$('xsh').hidden=!sh;
 $('xshh').textContent=sh?'Tap \u201cShare / Save to Gallery\u201d and choose Photos, your Gallery app (if it is listed) or Instagram. \u201cDownload\u201d saves into your Downloads folder instead, where Gallery may not show it.':'This browser cannot open the share sheet for files (it needs HTTPS and a supported browser), so use Download.';
 $('xres').hidden=false;$('md').hidden=false}
async function finishExport(raw,base,o){const kind=await sniffContainer(raw);let blob=raw,info=null,note='';
 if(kind==='mp4'){
  blob=new Blob([raw],{type:'video/mp4'});
  try{info=await inspectMp4(blob,o.dur,o)}catch(e){info={ok:false,problems:['Could not read the MP4: '+(e&&e.message||e)]}}
  if(info.frag){try{const rb=await remuxFragmented(blob);blob=new Blob([rb],{type:'video/mp4'});info=await inspectMp4(blob,o.dur,o);note='converted'}catch(e){info.problems.push('Could not convert it to a standard MP4 ('+(e&&e.message||e)+').');info.ok=false}}}
 else blob=new Blob([raw],{type:kind==='webm'?'video/webm':'application/octet-stream'});
 const ext=kind==='mp4'?'mp4':kind==='webm'?'webm':'bin',type=kind==='mp4'?'video/mp4':kind==='webm'?'video/webm':'application/octet-stream',name=base+'.'+ext;
 LASTEXP={blob,name,type,kind,info,o,note};showExportResult();
 if(!(canShareFiles(type)&&isMobileUA()))await saveFile(name,blob);
 return LASTEXP}
$('xsh').onclick=async()=>{const L=LASTEXP;if(!L)return;const h=$('xshh');
 try{const file=new File([L.blob],L.name,{type:L.type,lastModified:Date.now()});
  if(!(navigator.canShare&&navigator.canShare({files:[file]}))){h.textContent='Sharing this file is not supported here. Use Download.';return}
  await navigator.share({files:[file],title:L.name});h.textContent='Shared ✓'}
 catch(e){h.textContent=e&&e.name==='AbortError'?'Share cancelled. Tap the button to try again.':e&&e.name==='NotAllowedError'?'Sharing is blocked in this page. Use Download, or open the app in your browser.':'Could not open the share sheet: '+(e&&e.message||e)+'. Use Download.'}};
$('xdl2').onclick=()=>{if(LASTEXP)saveFile(LASTEXP.name,LASTEXP.blob)};
async function saveFile(name,blob){if(DLC){try{await DLC.save({filename:name,data:blob});return true}catch(e){msg(e&&e.code=='declined'?'Save cancelled.':e&&e.code=='rejected_extension'?'This file type can\u2019t be saved from the hosted page.':'Could not save: '+(e&&e.message||e));return false}}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);return true}
// ---------- time step + main loop
function eqCalc(dt){const N=24,sr=S.sr||(ac?ac.sampleRate:44100),bw=sr/4096,eq=S.eq;
 for(let i=0;i<N;i++){const f1=40*Math.pow(400,i/N),f2=40*Math.pow(400,(i+1)/N),b1=Math.max(1,Math.floor(f1/bw)),b2=Math.max(b1+1,Math.ceil(f2/bw));let mx=0,sm=0;for(let j=b1;j<b2&&j<2048;j++){const v=fd2[j];if(v>mx)mx=v;sm+=v}
  const lv=Math.pow(Math.min(1,(mx*.6+sm/(b2-b1)*.4)/255*(.8+.6*i/N)),1.35),cu=eq[i]||0;eq[i]=lv>cu?cu+(lv-cu)*(1-Math.pow(.0008,dt)):cu-(cu-lv)*(1-Math.pow(.06,dt));S.pk[i]=Math.max(eq[i],(S.pk[i]||0)-.5*dt)}}
const fadeMul=p=>{let m=1;const e=p.t1==null?dur:p.t1;if(p.fi>0)m=Math.min(m,(t-p.t0)/p.fi);if(p.fo>0)m=Math.min(m,(e-t)/p.fo);return m<0?0:m>1?1:m};
function syncVideos(){const active={},nearMap={};
 for(const p of P){if(p.type!='video'||!p.mid||!VIDS[p.mid])continue;const e=p.t1==null?dur:p.t1;if(p.on&&t>=p.t0-1.5&&t<=e+.5)nearMap[p.mid]=true;if(vis(p))active[p.mid]=p}
 for(const[mid,V]of Object.entries(VIDS)){const wp=nearMap[mid]?'auto':'metadata';if(V.el.preload!==wp)V.el.preload=wp;const p=active[mid];
  if(p){const vd=Number.isFinite(V.dur)?V.dur:0,rawT=Math.max(0,t-p.t0+p.vin),maxT=Math.max(0,vd-.05),want=(p.vloop&&vd>.1)?(rawT%vd):Math.min(maxT,rawT);
   if(V.g)V.g.gain.value=p.mute?0:p.vol*fadeMul(p);
   if(playing){if(V.el.paused||Math.abs(V.el.currentTime-want)>.35){V.el.currentTime=want;V.el.play().catch(()=>{})}}
   else{if(!V.el.paused)V.el.pause();if(Math.abs(V.el.currentTime-want)>.04)V.el.currentTime=want}}
  else{if(V.g)V.g.gain.value=0;if(!V.el.paused)V.el.pause()}}}
function step(now,OF){const dt=OF?OF.dt:Math.min(.1,Math.max(0,(now-S.lastN)/1000));
 if(!OF){S.lastN=now;if(ac&&playing&&ac.state=='suspended')ac.resume();
  if(hasAudio&&playing){t=Math.min(dur,ac.currentTime-t0);if(t>=dur)pause()}else if(playing){t+=dt;if(t>=dur){if(EX)pause();else t=0}}}
 else t=OF.t;
 if(!OF&&LOOPIO&&playing&&IO.i!=null&&IO.o!=null&&t>=IO.o&&!EX)setT(IO.i);S.dt=dt;S.t=t;S.beat=t*O.bpm/60;const ph=S.beat%1,run=OF?true:playing,live=!OF&&hasAudio&&playing;
 if(OF&&OF.spec)OF.spec();
 else if(live){an.getByteFrequencyData(fd);an2.getByteFrequencyData(fd2)}
 else{const kk=Math.exp(-ph*5),r=Math.random(),al=.4+.6*(Math.floor(S.beat)%2),hz=Math.exp(-((S.beat*2)%1)*6);
  for(let i=0;i<512;i++)fd[i]=run?255*(.12+.7*kk*Math.exp(-i/45)+.25*r*Math.exp(-i/180)*al):6;
  for(let j=0;j<2048;j++)fd2[j]=run?255*Math.min(1,.06+.75*kk*Math.exp(-j/40)+.28*(.5+.5*Math.sin(S.t*1.7+j/55))*Math.exp(-j/500)+.35*hz*r*(j>400?1:.15)):3}
 eqCalc(dt);S.lo=band(0,8);S.mi=band(8,60);S.hi=band(60,220);S.all=(S.lo+S.mi+S.hi)/3;
 S.acc+=dt;while(S.acc>=1/60){S.acc-=1/60;const ps=(k,v)=>{HS[k].push(v);if(HS[k].length>400)HS[k].shift()};ps('m',S.all*1.6);ps('me',S.mi*1.5);ps('hi',S.hi*2.2);ps('k',S.lo);ps('sn',S.hi*((S.beat%2)>=1?2.4:.7))}
 if(run)score+=S.all*3600*dt;
 if(!OF){syncVideos();if(RP&&t>=RP.e&&!EX)setT(RP.s)}}
// ---------- minimal MP4 muxer (H.264 + AAC), faststart layout
function Mp4Mux(o){
 const CT=Math.floor(Date.now()/1000)+2082844800;
 const W=o.w,H=o.h,VTS=90000,vs=[],as=[];let avcC=null,asc=null,asr=o.sampleRate||48000,ach=o.channels||2,codecA='aac',preskip=312;
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],u16=n=>[(n>>8)&255,n&255],str=s=>[...s].map(c=>c.charCodeAt(0));
 const cat=a=>{let n=0;for(const x of a)n+=x.length;const r=new Uint8Array(n);let p=0;for(const x of a){r.set(x,p);p+=x.length}return r};
 const box=(t,...p)=>{const b=cat(p.map(x=>x instanceof Uint8Array?x:new Uint8Array(x)));return cat([new Uint8Array([...u32(b.length+8),...str(t)]),b])};
 const full=(t,v,f,...p)=>box(t,[v,(f>>16)&255,(f>>8)&255,f&255],...p);
 const zeros=n=>new Array(n).fill(0);
 const MATRIX=[...u32(0x10000),0,0,0,0,0,0,0,0,...u32(0x10000),0,0,0,0,0,0,0,0,...u32(0x40000000)];
 function stts(samples){const runs=[];for(const s of samples){const l=runs[runs.length-1];if(l&&l[1]===s.dur)l[0]++;else runs.push([1,s.dur])}return full('stts',0,0,u32(runs.length),runs.flatMap(r=>[...u32(r[0]),...u32(r[1])]))}
 // chunking: group samples into ~1s chunks by decode time
 function chunks(samples,ts){const ch=[];let cur=null;for(const s of samples){const c=Math.floor(s.dts/ts);if(!cur||cur.c!==c){cur={c,t:c,items:[]};ch.push(cur)}cur.items.push(s)}return ch}
 function stbl(entry,samples,ts,offsets,isV){
  const ch=chunks(samples,ts),runs=[];ch.forEach((c,i)=>{const l=runs[runs.length-1];if(l&&l[1]===c.items.length)return;runs.push([i+1,c.items.length])});
  const parts=[full('stsd',0,0,u32(1),entry),stts(samples)];
  if(isV&&samples.some(s=>s.cto)){const neg=samples.some(s=>s.cto<0),rr2=[];for(const s of samples){const l=rr2[rr2.length-1];if(l&&l[1]===s.cto)l[0]++;else rr2.push([1,s.cto])}parts.push(full('ctts',neg?1:0,0,u32(rr2.length),rr2.flatMap(q=>[...u32(q[0]),...u32(q[1]>>>0)])))}
  if(isV){const ks=[];samples.forEach((s,i)=>{if(s.key)ks.push(i+1)});if(ks.length&&ks.length<samples.length)parts.push(full('stss',0,0,u32(ks.length),ks.flatMap(u32)))}
  parts.push(full('stsc',0,0,u32(runs.length),runs.flatMap(r=>[...u32(r[0]),...u32(r[1]),...u32(1)])));
  parts.push(full('stsz',0,0,u32(0),u32(samples.length),samples.flatMap(s=>u32(s.data.length))));
  parts.push(full('stco',0,0,u32(ch.length),ch.flatMap((c,i)=>u32(offsets?offsets[i]:0))));
  return {box:box('stbl',...parts),ch}}
 function trak(id,isV,entry,samples,ts,offsets,dur){
  const durMs=Math.round(dur*1000),hs=isV?[...str('vide')]:[...str('soun')],{box:sb,ch}=stbl(entry,samples,ts,offsets,isV);
  const tkhd=full('tkhd',0,3,u32(CT),u32(CT),u32(id),u32(0),u32(durMs),zeros(8),u16(0),u16(0),u16(isV?0:0x100),u16(0),MATRIX,u32(isV?W<<16:0),u32(isV?H<<16:0));
  const mdhd=full('mdhd',0,0,u32(CT),u32(CT),u32(ts),u32(Math.round(dur*ts)),u16(0x55c4),u16(0));
  const hdlr=full('hdlr',0,0,u32(0),hs,zeros(12),[...str(isV?'VideoHandler':'SoundHandler'),0]);
  const media=isV?full('vmhd',0,1,u16(0),zeros(6)):full('smhd',0,0,u16(0),u16(0));
  const dinf=box('dinf',full('dref',0,0,u32(1),full('url ',0,1)));
  return {box:box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',media,dinf,sb))),ch}}
 const sz=a=>a.reduce((n,s)=>n+s.data.length,0);
 const des=(tag,body)=>[tag,0x80,0x80,0x80,body.length,...body];
 return{
  setVideo(desc){avcC=desc instanceof Uint8Array?desc:new Uint8Array(desc)},
  setAudio(desc,sr,ch,codec){if(codec&&codec!=='aac')throw new Error('Only AAC-LC audio may be packaged in this MP4.');asc=desc instanceof Uint8Array?desc:new Uint8Array(desc||[]);asr=sr;ach=ch},
  addVideo(data,dts,dur,key,cto){vs.push({data,dts,dur,key,cto:cto||0})},
  addAudio(data,dts,dur){as.push({data,dts,dur})},
  finish(){
   if(!vs.length||!avcC)throw new Error('no video');
   const vdur=(vs[vs.length-1].dts+vs[vs.length-1].dur)/VTS,adur=as.length?(as[as.length-1].dts+as[as.length-1].dur)/asr:0,total=Math.max(vdur,adur);
   const avc1=box('avc1',zeros(6),u16(1),zeros(16),u16(W),u16(H),u32(0x480000),u32(0x480000),u32(0),u16(1),zeros(32),u16(0x18),u16(0xffff),box('avcC',avcC));
   const esBody=as.length&&asc?[...u16(1),0,...des(4,[0x40,0x15,0,0,0,...u32(0),...u32(0),...des(5,[...asc])]),...des(6,[2])]:[];
   const mp4a=!as.length?null:box('mp4a',zeros(6),u16(1),zeros(8),u16(ach),u16(16),u16(0),u16(0),u32(asr*65536>>>0),full('esds',0,0,des(3,esBody)));
   const build=(vo,ao)=>{const parts=[];const v=trak(1,true,avc1,vs,VTS,vo,vdur);parts.push(v.box);let a=null;if(as.length){a=trak(2,false,mp4a,as,asr,ao,adur);parts.push(a.box)}
    const mvhd=full('mvhd',0,0,u32(CT),u32(CT),u32(1000),u32(Math.round(total*1000)),u32(0x10000),u16(0x100),u16(0),zeros(8),MATRIX,zeros(24),u32(as.length?3:2));
    return {moov:box('moov',mvhd,...parts),v,a}};
   const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
   let b0=build(null,null),moovSize=b0.moov.length,base=ftyp.length+moovSize+8;
   // interleave chunk order by time
   const vch=b0.v.ch,ach_=b0.a?b0.a.ch:[],order=[];vch.forEach((c,i)=>order.push({k:'v',i,t:c.items[0].dts/VTS}));ach_.forEach((c,i)=>order.push({k:'a',i,t:c.items[0].dts/asr}));order.sort((x,y)=>x.t-y.t||(x.k=='v'?-1:1));
   const vo=[],ao=[];let p=base;for(const e of order){const c=(e.k=='v'?vch:ach_)[e.i];if(p>0xFFFFFFFF)throw new Error('Export exceeds the 4 GB standard MP4 limit. Try a shorter range or lower quality.');(e.k=='v'?vo:ao)[e.i]=p;p+=sz(c.items)}
   const fin=build(vo,ao),mdatSize=p-base;if(mdatSize+8>0xFFFFFFFF)throw new Error('Export exceeds the 4 GB standard MP4 limit. Try a shorter range or lower quality.');const hdr=new Uint8Array([...u32(mdatSize+8),...str('mdat')]);
   if(fin.moov.length!==moovSize)throw new Error('moov size mismatch');
   const out=[ftyp,fin.moov,hdr];for(const e of order){const c=(e.k=='v'?vch:ach_)[e.i];for(const s of c.items)out.push(s.data)}
   return new Blob(out,{type:'video/mp4'})}}}
// ---------- smooth (frame-by-frame) export: WebCodecs + built-in MP4 muxer
const FFTC={};
function fft(re,im){const N=re.length;let c=FFTC[N];if(!c){const rev=new Uint32Array(N),cs=new Float32Array(N/2),sn=new Float32Array(N/2),bits=Math.log2(N);for(let i=0;i<N;i++){let r=0,x=i;for(let b=0;b<bits;b++){r=(r<<1)|(x&1);x>>=1}rev[i]=r}for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=-Math.sin(2*Math.PI*i/N)}c=FFTC[N]={rev,cs,sn}}
 const{rev,cs,sn}=c;for(let i=0;i<N;i++){const j=rev[i];if(j>i){let q=re[i];re[i]=re[j];re[j]=q;q=im[i];im[i]=im[j];im[j]=q}}
 for(let size=2;size<=N;size<<=1){const half=size>>1,step=N/size;for(let i=0;i<N;i+=size)for(let j=0,k=0;j<half;j++,k+=step){const a=i+j,b=a+half,wr=cs[k],wi=sn[k],tr=re[b]*wr-im[b]*wi,ti=re[b]*wi+im[b]*wr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}}
function mkAna(N,minDb,maxDb,tc){const win=new Float32Array(N),re=new Float32Array(N),im=new Float32Array(N),prev=new Float32Array(N/2);for(let i=0;i<N;i++)win[i]=.42-.5*Math.cos(2*Math.PI*i/N)+.08*Math.cos(4*Math.PI*i/N);
 return(m,pos,out,tcE)=>{for(let i=0;i<N;i++){const j=pos-N+i;re[i]=(j>=0&&j<m.length?m[j]:0)*win[i];im[i]=0}fft(re,im);
  for(let k=0;k<N/2;k++){const mag=Math.hypot(re[k],im[k])/N;prev[k]=tcE*prev[k]+(1-tcE)*mag;const v=(20*Math.log10(prev[k]+1e-12)-minDb)/(maxDb-minDb)*255;out[k]=v<0?0:v>255?255:Math.round(v)}}}
function fadeGain(param,base,o,cs,ce,vol,fi,fo){const T=u=>base+(u-o),f=u=>{let m=1;if(fi>0)m=Math.min(m,Math.max(0,(u-cs)/fi));if(fo>0)m=Math.min(m,Math.max(0,(ce-u)/fo));return vol*m};
 const u0=Math.max(o,cs);param.setValueAtTime(f(u0),T(u0));
 const raw=(fi>0&&fo>0&&fi+fo>ce-cs)?[(cs*fo+ce*fi)/(fi+fo),ce]:[...(fi>0?[cs+fi]:[]),...(fo>0?[ce-fo]:[]),ce];
 const ks=[...new Set(raw.filter(u=>u>u0+1e-6&&u<=ce+1e-6).sort((a,b)=>a-b))];let last=u0;for(const u of ks){if(u>last+1e-6){param.linearRampToValueAtTime(f(u),T(u));last=u}}}
async function videoAudio(mid){const V=VIDS[mid];if(!V)return null;if(V.ab===undefined){try{V.ab=await new OfflineAudioContext(2,1,48000).decodeAudioData(await MEDIA[mid].blob.arrayBuffer())}catch(_){V.ab=null}}return V.ab}
async function renderMix(s0,s1,sr){const n=Math.ceil((s1-s0)*sr);if(n<1)return null;const oc=new OfflineAudioContext(2,n,sr);let any=false;
 const add=(buf,cs,ce,inn,vol,fi,fo)=>{if(ce<=s0||cs>=s1)return;const st=Math.max(cs,s0),en=Math.min(ce,s1),off=inn+Math.max(0,s0-cs);if(off>=buf.duration)return;const playDur=Math.min(en-st,buf.duration-off);if(playDur<=0)return;const src=oc.createBufferSource(),g=oc.createGain();src.buffer=buf;src.connect(g);g.connect(oc.destination);fadeGain(g.gain,0,s0,cs,ce,vol,fi,fo);src.start(Math.max(0,cs-s0),off,playDur);any=true};
 for(const c of SND){if(!audible(c)||c.mute)continue;add(c.buf,c.start,c.start+c.len,c.in,c.vol,c.fi||0,c.fo||0)}
 for(const p of P){if(p.type!='video'||!p.mid||!p.on||p.mute)continue;const ab=await videoAudio(p.mid);if(ab)add(ab,p.t0,p.t1==null?dur:p.t1,p.vin,p.vol,p.fi||0,p.fo||0)}
 return any?await oc.startRendering():null}
async function pickVideoCfg(w,h,fps){const mb=Math.ceil(w/16)*Math.ceil(h/16)*fps;
 for(const[lv,lim]of[[0x28,245760],[0x32,589824],[0x33,983040],[0x34,2073600],[0x3e,8355840]]){if(mb>lim)continue;
  const cfg={codec:'avc1.6400'+lv.toString(16).padStart(2,'0'),width:w,height:h,bitrate:Math.min(80e6,Math.round(w*h*Math.min(fps,60)*.1*(fps>60?.8:1))),framerate:fps,avc:{format:'avc'},latencyMode:'quality'};
  try{const r=await VideoEncoder.isConfigSupported(cfg);if(r&&r.supported)return cfg}catch(_){}}
 return null}
async function pickAudioCfg(sr,ch){for(const br of[256000,192000]){const cfg={codec:'mp4a.40.2',sampleRate:sr,numberOfChannels:ch,bitrate:br};try{const r=await AudioEncoder.isConfigSupported(cfg);if(r&&r.supported)return cfg}catch(_){}}return null}
async function probeAac(cfg){let enc=null;try{let d=null,err=null;enc=new AudioEncoder({output:(c,m)=>{if(m&&m.decoderConfig&&m.decoderConfig.description)d=new Uint8Array(m.decoderConfig.description)},error:e=>{err=e}});enc.configure(cfg);const ad=new AudioData({format:'f32-planar',sampleRate:cfg.sampleRate,numberOfFrames:4096,numberOfChannels:cfg.numberOfChannels,timestamp:0,data:new Float32Array(4096*cfg.numberOfChannels)});enc.encode(ad);ad.close();await enc.flush();if(err)return false;return d?(d[0]>>3)===2:true}catch(_){return false}finally{if(enc&&enc.state!=='closed'){try{enc.close()}catch(_){}}}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function seekVideos(tt,fps){const eps=Math.min(.002,.25/(fps||60)),active={},jobs=[];
 for(const p of P){if(p.type!='video'||!p.mid||!VIDS[p.mid])continue;if(p.on&&tt>=p.t0&&(p.t1==null||tt<p.t1))active[p.mid]=p}
 for(const[mid,p]of Object.entries(active)){const V=VIDS[mid];if(V.el.preload!=='auto')V.el.preload='auto';const vd=Number.isFinite(V.dur)?V.dur:0,rawT=Math.max(0,tt-p.t0+p.vin),want=(p.vloop&&vd>.1)?(rawT%vd):Math.min(Math.max(0,vd-.04),rawT);
  if(Math.abs(V.el.currentTime-want)<eps&&V.el.readyState>=2)continue;V.el.pause();jobs.push(new Promise(r=>{let d=false;const f=()=>{if(!d){d=true;V.el.removeEventListener('seeked',f);r()}};V.el.addEventListener('seeked',f);setTimeout(f,900);V.el.currentTime=want}))}
 if(jobs.length)await Promise.all(jobs)}
const canOffline=()=>!!(window.VideoEncoder&&window.VideoFrame&&window.OfflineAudioContext&&window.AudioEncoder&&window.AudioData);
async function exportSmooth(){
 xResetRes();
 const maxRes=hooks.getMaxExportRes?.()||3840,long=Math.min(maxRes,+$('xr').value),ar=SH/SW;let fps=+$('xf').value,w,h;if(SH>=SW){h=long;w=Math.round(long/ar)}else{w=long;h=Math.round(long*ar)}w&=~1;h&=~1;
 if($('xcom').checked){if(fps>60)fps=60;while(lvlOf(w,h,fps)>51&&fps>24)fps=fps>30?30:24}
 const s0=Math.max(0,+$('xs').value||0),s1=Math.min(dur,+$('xe').value||dur),setM=s=>$('xm').textContent=s;
 if(s1-s0<.5){setM('Pick a range of at least half a second.');return}
 const E={offline:true,stop:false};EX=E;$('xb').textContent='Stop & save';const keepT=t;pause();
 const saved={eq:S.eq.slice(),pk:S.pk.slice(),score,acc:S.acc};let fallback=false,venc=null,aenc=null;
 try{
  setM('Preparing…');const SR=48000;let mix=null;try{mix=await renderMix(s0,s1,SR)}catch(e){mix=null}
  const vcfg=await pickVideoCfg(w,h,fps);if(!vcfg)throw new Error('This browser has no H.264 encoder for that size / frame rate. Try a lower quality or the real-time engine.');
  let acfg=null;if(mix){acfg=await pickAudioCfg(SR,2);if(acfg&&!(await probeAac(acfg)))acfg=null;if(!acfg){fallback=true;throw new Error('fallback')}}
  const mux=Mp4Mux({w,h,sampleRate:SR,channels:2}),vq=[],aq=[];let vErr=null,aErr=null,haveAvc=false,asc=null;
  venc=new VideoEncoder({output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);if(!haveAvc&&m&&m.decoderConfig&&m.decoderConfig.description){mux.setVideo(new Uint8Array(m.decoderConfig.description));haveAvc=true}vq.push({d,ts:c.timestamp,key:c.type==='key'})},error:e=>{vErr=e}});venc.configure(vcfg);
  let L=null,R=null,mono=null;if(mix){L=mix.getChannelData(0);R=mix.numberOfChannels>1?mix.getChannelData(1):L;mono=new Float32Array(L.length);for(let i=0;i<L.length;i++)mono[i]=(L[i]+R[i])*.5}
  const A1=mkAna(1024,-100,-30,.78),A2=mkAna(4096,-90,-28,.55),tc1=Math.pow(.78,60/fps),tc2=Math.pow(.55,60/fps);
  S.sr=SR;S.eq=[];S.pk=[];S.acc=0;score=0;for(const k in HS)HS[k].length=0;
  const k=w/SW,N=Math.max(1,Math.round((s1-s0)*fps)),ec=document.createElement('canvas');ec.width=w;ec.height=h;const cx=ec.getContext('2d',{alpha:false}),pvx=pvc.getContext('2d',{alpha:false}),T0=performance.now(),kf=Math.round(fps);let done=0,lastUI=0;
  for(let i=0;i<N;i++){if(E.stop)break;if(vErr)throw vErr;const tt=s0+i/fps;await seekVideos(tt,fps);
   const OF={t:tt,dt:1/fps,spec:mono?()=>{const pos=Math.round((tt-s0)*SR)+1;A1(mono,pos,fd,tc1);A2(mono,pos,fd2,tc2)}:null};
   step(0,OF);render(cx,k);const vf=new VideoFrame(ec,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});try{venc.encode(vf,{keyFrame:i%kf===0})}finally{vf.close()}done=i+1;
   while(venc.encodeQueueSize>4){await sleep(2);if(vErr)throw vErr}
   const now=performance.now();if(now-lastUI>250){lastUI=now;const sp=done/((now-T0)/1000);setM(`Rendering frame ${done}/${N} (${Math.round(done/N*100)}%) · ${sp.toFixed(1)} fps · ~${Math.max(0,Math.round((N-done)/Math.max(.1,sp)))}s left`);try{pvx.drawImage(ec,0,0,pvc.width,pvc.height)}catch(_){}}
   if(i%6===5)await sleep(0)}
  if(vErr)throw vErr;setM('Finishing video…');await venc.flush();venc.close();venc=null;if(vErr)throw vErr;
  if(mix&&acfg){aenc=new AudioEncoder({output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);if(!asc&&m&&m.decoderConfig&&m.decoderConfig.description)asc=new Uint8Array(m.decoderConfig.description);aq.push({d,dur:c.duration?Math.round(c.duration*SR/1e6):1024})},error:e=>{aErr=e}});aenc.configure(acfg);
   const total=Math.min(L.length,Math.round(done/fps*SR));setM('Encoding audio…');
   for(let p=0;p<total;p+=4800){const n=Math.min(4800,total-p),buf=new Float32Array(2*n);buf.set(L.subarray(p,p+n),0);buf.set(R.subarray(p,p+n),n);const ad=new AudioData({format:'f32-planar',sampleRate:SR,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(p/SR*1e6),data:buf});try{aenc.encode(ad)}finally{ad.close()}while(aenc.encodeQueueSize>8){await sleep(2);if(aErr)throw aErr}}
   await aenc.flush();aenc.close();aenc=null;if(aErr)throw aErr;if(asc&&(asc[0]>>3)!==2)throw new Error('The audio encoder did not produce AAC-LC.');mux.setAudio(asc||new Uint8Array([0x11,0x90]),SR,2,'aac');let ad_=0;aq.forEach(a=>{mux.addAudio(a.d,ad_,a.dur);ad_+=a.dur})}
  if(!vq.length||!haveAvc)throw new Error('The encoder produced no video.');
  let prev=-1;vq.forEach((c,i)=>{const dts=Math.round(c.ts*.09);if(dts<=prev)throw new Error('The encoder reordered frames; use the real-time engine.');prev=dts;const nx=i+1<vq.length?Math.round(vq[i+1].ts*.09):dts+Math.round(90000/fps);mux.addVideo(c.d,dts,Math.max(1,nx-dts),c.key)});
  const base=safeName(O.title,'beat-visual'),res=await finishExport(mux.finish(),base,{w,h,fps,dur:done/fps,engine:'smooth'});
  setM(`Done ✓ ${res.kind.toUpperCase()} ${w}×${h} · ${fps} fps · ${done} frames in ${Math.round((performance.now()-T0)/1000)}s${E.stop?' (stopped early)':''}${res.info&&!res.info.ok?' — see the warning below':''}.`)
 }catch(err){if(fallback){setM('This device cannot encode AAC-LC audio for MP4 — switching to the real-time engine (H.264 + AAC MP4 if your browser supports it).');}else setM('Export failed: '+(err&&err.message||err))}
 finally{if(venc&&venc.state!=='closed'){try{venc.close()}catch(_){}}if(aenc&&aenc.state!=='closed'){try{aenc.close()}catch(_){}}delete S.sr;S.eq=saved.eq;S.pk=saved.pk;score=saved.score;S.acc=saved.acc;t=keepT;EX=null;$('xb').textContent='Export video'}
 if(fallback)exportLive()}

const updExpHint=()=>{if(EX)return;$('xm').textContent=$('xmode2').value==='smooth'?'Smooth engine renders frame by frame via WebCodecs to H.264 + AAC MP4 (falls back to real-time if unsupported). Keep this tab open while exporting.':'Real-time engine records while audio plays, so a 15 s clip takes about 15 s. Keep this tab open and in front. Chrome/Edge save MP4 when supported, otherwise WebM.'};
$('xmode2').onchange=updExpHint;updExpHint();
$('xb').onclick=()=>{if(EX){EX.stop=true;return}if($('xmode2').value=='smooth'){if(canOffline()){exportSmooth();return}msg('Smooth export needs Chrome or Edge — using real-time instead.')}exportLive()};
function frame(now){requestAnimationFrame(frame);if(!document.body.classList.contains('ed'))return;
 if(EX){if(now-FR>250){FR=now;if(!$('tm').hidden)$('tm').textContent=tcs(t)+' / '+tcs(dur)}return}
 if(!(playing||D||TD||TS||REV||HAND||MQ)&&now-FR<130)return;if(REV){const rd=Math.min(.1,Math.max(0,(now-S.lastN)/1000));t=Math.max(0,t+REV*rd);if(t<=0){REV=0;$('pb').textContent='\u25b6'}}FR=now;
 step(now);PR=pvc.getBoundingClientRect();const pc=pvc.getContext('2d',{alpha:false}),k2=pvc.width/SW;const c0=performance.now();render(pc,k2);overlay(pc,k2);placeFT();PVT=PVT*.92+(performance.now()-c0)*.08;if(PVQ==0&&++PVN>90&&PVT>20&&PVA>420){PVA=Math.round(PVA*.8);pvc.width=PVW();pvc.height=Math.round(PVW()*SH/SW);PVN=0;PVT=0;msg('Preview quality lowered for smoother playback')}
 if(!$('tm').hidden)$('tm').textContent=tcs(t)+' / '+tcs(dur);const ph=$('tph');if(ph){const px=LW+t*PXS;ph.style.left=px+'px';const sc=$('tls');if(playing&&(px>sc.scrollLeft+sc.clientWidth-40||px<sc.scrollLeft+LW))sc.scrollLeft=Math.max(0,px-LW-70)}}

requestAnimationFrame(frame);
// ---------- MIDI extractor (audio → MIDI)
const tick=()=>new Promise(r=>setTimeout(r,0));
function monoSeg(c){const b=c.buf,sr=b.sampleRate,i0=Math.floor(c.in*sr),i1=Math.min(b.length,Math.floor((c.in+c.len)*sr)),L=b.getChannelData(0),R=b.numberOfChannels>1?b.getChannelData(1):null,o=new Float32Array(Math.max(0,i1-i0));for(let i=0;i<o.length;i++)o[i]=R?(L[i0+i]+R[i0+i])*.5:L[i0+i];return{x:o,sr}}
function decim(x,f){if(f<=1)return x;const n=Math.floor(x.length/f),o=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<f;j++)s+=x[i*f+j];o[i]=s/f}return o}
async function pitchTrack(x,sr2,fmin,fmax,hop,label){const W=512,tmin=Math.max(2,Math.floor(sr2/fmax)),tmax=Math.min(Math.floor(sr2/fmin),W),nF=Math.max(0,Math.floor((x.length-W-tmax)/hop)),out=new Array(nF).fill(0),d=new Float32Array(tmax+2),cm=new Float32Array(tmax+2),rm=new Float32Array(nF);let rmax=0;
 for(let k=0;k<nF;k++){const o=k*hop;let e=0;for(let j=0;j<W;j+=2)e+=x[o+j]*x[o+j];rm[k]=Math.sqrt(e/(W/2));if(rm[k]>rmax)rmax=rm[k]}
 for(let k=0;k<nF;k++){if(k%150==0){msg(`Extracting ${label}… ${Math.round(k/nF*100)}%`);await tick()}
  if(rm[k]<rmax*.07)continue;const o=k*hop;
  for(let tau=1;tau<=tmax;tau++){let s=0;for(let j=0;j<W;j+=2){const q=x[o+j]-x[o+j+tau];s+=q*q}d[tau]=s}
  let run=0,best=0;for(let tau=1;tau<=tmax;tau++){run+=d[tau];cm[tau]=run>0?d[tau]*tau/run:1}
  for(let tau=tmin;tau<tmax;tau++){if(cm[tau]<.2){while(tau+1<tmax&&cm[tau+1]<cm[tau])tau++;best=tau;break}}
  if(best){let bt=best;if(best>1&&best<tmax){const y0=cm[best-1],y1=cm[best],y2=cm[best+1],dn=y0-2*y1+y2;if(Math.abs(dn)>1e-9)bt=best+Math.max(-.5,Math.min(.5,.5*(y0-y2)/dn))}out[k]=sr2/bt}}
 return out}
function notesFromPitch(Pf,hopSec,t0){const m=Pf.map(f=>f>0?Math.round(69+12*Math.log2(f/440)):0);
 const s=m.map((v,i)=>{const w=[];for(let k=-2;k<=2;k++){const q=m[i+k];if(q)w.push(q)}if(w.length<3)return 0;w.sort((a,b)=>a-b);return w[w.length>>1]});
 const notes=[];let cur=null;
 s.forEach((v,i)=>{if(cur&&v===cur.p){cur.e=i+1}else{if(cur&&cur.e-cur.s>=3)notes.push(cur);cur=v?{p:v,s:i,e:i+1}:null}});if(cur&&cur.e-cur.s>=3)notes.push(cur);
 return notes.map(n=>({b:t0+n.s*hopSec,l:(n.e-n.s)*hopSec,p:n.p}))}
async function drumNotes(x,sr,t0){const blk=Math.max(32,Math.floor(sr*.004)),nb=Math.floor(x.length/blk),bs=blk/sr,E=[new Float32Array(nb),new Float32Array(nb),new Float32Array(nb)],A=fc=>1-Math.exp(-2*Math.PI*fc/sr),a1=A(150),a2=A(900),a3=A(3500),a4=A(7000);let l1=0,l2=0,l3=0,l4=0;
 for(let b=0;b<nb;b++){let k=0,s=0,h=0;const o=b*blk;for(let j=0;j<blk;j++){const v=x[o+j];l1+=a1*(v-l1);l2+=a2*(v-l2);l3+=a3*(v-l3);l4+=a4*(v-l4);k+=Math.abs(l1);s+=Math.abs(l3-l2);h+=Math.abs(v-l4)}E[0][b]=Math.sqrt(k/blk);E[1][b]=Math.sqrt(s/blk);E[2][b]=Math.sqrt(h/blk);if(b%3000==0){msg(`Extracting drums… ${Math.round(b/nb*100)}%`);await tick()}}
 const notes=[],Fx=[0,1,2].map(b=>{const e=E[b],f=new Float32Array(nb);let gm=0;for(let i=1;i<nb;i++){f[i]=Math.max(0,e[i]-e[i-1]);if(f[i]>gm)gm=f[i]}return{f,gm:gm||1}});
 const NF=(b,i)=>Fx[b].f[i]/Fx[b].gm,dom=(b,i,th)=>{let mx=0;for(let k=i-2;k<=i+2;k++)for(let q=0;q<3;q++)mx=Math.max(mx,NF(q,Math.max(0,Math.min(nb-1,k))));return NF(b,i)>=th*mx};
 for(const[band,pitch,gap,mult,th]of[[0,36,.09,1.5,.7],[1,38,.1,1.8,.92],[2,42,.04,2.0,.7]]){const{f,gm}=Fx[band],pre=new Float32Array(nb+1);for(let i=0;i<nb;i++)pre[i+1]=pre[i]+f[i];const R=25,g=Math.ceil(gap/bs);let lastI=-1e9;
  for(let i=3;i<nb-3;i++){const lo=Math.max(0,i-R),hi=Math.min(nb,i+R),mean=(pre[hi]-pre[lo])/(hi-lo),thr=Math.max(mean*mult*2,gm*.12);
   if(f[i]>thr&&f[i]>=f[i-1]&&f[i]>=f[i+1]&&f[i]>=f[i-2]&&f[i]>=f[i+2]&&i-lastI>=g&&dom(band,i,th)){notes.push({b:t0+i*bs,l:.1,p:pitch});lastI=i}}}
 notes.sort((a,b)=>a.b-b.b);return notes}
const mkTrack=(name,notes)=>notes.length?{name,notes,min:Math.min(...notes.map(n=>n.p)),max:Math.max(...notes.map(n=>n.p)),loop:0,secs:true,ext:true}:null;
async function extractClip(c,mode){const{x,sr}=monoSeg(c),out=[],nm=l=>(c.kind=='song'?'':c.name+' · ')+l;
 if(mode=='auto')mode=c.kind=='song'?'all':/drum|kick|snare|hat|perc|clap|tom|cymb/i.test(c.name)?'drums':/bass|808|sub/i.test(c.name)?'bass':'melody';
 const want=m=>mode=='all'||mode==m;
 if(want('melody')){const f=Math.max(1,Math.round(sr/11025)),sr2=sr/f,y=decim(x,f),hp=new Float32Array(y.length),al=1-Math.exp(-2*Math.PI*120/sr2);let lp=0;for(let i=0;i<y.length;i++){lp+=al*(y[i]-lp);hp[i]=y[i]-lp}
  out.push(mkTrack(nm('Melody'),notesFromPitch(await pitchTrack(hp,sr2,150,1400,256,'melody'),256/sr2,c.start)))}
 if(want('bass')){const f=Math.max(1,Math.round(sr/5512)),sr2=sr/f;out.push(mkTrack(nm('Bass'),notesFromPitch(await pitchTrack(decim(x,f),sr2,30,260,128,'bass'),128/sr2,c.start)))}
 if(want('drums'))out.push(mkTrack(nm('Drums'),await drumNotes(x,sr,c.start)));
 return out.filter(Boolean)}
let exBusy=false;
async function runExtract(clips,mode){if(exBusy)return;exBusy=true;const fresh=[];
 try{for(const c of clips){const trs=await extractClip(c,mode);for(const tr of trs){MT=MT.filter(m=>!(m.ext&&m.name==tr.name));MT.push(tr);fresh.push(tr)}}
  if(!fresh.length){msg('No notes found. Try a cleaner stem.');return}
  const ord=n=>/melody/i.test(n)?0:/bass/i.test(n)?1:2,mids=P.filter(p=>p.type=='mid');
  fresh.slice().sort((a,b)=>ord(a.name)-ord(b.name)).forEach((tr,i)=>{if(mids[i])mids[i].src=MT.indexOf(tr)});
  dirty=true;list();msg(`Extracted ${fresh.length} MIDI track${fresh.length==1?'':'s'} ✓ Pick tracks on each MIDI panel, or add more MIDI panels for the rest.`)}
 catch(e){msg('Extraction failed: '+(e.message||e))}finally{exBusy=false}}
function renderExtSrc(){const el=$('xsrc');if(!el)return;const cur=el.value;el.innerHTML=SND.filter(c=>c.kind!='sfx').map(c=>`<option value="${c.id}">${esc(c.name)} (${c.kind})</option>`).join('')||'<option value="">No audio yet</option>';if(cur)el.value=cur}
function renderMtl(){const el=$('mtl');if(!el)return;el.innerHTML=MT.length?MT.map((m,i)=>`<div class="srow" data-i="${i}"><b style="flex:1">${esc(m.name)}</b><small>${m.notes.length} notes${m.ext?' · extracted':''}</small><button data-a="x">✕</button></div>`).join(''):'<p class="hint">No MIDI tracks yet.</p>'}
$('mtl').onclick=e=>{if(e.target.dataset.a!='x')return;const i=+e.target.closest('.srow').dataset.i;MT.splice(i,1);P.forEach(p=>{if(p.type=='mid'&&MT.length)p.src=Math.min(p.src,MT.length-1)});dirty=true;list()};
$('xgo').onclick=()=>{const c=SND.find(x=>x.id==$('xsrc').value);if(!c){msg('Add a song or stems first.');return}runExtract([c],$('xmode').value)};
$('xall').onclick=()=>{const l=SND.filter(c=>c.kind!='sfx');if(!l.length){msg('Add a song or stems first.');return}runExtract(l,'auto')};
function vlq(n){const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b}
function midiFile(){const ppq=480,trks=[],tp=Math.round(6e7/O.bpm),te=new TextEncoder();trks.push([0,255,81,3,(tp>>16)&255,(tp>>8)&255,tp&255,0,255,47,0]);
 MT.forEach(T=>{const ev=[],k=T.secs?O.bpm/60*ppq:ppq;T.notes.forEach(n=>{const st=Math.max(0,Math.round(n.b*k)),en=Math.max(st+1,Math.round((n.b+n.l)*k));ev.push([st,1,n.p],[en,0,n.p])});ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const ch=/drum/i.test(T.name)?9:0,nm=[...te.encode(String(T.name||'Track'))],d=[0,255,3,...vlq(nm.length),...nm];let last=0;
  ev.forEach(e=>{vlq(e[0]-last).forEach(v=>d.push(v));last=e[0];d.push(e[1]?0x90|ch:0x80|ch,e[2],e[1]?100:0)});d.push(0,255,47,0);trks.push(d)});
 const out=[77,84,104,100,0,0,0,6,0,1,0,trks.length,ppq>>8,ppq&255];trks.forEach(d=>{out.push(77,84,114,107,(d.length>>>24)&255,(d.length>>16)&255,(d.length>>8)&255,d.length&255);for(const v of d)out.push(v)});return new Uint8Array(out)}
$('xdl').onclick=()=>{if(!MT.length){msg('No MIDI tracks yet.');return}saveFile(safeName(O.title,'tracks')+'.mid',new Blob([midiFile()],{type:'audio/midi'}))};

const nearAsp=a=>a>1.6?'1.7778':a>1.1?'1.25':a>.9?'1':'0.5625',aspL=a=>a>1.6?'9:16':a>1.1?'4:5':a>.9?'1:1':'16:9';
// ---------- storage (IndexedDB)
const DB=new Promise((res,rej)=>{try{const r=indexedDB.open('beatstudio',1);r.onupgradeneeded=()=>{const d=r.result;['projects','templates','media'].forEach(s=>d.createObjectStore(s,{keyPath:'id'}))};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const tx=(s,m,fn)=>DB.then(d=>new Promise((res,rej)=>{const t_=d.transaction(s,m),q=fn(t_.objectStore(s));t_.oncomplete=()=>res(q&&q.result);t_.onerror=()=>rej(t_.error)}));
const dbPut=(s,v)=>tx(s,'readwrite',o=>o.put(v)),dbGet=(s,k)=>tx(s,'readonly',o=>o.get(k)),dbAll=s=>tx(s,'readonly',o=>o.getAll()),dbDel=(s,k)=>tx(s,'readwrite',o=>o.delete(k));
// ---------- templates
// Add your own built-in templates here. Fields: id, name, asp (height/width: 1.7778=9:16, 1=1:1, 1.25=4:5, 0.5625=16:9),
// pal ('pink'|'mint'|'peach'|'sky'|'lilac'|'butter' or a {bg,a,b,d,ink,card,op} object), night (true/false),
// O (style overrides: bg 0-3, card 0-3, rad, op, icon, f1, f2, title, prod, key, bpmT, bpm, tsz...), P (optional panel list; omit for the default layout).
const BUILTIN_TEMPLATES=[
 {id:'bubblegum',name:'Bubblegum',asp:1.7778,pal:'pink',O:{}},
 {id:'neon-night',name:'Neon Night',asp:1.7778,pal:'pink',night:true,O:{bg:1,card:1,icon:'✦'}},
 {id:'mint-wide',name:'Mint Wide',asp:.5625,pal:'mint',O:{card:2,rad:12,icon:'●',f2:'Space Grotesk'}},
 {id:'butter-square',name:'Butter Square',asp:1,pal:'butter',O:{bg:2,icon:'★',f2:'Bebas Neue'}},
 {id:'frutiger-aero',name:'Frutiger Aero',asp:1.7778,pal:'aero',O:{bg:4,card:4,rad:26,op:.6,icon:'@orb',f1:'Nunito',f2:'Nunito'}},
 {id:'frutiger-metro',name:'Frutiger Metro',asp:1.7778,pal:'metropop',O:{bg:10,card:8,rad:22,op:.7,icon:'@gstar',f1:'Righteous',f2:'Audiowide',tstroke:10}},
 {id:'metro-tiles',name:'Metro Tiles',asp:1.7778,pal:'metro',O:{bg:6,card:5,rad:0,op:.97,icon:'@tile',f1:'Open Sans',f2:'Open Sans'}},
 {id:'y2k-chrome',name:'Y2K Chrome',asp:1.7778,pal:'chrome',O:{bg:7,card:6,rad:18,op:.55,icon:'@star4',f1:'Orbitron',f2:'Audiowide'}},
 {id:'y2k-pop',name:'Y2K Pop',asp:1.7778,pal:'y2kpop',O:{bg:8,card:7,rad:40,op:.7,icon:'@heart',f1:'Righteous',f2:'Righteous'}}
];
const fixP=p=>({...mk(p.type,1,1,'',0,0),...p});
const presetFor=a=>{const arr=a<.8?PRE_L():PRE_P();flow(arr);return arr};
function withTpl(tp,fn){const o={O:{...O},BASE,C,P,SH,IM,SND,hasAudio,t,sel,IMM,S:{...S}};
 try{const asp=(Number.isFinite(+tp.asp)&&+tp.asp>=.3&&+tp.asp<=3)?+tp.asp:1.7778;Object.keys(O).forEach(k=>delete O[k]);Object.assign(O,defO(),(tp.O&&typeof tp.O==='object')?tp.O:{});O.night=!!tp.night;BASE=normPal(tp.pal);C=O.night?nightify(BASE):{...BASE};if(!(tp.O&&tp.O.op!=null))O.op=C.op;
  SH=Math.round(SW*asp);P=(Array.isArray(tp.P)?tp.P.filter(q=>q&&typeof q==='object'&&TN[q.type]):null);P=P&&P.length?JSON.parse(JSON.stringify(P)).map(fixP):presetFor(asp);IM=null;SND=[];hasAudio=false;t=3;sel=-1;IMM=true;S.t=3;S.beat=3*O.bpm/60;return fn()}
 finally{Object.keys(O).forEach(k=>delete O[k]);Object.assign(O,o.O);BASE=o.BASE;C=o.C;P=o.P;SH=o.SH;IM=o.IM;SND=o.SND;hasAudio=o.hasAudio;t=o.t;sel=o.sel;IMM=o.IMM;Object.assign(S,o.S)}}
function thumbOf(w){const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*SH/SW);isThumbRender=true;try{render(c.getContext('2d'),w/SW)}finally{isThumbRender=false}return c.toDataURL('image/jpeg',.72)}
const TTH={};const tplThumb=tp=>safeThumb(tp.thumb)||TTH[tp.id]||(TTH[tp.id]=withTpl(tp,()=>{for(let i=0;i<512;i++)fd[i]=255*(.15+.6*Math.exp(-i/50)+.2*Math.random()*Math.exp(-i/200));for(let i=0;i<24;i++){S.eq[i]=Math.min(1,.8*Math.exp(-i/16)+.12);S.pk[i]=Math.min(1,S.eq[i]+.1)}return thumbOf(200)}));
function syncInputs(){$('x_t').value=O.title;$('x_p').value=O.prod;$('x_b').value=O.bpmT;$('x_k').value=O.key;$('x_g').value=O.tag;$('tsz').value=O.tsz;$('ic').value=O.icon;$('bgs').value=O.bg;$('cs').value=O.card;$('rad').value=O.rad;$('op').value=O.op*100;$('lb').checked=O.labels;$('f1').value=O.f1;$('f2').value=O.f2;$('nm').checked=O.night;$('bp').value=O.bpm;$('mo').value=O.off;$('win').value=O.win;$('as').value=nearAsp(SH/SW);$('ln').value=O.len;$('pn').value=PNAME;['bg','a','b','d','ink'].forEach(k=>$('c_'+k).value=C[k])}
function resetProject(tp,asp,name){pause();disposeAllMedia();SND=[];MIDmid=null;COVmid=null;MT=[];AE.credits=[];if(typeof aeCredits==='function')aeCredits();if($('aes'))$('aes').innerHTML='';
 Object.keys(O).forEach(k=>delete O[k]);Object.assign(O,defO(),(tp.O&&typeof tp.O==='object')?tp.O:{});O.night=!!tp.night;BASE=normPal(tp.pal);C=O.night?nightify(BASE):{...BASE};O.op=(tp.O&&tp.O.op!=null)?tp.O.op:C.op;
 const ta=(Number.isFinite(+tp.asp)&&+tp.asp>=.3&&+tp.asp<=3)?+tp.asp:1.7778,a=(Number.isFinite(+asp)&&+asp>=.3&&+asp<=3)?+asp:ta;land=a<.8;SH=Math.round(SW*a);
 if(Array.isArray(tp.P)&&tp.P.length&&Math.abs(ta-a)<.01)P=JSON.parse(JSON.stringify(tp.P.filter(q=>q&&typeof q==='object'&&TN[q.type]))).map(fixP);else P=presetFor(a);
 H=[];HR=[];CBI=null;for(const k in GRAVE)delete GRAVE[k];XS.clear();applyGuides(tp.guides);MK.length=0;(tp.mk||[]).forEach(m=>MK.push({...m}));IO.i=tp.io?tp.io.i:null;IO.o=tp.io?tp.io.o:null;LOOPIO=false;REV=0;sel=-1;selA=null;dirty=!!tp.P;t=0;PNAME=name;lastDur=0;O.len=O.len||0;
 pvc.width=PVW();pvc.height=Math.round(PVW()*SH/SW);syncInputs();[...$('sw').children].forEach(b=>b.classList.toggle('on',typeof tp.pal=='string'&&b.dataset.n==tp.pal&&!O.night));renderSnd();recalc();list();updUR()}
function snapshot(){return{id:PID,name:PNAME,updated:Date.now(),asp:SH/SW,O:{...O},pal:BASE,P:JSON.parse(JSON.stringify(P)),snd:SND.map(c=>({id:c.id,name:c.name,kind:c.kind,start:c.start,in:c.in,len:c.len,vol:c.vol,mid:c.mid,ci:c.ci,mute:c.mute,lock:c.lock,fi:c.fi,fo:c.fo})),guides:{...GD,v:[...GD.v],h:[...GD.h],sz:{...GD.sz}},mk:MK.map(m=>({...m})),io:{...IO},midi:MIDmid,cover:COVmid,ext:MT.filter(m=>m.ext).map(m=>({name:m.name,notes:m.notes,min:m.min,max:m.max,secs:true})),credits:AE.credits.slice(0,120)}}
let lastSig='';const extSig=()=>MT.filter(m=>m.ext).map(m=>{let h=0;for(const n of m.notes)h=(h*31+Math.round((n.b||0)*100)+(n.p||0))|0;return m.name+':'+m.notes.length+':'+h});
const sigNow=()=>JSON.stringify([O,BASE,P,SND.map(c=>[c.id,c.name,c.start,c.in,c.len,c.vol,c.ci,c.mute,c.lock,c.fi,c.fo]),extSig(),MIDmid,COVmid,PNAME,GD,MK,IO.i,IO.o,AE.credits.length]);
async function saveProject(toast){if(!PID)return;const rec=snapshot();rec.thumb=thumbOf(220);
 try{for(const[k,m]of Object.entries(MEDIA))if(!m.saved){await dbPut('media',{id:k,blob:m.blob,name:m.name,type:m.type});m.saved=true}await dbPut('projects',rec);lastSig=sigNow();hooks.onProjectSaved?.(rec,MEDIA);if(toast)msg('Saved ✓')}catch(e){msg('Could not save: '+(e&&e.message||e))}}
setInterval(()=>{if(!document.body.classList.contains('ed')||!PID||EX)return;if(sigNow()!==lastSig)saveProject()},4000);
async function restoreMedia(rec){const myPID=PID;msg('Loading project…');const savedSrc=P.map(p=>p.type=='mid'?p.src:null);
 for(const c of rec.snd||[]){if(PID!==myPID)return;const m=await dbGet('media',c.mid);if(!m||PID!==myPID)continue;MEDIA[c.mid]={...m,saved:true};try{const a=await addAudio(m.blob,m.name,c.kind,c.start,c.mid);if(PID!==myPID)return;Object.assign(a,{id:c.id,name:c.name,in:c.in,len:c.len,vol:c.vol,ci:c.ci,mute:c.mute,lock:c.lock,fi:c.fi,fo:c.fo});graveSnd(a)}catch(_){}}
 for(const p of P){if(PID!==myPID)return;if((p.type=='video'||p.type=='image')&&p.mid){const m=await dbGet('media',p.mid);if(PID!==myPID)return;if(!m){p.mid=null;continue}MEDIA[p.mid]={...m,saved:true};if(p.type=='video')await mkVideo(p.mid,m.blob,p.auto?'metadata':'auto');else await mkImage(p.mid,m.blob)}}
 if(PID!==myPID)return;
 if(rec.cover){const m=await dbGet('media',rec.cover);if(m&&PID===myPID){COVmid=rec.cover;MEDIA[COVmid]={...m,saved:true};IM=await mkImage(COVmid,m.blob)}}
 if(PID!==myPID)return;
 if(rec.midi){const m=await dbGet('media',rec.midi);if(m&&PID===myPID){MIDmid=rec.midi;MEDIA[MIDmid]={...m,saved:true};try{const bp=O.bpm;applyMidi(await m.blob.arrayBuffer(),true);O.bpm=bp;O.bpmT=bp+' BPM';$('x_b').value=O.bpmT;$('bp').value=bp}catch(_){}}}
 if(PID!==myPID)return;
 if(rec.ext)MT=MT.concat(rec.ext.map(e=>({...e,ext:true,loop:0})));
 P.forEach((p,idx)=>{if(p.type=='mid'){if(savedSrc[idx]!=null)p.src=savedSrc[idx];if(MT.length)p.src=Math.max(0,Math.min(p.src,MT.length-1))}});
 AE.credits=Array.isArray(rec.credits)?rec.credits:[];if(typeof aeCredits==='function')aeCredits();recalc();list();msg('Project loaded ✓')}
async function pruneOrphanMedia(){try{const projs=await dbAll('projects'),used=new Set();
 for(const pr of projs){(pr.snd||[]).forEach(c=>{if(c&&c.mid)used.add(c.mid)});(pr.P||[]).forEach(p=>{if(p&&p.mid)used.add(p.mid)});if(pr.cover)used.add(pr.cover);if(pr.midi)used.add(pr.midi)}
 const all=await dbAll('media');for(const m of all){if(m&&m.id&&!used.has(m.id))await dbDel('media',m.id)}}catch(_){}}
// ---------- home screen
function showEditor(){loadFonts();document.body.classList.add('ed');document.body.classList.remove('sheet');if(innerWidth<=800){document.body.classList.add('tlc');$('tlt').textContent='\u25b4'}else{document.body.classList.remove('tlc');$('tlt').textContent='\u25be'}fit();buildTL();$('tf').onclick()}
async function showHome(){if(PID&&document.body.classList.contains('ed')){pause();await saveProject()}document.body.classList.remove('ed');PID=null;refreshHome()}
const dstr=ms=>new Date(ms).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
async function refreshHome(){let pr=[],tp=[];try{pr=await dbAll('projects');tp=await dbAll('templates')}catch(_){}
 pr.sort((a,b)=>b.updated-a.updated);
 $('hp').innerHTML=pr.length?pr.map(p=>`<div class="card" data-id="${esc(p.id)}" data-act="open"><img src="${safeThumb(p.thumb)}" alt=""><div class="cm"><b>${esc(p.name)}</b><small>${dstr(p.updated)}</small></div><button class="x" data-act="delp" title="Delete" aria-label="Delete project">✕</button></div>`).join(''):'<p class="hint">No projects yet. Create your first one!</p>';
 const all=[...BUILTIN_TEMPLATES,...tp.map(x=>({...x,user:true}))];
 $('ht').innerHTML=all.map(x=>`<div class="card" data-id="${esc(x.id)}" data-act="use"><img src="${safeThumb(tplThumb(x))}" alt=""><div class="cm"><b>${esc(x.name)}</b><small>${x.user?'My template':'Built-in'} · ${aspL(x.asp)}</small></div>${x.user?`<button class="x" data-act="delt" title="Delete" aria-label="Delete template">✕</button><button class="x dl" data-act="dlt" title="Download" aria-label="Download template">⬇</button>`:''}</div>`).join('')}
document.fonts.ready.then(()=>{if(!document.body.classList.contains('ed'))refreshHome()});
const allTpls=async()=>[...BUILTIN_TEMPLATES,...(await dbAll('templates').catch(()=>[]))];
$('hp').onclick=async e=>{const c=e.target.closest('.card');if(!c)return;const act=e.target.dataset.act||c.dataset.act;
 if(act=='delp'){if(confirm('Delete this project?')){const delId=c.dataset.id;await dbDel('projects',delId);await pruneOrphanMedia();hooks.onProjectDeleted?.(delId);refreshHome()}return}
 const rec=await dbGet('projects',c.dataset.id);if(!rec)return;resetProject(rec,rec.asp,rec.name);PID=rec.id;$('pn').value=rec.name;showEditor();await restoreMedia(rec);if(PID===rec.id)lastSig=sigNow()};
$('ht').onclick=async e=>{const c=e.target.closest('.card');if(!c)return;const act=e.target.dataset.act||c.dataset.act,tps=await allTpls(),tp=tps.find(x=>x.id==c.dataset.id);if(!tp)return;
 if(act=='delt'){if(confirm('Delete this template?')){await dbDel('templates',tp.id);refreshHome()}return}
 if(act=='dlt'){const b=new Blob([JSON.stringify({...tp,thumb:undefined,user:undefined},null,1)],{type:'application/json'});saveFile(safeName(tp.name,'template')+'.template.json',b);return}
 openNew(tp.id)};
$('hn').onclick=()=>openNew();
async function openNew(tid){const tps=await allTpls();$('nt').innerHTML=tps.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');if(tid)$('nt').value=tid;const tp=tps.find(x=>x.id==$('nt').value);$('na').value=nearAsp(tp?tp.asp:1.7778);$('nn').value='Untitled project';$('nm_md').hidden=false;$('nn').select()}
$('nt').onchange=async()=>{const tp=(await allTpls()).find(x=>x.id==$('nt').value);if(tp)$('na').value=nearAsp(tp.asp)};
$('nx').onclick=()=>$('nm_md').hidden=true;
$('ng').onclick=async()=>{const tp=(await allTpls()).find(x=>x.id==$('nt').value)||BUILTIN_TEMPLATES[0];$('nm_md').hidden=true;const name=$('nn').value.trim()||'Untitled project';
 resetProject(tp,+$('na').value,name);PID=(typeof crypto!=='undefined'&&crypto.randomUUID)?crypto.randomUUID():uid();$('pn').value=name;showEditor();await saveProject()};
$('hi').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=validateTemplate(JSON.parse(await f.text()));j.id=uid();j.user=true;j.thumb=tplThumb({...j,thumb:null,id:j.id});await dbPut('templates',j);hooks.onTemplateSaved?.(j);refreshHome();msg('Template imported ✓')}catch(err){alert('Could not import: '+(err.message||err))}};
// ---------- in-editor project actions
$('hm').onclick=showHome;$('sv_p').onclick=()=>saveProject(true);
$('pn').oninput=e=>PNAME=e.target.value;
$('st_p').onclick=async()=>{const name=prompt('Template name',PNAME);if(!name)return;const o={...O,len:0};
 const tp={id:uid(),name,asp:SH/SW,pal:BASE,night:O.night,O:o,P:JSON.parse(JSON.stringify(P.filter(p=>p.type!='video'&&p.type!='image'))),user:true};tp.P.forEach(p=>{p.t0=0;p.t1=null});
 tp.thumb=thumbOf(200);try{await dbPut('templates',tp);hooks.onTemplateSaved?.(tp);msg('Saved as template ✓ (see Home → Templates)')}catch(e){msg('Could not save template')}};
refreshHome();

$('upb').onclick=()=>{const m=$('upm');if($('topm'))$('topm').classList.remove('open');m.hidden=!m.hidden;if(!m.hidden){const r=$('upb').getBoundingClientRect();m.style.left=Math.max(6,Math.min(innerWidth-190,r.left))+'px';m.style.top=(r.bottom+6)+'px'}};document.addEventListener('click',e=>{if(!e.target.closest('#upw'))$('upm').hidden=true});
$('ln').oninput=e=>{O.len=Math.max(0,+e.target.value||0);recalc()};
window.addEventListener('error',e=>{try{msg('Error: '+e.message);hooks.onError?.(e.error||e.message,{src:'window.error'})}catch(_){}});window.addEventListener('unhandledrejection',e=>{try{msg('Error: '+(e.reason&&e.reason.message||e.reason));hooks.onError?.(e.reason,{src:'unhandledrejection'})}catch(_){}});
// ---------- arrange tools, guides UI, stickers, themes, quality
function alignSel(k){const L=selPanels().filter(p=>!p.lock);if(!L.length){msg('Select an element first.');return}pushH();const toC=$('aal').value=='can'||L.length==1,b=toC?{x:0,y:0,w:SW,h:SH}:bnd(L);
 L.forEach(p=>{if(k=='l')p.x=b.x;else if(k=='c')p.x=b.x+(b.w-p.w)/2;else if(k=='r')p.x=b.x+b.w-p.w;else if(k=='t')p.y=b.y;else if(k=='m')p.y=b.y+(b.h-p.h)/2;else p.y=b.y+b.h-p.h});dirty=true}
function matchSize(k){const ps=selPanels().filter(p=>!p.lock),pr=P[sel];if(ps.length<2||!pr){msg('Select 2 or more elements first.');return}pushH();ps.forEach(p=>{if(p===pr)return;if(k!='h')p.w=pr.w;if(k!='w')p.h=pr.h});dirty=true}
function arUpd(){const el=$('arn');if(!el)return;const n=selPanels().length;el.textContent=n?`${n} element${n>1?'s':''} selected`:'Nothing selected. Shift-click elements on the canvas or in Layers to select several.'}
document.querySelectorAll('#alb [data-al]').forEach(b=>b.onclick=()=>alignSel(b.dataset.al));
document.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>{$('dgp').value=b.dataset.gp});
document.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>matchSize(b.dataset.ms));

$('ars').onclick=()=>{XS.clear();P.forEach(p=>{if(p.on&&!p.lock)XS.add(p)});const l=[...XS];sel=l.length?P.indexOf(l[l.length-1]):-1;selA=null;syncSel()};
$('arx').onclick=()=>{XS.clear();sel=-1;selA=null;syncSel()};

// multi-element toolbar actions
$('sdl').onclick=()=>{const ps=selPanels();if(!ps.length)return;const ul=ps.filter(p=>!p.lock);if(!ul.length){msg('This element is locked.');return}pushH();ul.forEach(p=>{const i=P.indexOf(p);if(i>=0)P.splice(i,1)});pauseUnusedVideos();XS.clear();sel=-1;dirty=true;recalc();list()};
$('sdp').onclick=()=>{const ps=selPanels();if(!ps.length)return;const ul=ps.filter(p=>!p.lock);if(!ul.length){msg('This element is locked.');return}pushH();const nw=ul.map(p=>{const q=JSON.parse(JSON.stringify(p));q.x+=30;q.y+=30;q.lock=false;P.push(q);return q});XS.clear();nw.forEach(q=>XS.add(q));sel=P.indexOf(nw[nw.length-1]);selA=null;dirty=true;list()};
// guides UI
function syncGuideUI(){$('gsh').checked=GD.show;$('glk').checked=GD.lock;$('gg').checked=GD.grid;$('gsz').value=GD.gsz;$('gt').checked=GD.thirds;$('gcn').checked=GD.center;syncSz();renderGuides()}
function renderGuides(){const el=$('gl');if(!el)return;const rows=[];GD.v.forEach((v,i)=>rows.push(`<div class="srow" data-k="v" data-i="${i}"><b style="width:56px">Vertical</b><input type="number" value="${Math.round(v)}" style="width:80px"><button data-x="1">✕</button></div>`));GD.h.forEach((v,i)=>rows.push(`<div class="srow" data-k="h" data-i="${i}"><b style="width:56px">Horizontal</b><input type="number" value="${Math.round(v)}" style="width:80px"><button data-x="1">✕</button></div>`));el.innerHTML=rows.join('')||'<p class="hint">No guides yet. Add one, or drag from the gray area beside the canvas.</p>'}
function applyGuides(g){Object.assign(GD,{v:[],h:[],grid:false,gsz:60,thirds:false,safe:false,sz:{ig:false,tt:false,yt:false,all:false},center:false,show:true,lock:false},g?{...g,v:[...(g.v||[])],h:[...(g.h||[])],sz:{ig:false,tt:false,yt:false,all:false,...(g.sz||{})}}:{});syncGuideUI()}
$('gv').onclick=()=>{GD.v.push(Math.round(SW/2));GD.show=true;syncGuideUI()};$('gh').onclick=()=>{GD.h.push(Math.round(SH/2));GD.show=true;syncGuideUI()};
$('gc').onclick=()=>{GD.v=[];GD.h=[];syncGuideUI()};
$('gl').oninput=e=>{const r=e.target.closest('.srow');if(!r||e.target.tagName!='INPUT')return;(r.dataset.k=='v'?GD.v:GD.h)[+r.dataset.i]=+e.target.value||0};
$('gl').onclick=e=>{const r=e.target.closest('.srow');if(!r||!e.target.dataset.x)return;(r.dataset.k=='v'?GD.v:GD.h).splice(+r.dataset.i,1);renderGuides()};
$('gsh').onchange=e=>GD.show=e.target.checked;$('glk').onchange=e=>GD.lock=e.target.checked;$('gg').onchange=e=>GD.grid=e.target.checked;$('gsz').oninput=e=>GD.gsz=Math.max(8,+e.target.value||60);
$('gt').onchange=e=>GD.thirds=e.target.checked;$('gcn').onchange=e=>GD.center=e.target.checked;
$('ws').addEventListener('pointerdown',e=>{if(e.target.id!=='ws'||IMM||GD.lock)return;const r=pvc.getBoundingClientRect();let g=null;
 if(e.clientY<r.top){GD.h.push((e.clientY-r.top)*SH/r.height);g={k:'h',i:GD.h.length-1}}else if(e.clientX<r.left){GD.v.push((e.clientX-r.left)*SW/r.width);g={k:'v',i:GD.v.length-1}}
 if(g){GD.show=true;D={guide:g};pvc.setPointerCapture(e.pointerId)}});
// stickers palette
const stkEl=$('stk');Object.keys(STK).forEach(id=>{const s=STK[id],c=document.createElement('div');c.className='chip';c.dataset.t='sticker';c.dataset.sid=id;c.title=s.g+' · '+s.n;c.innerHTML='<canvas width="88" height="88" style="width:44px;height:44px"></canvas><small>'+s.n+'</small>';stkEl.appendChild(c)});
function drawStkThumbs(){const kk=KK;KK=2;Object.keys(STK).forEach(id=>{const cv=stkEl.querySelector(`[data-sid="${id}"] canvas`),g=cv.getContext('2d');g.clearRect(0,0,88,88);g.fillStyle='rgba(120,130,170,.18)';g.fillRect(0,0,88,88);try{STK[id].d(g,44,44,80)}catch(_){}});KK=kk}
// themes
// preview quality
$('pq').onchange=e=>{PVQ=+e.target.value;pvc.width=PVW();pvc.height=Math.round(PVW()*SH/SW)};
// platform safe zones for a 1080x1920 canvas (official ad guidance: Meta, TikTok, Google)
const PLAT={ig:{n:'Instagram Reels',c:'#ff2d9a',t:269,b:672,l:65,r:65},tt:{n:'TikTok',c:'#19d3e6',t:130,b:484,l:44,r:140},yt:{n:'YouTube Shorts',c:'#ff3b3b',t:288,b:672,l:48,r:192}};
const platAll=()=>({n:'All platforms',c:'#22c55e',t:Math.max(PLAT.ig.t,PLAT.tt.t,PLAT.yt.t),b:Math.max(PLAT.ig.b,PLAT.tt.b,PLAT.yt.b),l:Math.max(PLAT.ig.l,PLAT.tt.l,PLAT.yt.l),r:Math.max(PLAT.ig.r,PLAT.tt.r,PLAT.yt.r)});
const platList=()=>{const l=[];if(GD.sz.ig)l.push(PLAT.ig);if(GD.sz.tt)l.push(PLAT.tt);if(GD.sz.yt)l.push(PLAT.yt);if(GD.sz.all)l.push(platAll());return l};
const platM=m=>{const f=SH/1920;return{...m,t:m.t*f,b:m.b*f}};
function drawSafe(x,ps){const L=platList();if(!L.length||SH/SW<1.7)return;
 L.forEach((m0,i)=>{const m=platM(m0),w=SW-m.l-m.r,h=SH-m.t-m.b;x.fillStyle=hexA(m.c,.1);x.beginPath();x.rect(0,0,SW,SH);x.rect(m.l,m.t,w,h);x.fill('evenodd');
  x.strokeStyle=m.c;x.lineWidth=2*ps;x.setLineDash([12*ps,8*ps]);x.strokeRect(m.l,m.t,w,h);x.setLineDash([]);
  x.font='700 21px sans-serif';x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=m.c;x.fillText(m.n,m.l+10,m.t+26+i*26);
  x.globalAlpha=.9;x.font='600 18px sans-serif';x.fillText(m.n=='All platforms'?'unsafe: UI of any app':'caption · audio · buttons',m.l+10,SH-m.b+26+i*24);x.globalAlpha=1})}
function updSz(){const el=$('szl');if(!el)return;const L=platList();if(!L.length){el.hidden=true;return}el.hidden=false;
 if(SH/SW<1.7){el.innerHTML='<b>Safe zones</b><br>Switch Format to 9:16 to see Reels, TikTok and Shorts safe zones.';return}
 el.innerHTML='<b>Safe zones (1080×1920)</b>'+L.map(m0=>{const m=platM(m0);return`<div><i style="background:${m.c}"></i><span><b>${m.n}</b><br>top ${Math.round(m.t)} · bottom ${Math.round(m.b)}<br>left ${m.l} · right ${m.r}<br>safe area ${Math.round(SW-m.l-m.r)}×${Math.round(SH-m.t-m.b)}</span></div>`}).join('')}
function syncSz(){['ig','tt','yt','all'].forEach(k=>$('sz'+k).checked=!!GD.sz[k]);updSz()}
['ig','tt','yt','all'].forEach(k=>$('sz'+k).onchange=e=>{GD.sz[k]=e.target.checked;updSz()});

const AREAS=a=>{if(a=='can')return{x:0,y:0,w:SW,h:SH};const m=platM(a=='all'?platAll():PLAT[a]);return{x:m.l,y:m.t,w:SW-m.l-m.r,h:SH-m.t-m.b}};
function scopeL(){const s=selPanels().filter(p=>!p.lock);return s.length?s:P.filter(p=>vis(p)&&!p.lock)}
function distribute(){const dir=$('ddr').value,mode=$('dmd').value,gap=+$('dgp').value||0,ar=AREAS($('dar').value),cross=$('dce').checked,L=scopeL(),n=L.length;
 if(!n){msg('Nothing to arrange.');return}if((mode=='fixed'||mode=='equal')&&n<2){msg('Select 2 or more elements (Shift-click).');return}
 pushH();const H=dir=='h',A0=H?ar.x:ar.y,AL=H?ar.w:ar.h,pos=p=>H?p.x:p.y,len=p=>H?p.w:p.h,set=(p,v)=>{if(H)p.x=v;else p.y=v};
 L.sort((a,b)=>pos(a)-pos(b));const total=L.reduce((s,p)=>s+len(p),0);let g=gap,start;
 if(mode=='even'){g=(AL-total)/(n+1);start=A0+g}
 else if(mode=='center'){start=A0+(AL-total-(n-1)*gap)/2}
 else if(mode=='fixed'){start=pos(L[0])}
 else{const first=pos(L[0]),last=pos(L[n-1])+len(L[n-1]);g=n>1?(last-first-total)/(n-1):0;start=first}
 let v=start;L.forEach(p=>{set(p,v);v+=len(p)+g});
 if(cross){const cA=H?ar.y:ar.x,cL=H?ar.h:ar.w;L.forEach(p=>{const l=H?p.h:p.w,q=cA+(cL-l)/2;if(H)p.y=q;else p.x=q})}
 dirty=true;msg(mode=='even'?`Even spacing: ${H?'left':'top'} edge, gaps and ${H?'right':'bottom'} edge are all ${Math.round(g*10)/10}px`:mode=='center'?`Gap ${gap}px, ${H?'left':'top'} and ${H?'right':'bottom'} margins ${Math.round((start-A0)*10)/10}px`:`Gap ${Math.round(g*10)/10}px applied`)}
function fitMargins(stretch){const L=scopeL(),a=$('mar').value;if(!L.length){msg('Nothing to fit.');return}pushH();
 let r;if(a=='can'){const m=+$('mgv').value||0,t=$('mgl').checked?[m,m,m,m]:[+$('mgt').value||0,+$('mgr').value||0,+$('mgb').value||0,+$('mgf').value||0];r={x:t[3],y:t[0],w:SW-t[1]-t[3],h:SH-t[0]-t[2]}}else r=AREAS(a);
 const b=bnd(L),sx=r.w/b.w,sy=r.h/b.h,kx=stretch?sx:Math.min(sx,sy),ky=stretch?sy:Math.min(sx,sy),ox=r.x+(r.w-b.w*kx)/2,oy=r.y+(r.h-b.h*ky)/2;
 L.forEach(p=>{p.x=ox+(p.x-b.x)*kx;p.y=oy+(p.y-b.y)*ky;p.w*=kx;p.h*=ky});dirty=true;msg(a=='can'?'Margins applied':'Fitted into the safe zone')}
$('dgo').onclick=distribute;
$('dmd').onchange=()=>{$('dgp').disabled=['even','equal'].includes($('dmd').value)};$('dmd').onchange();
$('mgl').onchange=()=>{$('mgs').hidden=$('mgl').checked};$('mgl').onchange();
$('mgS').onclick=()=>fitMargins(true);$('mgC').onclick=()=>fitMargins(false);
// theme decorations (animated stickers behind everything)
const DECOR={
 metro:[['gstar',-40,60,250,'float',.9],['gstar',800,140,210,'wiggle',1.3],['speaker',690,760,330,'pulse',1],['pxcross',70,560,90,'twinkle',1.4],['pxcross',930,470,80,'twinkle',1.1],['gstar',20,1430,240,'bounce',1],['speaker',-70,1170,250,'pulse',1.2],['notes',830,1380,170,'float',1.1],['halftone',700,1560,300,'spin',.3],['pxcross',560,1730,90,'twinkle',1]],
 chrome:[['star4',-30,70,260,'spin',.4],['disc',770,150,260,'spin',.7],['sparkle',60,640,170,'twinkle',1.2],['heart',800,720,230,'pulse',1],['butterfly',-20,1280,300,'float',.9],['star4',760,1500,240,'spin',-.5],['sparkle',420,1740,150,'twinkle',1.5],['bolt',820,1000,190,'wiggle',1]],
 pop:[['heart',-30,90,250,'pulse',1],['smiley',780,120,230,'bounce',1],['sparkle',80,700,160,'twinkle',1.3],['star4',800,760,230,'spin',.5],['heart',10,1350,260,'pulse',1.2],['sparkle',780,1480,200,'twinkle',1],['smiley',420,1700,200,'wiggle',1.2]],
 aero:[['bubble',-30,80,250,'float',.8],['orb',780,120,240,'drift',.6],['drop',60,700,200,'float',1],['bubble',800,820,200,'drift',.8],['leaf',10,1450,300,'wiggle',.5],['bubble',760,1450,260,'float',.9],['sun',420,40,260,'pulse',.6]]};
function addDecor(id){P=P.filter(p=>!p.decor);const L=DECOR[id];if(!L)return;const ks=SH/1920;P.unshift(...L.map(d=>({...mk('sticker',1,1,'',0,0),sid:d[0],x:d[1],y:d[2]*ks,w:d[3],h:d[3],an:d[4],as:Math.abs(d[5]||1),ai:1,ap:Math.random()*6.28,decor:true})));sel=-1;XS.clear()}
const THEMES={
 aero:{pal:'aero',decor:'aero',O:{bg:4,card:4,rad:26,op:.6,icon:'@orb',f1:'Nunito',f2:'Nunito',tstroke:0}},
 aqua:{pal:'aero',decor:'aero',O:{bg:5,card:4,rad:26,op:.55,icon:'@bubble',f1:'Nunito',f2:'Nunito',tstroke:0}},
 metro:{pal:'metropop',decor:'metro',O:{bg:10,card:8,rad:22,op:.7,icon:'@gstar',f1:'Righteous',f2:'Audiowide',tstroke:10}},
 tiles:{pal:'metro',decor:null,O:{bg:6,card:5,rad:0,op:.97,icon:'@tile',f1:'Open Sans',f2:'Open Sans',tstroke:0}},
 chrome:{pal:'chrome',decor:'chrome',O:{bg:7,card:6,rad:18,op:.55,icon:'@star4',f1:'Orbitron',f2:'Audiowide',tstroke:0}},
 pop:{pal:'y2kpop',decor:'pop',O:{bg:8,card:7,rad:40,op:.7,icon:'@heart',f1:'Righteous',f2:'Righteous',tstroke:0}},
 holo:{pal:'chrome',decor:'chrome',O:{bg:9,card:6,rad:22,op:.5,icon:'@sparkle',f1:'Orbitron',f2:'Righteous',tstroke:0}}};
document.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const th=THEMES[b.dataset.th];pushH();O.night=false;BASE={...PAL[th.pal]};applyPal();Object.assign(O,th.O);
 if($('thd').checked&&th.decor)addDecor(th.decor);else P=P.filter(p=>!p.decor);
 syncInputs();[...$('sw').children].forEach(x=>x.classList.toggle('on',x.dataset.n==th.pal));dirty=true;list();syncSel();msg(th.decor&&$('thd').checked?'Theme applied with animated decorations':'Theme applied')});
// export compatibility
const lvlOf=(w,h,fps)=>{const mb=Math.ceil(w/16)*Math.ceil(h/16)*fps;return mb<=245760?40:mb<=589824?50:mb<=983040?51:mb<=2073600?52:62};
function xDims(){const long=+$('xr').value,ar=SH/SW;let w,h;if(SH>=SW){h=long;w=Math.round(long/ar)}else{w=long;h=Math.round(long*ar)}return[w&~1,h&~1]}
function xcmUpd(){const[w,h]=xDims(),fps=+$('xf').value,lv=lvlOf(w,h,fps);let t;
 if(fps>60)t=`⚠ ${fps} fps: very few phones, upload sites or editors play this smoothly (and platforms re-encode it anyway). 30–60 fps is recommended.`;
 else if(lv>51)t=`⚠ ${w}×${h} @ ${fps} needs H.264 level ${lv/10}: older phones and players may stutter or refuse it.`;
 else if(lv>40)t=`✓ ${w}×${h} @ ${fps} fps · H.264 level ${lv/10}: plays on modern phones, browsers and editors.`;
 else t=`✓ ${w}×${h} @ ${fps} fps · H.264 level 4.0: plays everywhere.`;$('xcm').textContent=t}
const XPRE={ig:[1920,30],tt:[1920,30],ys:[1920,60],y1:[1920,60],y2:[2560,60],y4:[3840,30]};
$('xpre').onchange=e=>{const v=e.target.value,p=XPRE[v];if(p){$('xr').value=p[0];$('xf').value=p[1]}if(['ig','tt','ys'].includes(v)&&SH/SW<1.7)msg('Tip: set Format to 9:16 for this platform.');if(['y1','y2','y4'].includes(v)&&SH>=SW)msg('Tip: set Format to 16:9 for regular YouTube videos.');xcmUpd()};
['xr','xf'].forEach(id=>$(id).addEventListener('change',()=>{$('xpre').value='';xcmUpd()}));$('as').addEventListener('change',()=>{updSz();xcmUpd()});xcmUpd();
$('tst').oninput=e=>O.tstroke=+e.target.value;

document.fonts.ready.then(drawStkThumbs);drawStkThumbs();arUpd();syncGuideUI();

// ---------- Auto Edit: finds stock footage by itself, cuts it on the beat, adds hyper-edit effects
const AE={used:new Set(),busy:false,stop:false,credits:[]};
try{AE.used=new Set(JSON.parse(localStorage.getItem('bs_used_footage')||'[]'))}catch(_){}
const aeSaveUsed=()=>{try{localStorage.setItem('bs_used_footage',JSON.stringify([...AE.used].slice(-8000)))}catch(_){}};
const AEB=window.__AE_BASE||{pexels:'https://api.pexels.com',pixabay:'https://pixabay.com',nasa:'https://images-api.nasa.gov'};
const aeSt=h=>{$('aes').innerHTML=h};
const aeShuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
async function aeJson(url,headers){const r=await fetch(url,headers?{headers}:undefined);if(!r.ok){const e=new Error('HTTP '+r.status+(r.status==401||r.status==403?' (check your API key)':r.status==429?' (rate limit, try again later)':''));e.status=r.status;throw e}return r.json()}
const aePick=(files,target)=>{let best=null;for(const f of files){if(!f.url||!f.w)continue;const s=Math.min(f.w,f.h),d=Math.abs(s-target)+(s<target*.7?600:0);if(!best||d<best.d)best={d,f}}return best&&best.f};
const aeCfg=()=>{const min=Math.max(.1,+$('aemin').value||.4),max=Math.max(Math.max(.2,min),+$('aemax').value||3);return{prov:$('aep').value,key:$('aek').value.trim(),keepKey:$('aekr').checked,byoKey:Boolean($('aebyo')&&$('aebyo').checked),q:$('aeq').value.split(/[,\n]/).map(s=>s.trim()).filter(Boolean),rhythm:$('aer').value,min,max,gfx:+$('aeg').value/100,ovl:+$('aeo').value/100,target:+$('aeqq').value,noReuse:$('aenr').checked,hide:$('aehp').checked,
 fx:{inv:$('fxi').checked,punch:$('fxp').checked,shake:$('fxs').checked,rgb:$('fxr').checked,wash:$('fxw').checked,slice:$('fxl').checked,amt:+$('fxa').value,full:true}}};
const aeSavePrefs=c=>{try{localStorage.setItem('bs_ae',JSON.stringify({prov:c.prov,key:c.keepKey?c.key:'',keepKey:!!c.keepKey,q:$('aeq').value,rhythm:c.rhythm,min:c.min,max:c.max,gfx:$('aeg').value,ovl:$('aeo').value,target:c.target,noReuse:c.noReuse,hide:c.hide,fx:c.fx}))}catch(_){}};
const aeUseProxy=c=>Boolean(hooks.searchMedia&&!(c.byoKey&&c.key));
const AEP={
 async pexels(q,page,c){const o=SH>SW?'portrait':SH<SW?'landscape':'square';
  if(aeUseProxy(c)){const d=await hooks.searchMedia('pexels',q,page,o,c.target);return(d.items||[]).filter(Boolean)}
  const d=await aeJson(`${AEB.pexels}/videos/search?query=${encodeURIComponent(q)}&per_page=40&page=${page}&orientation=${o}`,{Authorization:c.key});
  return(d.videos||[]).map(v=>{const f=aePick((v.video_files||[]).filter(f=>f.file_type==='video/mp4').map(f=>({url:f.link,w:f.width,h:f.height})),c.target);return f?{id:'pexels:'+v.id,url:f.url,w:f.w,h:f.h,dur:v.duration||0,credit:(v.user&&v.user.name)||'Pexels',page:v.url,src:'Pexels'}:null}).filter(Boolean)},
 async pixabay(q,page,c){const o=SH>SW?'portrait':SH<SW?'landscape':'square';
  if(aeUseProxy(c)){const d=await hooks.searchMedia('pixabay',q,page,o,c.target);return(d.items||[]).filter(Boolean)}
  const d=await aeJson(`${AEB.pixabay}/api/videos/?key=${encodeURIComponent(c.key)}&q=${encodeURIComponent(q)}&per_page=50&page=${page}`);
  return(d.hits||[]).map(v=>{const f=aePick(Object.values(v.videos||{}).map(f=>({url:f.url,w:f.width,h:f.height})),c.target);return f?{id:'pixabay:'+v.id,url:f.url,w:f.w,h:f.h,dur:v.duration||0,credit:v.user||'Pixabay',page:v.pageURL||'',src:'Pixabay'}:null}).filter(Boolean)},
 async nasa(q,page,c){const o=SH>SW?'portrait':SH<SW?'landscape':'square';
  if(aeUseProxy(c)){const d=await hooks.searchMedia('nasa',q,page,o,c.target);return(d.items||[]).filter(Boolean)}
  const d=await aeJson(`${AEB.nasa}/search?q=${encodeURIComponent(q)}&media_type=video&page=${page}`);
  return((d.collection&&d.collection.items)||[]).map(it=>{const id=it.data&&it.data[0]&&it.data[0].nasa_id;return id?{id:'nasa:'+id,coll:it.href,w:1280,h:720,dur:0,credit:'NASA',page:'https://images.nasa.gov/details/'+encodeURIComponent(id),src:'NASA'}:null}).filter(Boolean)}};
async function aeUrl(c){if(c.url)return c.url;const files=await aeJson(String(c.coll).replace(/^http:/,'https:')),mp=files.filter(u=>/\.mp4$/i.test(u)).map(u=>String(u).replace(/^http:/,'https:'));
 const pick=mp.find(u=>/~medium/i.test(u))||mp.find(u=>/~small/i.test(u))||mp.find(u=>!/~orig/i.test(u))||mp[0];if(!pick)throw new Error('no mp4 file');return pick}
async function aeFind(need,c){const pool=[],seen=new Set();let req=0,fail=0;const qs=aeShuffle([...c.q]);
 for(let page=1;page<=4&&pool.length<need*2&&req<28&&!AE.stop;page++)for(const q of qs){if(pool.length>=need*2||req>=28||AE.stop)break;req++;aeSt(`Searching ${AEP[c.prov]?c.prov:''}: “${esc(q)}” (page ${page}) · ${pool.length} new clips so far`);
  try{const r=await AEP[c.prov](q,page,c);for(const v of r){if(seen.has(v.id))continue;seen.add(v.id);if(c.noReuse&&AE.used.has(v.id))continue;if(v.dur&&v.dur<c.min)continue;pool.push(v)}}catch(e){fail++;if(e.status===401||e.status===403||fail>=4)throw e}}
 return aeShuffle(pool)}
async function aeDl(c){const url=await aeUrl(c),r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);const b=await r.blob();if(b.size<8000)throw new Error('empty file');return new Blob([b],{type:'video/mp4'})}
async function aeCuts(c,s0,s1){let cuts=[];
 if(c.rhythm==='k'){const song=SND.find(x=>x.kind==='song')||SND.find(x=>x.kind==='stem');if(song){const{x,sr}=monoSeg(song),n=await drumNotes(x,sr,song.start);cuts=n.filter(q=>q.p===36&&q.b>s0&&q.b<s1).map(q=>q.b)}if(cuts.length<4){msg('Not enough kicks found, using the beat grid instead.');c.rhythm='2'}}
 if(c.rhythm!=='k'){const st=(+c.rhythm)*60/O.bpm;for(let tt=s0+st;tt<s1-1e-6;tt+=st)cuts.push(tt)}
 const min=Math.max(.1,+c.min||.4),max=Math.max(Math.max(.2,min),+c.max||3);
 const pts=[s0,...cuts.sort((a,b)=>a-b),s1],segs=[];let st=pts[0];
 for(let i=1;i<pts.length;i++){if(pts[i]-st>=min||i===pts.length-1){if(pts[i]-st<min&&segs.length)segs[segs.length-1][1]=pts[i];else segs.push([st,pts[i]]);st=pts[i]}}
 const out=[];for(const[a,b]of segs){const n=Math.max(1,Math.ceil((b-a)/max)),l=(b-a)/n;for(let i=0;i<n;i++)out.push([a+i*l,a+(i+1)*l])}return out}
const AEW=['SPACE','MORE IS LESS','NOT A ROBOT','LOADING','ERROR','SIGNAL','ONLINE'];
function aeGraphic(t0,t1,fx){const r=Math.random,ar=SH/1920,mk2=(sid,x,y,s,an,sp)=>({...mk('sticker',1,1,'',0,0),sid,x,y:y*ar+0,w:s,h:s,an,as:sp,ai:1,ap:r()*6.28,t0,t1,auto:true}),L=[];
 L.push({...mk('sticker',1,1,'',0,0),sid:'solid',col:'#9fe5ff',x:0,y:0,w:SW,h:SH,t0,t1,auto:true});
 L.push(mk2('orange',60+r()*260,420+r()*500,620+r()*260,r()<.5?'float':'wiggle',1.2));L.push(mk2('ring4',-160+r()*500,r()*1000,700+r()*500,'spin',.4+r()*.5));L.push(mk2('ring4',500+r()*300,900+r()*700,500+r()*500,'spin',-.5));
 L.push({...mk('text',1,1,'',0,0),txt:AEW[Math.floor(r()*AEW.length)],fs:150+r()*80,col:0,x:60,y:SH*(.55+r()*.3),w:SW-120,h:260,t0,t1,auto:true,an:'bounce',as:1,ai:.5,ap:0});return L}
function aeOverlays(s,fxs,n){if(!s.length)return[];const r=Math.random,ar=SH/1920,kinds=['ring4','crosshair','winbox','orange'],L=[];
 for(let i=0;i<n;i++){const[a,b]=s[Math.floor(r()*s.length)],len=Math.min(b-a,.25+r()*.7),t0=a+r()*Math.max(0,b-a-len),sz=220+r()*360;L.push({...mk('sticker',1,1,'',0,0),sid:kinds[Math.floor(r()*kinds.length)],x:r()*(SW-sz)+0,y:(r()*(1920-sz))*ar,w:sz,h:sz,t0,t1:t0+len,auto:true,an:['twinkle','spin','wiggle','float'][Math.floor(r()*4)],as:1+r(),ai:1,ap:r()*6.28})}return L}
async function aeBuild(){if(AE.busy)return;const c=aeCfg();AE.busy=true;AE.stop=false;$('aego').textContent='Stop';
 try{if(AEP[c.prov]&&c.prov!=='nasa'&&!c.key&&!aeUseProxy(c))throw new Error('Enter your free '+(c.prov==='pexels'?'Pexels':'Pixabay')+' API key first (or use NASA, which needs no key).');
  aeSavePrefs(c);
  const s0=0,s1=dur;if(s1<.5)throw new Error('The project is too short to cut.');aeSt('Planning cuts…');const segs=await aeCuts(c,s0,s1);if(!segs.length)throw new Error('The project is too short to cut.');
  const gset=new Set(aeShuffle(segs.map((_,i)=>i)).slice(0,Math.round(segs.length*c.gfx))),vsegs=segs.map((s,i)=>({s,i})).filter(o=>!gset.has(o.i));
  if(vsegs.length&&!c.q.length)throw new Error('Enter at least one search keyword.');
  const pool=vsegs.length?await aeFind(vsegs.length,c):[];if(AE.stop)throw new Error('Stopped.');if(vsegs.length&&!pool.length)throw new Error('No new footage found. Try other keywords or a different source.');
  const got=[];let committed=false,fails=0,idx=0,done=0;const need=vsegs.length;
  const worker=async()=>{while(!AE.stop&&got.length<need){const cand=pool[idx++];if(!cand)return;try{const blob=await aeDl(cand),mid=uid();MEDIA[mid]={blob,name:cand.src.toLowerCase()+'-'+cand.id.split(':')[1]+'.mp4',type:'video',saved:false};const V=await mkVideo(mid,blob,'metadata');if(!V||!Number.isFinite(V.dur)||V.dur<.5){disposeVideo(mid);delete MEDIA[mid];throw new Error('unreadable')}
    if(got.length>=need){disposeVideo(mid);delete MEDIA[mid];return}got.push({cand,mid,V});AE.used.add(cand.id)}catch(e){fails++}done++;aeSt(`Downloading footage… ${got.length}/${need} ready${fails?` · ${fails} skipped`:''}`)}};
  try{if(need>0){await Promise.all([worker(),worker(),worker()]);aeSaveUsed();if(AE.stop)throw new Error('Stopped.');if(!got.length)throw new Error('Could not download any clip (the source may block downloads from this page).')}
  // never repeat: if fewer unique clips than cuts, merge cuts so every clip is used once
  let plan=vsegs;if(got.length<need){const g=got.length,V=vsegs,nextStart=k=>{for(let m=k+1;m<V.length;m++)if(V[m].i!==V[m-1].i+1)return m;return V.length},starts=V.map((o,k)=>k).filter(k=>k===0||V[k].i!==V[k-1].i+1);let kept=[];
  if(g>=starts.length){kept=[...starts];const rest=V.map((o,k)=>k).filter(k=>!starts.includes(k)),extra=g-kept.length,step=rest.length/Math.max(1,extra);for(let q=0;q<extra;q++)kept.push(rest[Math.floor(q*step)])}
  else{const step=starts.length/g;for(let q=0;q<g;q++)kept.push(starts[Math.floor(q*step)]);for(const k of starts)if(!kept.includes(k))for(let m=k;m<nextStart(k);m++)gset.add(V[m].i)}
  kept=[...new Set(kept)].sort((x,y)=>x-y);plan=kept.map((k,n)=>{const lim=Math.min(n+1<kept.length?kept[n+1]:V.length,nextStart(k));return{s:[V[k].s[0],V[lim-1].s[1]],i:V[k].i}})}
  pushH();const oldAutoMids=P.filter(p=>p.auto&&p.mid).map(p=>p.mid);P=P.filter(p=>!p.auto);const stillUsed=new Set(P.map(p=>p.mid).filter(Boolean));oldAutoMids.forEach(m=>{if(!stillUsed.has(m))revokeMedia(m)});pauseUnusedVideos();AE.credits=[];let looped=0;const back=[],front=[];plan.forEach((o,k)=>{const g=got[k],len=o.s[1]-o.s[0],short=g.V.dur<len,vin=short?0:Math.random()*Math.max(0,g.V.dur-len-.1);if(short)looped++;back.push({...mk('video',1,1,'',0,0),mid:g.mid,t0:o.s[0],t1:o.s[1],vin,x:0,y:0,w:SW,h:SH,mute:true,fx:{...c.fx},auto:true,vloop:short});
   AE.credits.push({src:g.cand.src,credit:g.cand.credit,page:g.cand.page})});
  const gsegs=[...gset].map(i=>segs[i]);gsegs.forEach(s=>front.push(...aeGraphic(s[0],s[1],c.fx)));const ov=Math.min(24,Math.round(segs.length*c.ovl*.7));if(ov>0&&plan.length)front.push(...aeOverlays(plan.map(o=>o.s),c.fx,ov));
  P.unshift(...front.filter(p=>p.sid==='solid'),...back);P.push(...front.filter(p=>p.sid!=='solid'));if(c.hide)P.forEach(p=>{if(!p.auto&&p.on&&!['title','cover','text','sticker','video','image'].includes(p.type)){p.on=false;p.aeHid=true}});committed=true;sel=-1;XS.clear();COLL[1]=true;COLL[0]=true;dirty=true;recalc();list();syncSel();aeCredits();
  aeSt(`✓ Built ${plan.length} footage cuts${gset.size?` + ${gset.size} graphic scenes`:''}${got.length<need?` (only ${got.length} unique clips were available, so cuts were merged instead of repeating footage)`:''}${looped?` · ${looped} short clip${looped>1?'s':''} looped`:''}.`);msg('Auto edit ready — press play')}
  finally{if(!committed)got.forEach(g=>{disposeVideo(g.mid);delete MEDIA[g.mid]})}}
 catch(e){aeSt('⚠ '+esc(e.message||e))}finally{AE.busy=false;$('aego').textContent='Find footage & build edit'}}
function aeCredits(){const seen=new Set(),L=AE.credits.filter(x=>x.page&&!seen.has(x.page)&&seen.add(x.page));$('aecr').innerHTML=L.length?'<b>Footage credits</b><br>'+L.slice(0,40).map(x=>`${esc(x.src)} · ${esc(x.credit)}`).join('<br>'):''}
$('aego').onclick=()=>{if(AE.busy){AE.stop=true;return}aeBuild()};
$('aecl').onclick=()=>{pushH();const oldAutoMids=P.filter(p=>p.auto&&p.mid).map(p=>p.mid);P=P.filter(p=>!p.auto);const stillUsed=new Set(P.map(p=>p.mid).filter(Boolean));oldAutoMids.forEach(m=>{if(!stillUsed.has(m))revokeMedia(m)});pauseUnusedVideos();P.forEach(p=>{if(p.aeHid){p.on=true;delete p.aeHid}});AE.credits=[];dirty=true;recalc();list();aeCredits();aeSt('Auto edit removed.')};
$('aeres').onclick=()=>{AE.used.clear();aeSaveUsed();aeSt('Used-footage memory cleared. Clips can be found again.')};
$('aefx').onclick=()=>{const c=aeCfg();pushH();P.forEach(p=>{if(p.type==='video'&&p.auto)p.fx={...c.fx}});dirty=true;aeSt('Effects updated on all auto-edit clips.')};
$('aep').onchange=()=>{const n=$('aep').value==='nasa';$('aek').hidden=n;$('aekrw').hidden=n};
$('aekr').onchange=()=>aeSavePrefs(aeCfg());
try{const s=JSON.parse(localStorage.getItem('bs_ae')||'null');if(s){$('aep').value=s.prov||'pexels';$('aekr').checked=!!s.keepKey;$('aek').value=s.keepKey?(s.key||''):'';if(s.q)$('aeq').value=s.q;$('aer').value=s.rhythm||'2';if(s.min!=null)$('aemin').value=s.min;if(s.max!=null)$('aemax').value=s.max;if(s.gfx!=null)$('aeg').value=s.gfx;if(s.ovl!=null)$('aeo').value=s.ovl;$('aeqq').value=s.target||720;$('aenr').checked=s.noReuse!==false;$('aehp').checked=s.hide!==false;const f=s.fx||{};$('fxi').checked=f.inv!==false;$('fxp').checked=f.punch!==false;$('fxs').checked=f.shake!==false;$('fxr').checked=f.rgb!==false;$('fxw').checked=f.wash!==false;$('fxl').checked=f.slice!==false;$('fxa').value=f.amt==null?1:f.amt}}catch(_){}
$('aep').onchange();


// ---------- Minimal UI interactions (more timeline tools, mobile sheet backdrop & mini-timeline)
$('tlmore').onclick=()=>{const p=$('tlpro');p.hidden=!p.hidden;$('tlmore').classList.toggle('on',!p.hidden)};
if($('topmore'))$('topmore').onclick=e=>{e.stopPropagation();$('upm').hidden=true;$('topm').classList.toggle('open')};
document.addEventListener('click',e=>{if($('topm')&&!e.target.closest('#tmw'))$('topm').classList.remove('open')});
if($('topm'))$('topm').addEventListener('click',e=>{if(e.target.closest('button'))$('topm').classList.remove('open')});
if($('shb'))$('shb').onclick=()=>document.body.classList.remove('sheet');
document.querySelectorAll('#rail button').forEach(b=>b.addEventListener('click',()=>{const t=$('sht');if(t)t.textContent=b.textContent.trim()}));


  // Public bridge for Auth, Cloud Sync, Share, Gallery, and Landing modules
  return {
    getCurrentProjectId: () => PID,
    getCurrentProjectSnapshot: () => (PID ? { ...snapshot(), thumb: thumbOf(220) } : null),
    getMediaMap: () => MEDIA,
    showHome,
    showEditor,
    refreshHome,
    openNewProject: (tid) => openNew(tid),
    openProjectRecord: async (rec) => {
      if (!rec) return;
      resetProject(rec, rec.asp, rec.name);
      PID = rec.id;
      $('pn').value = rec.name;
      showEditor();
      await restoreMedia(rec);
      if (PID === rec.id) lastSig = sigNow();
    },
    renderTemplateThumb: (tp) => tplThumb(tp),
    db: { put: dbPut, get: dbGet, all: dbAll, del: dbDel },
    pruneOrphanMedia,
    saveProject,
    createFromTemplate: async (tp, name) => {
      const safeTp = validateTemplate(tp);
      const id = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : uid();
      resetProject(safeTp, safeTp.asp, name || safeTp.name);
      PID = id;
      $('pn').value = PNAME;
      showEditor();
      await saveProject(false);
      return id;
    },
    toast: msg,
    isEditing: () => document.body.classList.contains('ed'),
    pause,
    getBuiltInTemplates: () => BUILTIN_TEMPLATES.map(x => ({ ...x })),
    renderPreviewBlob: async (rec, w = 540) => {
      return withTpl({ ...rec, P: rec.P }, () => {
        for (let i = 0; i < 512; i++) fd[i] = 255 * (.15 + .55 * Math.exp(-i / 50));
        for (let i = 0; i < 24; i++) { S.eq[i] = Math.min(1, .8 * Math.exp(-i / 16) + .12); S.pk[i] = Math.min(1, S.eq[i] + .1); }
        return thumbOf(w);
      });
    },
    parseMidi,
    midiFile,
    fadeGain,
  };
}
