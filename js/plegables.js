'use strict';
/* Cuadros desplegables (v2.16.0).
   Cada cuadro con título (.card con <header>) se puede plegar y desplegar tocando su encabezado.
   - Opciones → Apariencia → «Cuadros de la app»: «Desplegables» (por defecto) o «Recuadros fijos» (todo siempre abierto).
   - La decisión de cada cuadro (abierto/plegado) se recuerda en este teléfono o computador.
   - No se aplica al versículo diario ni a las ventanas emergentes. */
const PLG_MODO_K='lfh.cuadros', PLG_ESTADO_K='lfh.cuadrosCerrados';
function plgModo(){ try{ return localStorage.getItem(PLG_MODO_K)==='recuadros'?'recuadros':'desplegables'; }catch(e){ return 'desplegables'; } }
function plgGuardarModo(m){ try{ localStorage.setItem(PLG_MODO_K,m==='recuadros'?'recuadros':'desplegables'); }catch(e){} plgAplicarModo(); }
function plgAplicarModo(){ document.body.classList.toggle('plgOn',plgModo()==='desplegables'); }
function plgCerrados(){ try{ const o=JSON.parse(localStorage.getItem(PLG_ESTADO_K)||'{}'); return (o&&typeof o==='object')?o:{}; }catch(e){ return {}; } }
function plgGuardarCerrados(o){ try{ localStorage.setItem(PLG_ESTADO_K,JSON.stringify(o)); }catch(e){} }
/* Clave estable de un cuadro: la vista (las quincenas comparten) + su sección o su título */
function plgClave(c){
  const v=c.closest('[id^="view-"]'); const vid=v?v.id.replace(/^view-([qc])\d+$/,'view-$1'):'';
  const h=c.querySelector(':scope > header h2');
  return vid+'|'+(c.dataset.sec||(h?h.textContent.trim().toLowerCase():''));
}
const PLG_FLECHA='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function plgMarcar(c){
  const cerrado=c.classList.contains('plg-cerrado'); const b=c.querySelector(':scope > header .plgBtn');
  if(b){ b.setAttribute('aria-expanded',String(!cerrado)); b.setAttribute('aria-label',(cerrado?'Desplegar':'Plegar')+' este cuadro'); b.title=cerrado?'Desplegar':'Plegar'; }
}
/* Pone la flecha en el encabezado si falta. Hay cuadros que la app vuelve a dibujar por dentro (por ejemplo «Presupuesto por categoría»):
   el cuadro sigue siendo el mismo pero su encabezado es nuevo, así que la flecha se repone cada vez. */
function plgFlecha(c){
  const h=c.querySelector(':scope > header'); if(!h||h.querySelector('.plgBtn')) return;
  const b=document.createElement('button'); b.type='button'; b.className='plgBtn'; b.innerHTML=PLG_FLECHA;
  const t=h.querySelector('h2'); (t||h).prepend(b);
  plgMarcar(c);
}
function plgPreparar(c){
  if(c.dataset.plg){ plgFlecha(c); return; }
  const h=c.querySelector(':scope > header'); if(!h) return;
  if(!c.closest('#main')||c.closest('#versiculo,#modal-root,#sidebar')||c.id==='consejosCard') return;
  c.dataset.plg='1'; c.classList.add('plg');
  if(plgCerrados()[plgClave(c)]) c.classList.add('plg-cerrado');
  plgFlecha(c);
  /* El toque va en el cuadro (no en el encabezado) para seguir funcionando cuando el encabezado se vuelve a dibujar */
  c.addEventListener('click',e=>{
    if(!document.body.classList.contains('plgOn')) return;
    const hd=c.querySelector(':scope > header'); if(!hd||!hd.contains(e.target)) return;
    const b=hd.querySelector('.plgBtn');
    const x=e.target.closest('input,select,textarea,a,button'); if(x&&x!==b) return;
    c.classList.toggle('plg-cerrado');
    const o=plgCerrados(), k=plgClave(c);
    if(c.classList.contains('plg-cerrado')) o[k]=1; else delete o[k];
    plgGuardarCerrados(o); plgMarcar(c);
  });
}
function plgRevisar(raiz){
  if(!raiz||raiz.nodeType!==1) return;
  if(raiz.classList&&raiz.classList.contains('card')) plgPreparar(raiz);
  else if(raiz.closest){ const c=raiz.closest('.card'); if(c) plgPreparar(c); }   /* se añadió solo el encabezado de un cuadro ya conocido */
  if(raiz.querySelectorAll) raiz.querySelectorAll('.card').forEach(plgPreparar);
}
/* Abrir o plegar todos los cuadros (botones de Opciones) */
function plgTodos(plegar){
  const o={};
  document.querySelectorAll('#main .card.plg').forEach(c=>{ c.classList.toggle('plg-cerrado',plegar); if(plegar) o[plgClave(c)]=1; plgMarcar(c); });
  plgGuardarCerrados(plegar?o:{});
}
(function(){
  if(typeof document==='undefined'||typeof MutationObserver==='undefined'||!document.body) return;
  plgAplicarModo(); plgRevisar(document.body);
  new MutationObserver(ms=>{ ms.forEach(m=>m.addedNodes.forEach(plgRevisar)); }).observe(document.body,{childList:true,subtree:true});
})();
