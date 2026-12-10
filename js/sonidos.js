'use strict';
/* Sonidos y vibración suaves (v2.28.0). Son pocos a propósito para no cansar:
   check / uncheck (marcar o desmarcar un pago), guardar, logro (meta cumplida) y aviso (te pasaste de un tope).
   Los genera el propio teléfono con Web Audio (no hay archivos de audio). Se activan o apagan en Más → Opciones → Sonido y vibración,
   y la decisión se recuerda en cada teléfono. Nunca suenan solos: solo después de un toque tuyo. */
const SON_K='lfh.sonido', VIB_K='lfh.vibracion';
const sonOn=()=>{ try{ return localStorage.getItem(SON_K)!=='0'; }catch(e){ return true; } };
const vibOn=()=>{ try{ return localStorage.getItem(VIB_K)!=='0'; }catch(e){ return true; } };
function sonGuardar(k,v){ try{ localStorage.setItem(k,v?'1':'0'); }catch(e){} }
let sonCtx=null; const sonLogros=new Set();   /* metas que ya celebraron en esta sesión (para no repetir el sonido) */
const SON_VOL=0.5;   /* v2.30.2: subido (0.275 casi no se oía en el parlante del teléfono) */
function sonAc(){
  const C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
  if(!sonCtx){ try{ sonCtx=new C(); }catch(e){ return null; } }
  if(sonCtx.state==='suspended'){ try{ sonCtx.resume(); }catch(e){} }
  return sonCtx;
}
/* f: frecuencia, o [inicio,fin] para un deslizamiento; t0: cuándo empieza (s); d: duración (s) */
function sonNota(c,f,t0,d,tipo,v){
  const o=c.createOscillator(), g=c.createGain(), t=c.currentTime+t0;
  o.type=tipo||'sine';
  if(Array.isArray(f)){ o.frequency.setValueAtTime(f[0],t); o.frequency.exponentialRampToValueAtTime(f[1],t+d*0.85); } else o.frequency.setValueAtTime(f,t);
  const a=Math.max(SON_VOL*(v==null?1:v),0.0002);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(a,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+d+0.03);
}
const SON_DEF={
  check:{vib:12,f:c=>{ sonNota(c,[700,1250],0,0.09,'sine',0.9); }},                          /* Gota */
  uncheck:{vib:8,f:c=>{ sonNota(c,[950,520],0,0.08,'sine',0.8); }},                          /* Gota que baja */
  guardar:{vib:18,f:c=>{ sonNota(c,1318,0,0.18,'sine',0.8); sonNota(c,1760,0.09,0.28,'sine',0.7); }},   /* Campanita */
  logro:{vib:[30,60,30,60,60],f:c=>{ sonNota(c,523,0,0.12,'triangle',0.9); sonNota(c,659,0.12,0.12,'triangle',0.9); sonNota(c,784,0.24,0.12,'triangle',0.9); sonNota(c,1047,0.36,0.45,'triangle',1); }},   /* Fanfarria corta */
  aviso:{vib:[40,50,40],f:c=>{ sonNota(c,523,0,0.16,'sine',0.9); sonNota(c,392,0.17,0.24,'sine',0.9); }}    /* Doble tono grave */
};
/* v2.30.2: el navegador del teléfono (y el WebView de la APK) deja el audio dormido hasta un toque.
   Lo despertamos en el primer toque de cualquier parte de la app, con un silencio de 1 muestra. */
function sonDespertar(){
  const c=sonAc(); if(!c) return;
  try{ const b=c.createBuffer(1,1,22050), s=c.createBufferSource(); s.buffer=b; s.connect(c.destination); s.start(0); }catch(e){}
}
['pointerdown','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ if(sonOn()&&(!sonCtx||sonCtx.state!=='running')) sonDespertar(); },{passive:true,capture:true}));
function sonar(k){
  const d=SON_DEF[k]; if(!d) return;
  if(k==='logro'&&typeof animConfeti==='function'){ try{ animConfeti(); }catch(e){} }
  try{
    if(sonOn()){ const c=sonAc(); if(c) d.f(c); }
    if(vibOn()&&navigator.vibrate) navigator.vibrate(d.vib);
  }catch(e){}
}
/* Tarjeta de Opciones */
function buildSonidos(){
  const c=el('section','card'); c.id='sonidosCard'; c.style.marginTop='16px';
  const h=el('header'); const t=el('h2'); t.textContent='Sonido y vibración'; h.append(t); c.append(h);
  const p=el('p','hint'); p.textContent='Sonidos suaves y cortos al marcar un pago, guardar una compra, cumplir una meta o pasarte de un tope. Se guarda solo en este teléfono. Si el teléfono está en silencio, no suena nada.'; c.append(p);
  const fila=(txt,key,get)=>{
    const l=el('label'); l.style.cssText='display:flex; align-items:center; gap:10px; min-height:44px; margin:2px 4px';
    const k=el('input'); k.type='checkbox'; k.checked=get(); k.style.cssText='width:22px; height:22px; flex:none';
    k.addEventListener('change',()=>{ sonGuardar(key,k.checked); if(k.checked){ if(key===SON_K) sonar('check'); else if(navigator.vibrate) navigator.vibrate(20); } toast(txt+(k.checked?' activado':' desactivado')); });
    const s=el('span'); s.textContent=txt; l.append(k,s); return l;
  };
  c.append(fila('Sonidos',SON_K,sonOn),fila('Vibración',VIB_K,vibOn));
  const b=el('button','btn'); b.type='button'; b.textContent='Probar los sonidos'; b.style.cssText='margin:8px 4px 0; min-height:44px';
  b.addEventListener('click',()=>{ sonDespertar(); const c0=sonAc(); toast(!sonOn()?'Los sonidos están apagados (casilla de arriba)':(!c0?'Este teléfono no permite audio en la app':'Sonando… si no oyes nada, sube el volumen de MULTIMEDIA (no el del timbre) y quita el modo silencio')); const lista=['check','uncheck','guardar','aviso','logro']; lista.forEach((k,i)=>setTimeout(()=>sonar(k),i*900)); });
  c.append(b);
  return c;
}
