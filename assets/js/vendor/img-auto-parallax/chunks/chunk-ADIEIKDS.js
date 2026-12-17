/*! img-auto-parallax 0.3.3 (MIT, Anthony Fu) bundled for rywang42.github.io; ONNX Runtime stubbed out */
import{g as Xe,h as Je,j as _e,m as I,n as ze,p as Ve,t as Ye}from"./chunk-6WC2CGHV.js";function nt(e,n){let a=new Float32Array(e.length);if(n.kind==="metric"){let i=Math.max(n.near,.001),l=Math.max(n.far,i*1.001),w=Math.log(l/i);for(let u=0;u<e.length;u++){let h=e[u];Number.isNaN(h)||(a[u]=Math.min(1,Math.max(0,1-Math.log(Math.min(l,Math.max(i,h))/i)/w)))}return a}let t=1/0,r=-1/0;for(let i=0;i<e.length;i++){let l=e[i];Number.isNaN(l)||(l<t&&(t=l),l>r&&(r=l))}let o=r-t;if(!(o>0))return a;for(let i=0;i<e.length;i++){let l=e[i];a[i]=Number.isNaN(l)?0:(l-t)/o}return a}function In(e,n){let a=new Float32Array(n);for(let t=0;t<n;t++)a[t]=e[t*4]/255;return a}var at=["cache-api","indexeddb","none"],tt=["session","indexeddb","none"],ee="img-auto-parallax",qn=1,xe=`${ee}:depth:`,Me="models",Ne="depth-maps",le;function Hn(){return le??=new Promise((e,n)=>{let a=indexedDB.open(ee,1);a.onupgradeneeded=()=>{for(let t of[Me,Ne])a.result.objectStoreNames.contains(t)||a.result.createObjectStore(t)},a.onsuccess=()=>e(a.result),a.onerror=()=>n(a.error),a.onblocked=()=>n(new Error("IndexedDB is blocked."))}),le.catch(()=>{le=void 0}),le}async function fe(e,n,a){let t=await Hn();return new Promise((r,o)=>{let i=a(t.transaction(e,n).objectStore(e));i.onsuccess=()=>r(i.result),i.onerror=()=>o(i.error)})}var Qe="x-img-auto-parallax-url";function en(e){return new URL(`/__${ee}/models/${encodeURIComponent(e)}`,location.origin).href}async function nn(e,n,a){try{if(e==="cache-api"){let t=await(await caches.open(ee)).match(en(n));return t?.headers.get(Qe)===a?new Uint8Array(await t.arrayBuffer()):void 0}if(e==="indexeddb"){let t=await fe(Me,"readonly",r=>r.get(n));return t?.url===a&&t.bytes instanceof Uint8Array?t.bytes:void 0}}catch{}}async function an(e,n,a,t){if(e==="none")return;let r=t.slice();try{if(e==="cache-api")await(await caches.open(ee)).put(en(n),new Response(r,{headers:{"content-type":"application/octet-stream","content-length":String(r.byteLength),[Qe]:a}}));else if(e==="indexeddb"){let o={url:a,bytes:r};await fe(Me,"readwrite",i=>i.put(o,n))}}catch{}}function rt(e,n,a){let t=new Uint8Array(n*a);for(let r=0;r<t.length;r++)t[r]=Math.round(Math.min(1,Math.max(0,e[r]??0))*255);return{width:n,height:a,data:t}}function Wn(e){let n=new Float32Array(e.data.length);for(let a=0;a<n.length;a++)n[a]=e.data[a]/255;return n}function Ze(e){let n=e;return!!n&&Number.isInteger(n.width)&&Number.isInteger(n.height)&&n.width>0&&n.height>0&&n.data instanceof Uint8Array&&n.data.length===n.width*n.height}function Kn(e){let n="";for(let a=0;a<e.length;a+=32768)n+=String.fromCharCode(...e.subarray(a,a+32768));return btoa(n)}function Xn(e){let n=atob(e),a=new Uint8Array(n.length);for(let t=0;t<n.length;t++)a[t]=n.charCodeAt(t);return a}function de(e){return`v${qn} ${e}`}async function it(e,n){try{if(e==="session"){let a=sessionStorage.getItem(xe+de(n));if(!a)return;let{width:t,height:r,data:o}=JSON.parse(a),i={width:t,height:r,data:Xn(o)};return Ze(i)?i:void 0}if(e==="indexeddb"){let a=await fe(Ne,"readonly",t=>t.get(de(n)));return Ze(a)?a:void 0}}catch{}}async function st(e,n,a){try{if(e==="session"){let t=xe+de(n),r=JSON.stringify({width:a.width,height:a.height,data:Kn(a.data)});try{sessionStorage.setItem(t,r)}catch{Jn(),sessionStorage.setItem(t,r)}}else e==="indexeddb"&&await fe(Ne,"readwrite",t=>t.put(a,de(n)))}catch{}}function Jn(){let e=[];for(let n=0;n<sessionStorage.length;n++){let a=sessionStorage.key(n);a?.startsWith(xe)&&e.push(a)}for(let n of e)sessionStorage.removeItem(n)}var Vn=[.485,.456,.406],Yn=[.229,.224,.225],tn=2048;function Zn(e,n,a,t){if(e.fixedSize)return[e.fixedSize[0],e.fixedSize[1]];if(!(n>0)||!(a>0))throw new Error(`Invalid source size ${n}x${a}.`);let r=Math.max(1,Math.round(e.multiple??1)),o=t/Math.max(n,a),i=l=>Math.max(r,Math.round(l*o/r)*r);return[i(n),i(a)]}function Qn(e,n,a,t){let r=n*a;if(e.length<r*4)throw new Error(`Expected ${r*4} RGBA bytes for ${n}x${a}, got ${e.length}.`);let o=new Float32Array(r*3);for(let i=0;i<3;i+=1){let l=t==="imagenet"?Vn[i]:0,w=t==="imagenet"?Yn[i]:1,u=i*r;for(let h=0;h<r;h+=1)o[u+h]=(e[h*4+i]/255-l)/w}return o}function rn(e,n,a){let t=Math.min(1,a/Math.max(e,n));return[Math.max(1,Math.round(e*t)),Math.max(1,Math.round(n*t))]}function me(){let e=typeof OffscreenCanvas>"u"?document.createElement("canvas"):new OffscreenCanvas(1,1),n=e.getContext("2d",{willReadFrequently:!0});if(!n)throw new Error("[img-auto-parallax] 2D canvas context is unavailable.");return{canvas:e,context:n}}function ue(e,n,a,t){let{canvas:r,context:o}=e;return(r.width!==a||r.height!==t)&&(r.width=a,r.height=t),o.imageSmoothingEnabled=!0,o.imageSmoothingQuality="high",o.clearRect(0,0,a,t),o.drawImage(n,0,0,a,t),o.getImageData(0,0,a,t).data}function Z(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement)return[e.naturalWidth,e.naturalHeight];if(typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement)return[e.videoWidth,e.videoHeight];if("displayWidth"in e&&"displayHeight"in e)return[Number(e.displayWidth??0),Number(e.displayHeight??0)];let n=e;return[Number(n.width??0),Number(n.height??0)]}function Se(){let e=me();return(n,a,t)=>{let[r,o]=Z(n),i=Zn(a,r,o,t);return{nchw:Qn(ue(e,n,i[0],i[1]),i[0],i[1],a.normalization),depthSize:i}}}function sn(){let e=Se(),n=me();return(a,t,r)=>{let[o,i]=Z(a),{nchw:l,depthSize:w}=e(a,t,r),u=rn(o,i,tn);return{nchw:l,depthSize:w,rgba:ue(n,a,u[0],u[1]),colourSize:u}}}var ea;function on(){return ea??={display:me(),depth:me()}}function ln(e){let[n,a]=Z(e);if(!n||!a)throw new Error("[img-auto-parallax] source has no intrinsic size.");let t=rn(n,a,tn);return{rgba:ue(on().display,e,t[0],t[1]),colourSize:t}}function Ue(e){let[n,a]=Z(e);if(!n||!a)throw new Error("[img-auto-parallax] depth map has no intrinsic size.");return{nearness:In(ue(on().depth,e,n,a),n*a),depthSize:[n,a]}}function ot(e,n){return{...ln(e),nearness:Wn(n),depthSize:[n.width,n.height]}}function lt(e,n){let{rgba:a,colourSize:t}=ln(e),{nearness:r,depthSize:o}=Ue(n);return{nearness:r,depthSize:o,rgba:a,colourSize:t}}var na={"depth-anything":{url:new URL("../models/depth-anything-v2-small-q4f16.onnx",import.meta.url),label:"Depth Anything V2 small",bytes:19126267,inputName:"pixel_values",outputName:"predicted_depth",multiple:14,normalization:"imagenet",output:{kind:"relative"},requiresF16:!0,fallback:{url:"https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model_q4.onnx",label:"Depth Anything V2 small",bytes:27404416,inputName:"pixel_values",outputName:"predicted_depth",multiple:14,normalization:"imagenet",output:{kind:"relative"}}},midas:{url:"https://vgpu.sh/models/depth/midas-v21-small-256.onnx",label:"MiDaS v2.1 small",bytes:66764249,inputName:"0",outputName:"797",fixedSize:[256,256],normalization:"unit",output:{kind:"relative"}},fastdepth:{url:new URL("../models/fastdepth-320x256.onnx",import.meta.url),label:"FastDepth",bytes:5420454,inputName:"input.1",outputName:"424",fixedSize:[320,256],normalization:"unit",output:{kind:"metric",near:.6,far:8}}},dn="depth-anything",mn=new Map(Object.entries(na));function aa(){return[...mn.keys()]}function fn(e,n){let a=typeof e=="object"?e:mn.get(e);if(!a)throw new Error(`[img-auto-parallax] unknown model "${String(e)}". Known: ${aa().join(", ")}.`);return a.requiresF16&&!n&&a.fallback?a.fallback:a}var ve=[{fraction:.5,px:0},{fraction:.5,px:0}];function ta(e,n,a,t=ve){let[r,o]=n,[i,l]=a;if(!(r>0&&o>0&&i>0&&l>0))return{scale:[1,1],offset:[0,0]};let w=Math.min(r/i,o/l),u=e==="contain"?w:e==="cover"?Math.max(r/i,o/l):e==="none"?1:e==="scale-down"?Math.min(1,w):void 0,h=u===void 0?[r,o]:[i*u,l*u],g=(p,U,{fraction:E,px:L})=>[p/U,(E*(U-p)-L)/U],[S,k]=g(r,h[0],t[0]),[N,O]=g(o,h[1],t[1]);return{scale:[S,N],offset:[k,O]}}var un={left:0,top:0,center:.5,right:1,bottom:1};function cn(e){if(e in un)return{fraction:un[e],px:0};let n=e.startsWith("calc(")&&e.endsWith(")")?e.slice(5,-1):e,a=0,t=0,r=n.trim(),o=1;for(;r;){let i=/^(-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|px)?\s*/i.exec(r);if(!i)return;let l=Number(i[1])*o;if(i[2]==="%")a+=l/100;else if(i[2]==="px"||l===0)t+=l;else return;if(r=r.slice(i[0].length),!r)break;let w=/^([+-])\s+/.exec(r);if(!w)return;o=w[1]==="-"?-1:1,r=r.slice(w[0].length)}return{fraction:a,px:t}}function ra(e){let n=e.trim().toLowerCase().match(/calc\([^)]*\)|\S+/g)??[];if(n.length===1&&n.push("center"),n.length!==2)return ve;let[a,t]=n[0]==="top"||n[0]==="bottom"||n[1]==="left"||n[1]==="right"?[n[1],n[0]]:[n[0],n[1]],r=cn(a),o=cn(t);return r&&o?[r,o]:ve}var ae=new Set,ia=18,gn=.02,be=!1,K="unknown",B;function Un(){return typeof window<"u"&&"DeviceOrientationEvent"in window}function sa(){return typeof window<"u"&&window.matchMedia?.("(hover: none) and (pointer: coarse)").matches===!0}function oa(){return B!==void 0}var la=new Set;function De(e){if(K===e)return;K=e;let n=Pe();for(let a of la)a(n)}function da(){let e=window.DeviceOrientationEvent;return K==="unknown"&&typeof e?.requestPermission=="function"}function Pe(){return Un()?typeof window.DeviceOrientationEvent?.requestPermission!="function"?"not-required":K==="unknown"?"prompt":K:"unavailable"}async function ma(){let e=window.DeviceOrientationEvent;if(typeof e?.requestPermission!="function")return Pe();try{De(await e.requestPermission()==="granted"?"granted":"denied")}catch{De("denied")}return K==="granted"&&Ln(),Pe()}function fa(){return((screen.orientation?.angle??window.orientation??0)%360+360)%360}function En(e){let{gamma:n,beta:a}=e;if(n===null||a===null||!Number.isFinite(n)||!Number.isFinite(a))return;K==="unknown"&&De("granted");let t=fa();t===90?[n,a]=[a,-n]:t===270?[n,a]=[-a,n]:t===180&&([n,a]=[-n,-a]),B?.angle!==t&&(B={angle:t,x:n,y:a}),B.x+=(n-B.x)*gn,B.y+=(a-B.y)*gn;let r=l=>Math.max(-1,Math.min(1,l/ia)),o=r(n-B.x),i=r(a-B.y);for(let l of ae)l(o,i)}function Ln(){be||ae.size===0||K==="denied"||(be=!0,window.addEventListener("deviceorientation",En))}function ua(){be&&(be=!1,B=void 0,window.removeEventListener("deviceorientation",En))}function ca(e){return ae.add(e),Ln(),()=>{ae.delete(e),ae.size===0&&ua()}}var ga=["hover","gyro","scroll","sway","manual"],te=e=>typeof e=="number"&&Number.isFinite(e);function hn(e){if(te(e))return e;if(!e||typeof e!="object")return;let{x:n,y:a}=e,t={};return te(n)&&(t.x=n),te(a)&&(t.y=a),t}function ut(e){let n=e?.trim();if(!n)return 1;let a=Number(n);if(Number.isFinite(a))return a;if(!n.startsWith("{")){let o=n.split(/\s*,\s*|\s+/),[i,l]=o.map(Number);return o.length===2&&Number.isFinite(i)&&Number.isFinite(l)?{x:i,y:l}:1}let t;try{t=JSON.parse(n)}catch{return 1}if(!t||typeof t!="object"||Array.isArray(t))return 1;let r=hn(t);for(let o of ga){let i=hn(t[o]);i!==void 0&&(r[o]=i)}return r}function ct(e){return typeof e=="string"||typeof e=="number"?String(e):Object.keys(e).filter(n=>e[n]!==void 0).length===2&&te(e.x)&&te(e.y)?`${e.x} ${e.y}`:JSON.stringify(e)}function ha(e,n){if(typeof e=="number")return[e,e];let a=e[n],t=r=>typeof a=="number"?a:a?.[r]??e[r]??1;return[t("x"),t("y")]}var re=new Set,ce=!1;function pn(e){if(e.pointerType==="touch")return;let n={x:e.clientX,y:e.clientY};for(let a of re)a(n)}function Ae(){for(let e of re)e(null)}function yn(e){e.relatedTarget||Ae()}function pa(e){return re.add(e),ce||(ce=!0,addEventListener("pointermove",pn,{passive:!0}),document.addEventListener("pointerout",yn),addEventListener("blur",Ae)),()=>{re.delete(e),re.size===0&&ce&&(ce=!1,removeEventListener("pointermove",pn),document.removeEventListener("pointerout",yn),removeEventListener("blur",Ae))}}var ne=new Set,ie;function ya(){ie=void 0;for(let e of ne)e()}function ge(){ie??=requestAnimationFrame(ya)}function va(e){return ne.add(e),ne.size===1&&(document.addEventListener("scroll",ge,{capture:!0,passive:!0}),addEventListener("resize",ge,{passive:!0})),()=>{ne.delete(e),ne.size===0&&(document.removeEventListener("scroll",ge,{capture:!0}),removeEventListener("resize",ge),ie!==void 0&&cancelAnimationFrame(ie),ie=void 0)}}function vn(e,n,a){let t=(a+n)/2;if(t<=0)return 0;let r=(e+n/2-a/2)/t;return Math.max(-1,Math.min(1,r))}var ba=["auto","hover","gyro","scroll","manual","self-hover","page-hover","both"],wa={"self-hover":"`hover`","page-hover":'`hover` with `trigger-hover-target="document"`',both:"`hover gyro`"},ka=new Set(ba);function _a(e){return(e??"").trim().toLowerCase().split(/\s+/).filter(n=>ka.has(n))}function Ee(e){let n=e?.trim();if(!n)return null;let a=n.toLowerCase();return a==="self"||a==="document"?a:n}function za(e,n,a){let t=_a(e),r=new Set;for(let l of t.length?t:["auto"])switch(l){case"hover":case"self-hover":case"page-hover":r.add("hover");break;case"gyro":case"scroll":r.add(l);break;case"both":r.add("hover").add("gyro");break;case"auto":a?r.add("gyro").add("scroll"):r.add("hover")}let o=Ee(n.target),i=t.includes("page-hover")&&!t.includes("self-hover")?"document":"self";return{inputs:r,scrollFallback:r.has("scroll")&&!t.includes("scroll"),hoverTarget:Ee(n.hover)??o??i,scrollTarget:Ee(n.scroll)??o??"self",deprecated:t.filter(l=>l in wa)}}function bn(e,n,a){let t=n-a;return t<=0?0:Math.max(-1,Math.min(1,1-2*(Math.abs(e)/t)))}function gt(e,n,a,t){if(e===null||e.trim()==="")return n;let r=Number(e);return Number.isFinite(r)?Math.min(t,Math.max(a,r)):n}function ht(e,n,a){let t=e?.trim().toLowerCase();return n.includes(t??"")?t:a}function pt(e){if(e===null)return null;let n=e.trim();return/^\d+(?:\.\d+)?$/.test(n)?`${n}px`:null}function Le(e,n){return n<=0?1:1-Math.exp(-e/(n/1e3))}var wn=e=>Math.max(-1,Math.min(1,e));function xa(e,n,a,t,r){if(e==="none")return 1;let o=Math.max(Math.abs(n[0]),Math.abs(n[1])),i=a*Math.max(t,1-t)*(e==="fixed"?Math.max(1,o):o);return 1-2*Math.max(i/r,i)}var kn=new Set;function Ma(e,n){kn.has(e)||(kn.add(e),console.warn(`[img-auto-parallax] ${n}`))}function yt(e={}){let n=e.element??null,a=e.trigger??"auto",t=e.triggerTarget??null,r=e.triggerHoverTarget??null,o=e.triggerScrollTarget??null,i=e.multiplier??1,l=e.invert??!1,w=e.idle??"none",u=e.smoothing??150,h=e.focusDepth,g=e.focusBlur??0,S=e.focusBlurOn??"always",k=e.visible??!0,N=e.onChange,O=e.onWarn??Ma,p=!1,U=null,E,L,v,b,c,x=!1,z=null,T=!1;function f(s){z?.[0]===s?.[0]&&z?.[1]===s?.[1]||(z=s,T=!0)}let m=[0,0],y=[0,0],M,F=Math.random()*77,D=!1,C,j=0,R=S==="hover"?0:1,q=0;function G(){return za(a,{target:t,hover:r,scroll:o},sa())}function Re(s){if(s==="self")return n;if(s==="document")return null;let d=n?.getRootNode()??document;try{return d.querySelector(s)??(d===document?null:document.querySelector(s))}catch{return O(`selector ${s}`,`\`${s}\` is not a valid trigger target: use \`self\`, \`document\` or a CSS selector.`),null}}function Ce(s){let[d,_]=ha(i,s);return l?[-d,-_]:[d,_]}function Fe(){if(M){let[s,d]=Ce(M.source);y[0]=M.x*s,y[1]=M.y*d}N?.()}function X(s,d,_){D=!0,M={source:_,x:wn(s),y:wn(d)},Fe()}function Q(){if(!k||c?.matches)return;let s=G().scrollTarget;if(s==="document"){let _=document.scrollingElement??document.documentElement;X(bn(_.scrollLeft,_.scrollWidth,_.clientWidth),bn(_.scrollTop,_.scrollHeight,_.clientHeight),"scroll");return}let d=Re(s)?.getBoundingClientRect();!d?.width||!d.height||X(vn(d.left,d.width,innerWidth),vn(d.top,d.height,innerHeight),"scroll")}function V(){D=!1,z=null,x=!1,M=void 0,y[0]=y[1]=0,b==="explicit"&&Q(),N?.()}function $e(){let{inputs:s,hoverTarget:d}=G();return s.has("hover")&&d==="self"}function Bn(s){if(!k)return;if(!s){V();return}let d=n?.getBoundingClientRect();if(!d?.width||!d.height)return;let _=G().hoverTarget,P=(s.x-d.left)/d.width,A=(s.y-d.top)/d.height,Y=P>=0&&P<=1&&A>=0&&A<=1?[P,A]:null;if(_==="document")f(Y),X((s.x-(d.left+d.width/2))/Math.max(1,innerWidth/2),(s.y-(d.top+d.height/2))/Math.max(1,innerHeight/2),"hover");else{let $=Re(_)?.getBoundingClientRect(),J=$?.width?(s.x-$.left)/$.width:-1,H=$?.height?(s.y-$.top)/$.height:-1;if(J<0||J>1||H<0||H>1){x&&V();return}x=!0,f(Y),X(J*2-1,H*2-1,"hover")}}function je(s){if(!$e()||!n||s.pointerType==="touch"&&E)return;let d=n.getBoundingClientRect();if(!d.width||!d.height)return;let _=(s.clientX-d.left)/d.width,P=(s.clientY-d.top)/d.height;f([_,P]),X(_*2-1,P*2-1,"hover")}function Be(s){$e()&&(s.pointerType==="touch"&&E||V())}function Ge(){E&&da()&&ma()}function ke(){U&&(U.removeEventListener("pointermove",je),U.removeEventListener("pointerleave",Be),U.removeEventListener("click",Ge),U=null)}function Ie(){if(!p||!n){ke();return}U!==n&&(ke(),n.addEventListener("pointermove",je),n.addEventListener("pointerleave",Be),n.addEventListener("click",Ge),U=n)}function qe(s=G()){let d;if(p&&s.inputs.has("scroll")&&(s.scrollFallback?oa()||(d="fallback"):d="explicit"),d===b||(v?.(),v=void 0,b=d,!d))return;let _=va(Q);if(d==="explicit"){v=_,Q();return}let P=window.matchMedia?.("(prefers-reduced-motion: reduce)");c=P;let A=()=>{P?.matches&&M?.source==="scroll"&&V()};P?.addEventListener("change",A),v=()=>{_(),P?.removeEventListener("change",A),c=void 0}}function He(){let s=G(),{inputs:d,hoverTarget:_}=s,P=p&&d.has("gyro")&&Un();P&&!E?E=ca((Y,$)=>{b==="fallback"&&qe(),k&&X(Y,$,"gyro")}):!P&&E&&(E(),E=void 0);let A=p&&d.has("hover")&&_!=="self";A&&!L?L=pa(Bn):!A&&L&&(L(),L=void 0),qe(s)}return{get pointer(){return m},get engaged(){return D},connect(){p||(p=!0,Ie(),He())},disconnect(){p&&(p=!1,ke(),E?.(),E=void 0,L?.(),L=void 0,v?.(),v=void 0,b=void 0,C=void 0)},configure(s){let d=!1,_=!1;"element"in s&&s.element!==n&&(n=s.element??null,Ie()),"trigger"in s&&s.trigger!==void 0&&s.trigger!==a&&(a=s.trigger,d=!0),"triggerTarget"in s&&s.triggerTarget!==t&&(t=s.triggerTarget??null,d=!0),"triggerHoverTarget"in s&&s.triggerHoverTarget!==r&&(r=s.triggerHoverTarget??null,d=!0),"triggerScrollTarget"in s&&s.triggerScrollTarget!==o&&(o=s.triggerScrollTarget??null,d=!0),"multiplier"in s&&s.multiplier!==void 0&&(i=s.multiplier,_=!0),"invert"in s&&s.invert!==void 0&&s.invert!==l&&(l=s.invert,_=!0),"idle"in s&&s.idle!==void 0&&(w=s.idle),"smoothing"in s&&s.smoothing!==void 0&&(u=s.smoothing),"focusDepth"in s&&s.focusDepth!==void 0&&s.focusDepth!==h&&(h!==void 0&&(T=!0),h=s.focusDepth),"focusBlur"in s&&s.focusBlur!==void 0&&(g=s.focusBlur,g<=0&&(q=0)),"focusBlurOn"in s&&s.focusBlurOn!==void 0&&(S=s.focusBlurOn),"visible"in s&&s.visible!==void 0&&(k=s.visible),"onChange"in s&&(N=s.onChange),"onWarn"in s&&s.onWarn&&(O=s.onWarn),d?(V(),He()):_?Fe():N?.()},setVisible(s){k=s,k&&b==="explicit"&&Q()},setPointer(s,d=0){s===null?V():X(s,d,"manual")},reset(){m[0]=m[1]=y[0]=y[1]=0,M=void 0,D=!1,z=null,x=!1,j=0,R=S==="hover"?0:1,q=0,T=!1,C=void 0},snapBlur(s){R=s},sampleScroll(){b==="explicit"&&Q()},step(s){let d=w==="sway"&&!D&&k;if(d){let W=s/1e3+F,[oe,Gn]=Ce("sway");y[0]=Math.sin(W*Math.PI*2/7)*.6*oe,y[1]=Math.sin(W*Math.PI*2/11)*.35*Gn}let _=C===void 0?1/60:Math.min(.1,(s-C)/1e3),P=Le(_,u),A=!1,Y=M?.source==="hover"&&!z,$=D&&!Y,J=$||d?1:0,H=S==="always"||$&&z?1:0;Math.abs(J-j)>.001?(j+=(J-j)*Le(_,250),A=!0):j=J,Math.abs(H-R)>.001?(R+=(H-R)*Le(_,250),A=!0):R=H;for(let W of[0,1]){let oe=y[W]-m[W];Math.abs(oe)>1e-4?(m[W]+=oe*P,A=!0):m[W]=y[W]}let We=g>0&&(R>0||H>0);(A||T)&&We&&(q=s+800),T=!1;let Ke=A||d||We&&s<q;return C=Ke?s:void 0,{pointer:[m[0],m[1]],focusPoint:z?[z[0],z[1]]:[m[0]*.5+.5,m[1]*.5+.5],follow:j,blur:R,dt:_,engaged:D,active:Ke}},peek(){return{pointer:[m[0],m[1]],focusPoint:z?[z[0],z[1]]:[m[0]*.5+.5,m[1]*.5+.5],follow:j,blur:R,dt:1/60,engaged:D,active:!1}},pauseClock(){C=void 0},dispose(){this.disconnect(),this.reset()}}}var Tn=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(Tn),e),_n=Tn({version:2,wgsl:`// One half of a morphological closing of nearness (dilate, then erode): run
// once with mode 0 (max) and again with mode 1 (min) on the result. Closing
// fills thin far-depth slivers that cut into a near surface, like the feathered
// top edge of a roof against the sky, without growing the surface itself.
// Left alone, those slivers keep the near surface's colour but the far depth,
// so they stay behind as a ghost outline when the surface moves.
struct Uniforms {
  size: vec2u,
  radius: i32,
  /** 0 = max (dilate the near side), 1 = min (erode it back). */
  mode: u32,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> source: array<f32>;
@group(0) @binding(2) var<storage, read_write> closed: array<f32>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= uniforms.size.x || id.y >= uniforms.size.y) {
    return;
  }
  let limit = vec2i(uniforms.size) - vec2i(1);
  let r = uniforms.radius;
  let index = id.y * uniforms.size.x + id.x;
  var value = source[index];
  for (var dy = -r; dy <= r; dy = dy + 1) {
    for (var dx = -r; dx <= r; dx = dx + 1) {
      // A disc, so diagonal edges are treated like straight ones.
      if (dx * dx + dy * dy > r * r) {
        continue;
      }
      let p = clamp(vec2i(id.xy) + vec2i(dx, dy), vec2i(0), limit);
      let n = source[u32(p.y) * uniforms.size.x + u32(p.x)];
      value = select(max(value, n), min(value, n), uniforms.mode == 1u);
    }
  }
  closed[index] = value;
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_baa77d65__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_baa77d65__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"radius",type:{kind:"scalar",name:"i32"}},{name:"mode",type:{kind:"scalar",name:"u32"}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_baa77d65__Uniforms"},align:8,size:16,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"radius",offset:8,align:4,size:4,type:{kind:"scalar",name:"i32"},layout:{name:"radius",mangledName:"radius",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4}},{name:"mode",offset:12,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"mode",mangledName:"mode",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}},{group:0,binding:1,name:"source",mangledName:"source",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"source",mangledName:"source",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"source[]",mangledName:"source[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"closed",mangledName:"closed",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"closed",mangledName:"closed",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"closed[]",mangledName:"closed[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"main",mangledName:"main",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_baa77d65__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"radius",type:{kind:"scalar",name:"i32"}},{name:"mode",type:{kind:"scalar",name:"u32"}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_baa77d65__Uniforms"},align:8,size:16,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"radius",offset:8,align:4,size:4,type:{kind:"scalar",name:"i32"},layout:{name:"radius",mangledName:"radius",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4}},{name:"mode",offset:12,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"mode",mangledName:"mode",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},{name:"source",mangledName:"source",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"source[]",mangledName:"source[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"closed",mangledName:"closed",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"closed[]",mangledName:"closed[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:9995d116b3b57283",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),On=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(On),e),Na=On({version:2,wgsl:`// Copies the nearness buffer into an r16float target, once per image, for parallax.wgsl
// to sample. The compute passes keep the f32 buffer; rendering reads the texture, which
// filters in hardware (r16float is filterable everywhere, r32float only with a feature).
// A pass, not copyBufferToTexture: that needs 256-byte rows and a matching format.
struct Uniforms {
  size: vec2u,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> nearness: array<f32>;

@fragment
fn fs_main(@builtin(position) position: vec4f) -> @location(0) vec4f {
  // The target is the map's own size, so each fragment is one texel.
  let c = min(vec2u(position.xy), uniforms.size - vec2u(1u));
  return vec4f(nearness[c.y * uniforms.size.x + c.x], 0.0, 0.0, 1.0);
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_2d96d895__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_2d96d895__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_2d96d895__Uniforms"},align:8,size:8,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:8}}},{group:0,binding:1,name:"nearness",mangledName:"nearness",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_2d96d895__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_2d96d895__Uniforms"},align:8,size:8,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}}]},{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:0e9ba7d7660d5c22",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),Dn=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(Dn),e),Sa=Dn({version:2,wgsl:`// Converts the model's raw output into 0..1 nearness in a buffer we own, so the
// parallax view can keep redrawing after ONNX Runtime releases its tensor.
struct Uniforms {
  count: u32,
  mode: f32,
  near_meters: f32,
  far_meters: f32,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> depth: array<f32>;
@group(0) @binding(2) var<storage, read> range: array<u32>;
@group(0) @binding(3) var<storage, read_write> nearness: array<f32>;

const PRESENTATION_AUTO_RANGE: f32 = 1.0;

fn value_of(key: u32) -> f32 {
  let bits = select(~key, key & 0x7fffffffu, (key & 0x80000000u) != 0u);
  return bitcast<f32>(bits);
}

fn nearness_of(value: f32) -> f32 {
  if (uniforms.mode == PRESENTATION_AUTO_RANGE) {
    // Relative models output inverse depth: larger means nearer.
    let lo = value_of(range[0]);
    let hi = value_of(range[1]);
    let span = hi - lo;
    if (span <= 0.0) {
      return 0.0;
    }
    return clamp((value - lo) / span, 0.0, 1.0);
  }

  let near = max(uniforms.near_meters, 1e-3);
  let far = max(uniforms.far_meters, near * 1.001);
  let d = clamp(value, near, far);
  return clamp(1.0 - log(d / near) / log(far / near), 0.0, 1.0);
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= uniforms.count) {
    return;
  }
  let value = depth[id.x];
  nearness[id.x] = select(0.0, nearness_of(value), value == value);
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_6d0ef7d5__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_6d0ef7d5__Uniforms",members:[{name:"count",type:{kind:"scalar",name:"u32"}},{name:"mode",type:{kind:"scalar",name:"f32"}},{name:"near_meters",type:{kind:"scalar",name:"f32"}},{name:"far_meters",type:{kind:"scalar",name:"f32"}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_6d0ef7d5__Uniforms"},align:4,size:16,members:[{name:"count",offset:0,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"mode",offset:4,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"mode",mangledName:"mode",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"near_meters",offset:8,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"near_meters",mangledName:"near_meters",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"far_meters",offset:12,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"far_meters",mangledName:"far_meters",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}},{group:0,binding:1,name:"depth",mangledName:"depth",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"depth",mangledName:"depth",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"depth[]",mangledName:"depth[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"range",mangledName:"range",type:{kind:"array",element:{kind:"scalar",name:"u32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"range",mangledName:"range",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"u32"}},align:4,stride:4,element:{name:"range[]",mangledName:"range[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:3,name:"nearness",mangledName:"nearness",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"main",mangledName:"main",stage:"compute",workgroupSize:[64,1,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_6d0ef7d5__Uniforms",members:[{name:"count",type:{kind:"scalar",name:"u32"}},{name:"mode",type:{kind:"scalar",name:"f32"}},{name:"near_meters",type:{kind:"scalar",name:"f32"}},{name:"far_meters",type:{kind:"scalar",name:"f32"}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_6d0ef7d5__Uniforms"},align:4,size:16,members:[{name:"count",offset:0,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"mode",offset:4,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"mode",mangledName:"mode",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"near_meters",offset:8,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"near_meters",mangledName:"near_meters",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"far_meters",offset:12,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"far_meters",mangledName:"far_meters",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}}]},{name:"depth",mangledName:"depth",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"depth[]",mangledName:"depth[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"range",mangledName:"range",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"u32"}},align:4,stride:4,element:{name:"range[]",mangledName:"range[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4},runtimeSized:!0},{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:2b5cc95e72dec489",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),Pn=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(Pn),e),Ua=Pn({version:2,wgsl:`// One 64-thread workgroup reduces a relative-depth frame without a CPU readback.
struct Uniforms {
  count: u32,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> depth: array<f32>;
@group(0) @binding(2) var<storage, read_write> range: array<u32>;

const THREADS: u32 = 64u;
var<workgroup> shared_min: array<u32, 64>;
var<workgroup> shared_max: array<u32, 64>;

// Order-preserving float key, allowing integer min/max.
fn key_of(value: f32) -> u32 {
  let bits = bitcast<u32>(value);
  let mask = select(0x80000000u, 0xFFFFFFFFu, (bits & 0x80000000u) != 0u);
  return bits ^ mask;
}

@compute @workgroup_size(64)
fn main(@builtin(local_invocation_index) lane: u32) {
  var local_min = 0xFFFFFFFFu;
  var local_max = 0u;

  var i = lane;
  loop {
    if (i >= uniforms.count) { break; }
    let value = depth[i];
    if (value == value) {
      let key = key_of(value);
      local_min = min(local_min, key);
      local_max = max(local_max, key);
    }
    i = i + THREADS;
  }

  shared_min[lane] = local_min;
  shared_max[lane] = local_max;
  workgroupBarrier();

  var stride = THREADS / 2u;
  loop {
    if (stride == 0u) { break; }
    if (lane < stride) {
      shared_min[lane] = min(shared_min[lane], shared_min[lane + stride]);
      shared_max[lane] = max(shared_max[lane], shared_max[lane + stride]);
    }
    workgroupBarrier();
    stride = stride / 2u;
  }

  if (lane == 0u) {
    range[0] = shared_min[0];
    range[1] = shared_max[0];
  }
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_c7c15893__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_c7c15893__Uniforms",members:[{name:"count",type:{kind:"scalar",name:"u32"}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_c7c15893__Uniforms"},align:4,size:4,members:[{name:"count",offset:0,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:4}}},{group:0,binding:1,name:"depth",mangledName:"depth",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"depth",mangledName:"depth",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"depth[]",mangledName:"depth[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"range",mangledName:"range",type:{kind:"array",element:{kind:"scalar",name:"u32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"range",mangledName:"range",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"u32"}},align:4,stride:4,element:{name:"range[]",mangledName:"range[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"main",mangledName:"main",stage:"compute",workgroupSize:[64,1,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_c7c15893__Uniforms",members:[{name:"count",type:{kind:"scalar",name:"u32"}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_c7c15893__Uniforms"},align:4,size:4,members:[{name:"count",offset:0,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},{name:"depth",mangledName:"depth",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"depth[]",mangledName:"depth[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"range",mangledName:"range",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"u32"}},align:4,stride:4,element:{name:"range[]",mangledName:"range[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:55281fe8204957b5",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),An=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(An),e),Ea=An({version:2,wgsl:`// Turns soft depth edges into steps, at full resolution. After joint bilateral
// upsampling the edges follow the photo, but still ramp over a few pixels;
// parallax would stretch those ramp pixels across revealed background. Where a
// small window spans a large depth range (an occlusion edge), each pixel snaps to
// one of the local extremes. Gentle slopes, like a receding floor, stay.
// The snap leans to the near side: an edge pixel mixes both colours, and moving it
// with the subject is invisible, while leaving it behind draws a ghost outline.
// On top of that, the near side grows by \`grow\` px into the far side, so the
// subject carries a thin rim of its surroundings instead of leaving its own rim behind.
struct Uniforms {
  size: vec2u,
  /** Pixels the near side grows at an occlusion edge, at most RADIUS. */
  grow: i32,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> nearness: array<f32>;
@group(0) @binding(2) var<storage, read_write> sharpened: array<f32>;

const RADIUS: i32 = 4;
/** Local nearness range above which a window counts as an occlusion edge. */
const THRESHOLD: f32 = 0.15;
/** Fraction of the local range above the far extreme that already counts as near. */
const NEAR_BIAS: f32 = 0.3;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= uniforms.size.x || id.y >= uniforms.size.y) {
    return;
  }
  let limit = vec2i(uniforms.size) - vec2i(1);
  let index = id.y * uniforms.size.x + id.x;
  let n = nearness[index];
  var lo = n;
  var hi = n;
  // A plus-shaped window: cheap, and enough to find the two sides of an edge.
  for (var k = -RADIUS; k <= RADIUS; k = k + 1) {
    let h = clamp(vec2i(i32(id.x) + k, i32(id.y)), vec2i(0), limit);
    let v = clamp(vec2i(i32(id.x), i32(id.y) + k), vec2i(0), limit);
    let a = nearness[u32(h.y) * uniforms.size.x + u32(h.x)];
    let b = nearness[u32(v.y) * uniforms.size.x + u32(v.x)];
    lo = min(lo, min(a, b));
    hi = max(hi, max(a, b));
  }
  if (hi - lo < THRESHOLD) {
    sharpened[index] = n;
    return;
  }
  let near_from = lo + (hi - lo) * NEAR_BIAS;
  if (n >= near_from) {
    sharpened[index] = hi;
    return;
  }
  // A far pixel within \`grow\` px of the near side joins it.
  let g = uniforms.grow;
  for (var dy = -g; dy <= g; dy = dy + 1) {
    for (var dx = -g; dx <= g; dx = dx + 1) {
      if (dx * dx + dy * dy > g * g) {
        continue;
      }
      let p = clamp(vec2i(id.xy) + vec2i(dx, dy), vec2i(0), limit);
      if (nearness[u32(p.y) * uniforms.size.x + u32(p.x)] >= near_from) {
        sharpened[index] = hi;
        return;
      }
    }
  }
  sharpened[index] = lo;
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_7a558240__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_7a558240__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"grow",type:{kind:"scalar",name:"i32"}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_7a558240__Uniforms"},align:8,size:16,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"grow",offset:8,align:4,size:4,type:{kind:"scalar",name:"i32"},layout:{name:"grow",mangledName:"grow",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}},{group:0,binding:1,name:"nearness",mangledName:"nearness",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"sharpened",mangledName:"sharpened",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"sharpened",mangledName:"sharpened",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"sharpened[]",mangledName:"sharpened[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"main",mangledName:"main",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_7a558240__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"grow",type:{kind:"scalar",name:"i32"}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_7a558240__Uniforms"},align:8,size:16,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"grow",offset:8,align:4,size:4,type:{kind:"scalar",name:"i32"},layout:{name:"grow",mangledName:"grow",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4}}]},{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"sharpened",mangledName:"sharpened",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"sharpened[]",mangledName:"sharpened[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:6e530c0be1905748",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),Rn=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(Rn),e),La=Rn({version:2,wgsl:`// Joint bilateral upsampling (Kopf et al. 2007): resamples nearness to the colour
// image's resolution, weighting each low-res depth texel by how similar its colour
// is to this pixel's colour. Depth edges snap to the photo's own edges instead of
// the model's soft, low-res ones, which is what keeps parallax edges clean.
// Mirrored on the CPU by \`jointBilateralUpsample\` in depth-map.ts.
struct Uniforms {
  low_size: vec2u,
  high_size: vec2u,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> low: array<f32>;
@group(0) @binding(2) var colour: texture_2d<f32>;
@group(0) @binding(3) var<storage, read_write> high: array<f32>;

const RADIUS: i32 = 2;
/** Spatial falloff, in low-res texels. */
const SIGMA_SPACE: f32 = 1.0;
/** Colour falloff, RGB distance in 0..1. */
const SIGMA_RANGE: f32 = 0.08;

fn colour_at(p: vec2i) -> vec3f {
  let c = clamp(p, vec2i(0), vec2i(uniforms.high_size) - vec2i(1));
  return textureLoad(colour, c, 0).rgb;
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= uniforms.high_size.x || id.y >= uniforms.high_size.y) {
    return;
  }
  let low_size = vec2f(uniforms.low_size);
  let scale = vec2f(uniforms.high_size) / low_size;
  // This pixel's position in low-res texel space.
  let q = (vec2f(id.xy) + vec2f(0.5)) / scale - vec2f(0.5);
  let base = vec2i(floor(q));
  let centre = colour_at(vec2i(id.xy));
  var sum = 0.0;
  var weight = 0.0;
  for (var dy = -RADIUS; dy <= RADIUS + 1; dy = dy + 1) {
    for (var dx = -RADIUS; dx <= RADIUS + 1; dx = dx + 1) {
      let j = clamp(base + vec2i(dx, dy), vec2i(0), vec2i(uniforms.low_size) - vec2i(1));
      let d = vec2f(j) - q;
      let ws = exp(-dot(d, d) / (2.0 * SIGMA_SPACE * SIGMA_SPACE));
      let guide = colour_at(vec2i((vec2f(j) + vec2f(0.5)) * scale));
      let diff = guide - centre;
      let wr = exp(-dot(diff, diff) / (2.0 * SIGMA_RANGE * SIGMA_RANGE));
      let w = ws * wr + 1e-6;
      sum += low[u32(j.y) * uniforms.low_size.x + u32(j.x)] * w;
      weight += w;
    }
  }
  high[id.y * uniforms.high_size.x + id.x] = sum / weight;
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_b86f4881__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_b86f4881__Uniforms",members:[{name:"low_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"high_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_b86f4881__Uniforms"},align:8,size:16,members:[{name:"low_size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"low_size",mangledName:"low_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"high_size",offset:8,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"high_size",mangledName:"high_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}},{group:0,binding:1,name:"low",mangledName:"low",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"low",mangledName:"low",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"low[]",mangledName:"low[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"colour",mangledName:"colour",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:3,name:"high",mangledName:"high",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"high",mangledName:"high",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"high[]",mangledName:"high[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"main",mangledName:"main",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_b86f4881__Uniforms",members:[{name:"low_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"high_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_b86f4881__Uniforms"},align:8,size:16,members:[{name:"low_size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"low_size",mangledName:"low_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"high_size",offset:8,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"high_size",mangledName:"high_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}}]},{name:"low",mangledName:"low",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"low[]",mangledName:"low[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"high",mangledName:"high",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"high[]",mangledName:"high[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:2a1128aaece0d3c2",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]});function Ta(e){e.destroy?.()}function he(e){return new Uint8Array(e.buffer,e.byteOffset,e.byteLength)}function Oa(e,n="img-auto-parallax-depth"){let a=I(e,Ua,{label:`${n}-range`}),t=I(e,Sa,{label:`${n}-normalize`}),r=I(e,La,{label:`${n}-upsample`}),o=I(e,_n,{label:`${n}-dilate`}),i=I(e,_n,{label:`${n}-erode`}),l=I(e,Ea,{label:`${n}-sharpen`}),w=_e(e,Na,{label:`${n}-texture`}),u=(f,m)=>e.device.createBuffer({size:Math.max(4,f),usage:["storage","copy_dst"],label:`${n}-${m}`}),h=u(8,"range"),g=u(4,"nearness-low"),S=4,k=u(4,"nearness-full"),N=u(4,"nearness"),O=4,p=[1,1],U=!1,E=0,L=Ve(e,{size:[1,1],format:"r16float",label:`${n}-nearness-texture`});function v(f,m,y,M){return m===y?f:(f.dispose(),u(y,M))}function b(f){let m=f[0]*f[1]*4;g=v(g,S,m,"nearness-low"),S=m}function c(f){let m=f[0]*f[1]*4;O!==m&&(k=v(k,O,m,"nearness-full"),N=v(N,O,m,"nearness")),O=m,p=[f[0],f[1]]}function x(){(L.size[0]!==p[0]||L.size[1]!==p[1])&&L.resize(p),w.set({uniforms:{size:p},nearness:N}),ze(e,f=>f.pass({target:L},m=>m.draw(w))),U=!0,E+=1}function z(){let f=[Math.ceil(p[0]/8),Math.ceil(p[1]/8)],m=Math.max(1,Math.round(Math.max(p[0],p[1])/512));o.set({uniforms:{size:p,radius:m,mode:0},source:k,closed:N}),o.dispatch(f[0],f[1]),i.set({uniforms:{size:p,radius:m,mode:1},source:N,closed:k}),i.dispatch(f[0],f[1]),l.set({uniforms:{size:p,grow:Math.min(4,Math.max(1,Math.round(Math.max(p[0],p[1])/768)))},nearness:k,sharpened:N}),l.dispatch(f[0],f[1]),x()}function T(f,m,y){let M=[m.size[0],m.size[1]??1];c(M),r.set({uniforms:{low_size:f,high_size:M},low:g,colour:m,high:y?k:N}),r.dispatch(Math.ceil(M[0]/8),Math.ceil(M[1]/8)),y?z():x()}return{get hasDepth(){return U},get size(){return p},get version(){return E},get buffer(){return N},get texture(){return L},fromModelBuffer(f,m,y,M,F){let D=F?.refine??!0,C=F?.sharpen??D,j=D&&!!M&&(M.size[0]!==y[0]||M.size[1]!==y[1]),R=y[0]*y[1],q;j?(b(y),q=g):(c(y),q=C?k:N),h.write(he(new Uint32Array([4294967295,0]))),a.set({uniforms:{count:R},depth:f,range:h}),a.dispatch(1);let G=m.output.kind==="metric"?m.output:void 0;t.set({uniforms:{count:R,mode:G?0:1,near_meters:G?.near??.35,far_meters:G?.far??10},depth:f,range:h,nearness:q}),t.dispatch(Math.ceil(R/64)),j?T(y,M,C):C?z():x()},fromNearness(f,m,y,M){let F=M?.refine??!0,D=M?.sharpen??F;if(F&&y&&(y.size[0]!==m[0]||y.size[1]!==m[1])){b(m),g.write(he(f)),T(m,y,D);return}c(m),D?(k.write(he(f)),z()):(N.write(he(f)),x())},fromImage(f,m,y){let{nearness:M,depthSize:F}=Ue(f);this.fromNearness(M,F,m,y)},dispose(){for(let f of[a,t,r,o,i,l,w])f.dispose();Ta(L),h.dispose(),g.dispose(),k.dispose(),N.dispose()}}}var Cn=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(Cn),e),Da=Cn({version:2,wgsl:`// Background fill for \`layer="background"\`: the photo with everything nearer than
// \`cutoff\` removed, the gap filled from the background around it (push-pull).
//
// One kernel, four modes, over a mip pyramid of packed RGBA8 texels in one buffer
// (alpha = how much real background a texel holds):
// - 0 seed: level 0 from the photo; texels near the foreground get weight 0
// - 1 push: level k \u2192 k+1, a weighted 2\xD72 average
// - 2 pull: level k+1 \u2192 k, holes take the coarser level's colour
// - pull runs from the top down, so level 0 ends up opaque everywhere
// Level 0 is also written to \`filled\`, the texture parallax.wgsl samples.
struct Uniforms {
  /** Size of the level written. */
  size: vec2u,
  /** Size of the level read (children for push, parent for pull). */
  other_size: vec2u,
  /** Texel offset of the level written. */
  offset: u32,
  /** Texel offset of the level read. */
  other_offset: u32,
  mode: u32,
  /** Radius, in texels, the foreground is grown by before filling (seed only). */
  grow: i32,
  cutoff: f32,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> nearness: array<f32>;
@group(0) @binding(2) var colour: texture_2d<f32>;
@group(0) @binding(3) var<storage, read_write> pyramid: array<u32>;
@group(0) @binding(4) var filled: texture_storage_2d<rgba8unorm, write>;

fn unpack(p: u32) -> vec4f {
  return vec4f(
    f32(p & 0xffu),
    f32((p >> 8u) & 0xffu),
    f32((p >> 16u) & 0xffu),
    f32((p >> 24u) & 0xffu),
  ) / 255.0;
}

fn pack(c: vec4f) -> u32 {
  let q = vec4u(round(clamp(c, vec4f(0.0), vec4f(1.0)) * 255.0));
  return q.x | (q.y << 8u) | (q.z << 16u) | (q.w << 24u);
}

fn read_other(texel: vec2i) -> vec4f {
  let c = clamp(texel, vec2i(0), vec2i(uniforms.other_size) - vec2i(1));
  return unpack(pyramid[uniforms.other_offset + u32(c.y) * uniforms.other_size.x + u32(c.x)]);
}

fn seed(id: vec2i) -> vec4f {
  let size = vec2i(uniforms.size);
  let limit = size - vec2i(1);
  // Grow the foreground a little: its edge pixels mix in its colour.
  let r = uniforms.grow;
  var near = 0.0;
  for (var dy = -r; dy <= r; dy = dy + 1) {
    for (var dx = -r; dx <= r; dx = dx + 1) {
      if (dx * dx + dy * dy > r * r) {
        continue;
      }
      let p = clamp(id + vec2i(dx, dy), vec2i(0), limit);
      near = max(near, nearness[u32(p.y) * u32(size.x) + u32(p.x)]);
    }
  }
  let weight = 1.0 - smoothstep(uniforms.cutoff - 0.06, uniforms.cutoff - 0.02, near);
  let rgb = textureLoad(colour, id, 0).rgb;
  return vec4f(rgb, weight);
}

fn push(id: vec2i) -> vec4f {
  var sum = vec3f(0.0);
  var weight = 0.0;
  for (var dy = 0; dy < 2; dy = dy + 1) {
    for (var dx = 0; dx < 2; dx = dx + 1) {
      let c = read_other(id * 2 + vec2i(dx, dy));
      sum += c.rgb * c.a;
      weight += c.a;
    }
  }
  if (weight <= 0.0) {
    return vec4f(0.0);
  }
  // Any real background below makes the coarse texel count: holes fill from the nearest one.
  return vec4f(sum / weight, min(1.0, weight));
}

fn pull(id: vec2i) -> vec4f {
  let index = uniforms.offset + u32(id.y) * uniforms.size.x + u32(id.x);
  let fine = unpack(pyramid[index]);
  if (fine.a >= 1.0) {
    return fine;
  }
  // Bilinear from the coarser level, which is already filled.
  let p = (vec2f(id) + 0.5) * vec2f(uniforms.other_size) / vec2f(uniforms.size) - 0.5;
  let base = floor(p);
  let f = p - base;
  let i = vec2i(base);
  let top = mix(read_other(i).rgb, read_other(i + vec2i(1, 0)).rgb, f.x);
  let bottom = mix(read_other(i + vec2i(0, 1)).rgb, read_other(i + vec2i(1, 1)).rgb, f.x);
  let coarse = mix(top, bottom, f.y);
  return vec4f(mix(coarse, fine.rgb, fine.a), 1.0);
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  if (gid.x >= uniforms.size.x || gid.y >= uniforms.size.y) {
    return;
  }
  let id = vec2i(gid.xy);
  var out: vec4f;
  switch uniforms.mode {
    case 0u: { out = seed(id); }
    case 1u: { out = push(id); }
    default: { out = pull(id); }
  }
  pyramid[uniforms.offset + gid.y * uniforms.size.x + gid.x] = pack(out);
  // Seed, then pull, write level 0 (push never does): the last write is the filled photo.
  if (uniforms.offset == 0u) {
    textureStore(filled, id, vec4f(out.rgb, 1.0));
  }
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_97c50323__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_97c50323__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"other_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"offset",type:{kind:"scalar",name:"u32"}},{name:"other_offset",type:{kind:"scalar",name:"u32"}},{name:"mode",type:{kind:"scalar",name:"u32"}},{name:"grow",type:{kind:"scalar",name:"i32"}},{name:"cutoff",type:{kind:"scalar",name:"f32"}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_97c50323__Uniforms"},align:8,size:40,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"other_size",offset:8,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"other_size",mangledName:"other_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"offset",offset:16,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"offset",mangledName:"offset",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"other_offset",offset:20,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"other_offset",mangledName:"other_offset",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"mode",offset:24,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"mode",mangledName:"mode",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"grow",offset:28,align:4,size:4,type:{kind:"scalar",name:"i32"},layout:{name:"grow",mangledName:"grow",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4}},{name:"cutoff",offset:32,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"cutoff",mangledName:"cutoff",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:40}}},{group:0,binding:1,name:"nearness",mangledName:"nearness",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"colour",mangledName:"colour",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:3,name:"pyramid",mangledName:"pyramid",type:{kind:"array",element:{kind:"scalar",name:"u32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"pyramid",mangledName:"pyramid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"u32"}},align:4,stride:4,element:{name:"pyramid[]",mangledName:"pyramid[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}},{group:0,binding:4,name:"filled",mangledName:"filled",type:{kind:"texture",textureKind:"texture_storage_2d",dimension:"2d",texelFormat:"rgba8unorm",access:"write"},kind:"texture",bindingLayout:{kind:"storageTexture",storageTexture:{access:"write-only",format:"rgba8unorm",viewDimension:"2d"}}}],entryPoints:[{name:"main",mangledName:"main",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3},{group:0,binding:4}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_97c50323__Uniforms",members:[{name:"size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"other_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}}},{name:"offset",type:{kind:"scalar",name:"u32"}},{name:"other_offset",type:{kind:"scalar",name:"u32"}},{name:"mode",type:{kind:"scalar",name:"u32"}},{name:"grow",type:{kind:"scalar",name:"i32"}},{name:"cutoff",type:{kind:"scalar",name:"f32"}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_97c50323__Uniforms"},align:8,size:40,members:[{name:"size",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"other_size",offset:8,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},layout:{name:"other_size",mangledName:"other_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"u32"}},align:8,size:8}},{name:"offset",offset:16,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"offset",mangledName:"offset",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"other_offset",offset:20,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"other_offset",mangledName:"other_offset",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"mode",offset:24,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"mode",mangledName:"mode",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"grow",offset:28,align:4,size:4,type:{kind:"scalar",name:"i32"},layout:{name:"grow",mangledName:"grow",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4}},{name:"cutoff",offset:32,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"cutoff",mangledName:"cutoff",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}}]},{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"pyramid",mangledName:"pyramid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"u32"}},align:4,stride:4,element:{name:"pyramid[]",mangledName:"pyramid[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:71b42dc67591a211",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),Fn=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach(Fn),e),Pa=Fn({version:2,wgsl:`// Depth-of-field focus that follows the pointer. Averages the nearness under
// the pointer and eases the stored focus toward it, so focus pulls smoothly
// instead of snapping at object edges. One invocation per frame.
struct Uniforms {
  point: vec2f,      // pointer position over the image, 0..1
  follow: f32,       // 0 = use \`focus\`, 1 = use the depth under the pointer
  focus: f32,        // fallback focus (focus-depth)
  ease: f32,         // 0..1 step toward the target this frame
  depth_size: vec2f,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
@group(0) @binding(1) var<storage, read> nearness: array<f32>;
@group(0) @binding(2) var<storage, read_write> focus_state: array<f32>;

fn nearness_at(uv: vec2f) -> f32 {
  let size = vec2i(uniforms.depth_size);
  let c = clamp(vec2i(uv * uniforms.depth_size), vec2i(0), size - vec2i(1));
  return nearness[u32(c.y) * u32(size.x) + u32(c.x)];
}

@compute @workgroup_size(1)
fn main() {
  // Centre plus a ring of 8, about 2% of the image around the pointer.
  var sum = nearness_at(uniforms.point) * 2.0;
  var weight = 2.0;
  for (var i = 0; i < 8; i = i + 1) {
    let a = f32(i) * 0.785398;
    let tap = uniforms.point + vec2f(cos(a), sin(a)) * 0.02;
    sum += nearness_at(clamp(tap, vec2f(0.0), vec2f(1.0)));
    weight += 1.0;
  }
  let goal = mix(uniforms.focus, sum / weight, uniforms.follow);
  focus_state[0] = mix(focus_state[0], goal, clamp(uniforms.ease, 0.0, 1.0));
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_735e209c__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_735e209c__Uniforms",members:[{name:"point",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"follow",type:{kind:"scalar",name:"f32"}},{name:"focus",type:{kind:"scalar",name:"f32"}},{name:"ease",type:{kind:"scalar",name:"f32"}},{name:"depth_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_735e209c__Uniforms"},align:8,size:32,members:[{name:"point",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"point",mangledName:"point",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"follow",offset:8,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"follow",mangledName:"follow",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"focus",offset:12,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"focus",mangledName:"focus",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"ease",offset:16,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"ease",mangledName:"ease",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"depth_size",offset:24,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"depth_size",mangledName:"depth_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:32}}},{group:0,binding:1,name:"nearness",mangledName:"nearness",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"focus_state",mangledName:"focus_state",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"focus_state",mangledName:"focus_state",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"focus_state[]",mangledName:"focus_state[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"main",mangledName:"main",stage:"compute",workgroupSize:[1,1,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_735e209c__Uniforms",members:[{name:"point",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"follow",type:{kind:"scalar",name:"f32"}},{name:"focus",type:{kind:"scalar",name:"f32"}},{name:"ease",type:{kind:"scalar",name:"f32"}},{name:"depth_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_735e209c__Uniforms"},align:8,size:32,members:[{name:"point",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"point",mangledName:"point",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"follow",offset:8,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"follow",mangledName:"follow",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"focus",offset:12,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"focus",mangledName:"focus",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"ease",offset:16,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"ease",mangledName:"ease",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"depth_size",offset:24,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"depth_size",mangledName:"depth_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}}]},{name:"nearness",mangledName:"nearness",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"nearness[]",mangledName:"nearness[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"focus_state",mangledName:"focus_state",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"focus_state[]",mangledName:"focus_state[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:14b827f9f3b21953",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),$n=e=>(e!==null&&typeof e=="object"&&Object.values(Object.freeze(e)).forEach($n),e),Aa=$n({version:2,wgsl:`// Depth parallax: the photo is displaced by its nearness map, reacting to the
// pointer or device tilt, with optional depth of field focused under the pointer.
struct Uniforms {
  resolution: vec2f,   // canvas size, device px
  depth_size: vec2f,
  colour_size: vec2f,
  pointer: vec2f,      // -1..1
  strength: f32,       // max shift, fraction of image height
  focus: f32,          // nearness that stays still (and in focus)
  has_result: f32,
  view: f32,           // 0 = colour, 1 = depth map
  blur: f32,           // depth-of-field amount, 0..1
  // object-fit: image uv = canvas uv * fit_scale + fit_offset (outside 0..1 is letterbox).
  fit_scale: vec2f,
  fit_offset: vec2f,
  // 0 = depth parallax, 1 = only what is nearer than \`cutoff\`, 2 = the whole image as a flat plate,
  // 3 = only what is farther than \`cutoff\`, the gap filled (fill-background.wgsl).
  layer: f32,
  cutoff: f32,
  // Scale around the centre so shifted edges stay inside the image (1 = none, see \`parallaxZoom\`).
  zoom: f32,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;
// Nearness as r16float, a copy of the compute pipeline's buffer (nearness-texture.wgsl):
// a texture so the sampler filters it in hardware and reads hit the texture cache.
@group(0) @binding(1) var nearness: texture_2d<f32>;
@group(0) @binding(2) var colour: texture_2d<f32>;
// Eased depth-of-field focus, maintained by focus.wgsl.
@group(0) @binding(3) var<storage, read> focus_state: array<f32>;
// The photo with the foreground filled in (fill-background.wgsl).
// Only read by layer 3; the other layers bind the colour texture here.
@group(0) @binding(4) var filled: texture_2d<f32>;
// Bilinear, clamp-to-edge: what the manual 4-tap filter used to do.
@group(0) @binding(5) var bilinear: sampler;

const MAX_STEPS: i32 = 64;
/** Half-width, in taps, of the background fill for revealed pixels. */
const HOLE_TAPS: i32 = 4;
/** Nearness jump between two march steps that marks an occlusion edge. */
const DISOCCLUSION_JUMP: f32 = 0.12;
/** Blur radius at blur = 1 and the farthest defocus, in image heights. */
const MAX_BLUR: f32 = 0.014;
const BLUR_TAPS: i32 = 16;
const GOLDEN_ANGLE: f32 = 2.39996323;

// \`textureSampleLevel\`, not \`textureSample\`: the march and the gathers sample in non-uniform control flow.
fn nearness_sample(uv: vec2f) -> f32 {
  return textureSampleLevel(nearness, bilinear, uv, 0.0).r;
}

/** Nearest texel, for threshold tests that do not need filtering. */
fn nearness_nearest(uv: vec2f) -> f32 {
  let size = vec2i(uniforms.depth_size);
  let c = clamp(vec2i(floor(uv * uniforms.depth_size)), vec2i(0), size - vec2i(1));
  return textureLoad(nearness, c, 0).r;
}

fn colour_sample(uv: vec2f) -> vec4f {
  return textureSampleLevel(colour, bilinear, uv, 0.0);
}

fn filled_sample(uv: vec2f) -> vec4f {
  return textureSampleLevel(filled, bilinear, uv, 0.0);
}

struct March {
  s: vec2f,
  /** Nearness at \`s\`, so the caller need not sample it again. */
  n: f32,
  /** 1 when the pixel was hidden in the photo (filled from the background). */
  hole: f32,
  /** Background nearness at the hole's edge. */
  background: f32,
};

fn hit(s: vec2f, n: f32) -> March {
  return March(s, n, 0.0, 0.0);
}

// A surface point s with nearness n appears at u = s + o * (n - focus).
// March layers from near to far and take the first s whose surface is at or
// above the layer, so near content correctly covers what is behind it.
fn parallax_uv(u: vec2f, o: vec2f) -> March {
  let shift_px = length(o * uniforms.depth_size);
  if (shift_px < 0.01) {
    return hit(u, nearness_sample(u));
  }
  // About one step per depth texel: the secant step on a hit smooths the surface.
  let steps = clamp(i32(ceil(shift_px)), 4, MAX_STEPS);

  var prev_s = u - o * (1.0 - uniforms.focus);
  var prev_n = nearness_sample(prev_s);
  var prev_diff = prev_n - 1.0;
  if (prev_diff >= 0.0) {
    return hit(prev_s, prev_n);
  }
  var s = prev_s;
  for (var i = 1; i <= steps; i = i + 1) {
    let h = 1.0 - f32(i) / f32(steps);
    s = u - o * (h - uniforms.focus);
    let n = nearness_sample(s);
    let diff = n - h;
    if (diff >= 0.0) {
      // Stepping from far onto a much nearer surface means this pixel was hidden
      // behind that surface in the photo: there is no real colour for it. Fill it
      // from the background beside the edge (see \`hole_colour\`) instead of
      // stretching the subject's edge across it. Depth edges are sharp enough
      // for this because the map is upsampled against the photo and sharpened.
      if (n - prev_n > DISOCCLUSION_JUMP) {
        // Two texels further into the background, past the edge's mixed pixels.
        let away = (prev_s - s) * uniforms.depth_size;
        let len = max(length(away), 1e-4);
        return March(prev_s + away / len * 2.0 / uniforms.depth_size, prev_n, 1.0, prev_n);
      }
      // Interpolate between the last miss and this hit for a smooth surface.
      let t = prev_diff / (prev_diff - diff);
      return hit(mix(prev_s, s, t), mix(prev_n, n, t));
    }
    prev_s = s;
    prev_n = n;
    prev_diff = diff;
  }
  return hit(s, prev_n);
}

// Revealed background: average a short run of background-depth samples across
// the direction of motion, so the gap reads as a soft continuation of what is
// behind instead of one edge pixel smeared into lines. Returns premultiplied RGBA.
fn hole_colour(m: March, o: vec2f) -> vec4f {
  let dir = normalize(o * uniforms.depth_size + vec2f(1e-6, 0.0));
  let across = vec2f(-dir.y, dir.x) / uniforms.depth_size;
  let along = dir / uniforms.depth_size;
  var sum = vec4f(0.0);
  var weight = 0.0;
  for (var k = -HOLE_TAPS; k <= HOLE_TAPS; k = k + 1) {
    for (var j = 0; j < 3; j = j + 1) {
      // Fan out across the motion, and a little deeper into the background.
      // The march advances along \`o\`, so the background side is \`-along\`.
      let p = m.s + across * f32(k) * 2.0 - along * f32(j) * 3.0;
      let n = nearness_nearest(p);
      if (n <= m.background + 0.08) {
        let w = 1.0 / (1.0 + abs(f32(k)) * 0.35);
        let c = colour_sample(p);
        sum += vec4f(c.rgb * c.a, c.a) * w;
        weight += w;
      }
    }
  }
  if (weight <= 0.0) {
    let c = colour_sample(m.s);
    return vec4f(c.rgb * c.a, c.a);
  }
  return sum / weight;
}

// Depth of field: a golden-angle disk gather whose radius grows with the
// distance from the focus depth (the depth under the pointer). Taps that are both nearer and more in focus
// than the centre are skipped, so sharp foreground does not bleed into a
// blurred background as a halo. Returns premultiplied RGBA.
fn defocused(s: vec2f, n: f32, aspect: f32) -> vec4f {
  let focus = focus_state[0];
  let defocus = smoothstep(0.04, 0.55, abs(n - focus));
  let radius = uniforms.blur * MAX_BLUR * defocus;
  let centre = colour_sample(s);
  let centre_pm = vec4f(centre.rgb * centre.a, centre.a);
  if (radius * uniforms.colour_size.y < 0.5) {
    return centre_pm;
  }
  var sum = centre_pm;
  var weight = 1.0;
  for (var i = 0; i < BLUR_TAPS; i = i + 1) {
    let k = f32(i) + 0.5;
    let r = radius * sqrt(k / f32(BLUR_TAPS));
    let a = k * GOLDEN_ANGLE;
    let tap = s + vec2f(cos(a) / aspect, sin(a)) * r;
    let tap_n = nearness_nearest(tap);
    let sharper_in_front = tap_n > n + 0.08 && abs(tap_n - focus) < abs(n - focus);
    let w = select(1.0, 0.0, sharper_in_front);
    let c = colour_sample(tap);
    sum += vec4f(c.rgb * c.a, c.a) * w;
    weight += w;
  }
  return sum / weight;
}

// Flat layers for stacking content inside a photo, like a lock-screen depth effect.
// Each moves rigidly as one plane. A cut-out (1) and the whole photo (2) share the
// foreground's average depth, so they stay in lockstep and nothing is ever revealed.
// The filled background (3) sits at the background's average depth instead: the
// cut-out slides over it, uncovering the fill where the subject was.
fn flat_layer(u: vec2f, o: vec2f, aspect: f32) -> vec4f {
  let is_background = uniforms.layer > 2.5;
  let plane = select((1.0 + uniforms.cutoff) * 0.5, uniforms.cutoff * 0.5, is_background);
  // Past the edges (only without zoom), repeat the nearest edge pixel like the depth march does.
  let s = clamp(u - o * (plane - uniforms.focus), vec2f(0.0), vec2f(1.0));
  let n = nearness_sample(s);
  var alpha = 1.0;
  if (uniforms.layer < 1.5) {
    alpha = smoothstep(uniforms.cutoff - 0.03, uniforms.cutoff + 0.03, n);
    if (alpha <= 0.0) {
      return vec4f(0.0);
    }
  }
  if (is_background) {
    // Where the foreground was, the fill; elsewhere this is the photo itself.
    if (uniforms.view > 0.5) {
      let rgb = vec3f(0.04 + 0.92 * min(n, uniforms.cutoff));
      return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), 1.0);
    }
    if (uniforms.blur > 0.0 && n < uniforms.cutoff - 0.06) {
      return clamp(defocused(s, n, aspect), vec4f(0.0), vec4f(1.0));
    }
    let c = filled_sample(s);
    let a = clamp(c.a, 0.0, 1.0);
    return vec4f(clamp(c.rgb, vec3f(0.0), vec3f(1.0)) * a, a);
  }
  if (uniforms.view > 0.5) {
    let rgb = clamp(vec3f(0.04 + 0.92 * n), vec3f(0.0), vec3f(1.0));
    return vec4f(rgb * alpha, alpha);
  }
  if (uniforms.blur > 0.0) {
    return clamp(defocused(s, n, aspect), vec4f(0.0), vec4f(1.0)) * alpha;
  }
  let c = colour_sample(s);
  let a = clamp(c.a, 0.0, 1.0) * alpha;
  // Premultiplied, so content behind shows through a cut-out's soft edge or source transparency.
  return vec4f(clamp(c.rgb, vec3f(0.0), vec3f(1.0)) * a, a);
}

@fragment
fn fs_main(@builtin(position) position: vec4f) -> @location(0) vec4f {
  if (uniforms.has_result < 0.5) {
    return vec4f(0.0);
  }
  let uv = (position.xy / max(uniforms.resolution, vec2f(1.0))) * uniforms.fit_scale + uniforms.fit_offset;
  if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) {
    return vec4f(0.0);
  }
  let aspect = uniforms.colour_size.x / max(uniforms.colour_size.y, 1.0);
  // Offset in image heights so x and y move equally on screen.
  let o = -uniforms.pointer * uniforms.strength * vec2f(1.0 / aspect, 1.0);

  let u = vec2f(0.5) + (uv - vec2f(0.5)) * uniforms.zoom;

  if (uniforms.layer > 0.5) {
    return flat_layer(u, o, aspect);
  }

  let m = parallax_uv(u, o);
  let s = m.s;
  let n = m.n;
  if (uniforms.view > 0.5) {
    let rgb = vec3f(0.04 + 0.92 * select(n, m.background, m.hole > 0.5));
    return vec4f(clamp(rgb, vec3f(0.0), vec3f(1.0)), 1.0);
  }
  if (m.hole > 0.5) {
    return clamp(hole_colour(m, o), vec4f(0.0), vec4f(1.0));
  }
  if (uniforms.blur > 0.0) {
    return clamp(defocused(s, n, aspect), vec4f(0.0), vec4f(1.0));
  }
  let c = colour_sample(s);
  let a = clamp(c.a, 0.0, 1.0);
  return vec4f(clamp(c.rgb, vec3f(0.0), vec3f(1.0)) * a, a);
}
`,reflection:{bindings:[{group:0,binding:0,name:"uniforms",mangledName:"uniforms",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_53b20a65__Uniforms"},kind:"buffer",addressSpace:"uniform",struct:{name:"Uniforms",mangledName:"_vgsl_53b20a65__Uniforms",members:[{name:"resolution",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"depth_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"colour_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"pointer",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"strength",type:{kind:"scalar",name:"f32"}},{name:"focus",type:{kind:"scalar",name:"f32"}},{name:"has_result",type:{kind:"scalar",name:"f32"}},{name:"view",type:{kind:"scalar",name:"f32"}},{name:"blur",type:{kind:"scalar",name:"f32"}},{name:"fit_scale",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"fit_offset",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"layer",type:{kind:"scalar",name:"f32"}},{name:"cutoff",type:{kind:"scalar",name:"f32"}},{name:"zoom",type:{kind:"scalar",name:"f32"}}]},layout:{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_53b20a65__Uniforms"},align:8,size:88,members:[{name:"resolution",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"resolution",mangledName:"resolution",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"depth_size",offset:8,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"depth_size",mangledName:"depth_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"colour_size",offset:16,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"colour_size",mangledName:"colour_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"pointer",offset:24,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"pointer",mangledName:"pointer",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"strength",offset:32,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"strength",mangledName:"strength",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"focus",offset:36,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"focus",mangledName:"focus",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"has_result",offset:40,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"has_result",mangledName:"has_result",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"view",offset:44,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"blur",offset:48,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"blur",mangledName:"blur",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"fit_scale",offset:56,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"fit_scale",mangledName:"fit_scale",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"fit_offset",offset:64,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"fit_offset",mangledName:"fit_offset",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"layer",offset:72,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"layer",mangledName:"layer",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"cutoff",offset:76,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"cutoff",mangledName:"cutoff",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"zoom",offset:80,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"zoom",mangledName:"zoom",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:88}}},{group:0,binding:1,name:"nearness",mangledName:"nearness",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:2,name:"colour",mangledName:"colour",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:3,name:"focus_state",mangledName:"focus_state",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"focus_state",mangledName:"focus_state",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"focus_state[]",mangledName:"focus_state[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:4,name:"filled",mangledName:"filled",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:5,name:"bilinear",mangledName:"bilinear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3},{group:0,binding:4},{group:0,binding:5}],samplingPairs:[{texture:{group:0,binding:1},sampler:{group:0,binding:5},mode:"filtering"},{texture:{group:0,binding:2},sampler:{group:0,binding:5},mode:"filtering"},{texture:{group:0,binding:4},sampler:{group:0,binding:5},mode:"filtering"}]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Uniforms",mangledName:"_vgsl_53b20a65__Uniforms",members:[{name:"resolution",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"depth_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"colour_size",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"pointer",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"strength",type:{kind:"scalar",name:"f32"}},{name:"focus",type:{kind:"scalar",name:"f32"}},{name:"has_result",type:{kind:"scalar",name:"f32"}},{name:"view",type:{kind:"scalar",name:"f32"}},{name:"blur",type:{kind:"scalar",name:"f32"}},{name:"fit_scale",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"fit_offset",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"layer",type:{kind:"scalar",name:"f32"}},{name:"cutoff",type:{kind:"scalar",name:"f32"}},{name:"zoom",type:{kind:"scalar",name:"f32"}}]},{name:"March",mangledName:"_vgsl_53b20a65__March",members:[{name:"s",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"n",type:{kind:"scalar",name:"f32"}},{name:"hole",type:{kind:"scalar",name:"f32"}},{name:"background",type:{kind:"scalar",name:"f32"}}]}],hostShareableLayouts:[{name:"uniforms",mangledName:"uniforms",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Uniforms",mangledName:"_vgsl_53b20a65__Uniforms"},align:8,size:88,members:[{name:"resolution",offset:0,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"resolution",mangledName:"resolution",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"depth_size",offset:8,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"depth_size",mangledName:"depth_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"colour_size",offset:16,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"colour_size",mangledName:"colour_size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"pointer",offset:24,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"pointer",mangledName:"pointer",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"strength",offset:32,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"strength",mangledName:"strength",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"focus",offset:36,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"focus",mangledName:"focus",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"has_result",offset:40,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"has_result",mangledName:"has_result",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"view",offset:44,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"blur",offset:48,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"blur",mangledName:"blur",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"fit_scale",offset:56,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"fit_scale",mangledName:"fit_scale",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"fit_offset",offset:64,align:8,size:8,type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},layout:{name:"fit_offset",mangledName:"fit_offset",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8}},{name:"layer",offset:72,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"layer",mangledName:"layer",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"cutoff",offset:76,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"cutoff",mangledName:"cutoff",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}},{name:"zoom",offset:80,align:4,size:4,type:{kind:"scalar",name:"f32"},layout:{name:"zoom",mangledName:"zoom",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4}}]},{name:"focus_state",mangledName:"focus_state",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"focus_state[]",mangledName:"focus_state[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:b26f5ec343c21a56",producer:"@vgpu/wgsl/prepare-v2",functionExports:[]}),Ra={image:0,foreground:1,flat:2,background:3},Ca={scale:[1,1],offset:[0,0]},Fa=.18;function $a(e){return new Uint8Array(e.buffer,e.byteOffset,e.byteLength)}function ja(e){return typeof e=="object"&&e!==null&&"gpu"in e&&"view"in e&&"size"in e}function Ba(e){return typeof e=="object"&&e!==null&&"rgba"in e&&"size"in e}function Ga(e){return e===void 0?0:typeof e=="number"?e:Ra[e]}function Ia(e,n="img-auto-parallax"){let a=_e(e,Aa,{label:`${n}-view`}),t=I(e,Pa,{label:`${n}-focus`}),r=Je(e,{magFilter:"linear",minFilter:"linear"}),o=(v,b)=>e.device.createBuffer({size:Math.max(4,v),usage:["storage","copy_dst"],label:`${n}-${b}`}),i=o(4,"focus"),l=!0,w=(v,b,c=!1)=>Ye(e,{kind:"2d",size:[v[0],v[1]],format:"rgba8unorm",usage:c?["texture_binding","storage_binding"]:["texture_binding","copy_dst","render_attachment"],label:`${n}-${b}`}),u=w([1,1],"colour"),h=u,g=[1,1],S=0,k,N,O=0,p,U;function E(v){let b=Math.max(1,Math.round(v[0])),c=Math.max(1,Math.round(v[1]));return(u.size[0]!==b||u.size[1]!==c)&&(u.destroy(),u=w([b,c],"colour")),h=u,g=[b,c],S+=1,U=void 0,u}function L(v,b){k??=I(e,Da,{label:`${n}-fill`});let c=[],x=[g[0],g[1]],z=0;for(;c.push({size:x,offset:z}),z+=x[0]*x[1],!(x[0]===1&&x[1]===1);)x=[Math.max(1,Math.ceil(x[0]/2)),Math.max(1,Math.ceil(x[1]/2))];O!==z*4&&(N?.dispose(),N=o(z*4,"fill"),O=z*4),(p?.size[0]!==g[0]||p.size[1]!==g[1])&&(p?.destroy(),p=w(g,"filled",!0));let T=(f,m,y)=>{k.set({uniforms:{size:m.size,other_size:y.size,offset:m.offset,other_offset:y.offset,mode:f,grow:Math.max(1,Math.round(Math.max(g[0],g[1])/512)),cutoff:b},nearness:v.buffer,colour:h,pyramid:N,filled:p}),k.dispatch(Math.ceil(m.size[0]/8),Math.ceil(m.size[1]/8))};T(0,c[0],c[0]);for(let f=0;f+1<c.length;f++)T(1,c[f+1],c[f]);for(let f=c.length-2;f>=0;f--)T(2,c[f],c[f+1]);U=`${S}:${v.version}:${b}`}return{get colour(){return h},get colourSize(){return g},ensureColourTexture:E,setColour(v,b){if(ja(v))return h=v,g=[v.size[0],v.size[1]??1],S+=1,U=void 0,v;if(Ba(v)){let T=E(v.size);return e.device.queue.gpu.writeTexture({texture:T.gpu},$a(v.rgba),{bytesPerRow:g[0]*4},g),T}let[c,x]=b?.size??Z(v);if(!(c>0&&x>0))throw new Error(`[img-auto-parallax] colour source has no intrinsic size (${c}x${x}).`);let z=E([c,x]);return e.device.queue.gpu.copyExternalImageToTexture({source:v,flipY:b?.flipY??!1},{texture:z.gpu,premultipliedAlpha:b?.premultipliedAlpha??!1},g),z},invalidateFill(){S+=1,U=void 0},snapFocus(){l=!0},draw(v,b,c){let x=c.fit??Ca,z=c.blur??0,T=c.follow??0,f=c.dt??1/60,m=Ga(c.layer),y=c.cutoff??.6,M=c.focusPoint??[c.pointer[0]*.5+.5,c.pointer[1]*.5+.5];b.hasDepth&&z>0?(t.set({uniforms:{point:[M[0]*x.scale[0]+x.offset[0],M[1]*x.scale[1]+x.offset[1]],follow:T,focus:c.focus,ease:l?1:1-Math.exp(-f/Fa),depth_size:b.size},nearness:b.buffer,focus_state:i}),t.dispatch(1),l=!1):z<=0&&(l=!0);let F=`${S}:${b.version}:${y}`;b.hasDepth&&m===3&&U!==F&&L(b,y),a.set({uniforms:{resolution:v.size,depth_size:b.size,colour_size:g,pointer:c.pointer,strength:c.strength,focus:c.focus,has_result:b.hasDepth?1:0,view:c.depthView?1:0,blur:z,fit_scale:x.scale,fit_offset:x.offset,layer:m,cutoff:y,zoom:xa(c.zoom??"auto",c.pointer,c.strength,c.focus,g[0]/Math.max(g[1],1))},nearness:b.texture,colour:h,focus_state:i,filled:m===3&&p?p:h,bilinear:r}),ze(e,D=>D.pass({target:v},C=>C.draw(a)))},dispose(){a.dispose(),t.dispose(),k?.dispose(),N?.dispose(),p?.destroy(),i.dispose(),u.destroy()}}}function vt(e,n="img-auto-parallax"){let a=Oa(e,n),t=Ia(e,n);return{get hasResult(){return a.hasDepth},depth:a,renderer:t,update(r,o,i){let l=t.setColour({rgba:i.rgba,size:i.colourSize});t.snapFocus(),a.fromModelBuffer(r,o,i.depthSize,l)},setNearness(r){let o=t.setColour({rgba:r.rgba,size:r.colourSize});t.snapFocus(),a.fromNearness(r.nearness,r.depthSize,o)},draw(r,o){t.draw(r,a,o)},dispose(){t.dispose(),a.dispose()}}}async function qa(e,n){let a=await import("./onnx-stub-BYGYULTQ.js");return a.env.webgpu.adapter=e,a.env.wasm.numThreads=1,n&&(a.env.wasm.wasmPaths=n),a}async function Ha(e,n){let a=await fetch(e);if(!a.ok)throw new Error(`Model ${e} failed to load (HTTP ${a.status}).`);let t=Number(a.headers.get("content-length"))||void 0;if(!a.body||!n)return new Uint8Array(await a.arrayBuffer());let r=a.body.getReader(),o=[],i=0;for(;;){let{done:u,value:h}=await r.read();if(u)break;o.push(h),i+=h.byteLength,n(i,t)}let l=new Uint8Array(i),w=0;for(let u of o)l.set(u,w),w+=u.byteLength;return l}async function Wa(e,n,a,t){try{return await e.InferenceSession.create(n,{executionProviders:["webgpu"],preferredOutputLocation:"gpu-buffer",...t})}catch(r){throw new Error(`Could not create a WebGPU session for ${a}.`,{cause:r})}}async function Ka(e){let n=await e.env.webgpu.device;if(!n)throw new Error("ONNX Runtime did not expose its GPUDevice.");let{initFromDevice:a}=await import("./dist-4PKNA5T7.js"),t=await a(n);if(t.gpu!==n||t.device.gpu!==n)throw new Error("vgpu adopted a different GPUDevice than ONNX Runtime.");return t}function Xa(e,n,a){if(!e)throw new Error(`${a}: missing output tensor.`);if(e.type!=="float32")throw new Error(`${a}: expected float32 output.`);let t=e.dims,[r,o]=n,i=t.slice(0,-2).reduce((w,u)=>w*u,1);if(t.length<2||t.at(-1)!==r||t.at(-2)!==o||i!==1)throw new Error(`${a}: expected output [..., ${o}, ${r}], got [${t.join(", ")}].`);let l=e.gpuBuffer;if(!l||l.size<r*o*4)throw new Error(`${a}: output is not GPU-resident.`);return l}async function Ja(e,n,a){let t,r,o;try{if(t=e.device.wrapBuffer(n),t.gpu!==n)throw new Error("wrapBuffer lost GPUBuffer identity.");try{r=a(t)}catch(i){o={error:i}}try{await e.device.queue.flush()}catch(i){o??={error:i}}}catch(i){o={error:i}}try{t?.dispose()}catch(i){o??={error:i}}if(o)throw o.error;return r}var se={model:dn};function Va(){return se.cacheModel||"none"}function bt(){return se.cacheDepthMap||"none"}var zn,wt=new EventTarget;function kt(){return se.model}var xn=!1;function ye(e){xn||(xn=!0,console.warn(`[img-auto-parallax] WebGPU could not start.${typeof isSecureContext<"u"&&!isSecureContext?" WebGPU needs a secure context: serve the page over https:// (or localhost).":""}`,...e===void 0?[]:[e]))}function jn(){return typeof navigator<"u"&&"gpu"in navigator&&!!navigator.gpu}var we,Te=new Map,Mn,Nn,Sn=Promise.resolve();function Oe(e){let n=Sn.then(e);return Sn=n.catch(()=>{}),n}function Ya(){return zn??=(async()=>{if(!jn())throw ye(),new Error("WebGPU is not available.");let e=await navigator.gpu.requestAdapter().catch(n=>{throw ye(n),n});if(!e){let n=new Error("No WebGPU adapter is available.");throw ye(n),n}return{ort:await qa(e,se.wasmPaths),supportsF16:e.features.has("shader-f16")}})(),zn}async function _t(e,n=Va()){let{ort:a,supportsF16:t}=await Ya(),r=fn(e,t),o=String(r.url),i=Te.get(o);return i||(i=Qa(a,r,o,t,n,typeof e=="string"?e:o),Te.set(o,i),i.catch(l=>{Te.delete(o),console.warn(`[img-auto-parallax] model ${o} unavailable, images stay static:`,l)})),i}async function Za(e,n,a){let t=se.onProgress,r=await nn(n,a,e);if(r)return t?.({url:e,loaded:r.byteLength,total:r.byteLength}),r;let o=await Ha(e,t&&((i,l)=>t({url:e,loaded:i,total:l})));return an(n,a,e,o),o}async function Qa(e,n,a,t,r,o){if(n.requiresF16&&!t)throw new Error(`${n.label??a} needs the WebGPU "shader-f16" feature, which this GPU lacks.`);let i=await Za(a,r,o),l=await Oe(()=>Wa(e,i,n.label??a,{logSeverityLevel:3}));we??=Ka(e);let w=await we;async function u(h,g){let[S,k]=h.depthSize,N=new e.Tensor("float32",h.nchw,[1,3,k,S]),O;try{O=await l.run({[n.inputName]:N});let p=Xa(O[n.outputName],h.depthSize,"img-auto-parallax");await Ja(w,p,U=>g(U,h))}finally{for(let p of new Set([...Object.values(O??{}),N]))try{p.dispose()}catch{}}}return{gpu:w,model:n,key:a,estimate(h,g,S){return Oe(()=>(Mn??=sn(),u(Mn(h,n,g.resolution),S)))},estimateDepth(h,g,S){return Oe(()=>(Nn??=Se(),u(Nn(h,n,g.resolution),(k,N)=>{S(k,N.depthSize)})))}}}var pe;async function zt(){return we||(pe??=(async()=>{if(!jn())throw new Error("WebGPU is not available.");let{init:e}=await import("./dist-4PKNA5T7.js");return e()})(),pe.catch(e=>{ye(e),pe=void 0}),pe)}var et=["fill","contain","cover","none","scale-down"];function xt(e,n,a={}){let t=a.host??n,r=Xe(e,n,{dpr:a.dpr??[1,2],alphaMode:a.alphaMode??"premultiplied"}),o=[0,0],i="fill",l=ve;function w(){let g=getComputedStyle(t),S=g.objectFit;i=et.includes(S)?S:"fill",l=ra(g.objectPosition)}function u(){let g=t.offsetWidth,S=t.offsetHeight;if(o=[g,S],g>0&&S>0){let k=r.dpr;r.resize([Math.round(n.clientWidth*k),Math.round(n.clientHeight*k)])}w(),a.onResize?.(o)}let h=typeof ResizeObserver<"u"?new ResizeObserver(()=>u()):void 0;return h?.observe(t),u(),{surface:r,get box(){return o},get fit(){return i},get position(){return l},measure:u,readLayout:w,fitTransform(g){return ta(i,o,g,l)},dispose(){h?.disconnect();try{r.dispose()}catch{}}}}export{nt as a,at as b,tt as c,rt as d,it as e,st as f,ot as g,lt as h,ve as i,ta as j,ra as k,ut as l,ct as m,wa as n,_a as o,Ee as p,gt as q,ht as r,pt as s,xa as t,yt as u,Ra as v,vt as w,Va as x,bt as y,wt as z,kt as A,ye as B,jn as C,_t as D,zt as E,xt as F};
