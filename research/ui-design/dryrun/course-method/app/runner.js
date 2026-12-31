// Runs learner code in a Worker that lives inside a sandboxed iframe with no origin of its own.
// So it cannot read this page or its storage, has no network (CSP below), and an endless loop
// only blocks that Worker, which gets stopped.
const LIMIT = 2000, START_LIMIT = 8000, MAX_LINES = 300;

// Must stay on ONE line: learner code follows on the same line, so line numbers match the editor.
const PRELUDE = `'use strict';(()=>{const post=self.postMessage.bind(self),ev=self.eval,str=JSON.stringify;let n=0,mute=false;
const show=(v,top,d=0)=>{if(typeof v==='string')return top?v:str(v);if(typeof v==='function')return'function '+(v.name||'');if(typeof v==='bigint')return v+'n';if(typeof v==='symbol')return String(v);if(v===null||typeof v!=='object')return Object.is(v,-0)?'-0':String(v);if(v instanceof Error)return v.name+': '+v.message;if(d>3)return'...';if(Array.isArray(v)){const a=[];for(let i=0;i<Math.min(v.length,100);i++)a.push(show(v[i],false,d+1));return'['+a.join(', ')+(v.length>100?', ...':'')+']'}return'{'+Object.keys(v).slice(0,50).map(k=>k+': '+show(v[k],false,d+1)).join(', ')+'}'};
const log=(...a)=>{if(mute)return;if(++n>${MAX_LINES}){post({k:'flood'});for(;;);}post({k:'out',v:a.map(x=>show(x,true)).join(' ').slice(0,4000)})};
const con={};for(const k of['log','info','warn','error','debug','table'])con[k]=log;Object.defineProperty(self,'console',{value:con,writable:true,configurable:true});
self.onmessage=e=>{e.stopImmediatePropagation();mute=true;const r=e.data.map(x=>{try{const v=ev('('+x+'\\n)');return{v:show(v,false)}}catch(z){const m=/:(\\d+):(\\d+)\\)?$/m.exec(z&&z.stack||'');return{x:z instanceof Error?z.name+': '+z.message:String(z),l:m?+m[1]:0}}});post({k:'done',r})};
post({k:'start'})})();`.replace(/\n/g, '');

const HOST = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:"><script>
let w,u;
// Firefox and Safari keep quiet about grammar mistakes in a Worker. new Function only reads the code, it does not run it.
const read=c=>{try{new Function(c)}catch(e){return{m:e.name+': '+e.message,l:e.lineNumber||e.line||0}}};
const shift=(read('\\n\\n@')?.l||3)-3;const kill=()=>{if(w)w.terminate();if(u)URL.revokeObjectURL(u);w=u=null};
addEventListener('message',e=>{const m=e.data,id=m.id;kill();if(m.stop)return;
const say=x=>parent.postMessage({id,...x},'*');
try{u=URL.createObjectURL(new Blob([m.src],{type:'text/javascript'}));w=new Worker(u);
w.onmessage=e=>say(e.data);w.onerror=e=>{e.preventDefault();const r=e.message?null:read("'use strict';"+m.code);say({k:'err',m:e.message||r?.m||'',l:e.lineno||(r?.l?r.l-shift:0)})};w.postMessage(m.ask)}
catch(x){say({k:'dead',m:String(x)})}});parent.postMessage({k:'ready'},'*')<\/script>`;

let frame, ready, serial = 0, chain = Promise.resolve();
function boot() {
  frame?.remove();
  frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.title = 'Where your code runs'; frame.hidden = true;
  frame.srcdoc = HOST;
  ready = new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error('no frame')), START_LIMIT);
    addEventListener('message', function on(e) {
      if (e.source !== frame.contentWindow || e.data?.k !== 'ready') return;
      removeEventListener('message', on); clearTimeout(t); ok();
    });
  });
  ready.catch(() => {});
  document.body.append(frame);
}
export const warm = () => { if (!frame) boot(); };

async function once(code, ask) {
  warm();
  try { await ready; } catch { boot(); return { status: 'dead', out: [] }; }
  const id = ++serial, out = [];
  return new Promise(res => {
    let t = setTimeout(() => end('dead'), START_LIMIT);
    const end = (status, more) => {
      clearTimeout(t); removeEventListener('message', on);
      frame.contentWindow?.postMessage({ id, stop: true }, '*');
      res({ status, out, ...more });
    };
    const on = e => {
      const m = e.data;
      if (e.source !== frame.contentWindow || m?.id !== id) return;
      if (m.k === 'start') { clearTimeout(t); t = setTimeout(() => end('timeout'), LIMIT); }
      else if (m.k === 'out') out.push(String(m.v));
      else if (m.k === 'flood') end('timeout', { flood: true });
      else if (m.k === 'dead') end('dead');
      else if (m.k === 'done') end('ok', { answers: m.r });
      else if (m.k === 'err') end('error', { error: { message: String(m.m).replace(/^uncaught (exception: )?/i, ''), line: m.l } });
    };
    addEventListener('message', on);
    frame.contentWindow.postMessage({ id, src: PRELUDE + code, code, ask }, '*');
  });
}
/** Runs code. `ask` is a list of expressions to work out afterwards. One run at a time, in order. */
export const run = (code, ask = []) => (chain = chain.then(() => once(code, ask)));
