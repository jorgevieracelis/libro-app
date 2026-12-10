'use strict';
/* v2.31.0 — Extras de ESCRITORIO (solo con pantalla ancha y mouse; en el teléfono y la tablet no hacen nada):
   Ctrl+K paleta y búsqueda · G ir a una fecha · Ctrl+Z deshacer · teclado en las filas · clic derecho · barra de estado con selección ·
   panel de detalle · arrastrar archivos · otra ventana · tooltips en el gráfico del año · exportar a Excel/imprimir · recordar la pantalla.
   Va después de escritorio.js y navegacion.js (usa months, cur, tab, QS, SECS, el, esc, cf, qname, monthLabel, isBlank, render, showTab, markDirty,
   refreshComputed, renderList, removeRow, duplicateRow, compraRapida, importarGastosArchivo, serialize, hydrate, toast, sonar). */
const ESC_MQ=window.matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)');
const escOn=()=>ESC_MQ.matches && !!cur && !!months[cur];
const escNorm=s=>String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const ESC_SECN={ingresos:'Ingreso fijo',ingresosVar:'Ingreso variable',egresos:'Egreso fijo',anticipados:'Egreso variable',fondo:'Fondo de emergencia',retiro:'Retiro de efectivo',tarjeta:'Tarjeta de crédito',plataformas:'Plataforma'};
const escModalAbierto=()=>document.body.classList.contains('modalOpen');
const escEscribiendo=t=>!!t&&(/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)||t.isContentEditable);
function escRow(elm){            /* de una fila de la pantalla a {q,sec,row} */
  if(!elm||!elm.dataset||!elm.dataset.rid||!months[cur]) return null;
  const q=elm.dataset.q, sec=elm.dataset.sec; const arr=months[cur][q]&&months[cur][q][sec]; if(!arr) return null;
  const row=arr.find(r=>r.id===elm.dataset.rid); return row?{q,sec,row,elm}:null;
}

/* ---------- Deshacer (Ctrl+Z): foto del mes justo antes de cada cambio ---------- */
const escUndo=[]; let escUndoUlt='';
const escFoto=()=>{ try{ return JSON.stringify(serialize(months[cur])); }catch(e){ return ''; } };
function escTomarFoto(){
  if(!escOn()) return; const f=escFoto(); if(!f||f===escUndoUlt) return;
  escUndoUlt=f; escUndo.push({mes:cur,f}); if(escUndo.length>40) escUndo.shift();
}
['pointerdown','keydown','focusin'].forEach(ev=>document.addEventListener(ev,()=>{ if(ESC_MQ.matches) escTomarFoto(); },true));
function escDeshacer(){
  if(!escOn()) return; const ahora=escFoto();
  while(escUndo.length){
    const u=escUndo.pop();
    if(u.mes!==cur||u.f===ahora) continue;
    try{ months[cur]=hydrate(JSON.parse(u.f)); }catch(e){ continue; }
    escUndoUlt=u.f; markDirty(); render(); toast('Deshecho el último cambio'); return;
  }
  toast('No hay nada para deshacer');
}

/* ---------- Exportar a Excel (CSV) e imprimir ---------- */
function escExportarMes(){
  if(!escOn()) return;
  const L=[['Mes','Período','Sección','Concepto','Categoría','Monto','Pagado','Nota']];
  QS.forEach(q=>SECS.forEach(sec=>(months[cur][q][sec]||[]).forEach(r=>{
    if(isBlank(r,sec)) return;
    L.push([monthLabel(cur),qname(q),ESC_SECN[sec]||sec,r.n||'',r.cat||'',Number(r.m)||0,(sec==='egresos'||sec==='anticipados')?(r.pagado?'Sí':'No'):'',r.nota||'']);
  })));
  const celda=v=>{ const s=String(v); return /[;"\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; };
  const csv='﻿'+L.map(f=>f.map(celda).join(';')).join('\r\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download='libro-finanzas-'+cur+'.csv'; document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500);
  toast('Descargué '+(L.length-1)+' líneas. Ábrelo con Excel');
}

/* ---------- Ir a una fecha (G) ---------- */
function escIrAFecha(){
  if(!escOn()||escModalAbierto()) return;
  const body=el('div'); const i=el('input','txt'); i.type='date'; i.value=hoyISO(); i.setAttribute('aria-label','Fecha'); body.append(i);
  const ir=()=>{
    const f=i.value; if(!/^\d{4}-\d{2}-\d{2}$/.test(f)){ toast('Elige una fecha'); return; }
    const mId=f.slice(0,7); if(months[mId]) cur=mId;
    calSel=f; calY=Number(f.slice(0,4)); calM=Number(f.slice(5,7))-1; tab='cal'; render(); window.scrollTo(0,0);
  };
  i.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); document.querySelector('.modal .btn.primary, [role=dialog] .btn.primary')?.click(); } });
  modal('Ir a una fecha del calendario',body,[{label:'Cancelar'},{label:'Ir',cls:'primary',onClick:ir}]);
  setTimeout(()=>i.focus(),60);
}

/* ---------- Paleta Ctrl+K ---------- */
let escPal=null;
function escComandos(){
  const nav=[['resumen','Resumen'],['q1','Libro'],['c1','Compras'],['cal','Calendario'],['anio','Año'],['comp','Comparativas'],['precios','Precios'],['plan','Metas y deudas'],['kit','Asistentes'],['extra','Tarjeta y fondos'],['herr','Herramientas'],['opc','Opciones']];
  const L=[];
  nav.forEach(([k,n])=>L.push({t:'Ir a',n,run:()=>{ tab=k; showTab(); window.scrollTo(0,0); }}));
  if(QS.length>1){ QS.forEach(q=>{ L.push({t:'Ir a',n:'Libro · '+qname(q),run:()=>{ tab=q; showTab(); window.scrollTo(0,0); }}); L.push({t:'Ir a',n:'Compras · '+qname(q),run:()=>{ tab='c'+q.slice(1); showTab(); window.scrollTo(0,0); }}); }); }
  L.push({t:'Acción',n:'Crear el mes siguiente igual a este',k:'',run:()=>{ if(typeof nextMonthId!=='function') return; const id=nextMonthId(); if(months[id]){ toast(monthLabel(id)+' ya existe'); return; } createMonth(id,{plat:true,ing:true,ingVar:false,egr:true,egrVar:false}); toast(monthLabel(id)+' creado'); }});
  [['planilla','Planilla del año'],['anual','Reporte anual'],['banco','Conciliar con el banco'],['panel','Panel a tu gusto (ordenar el Resumen)'],['carpeta','Respaldo en carpeta']].forEach(([k,n])=>L.push({t:'Ir a',n:n,k:'',run:()=>{ kitSel=k; tab='kit'; showTab(); renderKit(); window.scrollTo(0,0); }}));
  L.push({t:'Ayuda',n:'Guía de atajos del computador',k:'?',run:()=>{ tab='opc'; showTab(); window.scrollTo(0,0); setTimeout(()=>document.getElementById('atajosCard')?.scrollIntoView({block:'start'}),80); }});
  L.push({t:'Acción',n:'Agregar compra rápida',k:'N',run:()=>compraRapida()});
  L.push({t:'Acción',n:'Ir a una fecha del calendario',k:'G',run:()=>setTimeout(escIrAFecha,50)});
  L.push({t:'Acción',n:'Deshacer el último cambio',k:'Ctrl+Z',run:escDeshacer});
  L.push({t:'Acción',n:'Exportar este mes a Excel (CSV)',run:escExportarMes});
  L.push({t:'Acción',n:'Imprimir esta pantalla',k:'Ctrl+P',run:()=>window.print()});
  L.push({t:'Acción',n:'Abrir esta pantalla en otra ventana',run:escOtraVentana});
  L.push({t:'Acción',n:'Plegar o desplegar el menú lateral',run:()=>document.getElementById('sbToggle')?.click()});
  Object.keys(months).sort().reverse().forEach(id=>{ if(id!==cur) L.push({t:'Mes',n:'Cambiar a '+monthLabel(id),run:()=>{ cur=id; render(); }}); });
  return L;
}
function escBuscarDatos(term){
  const out=[]; const T=escNorm(term); if(T.length<2) return out;
  Object.keys(months).sort().reverse().forEach(mId=>QS.forEach(q=>{
    const qd=months[mId][q]; if(!qd) return;
    SECS.forEach(sec=>(qd[sec]||[]).forEach(r=>{
      if(isBlank(r,sec)) return;
      if(escNorm(r.n).includes(T)||escNorm(r.nota).includes(T)||escNorm(r.cat).includes(T)) out.push({t:ESC_SECN[sec]||sec,n:(r.n||'—')+' · '+cf.format(Number(r.m)||0)+(r.nota?'  📝 '+r.nota:''),sub:monthLabel(mId)+' · '+qname(q),
        run:()=>{ cur=mId; tab=q; render(); window.scrollTo(0,0); setTimeout(()=>{ const e=[...document.querySelectorAll('#view-'+q+' [data-rid]')].find(x=>x.dataset.rid===r.id); if(e){ e.scrollIntoView({block:'center'}); e.classList.add('escFlash'); setTimeout(()=>e.classList.remove('escFlash'),1800); } },150); }});
    }));
  }));
  return out.slice(0,12);
}
function escPaleta(){
  if(!escOn()||escModalAbierto()) return;
  if(escPal){ escCerrarPaleta(); return; }
  const w=el('div'); w.id='escPal'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-label','Buscar y ejecutar comandos');
  const box=el('div','escPalBox'); const inp=el('input'); inp.type='text'; inp.placeholder='Escribe: una pantalla, una acción o un gasto (alquiler, súper…)'; inp.setAttribute('aria-label','Buscar'); inp.autocomplete='off';
  const ul=el('ul'); ul.setAttribute('role','listbox'); const pie=el('div','escPalPie'); pie.textContent='↑ ↓ para moverte · Enter para elegir · Esc para cerrar';
  box.append(inp,ul,pie); w.append(box); document.body.append(w); escPal=w; document.body.classList.add('escPalOn');
  const todos=escComandos(); let items=[], sel=0;
  const pintar=()=>{
    ul.replaceChildren();
    items.forEach((it,i)=>{
      const li=el('li'); li.setAttribute('role','option'); if(i===sel) li.className='on';
      li.innerHTML='<span class="t">'+esc(it.t)+'</span><span class="n">'+esc(it.n)+(it.sub?'<small>'+esc(it.sub)+'</small>':'')+'</span>'+(it.k?'<kbd>'+esc(it.k)+'</kbd>':'');
      li.addEventListener('mousemove',()=>{ if(sel!==i){ sel=i; ul.querySelector('.on')?.classList.remove('on'); li.classList.add('on'); } });
      li.addEventListener('click',()=>elegir(i)); ul.append(li);
    });
    if(!items.length){ const li=el('li','vacio'); li.textContent='Sin resultados'; ul.append(li); }
    ul.querySelector('.on')?.scrollIntoView({block:'nearest'});
  };
  const filtrar=()=>{
    const q=escNorm(inp.value.trim());
    items=q?todos.filter(c=>escNorm(c.n).includes(q)||escNorm(c.t).includes(q)).slice(0,8).concat(escBuscarDatos(inp.value)):todos.slice(0,10);
    sel=0; pintar();
  };
  const elegir=i=>{ const it=items[i]; if(!it) return; escCerrarPaleta(); setTimeout(it.run,30); };
  inp.addEventListener('input',filtrar);
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){ e.preventDefault(); sel=Math.min(items.length-1,sel+1); pintar(); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); sel=Math.max(0,sel-1); pintar(); }
    else if(e.key==='Enter'){ e.preventDefault(); elegir(sel); }
    else if(e.key==='Escape'){ e.preventDefault(); escCerrarPaleta(); }
  });
  w.addEventListener('mousedown',e=>{ if(e.target===w) escCerrarPaleta(); });
  filtrar(); inp.focus();
}
function escCerrarPaleta(){ if(escPal){ escPal.remove(); escPal=null; document.body.classList.remove('escPalOn'); } }

/* ---------- Otra ventana / recordar la pantalla ---------- */
function escOtraVentana(){
  const u=location.pathname+'?vista='+encodeURIComponent(tab)+'&mes='+encodeURIComponent(cur||'');
  const w=window.open(u,'_blank','popup=yes,width=1180,height=820'); if(!w) toast('El navegador bloqueó la ventana nueva. Permítela y vuelve a probar');
}
const ESC_TAB_K='lfh.ultimaPantalla';
let escRestaurado=false;
(function(){
  const _render=render;
  render=function(){
    _render.apply(this,arguments);
    if(!escRestaurado&&cur&&months[cur]){
      escRestaurado=true;
      let t=null, mes=null; try{ const p=new URLSearchParams(location.search); t=p.get('vista'); mes=p.get('mes'); if(!t&&ESC_MQ.matches) t=localStorage.getItem(ESC_TAB_K); }catch(e){}
      if(mes&&months[mes]&&mes!==cur){ cur=mes; _render.apply(this,arguments); }
      if(t&&t!==tab&&tabsValidas().includes(t)){ tab=t; showTab(); }
    }
  };
  const _show=showTab;
  showTab=function(){ _show.apply(this,arguments); if(ESC_MQ.matches&&cur){ try{ localStorage.setItem(ESC_TAB_K,tab); }catch(e){} } escBarra(); };
})();

/* ---------- Teclado en las filas ---------- */
document.addEventListener('keydown',e=>{
  if(!escOn()||escModalAbierto()||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
  const inp=e.target; if(!inp||inp.tagName!=='INPUT'||inp.type!=='text') return;
  const fila=inp.closest('.row[data-rid]'); if(!fila) return;
  const campos=[...fila.querySelectorAll('input[type="text"]')]; const ci=campos.indexOf(inp);
  const lista=fila.parentElement; if(!lista) return;
  const dir=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
  if(e.key==='Enter'&&!dir){
    e.preventDefault();
    if(ci<campos.length-1){ campos[ci+1].focus(); return; }
    inp.dispatchEvent(new Event('change',{bubbles:true}));
    setTimeout(()=>{
      const filas=[...lista.querySelectorAll(':scope > .row[data-rid]')]; const i=filas.indexOf(fila);
      let sig=filas[i+1];
      if(!sig){ const q=fila.dataset.q, sec=fila.dataset.sec; if(!isBlank(escRow(fila)?.row||{},sec)){ addLine(q,sec); return; } }
      sig&&sig.querySelector('input[type="text"]')?.focus();
    },30);
    return;
  }
  if(dir){
    const filas=[...lista.querySelectorAll(':scope > .row[data-rid]')]; const i=filas.indexOf(fila); const dest=filas[i+dir];
    if(dest){ e.preventDefault(); const c=dest.querySelectorAll('input[type="text"]'); (c[Math.min(ci,c.length-1)])?.focus(); }
  }
});

/* ---------- Clic derecho en una fila ---------- */
let escMenu=null;
function escCerrarMenu(){ if(escMenu){ escMenu.remove(); escMenu=null; } }
document.addEventListener('contextmenu',e=>{
  if(!escOn()||escModalAbierto()) return;
  const fila=e.target.closest&&e.target.closest('.row[data-rid]'); const r=escRow(fila); if(!r) return;
  e.preventDefault(); escCerrarMenu();
  const m=el('div','escMenu'); m.setAttribute('role','menu');
  const it=(txt,fn,peligro)=>{ const b=el('button'+(peligro?'':'')); b.type='button'; b.textContent=txt; b.setAttribute('role','menuitem'); if(peligro) b.className='peligro'; b.addEventListener('click',()=>{ escCerrarMenu(); fn(); }); m.append(b); };
  it('Ver detalle e historial',()=>escDetalle(r));
  if(r.sec==='egresos'||r.sec==='anticipados') it(r.row.pagado?'Marcar como sin pagar':'Marcar como pagado',()=>{ r.row.pagado=!r.row.pagado; sonar(r.row.pagado?'check':'uncheck'); renderList(r.q,r.sec); refreshComputed(); markDirty(); });
  if(r.sec!=='plataformas'&&r.sec!=='tarjeta'&&r.sec!=='retiro') it('Duplicar esta línea',()=>duplicateRow(r.q,r.sec,r.row));
  if(escSel.has(r.row.id)||escSel.size) it('Quitar la selección',()=>escLimpiarSel());
  it('Eliminar esta línea',()=>removeRow(r.q,r.sec,r.row.id),true);
  document.body.append(m); escMenu=m;
  const W=m.offsetWidth, H=m.offsetHeight; m.style.left=Math.min(e.clientX,innerWidth-W-8)+'px'; m.style.top=Math.min(e.clientY,innerHeight-H-8)+'px';
  m.querySelector('button')?.focus();
});
document.addEventListener('mousedown',e=>{ if(escMenu&&!escMenu.contains(e.target)) escCerrarMenu(); },true);
window.addEventListener('blur',escCerrarMenu); window.addEventListener('scroll',escCerrarMenu,{passive:true});

/* ---------- Selección de varias filas (Ctrl o Mayús + clic) y barra de estado ---------- */
const escSel=new Set(); let escUltSel=null;
function escLimpiarSel(){ escSel.clear(); document.querySelectorAll('.row.escSel').forEach(x=>x.classList.remove('escSel')); escBarra(); }
function escPintarSel(){ document.querySelectorAll('#main .row[data-rid]').forEach(x=>x.classList.toggle('escSel',escSel.has(x.dataset.rid))); escBarra(); }
document.addEventListener('mousedown',e=>{
  if(!escOn()||!(e.ctrlKey||e.metaKey||e.shiftKey)||e.button!==0) return;
  const fila=e.target.closest&&e.target.closest('#main .row[data-rid]'); if(!fila) return;
  e.preventDefault();
  if(e.shiftKey&&escUltSel&&escUltSel.parentElement===fila.parentElement){
    const filas=[...fila.parentElement.querySelectorAll(':scope > .row[data-rid]')]; let a=filas.indexOf(escUltSel), b=filas.indexOf(fila); if(a>b) [a,b]=[b,a];
    for(let i=a;i<=b;i++) escSel.add(filas[i].dataset.rid);
  } else { const id=fila.dataset.rid; if(escSel.has(id)) escSel.delete(id); else escSel.add(id); escUltSel=fila; }
  escPintarSel();
},true);
function escBarra(){
  let b=document.getElementById('escBarra');
  if(!ESC_MQ.matches||!cur||!months[cur]){ if(b) b.hidden=true; return; }
  if(!b){ b=el('div'); b.id='escBarra'; b.setAttribute('role','status'); document.body.append(b); }
  b.hidden=false; document.body.classList.add('escBarraOn');
  let izq='';
  if(escSel.size){
    let n=0,s=0; QS.forEach(q=>SECS.forEach(sec=>(months[cur][q][sec]||[]).forEach(r=>{ if(escSel.has(r.id)){ n++; s+=Number(r.m)||0; } })));
    izq='<b>'+n+'</b> línea'+(n===1?'':'s')+' seleccionada'+(n===1?'':'s')+' · Suma <b>'+esc(cf.format(s))+'</b> · Promedio <b>'+esc(cf.format(n?s/n:0))+'</b> · <a href="#" id="escSelX">Quitar selección</a>';
  } else {
    const d=document.querySelector('[data-k="mes.balance"]'); izq=esc(monthLabel(cur))+(d&&d.textContent?' · Balance <b>'+esc(d.textContent)+'</b>':'');
  }
  b.innerHTML='<span class="izq">'+izq+'</span><span class="der"><kbd>Ctrl</kbd>+<kbd>K</kbd> buscar · <kbd>N</kbd> compra · <kbd>G</kbd> fecha · <kbd>Ctrl</kbd>+<kbd>Z</kbd> deshacer · Ctrl+clic selecciona líneas</span>';
  b.querySelector('#escSelX')?.addEventListener('click',ev=>{ ev.preventDefault(); escLimpiarSel(); });
}
setInterval(()=>{ if(ESC_MQ.matches&&cur&&!escSel.size) escBarra(); },1500);

/* ---------- Panel de detalle ---------- */
let escPanel=null;
function escCerrarPanel(){ if(escPanel){ escPanel.remove(); escPanel=null; document.body.classList.remove('escPanelOn'); } }
function escDetalle(r){
  escCerrarPanel();
  const p=el('aside'); p.id='escPanel'; p.setAttribute('aria-label','Detalle de la línea');
  const cab=el('header'); const h=el('h3'); h.textContent=r.row.n||'(sin nombre)'; const x=el('button','x'); x.type='button'; x.textContent='×'; x.setAttribute('aria-label','Cerrar'); x.addEventListener('click',escCerrarPanel); cab.append(h,x); p.append(cab);
  const dato=(l,v)=>{ const d=el('div','escDato'); d.innerHTML='<span>'+esc(l)+'</span><b>'+esc(v)+'</b>'; p.append(d); };
  dato('Monto',cf.format(Number(r.row.m)||0)); dato('Sección',ESC_SECN[r.sec]||r.sec); dato('Período',monthLabel(cur)+' · '+qname(r.q));
  if(r.row.cat) dato('Categoría',r.row.cat);
  if(r.sec==='egresos'||r.sec==='anticipados') dato('Estado',r.row.pagado?'Pagado ✓':'Sin pagar');
  const lb=el('label'); lb.textContent='Nota'; const ta=el('textarea'); ta.rows=3; ta.maxLength=200; ta.value=r.row.nota||''; ta.placeholder='Una nota sobre esta línea';
  ta.addEventListener('change',()=>{ const v=ta.value.trim(); if(v) r.row.nota=v; else delete r.row.nota; markDirty(); toast('Nota guardada'); });
  lb.append(ta); p.append(lb);
  /* historial: la misma línea (por nombre) en todos los meses */
  const clave=escNorm(r.row.n).trim(); const hist=[];
  if(clave) Object.keys(months).sort().forEach(mId=>QS.forEach(q=>{ const arr=(months[mId][q]||{})[r.sec]||[]; const s=arr.filter(x=>escNorm(x.n).trim()===clave).reduce((t,x)=>t+(Number(x.m)||0),0); if(arr.some(x=>escNorm(x.n).trim()===clave)) hist.push({mId,q,m:s}); }));
  const ht=el('h4'); ht.textContent='Historial'+(hist.length?' ('+hist.length+')':''); p.append(ht);
  if(hist.length>1||(hist.length===1)){
    const mx=Math.max(1,...hist.map(x=>x.m)); const ul=el('ul','escHist');
    hist.slice(-12).forEach(x=>{ const li=el('li'); li.innerHTML='<span>'+esc(monthLabel(x.mId).slice(0,3)+' '+x.mId.slice(2,4))+(QS.length>1?' · '+esc(qname(x.q).slice(0,3)):'')+'</span><i style="--w:'+Math.round(x.m/mx*100)+'%"></i><b>'+esc(cf.format(x.m))+'</b>'; ul.append(li); });
    p.append(ul);
    if(hist.length>1){ const a=hist[hist.length-2].m, b=hist[hist.length-1].m; if(a>0){ const pc=Math.round((b-a)/a*1000)/10; const d=el('p','small'); d.textContent='Contra el período anterior: '+(pc>0?'▲ +':pc<0?'▼ ':'')+String(pc).replace('.',',')+' %'; p.append(d); } }
  } else { const d=el('p','small'); d.textContent='Todavía no hay otros meses con una línea de este nombre.'; p.append(d); }
  const ac=el('div','escAcc');
  if(r.sec!=='plataformas'&&r.sec!=='tarjeta'&&r.sec!=='retiro'){ const b=el('button','btn'); b.type='button'; b.textContent='Duplicar'; b.addEventListener('click',()=>{ duplicateRow(r.q,r.sec,r.row); escCerrarPanel(); }); ac.append(b); }
  const bd=el('button','btn'); bd.type='button'; bd.textContent='Eliminar'; bd.addEventListener('click',()=>{ removeRow(r.q,r.sec,r.row.id); escCerrarPanel(); }); ac.append(bd);
  p.append(ac); document.body.append(p); escPanel=p; document.body.classList.add('escPanelOn');
}
document.addEventListener('keydown',e=>{
  if(!escOn()||escModalAbierto()) return;
  if(e.altKey&&e.key==='Enter'){ const r=escRow(e.target.closest&&e.target.closest('.row[data-rid]')); if(r){ e.preventDefault(); escDetalle(r); } }
},true);
document.addEventListener('click',e=>{
  if(!escOn()||!e.altKey) return;
  const r=escRow(e.target.closest&&e.target.closest('.row[data-rid]')); if(r){ e.preventDefault(); escDetalle(r); }
},true);

/* ---------- Atajos generales ---------- */
document.addEventListener('keydown',e=>{
  if(!ESC_MQ.matches||!cur) return;
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='k'){ e.preventDefault(); escPaleta(); return; }
  if(k==='escape'){ if(escPal) return; if(escMenu){ escCerrarMenu(); return; } if(escPanel){ escCerrarPanel(); return; } if(escSel.size&&!escEscribiendo(e.target)){ escLimpiarSel(); return; } }
  if((e.ctrlKey||e.metaKey)&&k==='z'&&!e.shiftKey&&!escEscribiendo(e.target)&&!escModalAbierto()){ e.preventDefault(); escDeshacer(); return; }
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||escEscribiendo(e.target)||escModalAbierto()) return;
  if(k==='g'){ e.preventDefault(); escIrAFecha(); }
});

/* ---------- Arrastrar y soltar archivos ---------- */
let escDragN=0; const escDragTiene=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files');
function escDropVeil(v){ let d=document.getElementById('escDrop'); if(v&&!d){ d=el('div'); d.id='escDrop'; d.innerHTML='<div><b>Suelta el archivo aquí</b><span>Una foto o PDF de comprobante, o un Excel/CSV de gastos</span></div>'; document.body.append(d); } if(!v&&d) d.remove(); }
document.addEventListener('dragenter',e=>{ if(escOn()&&escDragTiene(e)){ escDragN++; escDropVeil(true); } });
document.addEventListener('dragleave',e=>{ if(escDragTiene(e)){ escDragN=Math.max(0,escDragN-1); if(!escDragN) escDropVeil(false); } });
document.addEventListener('dragover',e=>{ if(escOn()&&escDragTiene(e)) e.preventDefault(); });
document.addEventListener('drop',e=>{
  escDragN=0; escDropVeil(false);
  if(!escOn()||!escDragTiene(e)) return; e.preventDefault();
  const f=e.dataTransfer.files&&e.dataTransfer.files[0]; if(!f) return;
  const n=f.name.toLowerCase();
  if(/\.(csv|xlsx|xls)$/.test(n)){ importarGastosArchivo(f); return; }
  if(f.type.startsWith('image/')||f.type==='application/pdf'||/\.(pdf|jpg|jpeg|png|webp|heic|heif|bmp|gif)$/.test(n)){
    compraRapida();
    setTimeout(()=>{ const fi=document.querySelector('.rapForm input[type=file]:not([capture])'); if(!fi){ toast('No pude abrir la compra rápida'); return; } const dt=new DataTransfer(); dt.items.add(f); fi.files=dt.files; fi.dispatchEvent(new Event('change',{bubbles:true})); },120);
    return;
  }
  toast('Ese tipo de archivo no sirve aquí. Usa foto, PDF, Excel o CSV');
});

/* ---------- Gráfico del año: detalle al pasar el mouse y clic para abrir el mes ---------- */
let escTip=null;
document.addEventListener('mousemove',e=>{
  const z=e.target.closest&&e.target.closest('#view-anio [data-mes]');
  if(!z||!ESC_MQ.matches){ if(escTip){ escTip.remove(); escTip=null; } return; }
  if(!escTip){ escTip=el('div'); escTip.id='escTip'; document.body.append(escTip); }
  escTip.innerHTML=z.dataset.tip; const W=escTip.offsetWidth; escTip.style.left=Math.min(e.clientX+14,innerWidth-W-8)+'px'; escTip.style.top=(e.clientY+16)+'px';
});
document.addEventListener('click',e=>{
  const z=e.target.closest&&e.target.closest('#view-anio [data-mes]'); if(!z||!ESC_MQ.matches) return;
  const id=(typeof anio!=='undefined'&&anio?anio:cur.slice(0,4))+'-'+z.dataset.mes; if(months[id]){ cur=id; tab='resumen'; render(); window.scrollTo(0,0); }
});

/* ---------- Marcar las filas para poder reconocerlas (lo usan el clic derecho, el panel y la selección) ---------- */
window.addEventListener('beforeprint',()=>{ document.body.classList.add('imprimiendo'); });
window.addEventListener('afterprint',()=>{ document.body.classList.remove('imprimiendo'); });

/* ---------- Guía de atajos (Más → Opciones; solo se ve en el computador) y lista única de atajos ---------- */
const ESC_ATAJOS=[
 {g:'Moverte',l:[['1','Resumen'],['2','Libro'],['3','Compras'],['4','Calendario'],['Ctrl + K','Buscador: ir a cualquier pantalla, ejecutar acciones o encontrar un gasto en todos tus meses'],['G','Ir a una fecha del calendario'],['? o F1','Abrir esta guía']]},
 {g:'Cargar datos',l:[['N','Compra rápida (con foto del ticket o PDF)'],['Enter','Pasa al siguiente campo y, al final, a la siguiente línea'],['↑  ↓','Sube o baja de línea en la misma columna'],['Arrastrar un archivo','Una foto o PDF abre la compra rápida; un Excel o CSV abre la importación de gastos']]},
 {g:'Trabajar con las líneas',l:[['Clic derecho','Menú de la línea: ver detalle, marcar pagado, duplicar, eliminar'],['Alt + clic','Panel de detalle con el historial de esa línea mes a mes y su nota (o Alt + Enter)'],['Ctrl o Mayús + clic','Selecciona varias líneas; la barra de abajo muestra la suma y el promedio'],['Esc','Cierra el panel, el menú o quita la selección'],['Ctrl + Z','Deshace el último cambio del mes']]},
 {g:'Análisis y salida',l:[['Mouse sobre el gráfico del Año','Detalle de cada mes; un clic abre ese mes'],['Ctrl + P','Imprimir la pantalla (sin menús)'],['Ctrl + K → Exportar','Descarga el mes para Excel (CSV)'],['Ctrl + K → otra ventana','Abre la pantalla actual en una ventana nueva']]}
];
function buildAtajos(){
  const c=el('section','card'); c.id='atajosCard'; c.style.marginTop='16px';
  const h=el('header'); const t=el('h2'); t.textContent='Guía de atajos'; h.append(t); c.append(h);
  const p=el('p','hint'); p.textContent='Solo para el computador con mouse y teclado. En el teléfono no hacen falta.'; c.append(p);
  ESC_ATAJOS.forEach(gr=>{
    const hd=el('h3'); hd.className='atjG'; hd.textContent=gr.g; c.append(hd);
    const ul=el('dl'); ul.className='atjL';
    gr.l.forEach(([k,d])=>{ const dt=el('dt'); k.split(/(\s\+\s|\s→\s|\s+o\s+|\s{2,})/).forEach(x=>{ if(/^\s*(\+|→|o)?\s*$/.test(x)){ if(x.trim()){ const s=el('span','atjSep'); s.textContent=x.trim(); dt.append(s); } } else { const kb=el('kbd'); kb.textContent=x.trim(); dt.append(kb); } }); const dd=el('dd'); dd.textContent=d; ul.append(dt,dd); });
    c.append(ul);
  });
  const b=el('button','btn primary'); b.type='button'; b.textContent='▶ Ver el video de atajos'; b.style.marginTop='10px';
  b.addEventListener('click',()=>{ const i=VIDEOS.findIndex(v=>v.id==='pc-atajos'); if(i>=0) verVideo(i); else toast('El video todavía no está disponible'); });
  c.append(b); return c;
}
document.addEventListener('keydown',e=>{
  if(!ESC_MQ.matches||!cur||escModalAbierto()||e.ctrlKey||e.metaKey||e.altKey) return;
  if((e.key==='?'||e.key==='F1')&&!escEscribiendo(e.target)){ e.preventDefault(); tab='opc'; showTab(); window.scrollTo(0,0); setTimeout(()=>{ const c=document.getElementById('atajosCard'); if(c){ c.classList.remove('plg-cerrado'); c.scrollIntoView({block:'start'}); } },80); }
});
