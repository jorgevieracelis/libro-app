'use strict';
/* Planificación de eventos / fiestas (Herramientas): presupuesto, invitados, tareas y notas.
   Se guarda en extras.eventos (un solo documento cifrado, como el resto de los extras). */
const EV_TIPOS=[['cumple','🎂','Cumpleaños'],['navidad','🎄','Navidad'],['anio','🎆','Año Nuevo'],['aniv','💍','Aniversario'],['bautizo','👶','Bautizo / comunión'],['reunion','🍽️','Reunión familiar'],['otro','🎉','Otro evento']];
const EV_RUBROS=['Comida','Bebidas','Torta','Decoración','Música','Local','Regalos','Invitaciones','Descartables'];
const evTipo=k=>EV_TIPOS.find(t=>t[0]===k)||EV_TIPOS[EV_TIPOS.length-1];
let evSel=null, evTab='resumen';
const evExc=new Map();   /* evento -> ¿ya estaba pasado del presupuesto? (para avisar solo al pasarse) */

function evTotales(e){
  const items=e.items||[], gente=e.gente||[], tareas=e.tareas||[];
  const est=items.reduce((s,x)=>s+(x.est||0),0);
  /* Lo "gastado" es el precio real si ya se cargó; si no, lo estimado de lo que ya está marcado como pagado */
  const real=items.reduce((s,x)=>s+(x.real!=null?x.real:(x.pag?(x.est||0):0)),0);
  const pagado=items.filter(x=>x.pag).reduce((s,x)=>s+(x.real!=null?x.real:(x.est||0)),0);
  const previsto=items.reduce((s,x)=>s+(x.real!=null?x.real:(x.est||0)),0);   /* lo que costará: real si existe, si no estimado */
  const conf=gente.filter(g=>g.est==='si').reduce((s,g)=>s+(g.cant||1),0);
  const pend=gente.filter(g=>g.est==='?').reduce((s,g)=>s+(g.cant||1),0);
  const total=gente.filter(g=>g.est!=='no').reduce((s,g)=>s+(g.cant||1),0);
  const hechas=tareas.filter(t=>t.ok).length;
  const pres=e.pres||0;
  return {est,real,pagado,previsto,conf,pend,total,hechas,nTareas:tareas.length,pres,restante:pres-previsto,
    porPersona:conf>0?previsto/conf:(total>0?previsto/total:0)};
}
function evDias(f){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(f||'')) return null;
  const a=new Date(hoyISO()+'T12:00:00'), b=new Date(f+'T12:00:00');
  return Math.round((b-a)/86400000);
}
function evDiasTxt(f){
  const d=evDias(f); if(d===null) return '';
  if(d===0) return '¡Es hoy!'; if(d===1) return 'Es mañana'; if(d>1) return 'Faltan '+d+' días'; if(d===-1) return 'Fue ayer'; return 'Fue hace '+(-d)+' días';
}
function evFechaTxt(f){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(f||'')) return 'Sin fecha';
  const [y,m,d]=f.split('-'); return d+'/'+m+'/'+y;
}
function evGuardar(){ saveExtras(); }

function buildEventos(){
  const s=el('section','card'); s.id='eventosCard'; s.style.marginTop='16px'; return s;
}
function renderEventos(){
  const host=document.getElementById('eventosCard'); if(!host) return;
  if(!Array.isArray(extras.eventos)) extras.eventos=[];
  host.replaceChildren();
  const h=el('header'); const t=el('h2'); t.textContent='Planificación de eventos y fiestas'; h.append(t); host.append(h);
  const e=extras.eventos.find(x=>x.id===evSel);
  if(e){
    evDetalle(host,e);
    const T=evTotales(e), pasado=T.pres>0&&T.previsto>T.pres;
    if(evExc.get(e.id)===false&&pasado) sonar('aviso');
    evExc.set(e.id,pasado);
  } else { evSel=null; evLista(host); }
}

/* ---------- Lista de eventos ---------- */
function evLista(host){
  const p=el('p','hint'); p.textContent='Organiza un cumpleaños, la Navidad, el Año Nuevo, un aniversario u otra fiesta: presupuesto, invitados, cosas por hacer y anotaciones, todo en un lugar.'; host.append(p);
  const lista=extras.eventos.slice().sort((a,b)=>{ const fa=a.f||'9999', fb=b.f||'9999'; return fa<fb?-1:fa>fb?1:0; });
  if(!lista.length){ const q=el('p','small'); q.textContent='Todavía no planificaste ningún evento.'; host.append(q); }
  lista.forEach(e=>{
    const T=evTotales(e), tp=evTipo(e.tipo);
    const b=el('button','btn'); b.type='button'; b.style.cssText='display:block; width:100%; text-align:left; margin:8px 0; padding:12px 14px; min-height:60px';
    const l1=el('div'); l1.style.cssText='font-weight:700; overflow-wrap:anywhere'; l1.textContent=tp[1]+' '+(e.n||tp[2]);
    const l2=el('div','small'); l2.style.marginTop='3px';
    const dt=evDiasTxt(e.f);
    l2.textContent=evFechaTxt(e.f)+(dt?' · '+dt:'')+(T.pres>0||T.previsto>0?' · Gasto previsto '+cf.format(T.previsto)+(T.pres>0?' de '+cf.format(T.pres):''):'');
    b.append(l1,l2);
    if(T.pres>0){
      const bar=el('div'); bar.style.cssText='height:6px; border-radius:3px; background:var(--line); margin-top:8px; overflow:hidden';
      const fill=el('div'); const pc=Math.min(100,Math.round(T.previsto/T.pres*100)); fill.style.cssText='height:100%; width:'+pc+'%; background:'+(T.previsto>T.pres?'var(--neg)':'var(--pos)');
      bar.append(fill); b.append(bar);
    }
    b.addEventListener('click',()=>{ evSel=e.id; evTab='resumen'; renderEventos(); document.getElementById('eventosCard').scrollIntoView({block:'start'}); });
    host.append(b);
  });
  const add=el('button','btn primary'); add.type='button'; add.textContent='＋ Nuevo evento'; add.style.cssText='margin-top:8px; min-height:44px';
  add.addEventListener('click',evNuevo); host.append(add);
}
function evNuevo(){
  if((extras.eventos||[]).length>=30){ toast('Llegaste al máximo de 30 eventos. Quita alguno que ya pasó.'); return; }
  const body=el('div');
  const mk=(txt,node)=>{ const l=el('label'); l.style.cssText='display:block; margin:8px 0 2px; font-size:14px'; l.textContent=txt; body.append(l,node); node.style.cssText='width:100%; box-sizing:border-box'; };
  const n=el('input'); n.type='text'; n.maxLength=60; n.placeholder='Ej: Cumpleaños de Sofía'; n.autocomplete='off'; mk('Nombre del evento',n);
  const tp=el('select'); EV_TIPOS.forEach(t=>{ const o=el('option'); o.value=t[0]; o.textContent=t[1]+' '+t[2]; tp.append(o); }); mk('Tipo',tp);
  const f=el('input'); f.type='date'; mk('Fecha (puedes dejarla vacía)',f);
  const inv=el('input'); inv.type='text'; inv.inputMode='numeric'; inv.placeholder='Ej: 20'; inv.autocomplete='off'; mk('¿Cuántas personas esperas? (opcional)',inv);
  const pr=el('input'); pr.type='text'; pr.inputMode='decimal'; pr.placeholder='Ej: 150.000'; pr.autocomplete='off'; mk('Presupuesto total (opcional)',pr);
  modal('Nuevo evento',body,[{label:'Cancelar'},{label:'Crear evento',cls:'primary',onClick:()=>{
    const tipo=tp.value, nombre=(n.value||'').trim()||evTipo(tipo)[2];
    const pv=parseMoney(pr.value); const e={id:uid().replace(/[^A-Za-z0-9]/g,'').slice(0,20),n:nombre.slice(0,60),tipo,f:f.value||'',pres:(!Number.isNaN(pv)&&pv>0)?pv:null,esp:Math.max(0,Math.min(2000,Math.round(Number(inv.value))||0))||null,items:[],gente:[],tareas:[],notas:''};
    extras.eventos.push(e); evSel=e.id; evTab='resumen'; evGuardar(); renderEventos(); sonar('guardar'); toast('Evento creado');
  }}]);
  setTimeout(()=>n.focus(),50);
}

/* ---------- Detalle de un evento ---------- */
function evDetalle(host,e){
  const tp=evTipo(e.tipo);
  const top=el('div'); top.style.cssText='display:flex; gap:8px; align-items:center; margin-bottom:6px';
  const back=el('button','btn'); back.type='button'; back.textContent='‹ Eventos'; back.style.cssText='flex:none; min-height:44px';
  back.addEventListener('click',()=>{ evSel=null; renderEventos(); });
  const nm=el('input'); nm.type='text'; nm.value=e.n||''; nm.maxLength=60; nm.setAttribute('aria-label','Nombre del evento'); nm.style.cssText='flex:1 1 auto; min-width:0; font-weight:700; font-size:16px';
  nm.addEventListener('change',()=>{ e.n=nm.value.trim().slice(0,60)||tp[2]; nm.value=e.n; evGuardar(); });
  top.append(back,nm); host.append(top);
  const meta=el('div'); meta.style.cssText='display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:8px';
  const ts=el('select'); ts.setAttribute('aria-label','Tipo de evento'); EV_TIPOS.forEach(t=>{ const o=el('option'); o.value=t[0]; o.textContent=t[1]+' '+t[2]; if(t[0]===e.tipo) o.selected=true; ts.append(o); });
  ts.addEventListener('change',()=>{ e.tipo=ts.value; evGuardar(); });
  const fi=el('input'); fi.type='date'; fi.value=e.f||''; fi.setAttribute('aria-label','Fecha del evento');
  const dtx=el('span','small'); dtx.textContent=evDiasTxt(e.f);
  fi.addEventListener('change',()=>{ e.f=fi.value||''; evGuardar(); dtx.textContent=evDiasTxt(e.f); });
  meta.append(ts,fi,dtx); host.append(meta);
  const tabs=el('div'); tabs.style.cssText='display:flex; gap:6px; flex-wrap:wrap; margin:6px 0 10px';
  [['resumen','Resumen'],['pres','Presupuesto'],['inv','Invitados'],['tar','Tareas'],['nota','Notas']].forEach(([k,txt])=>{
    const b=el('button','btn'+(evTab===k?' primary':'')); b.type='button'; b.textContent=txt; b.style.cssText='flex:0 0 auto; min-height:40px; padding:6px 12px';
    b.setAttribute('aria-pressed',String(evTab===k)); b.addEventListener('click',()=>{ evTab=k; renderEventos(); }); tabs.append(b);
  });
  host.append(tabs);
  const cont=el('div'); host.append(cont);
  ({resumen:evResumen,pres:evPres,inv:evInv,tar:evTar,nota:evNota}[evTab]||evResumen)(cont,e);
}
function evFila(a,b){ const r=el('div'); r.style.cssText='display:flex; justify-content:space-between; gap:10px; padding:7px 0; border-bottom:1px solid var(--line)'; const x=el('span'); x.textContent=a; const y=el('b'); y.style.textAlign='right'; if(b instanceof Node) y.append(b); else y.textContent=b; r.append(x,y); return r; }
function evResumen(c,e){
  const T=evTotales(e);
  const pl=el('label'); pl.style.cssText='display:block; margin:4px 0 2px; font-size:14px'; pl.textContent='Presupuesto total del evento';
  const pi=moneyInput(()=>e.pres||0,v=>{ e.pres=v>0?v:null; },()=>{},()=>{ evGuardar(); renderEventos(); },'Presupuesto total'); pi.style.width='100%'; pi.style.boxSizing='border-box';
  c.append(pl,pi);
  const box=el('div'); box.style.marginTop='8px';
  box.append(evFila('Gasto previsto (real o estimado)',cf.format(T.previsto)));
  const rs=evFila(T.restante>=0?'Te queda del presupuesto':'Te pasaste del presupuesto',cf.format(Math.abs(T.restante))); if(T.pres>0){ rs.lastChild.style.color=T.restante>=0?'var(--pos)':'var(--neg)'; box.append(rs); }
  box.append(evFila('Ya pagado',cf.format(T.pagado)));
  box.append(evFila('Falta pagar',cf.format(Math.max(0,T.previsto-T.pagado))));
  box.append(evFila('Invitados confirmados',T.conf+' de '+T.total+(T.pend?' ('+T.pend+' sin responder)':'')));
  if(e.esp&&!T.total) box.append(evFila('Personas que esperas',String(e.esp)));
  box.append(evFila('Costo por persona',(T.conf||T.total||e.esp)?cf.format(T.previsto/(T.conf||T.total||e.esp)):'—'));
  box.append(evFila('Tareas hechas',T.hechas+' de '+T.nTareas));
  c.append(box);
  if(T.pres>0&&T.previsto>T.pres){ const w=el('div','warnBox warnBad'); w.style.marginTop='10px'; w.textContent='Lo previsto supera el presupuesto por '+cf.format(T.previsto-T.pres)+'. Revisa los gastos o sube el presupuesto.'; c.append(w); }
  const del=el('button','btn danger'); del.type='button'; del.textContent='Eliminar este evento'; del.style.cssText='margin-top:16px; min-height:44px';
  del.addEventListener('click',()=>{ const b=el('p'); b.textContent='Se borra «'+(e.n||'el evento')+'» con su presupuesto, invitados, tareas y notas. No se puede deshacer.'; modal('¿Eliminar el evento?',b,[{label:'Cancelar'},{label:'Eliminar',cls:'danger',onClick:()=>{ extras.eventos=extras.eventos.filter(x=>x.id!==e.id); evSel=null; evGuardar(); renderEventos(); toast('Evento eliminado'); }}]); });
  c.append(del);
}

/* ---------- Presupuesto ---------- */
function evPres(c,e){
  const p=el('p','hint'); p.textContent='Anota cada gasto con lo que calculas («Estimado») y, cuando lo pagas, el precio real. Marca ✓ lo que ya está pagado.'; c.append(p);
  const rub=el('div'); rub.style.cssText='display:flex; flex-wrap:wrap; gap:6px; margin:6px 0 10px';
  EV_RUBROS.forEach(r=>{ const b=el('button','btn'); b.type='button'; b.textContent='＋ '+r; b.style.cssText='padding:6px 10px; min-height:36px; font-size:14px'; b.addEventListener('click',()=>{ evAddItem(e,r); }); rub.append(b); });
  c.append(rub);
  if(!e.items.length){ const q=el('p','small'); q.textContent='Todavía no hay gastos. Toca un rubro de arriba o agrega uno propio.'; c.append(q); }
  e.items.forEach(x=>{
    const r=el('div'); r.style.cssText='border:1px solid var(--line); border-radius:10px; padding:8px; margin:8px 0';
    const l1=el('div'); l1.style.cssText='display:flex; gap:8px; align-items:center';
    const ck=el('input'); ck.type='checkbox'; ck.checked=!!x.pag; ck.setAttribute('aria-label','Pagado: '+x.n); ck.style.cssText='width:24px; height:24px; flex:none';
    ck.addEventListener('change',()=>{ x.pag=ck.checked; sonar(x.pag?'check':'uncheck'); evGuardar(); renderEventos(); });
    const n=txtInput(x.n||'','Gasto',v=>{ x.n=v.slice(0,60); evGuardar(); }); n.style.cssText='flex:1 1 auto; min-width:0';
    const d=delBtn(()=>{ e.items=e.items.filter(y=>y.id!==x.id); evGuardar(); renderEventos(); }); d.title='Quitar este gasto';
    l1.append(ck,n,d);
    const l2=el('div'); l2.style.cssText='display:flex; gap:8px; margin-top:6px';
    const mk=(txt,inp)=>{ const w=el('label'); w.style.cssText='flex:1 1 0; min-width:0; font-size:12px; color:var(--muted)'; w.append(txt,inp); inp.style.cssText='width:100%; box-sizing:border-box; display:block; margin-top:2px'; return w; };
    const ie=moneyInput(()=>x.est||0,v=>{ x.est=v>0?v:null; },()=>{},()=>{ evGuardar(); renderEventos(); },'Estimado');
    const ir=moneyInput(()=>x.real||0,v=>{ x.real=v>0?v:null; },()=>{},()=>{ evGuardar(); renderEventos(); },'Precio real');
    l2.append(mk('Estimado',ie),mk('Precio real',ir));
    r.append(l1,l2); c.append(r);
  });
  const add=el('div'); add.style.cssText='display:flex; gap:8px; margin:8px 0';
  const ni=el('input'); ni.type='text'; ni.placeholder='Otro gasto (ej: Payaso)'; ni.maxLength=60; ni.autocomplete='off'; ni.setAttribute('aria-label','Nuevo gasto'); ni.style.cssText='flex:1 1 auto; min-width:0';
  const nb=el('button','btn primary'); nb.type='button'; nb.textContent='Agregar'; nb.style.cssText='flex:none; min-height:44px';
  const hacer=()=>{ const v=ni.value.trim(); if(!v){ ni.focus(); return; } evAddItem(e,v); };
  nb.addEventListener('click',hacer); ni.addEventListener('keydown',ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); hacer(); } });
  add.append(ni,nb); c.append(add);
  const T=evTotales(e);
  const tot=el('div'); tot.style.marginTop='8px';
  tot.append(evFila('Total estimado',cf.format(T.est)),evFila('Gasto previsto (real o estimado)',cf.format(T.previsto)),evFila('Ya pagado',cf.format(T.pagado)),evFila('Falta pagar',cf.format(Math.max(0,T.previsto-T.pagado))));
  if(T.pres>0){ const rs=evFila(T.restante>=0?'Te queda del presupuesto':'Te pasaste del presupuesto',cf.format(Math.abs(T.restante))); rs.lastChild.style.color=T.restante>=0?'var(--pos)':'var(--neg)'; tot.append(rs); }
  c.append(tot);
}
function evAddItem(e,n){
  if(e.items.length>=60){ toast('Máximo 60 gastos por evento'); return; }
  e.items.push({id:uid().replace(/[^A-Za-z0-9]/g,'').slice(0,20),n:String(n).slice(0,60),est:null,real:null,pag:false}); evGuardar(); renderEventos();
}

/* ---------- Invitados ---------- */
const EV_EST=[['?','Pendiente'],['si','Confirmó'],['no','No va']];
function evInv(c,e){
  const T=evTotales(e);
  const sm=el('p','small'); sm.textContent=T.total?('Confirmados: '+T.conf+' · Sin responder: '+T.pend+' · Total invitados (sin los que no van): '+T.total):'Anota a quién invitas y si ya confirmó. «Cant.» es cuántas personas vienen con esa invitación (una familia, por ejemplo).'; c.append(sm);
  e.gente.forEach(g=>{
    const r=el('div'); r.style.cssText='display:flex; gap:6px; align-items:center; margin:6px 0';
    const n=txtInput(g.n||'','Nombre',v=>{ g.n=v.slice(0,60); evGuardar(); }); n.style.cssText='flex:1 1 auto; min-width:0';
    const ct=el('input'); ct.type='text'; ct.inputMode='numeric'; ct.value=String(g.cant||1); ct.setAttribute('aria-label','Cantidad de personas de '+g.n); ct.style.cssText='width:46px; flex:none; text-align:center';
    ct.addEventListener('focus',()=>ct.select());
    ct.addEventListener('change',()=>{ g.cant=Math.max(1,Math.min(99,Math.round(Number(ct.value))||1)); ct.value=String(g.cant); evGuardar(); renderEventos(); });
    const s=el('select'); s.setAttribute('aria-label','Estado de '+g.n); s.style.cssText='flex:none; max-width:120px'; EV_EST.forEach(([k,t])=>{ const o=el('option'); o.value=k; o.textContent=t; if(k===g.est) o.selected=true; s.append(o); });
    s.addEventListener('change',()=>{ g.est=s.value; evGuardar(); renderEventos(); });
    const d=delBtn(()=>{ e.gente=e.gente.filter(y=>y.id!==g.id); evGuardar(); renderEventos(); }); d.title='Quitar invitado';
    r.append(n,ct,s,d); c.append(r);
  });
  const add=el('div'); add.style.cssText='display:flex; gap:8px; margin:10px 0';
  const ni=el('input'); ni.type='text'; ni.placeholder='Nombre del invitado'; ni.maxLength=60; ni.autocomplete='off'; ni.setAttribute('aria-label','Nuevo invitado'); ni.style.cssText='flex:1 1 auto; min-width:0';
  const nb=el('button','btn primary'); nb.type='button'; nb.textContent='Agregar'; nb.style.cssText='flex:none; min-height:44px';
  const hacer=()=>{ const v=ni.value.trim(); if(!v){ ni.focus(); return; } if(e.gente.length>=150){ toast('Máximo 150 invitados por evento'); return; } e.gente.push({id:uid().replace(/[^A-Za-z0-9]/g,'').slice(0,20),n:v.slice(0,60),cant:1,est:'?'}); evGuardar(); renderEventos(); };
  nb.addEventListener('click',hacer); ni.addEventListener('keydown',ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); hacer(); } });
  add.append(ni,nb); c.append(add);
}

/* ---------- Tareas ---------- */
function evTar(c,e){
  const p=el('p','hint'); p.textContent='Lo que hay que hacer antes de la fiesta: reservar el local, encargar la torta, mandar invitaciones…'; c.append(p);
  if(!e.tareas.length){ const q=el('p','small'); q.textContent='Todavía no hay tareas.'; c.append(q); }
  const ord=e.tareas.slice().sort((a,b)=>(a.ok?1:0)-(b.ok?1:0));
  ord.forEach(t=>{
    const r=el('div'); r.style.cssText='display:flex; gap:8px; align-items:center; margin:6px 0';
    const ck=el('input'); ck.type='checkbox'; ck.checked=!!t.ok; ck.setAttribute('aria-label','Hecha: '+t.t); ck.style.cssText='width:24px; height:24px; flex:none';
    ck.addEventListener('change',()=>{ t.ok=ck.checked; sonar(t.ok?'check':'uncheck'); evGuardar(); renderEventos(); });
    const n=txtInput(t.t||'','Tarea',v=>{ t.t=v.slice(0,100); evGuardar(); }); n.style.cssText='flex:1 1 auto; min-width:0'+(t.ok?'; text-decoration:line-through; opacity:.6':'');
    const f=el('input'); f.type='date'; f.value=t.f||''; f.setAttribute('aria-label','Fecha límite de '+t.t); f.style.cssText='flex:none; width:135px';
    f.addEventListener('change',()=>{ t.f=f.value||''; evGuardar(); });
    const d=delBtn(()=>{ e.tareas=e.tareas.filter(y=>y.id!==t.id); evGuardar(); renderEventos(); }); d.title='Quitar tarea';
    r.append(ck,n,f,d); c.append(r);
  });
  const add=el('div'); add.style.cssText='display:flex; gap:8px; margin:10px 0';
  const ni=el('input'); ni.type='text'; ni.placeholder='Nueva tarea'; ni.maxLength=100; ni.autocomplete='off'; ni.setAttribute('aria-label','Nueva tarea'); ni.style.cssText='flex:1 1 auto; min-width:0';
  const nb=el('button','btn primary'); nb.type='button'; nb.textContent='Agregar'; nb.style.cssText='flex:none; min-height:44px';
  const hacer=()=>{ const v=ni.value.trim(); if(!v){ ni.focus(); return; } if(e.tareas.length>=60){ toast('Máximo 60 tareas por evento'); return; } e.tareas.push({id:uid().replace(/[^A-Za-z0-9]/g,'').slice(0,20),t:v.slice(0,100),f:'',ok:false}); evGuardar(); renderEventos(); };
  nb.addEventListener('click',hacer); ni.addEventListener('keydown',ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); hacer(); } });
  add.append(ni,nb); c.append(add);
  if(!e.tareas.length){ const sug=el('div'); sug.style.cssText='display:flex; flex-wrap:wrap; gap:6px'; ['Reservar el local','Mandar invitaciones','Encargar la torta','Comprar bebidas','Armar la lista de música','Comprar decoración'].forEach(s=>{ const b=el('button','btn'); b.type='button'; b.textContent='＋ '+s; b.style.cssText='padding:6px 10px; min-height:36px; font-size:14px'; b.addEventListener('click',()=>{ e.tareas.push({id:uid().replace(/[^A-Za-z0-9]/g,'').slice(0,20),t:s,f:'',ok:false}); evGuardar(); renderEventos(); }); sug.append(b); }); c.append(sug); }
}

/* ---------- Notas ---------- */
function evNota(c,e){
  const p=el('p','hint'); p.textContent='Anotaciones libres: ideas, menú, contactos del proveedor, temas de la fiesta, cosas que no te tienes que olvidar.'; c.append(p);
  const ta=el('textarea'); ta.value=e.notas||''; ta.rows=10; ta.maxLength=3000; ta.placeholder='Escribe aquí…'; ta.setAttribute('aria-label','Notas del evento'); ta.style.cssText='width:100%; box-sizing:border-box; font:inherit; padding:10px; border:1px solid var(--line); border-radius:10px; background:var(--field); color:var(--ink)';
  ta.addEventListener('change',()=>{ e.notas=ta.value.slice(0,3000); evGuardar(); });
  ta.addEventListener('blur',()=>{ if((e.notas||'')!==ta.value.slice(0,3000)){ e.notas=ta.value.slice(0,3000); evGuardar(); } });
  c.append(ta);
}
