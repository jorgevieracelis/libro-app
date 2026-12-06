'use strict';
/* Animaciones suaves (v2.29.0): números que cuentan al abrir una pestaña, salto del ✓ de pago y confeti al cumplir una meta.
   (La transición entre pestañas y las barras que se llenan ya existían.) Se apagan en Más → Opciones → Animaciones,
   y también solas si el teléfono tiene activado «reducir animaciones». La decisión se recuerda en cada teléfono. */
const ANI_K='lfh.anim';
const animPref=()=>{ try{ return localStorage.getItem(ANI_K)!=='0'; }catch(e){ return true; } };
const animReducir=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const animOn=()=>animPref()&&!animReducir();
function animAplicar(){ document.documentElement.classList.toggle('sin-anim',!animPref()); }
animAplicar();
/* Cuenta desde 0 hasta el valor que ya muestra cada monto de la pestaña (conserva el signo $ y los puntos de miles) */
function animContar(root){
  if(!animOn()||!root) return;
  root.querySelectorAll('[data-k]').forEach(e=>{
    if(e.tagName!=='B'||!e.offsetParent) return;
    const fin=e.textContent; if(!/\d/.test(fin)) return;
    const t0=performance.now(), D=550;
    const pinta=k=>fin.replace(/\d[\d.]*(?:,(\d+))?/g,m=>{
      const dec=(m.split(',')[1]||'').length, n=parseFloat(m.replace(/\./g,'').replace(',','.'))*k;
      return n.toLocaleString('es-AR',{minimumFractionDigits:dec,maximumFractionDigits:dec,useGrouping:m.indexOf('.')>=0||Math.abs(n)>=10000});
    });
    (function f(t){
      if(e.textContent!==fin&&e._ac!==e.textContent) return;      /* otro cálculo cambió el monto: se respeta */
      const p=Math.min(Math.max((t-t0)/D,0),1), k=1-Math.pow(1-p,3);
      e.textContent=p<1?pinta(k):fin; e._ac=e.textContent;
      if(p<1) requestAnimationFrame(f);
    })(t0);
  });
}
/* Salto del ✓ al marcar un pago */
function animPop(b){
  if(!animOn()||!b) return;
  b.classList.remove('popit'); void b.offsetWidth; b.classList.add('popit');
  setTimeout(()=>b.classList.remove('popit'),400);
}
/* Confeti de un segundo (solo al cumplir una meta) */
let animRaf=0;
function animConfeti(){
  if(!animOn()) return;
  let cv=document.getElementById('animCv');
  if(!cv){ cv=document.createElement('canvas'); cv.id='animCv'; cv.setAttribute('aria-hidden','true'); cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999'; document.body.append(cv); }
  const W=cv.width=innerWidth, H=cv.height=innerHeight, g=cv.getContext('2d');
  const cols=['#f28c28','#1a9a5b','#14327a','#e9c46a','#d64545','#4aa3df'], x0=W/2, y0=H*0.55;
  const ps=Array.from({length:70},()=>({x:x0,y:y0,vx:(Math.random()-.5)*11,vy:-Math.random()*11-3,r:Math.random()*4+3,c:cols[(Math.random()*cols.length)|0],a:Math.random()*6,va:(Math.random()-.5)*.4}));
  const t0=performance.now(); cancelAnimationFrame(animRaf);
  (function f(t){
    const k=(t-t0)/1000; g.clearRect(0,0,W,H);
    ps.forEach(p=>{ p.vy+=.38; p.x+=p.vx; p.y+=p.vy; p.vx*=.99; p.a+=p.va; g.save(); g.globalAlpha=Math.max(0,1-k*.9); g.translate(p.x,p.y); g.rotate(p.a); g.fillStyle=p.c; g.fillRect(-p.r,-p.r/2,p.r*2,p.r); g.restore(); });
    if(k<1.1) animRaf=requestAnimationFrame(f); else g.clearRect(0,0,W,H);
  })(t0);
}
/* Tarjeta de Opciones */
function buildAnimaciones(){
  const c=el('section','card'); c.id='animCard'; c.style.marginTop='16px';
  const h=el('header'); const t=el('h2'); t.textContent='Animaciones'; h.append(t); c.append(h);
  const p=el('p','hint'); p.textContent='Efectos cortos y suaves: los montos que cuentan al abrir una pestaña, el salto del ✓ de pago y el confeti al cumplir una meta. Se guarda solo en este teléfono. Si apagas esto, la app queda quieta, sin movimientos.'; c.append(p);
  const l=el('label'); l.style.cssText='display:flex; align-items:center; gap:10px; min-height:44px; margin:2px 4px';
  const k=el('input'); k.type='checkbox'; k.checked=animPref(); k.style.cssText='width:22px; height:22px; flex:none';
  k.addEventListener('change',()=>{ try{ localStorage.setItem(ANI_K,k.checked?'1':'0'); }catch(e){} animAplicar(); toast('Animaciones '+(k.checked?'activadas':'desactivadas')); if(k.checked) animConfeti(); });
  const s=el('span'); s.textContent='Animaciones'; l.append(k,s); c.append(l);
  const b=el('button','btn'); b.type='button'; b.textContent='Ver una muestra'; b.style.cssText='margin:8px 4px 0; min-height:44px';
  b.addEventListener('click',()=>{ if(!animOn()){ toast('Activa las animaciones para ver la muestra'); return; } animConfeti(); });
  c.append(b);
  return c;
}
