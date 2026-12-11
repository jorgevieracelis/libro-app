'use strict';
/* Herramientas plus (2.32.0): asistentes nuevos para el teléfono y el computador, escáner de QR de facturas, dictado por voz,
   compartir hacia la app, avisos de vencimientos, panel del Resumen a tu gusto, planilla y reporte anual, conciliación con el banco,
   respaldo automático a una carpeta (Drive/OneDrive de escritorio) y «quién cargó» cada gasto.
   Todo se calcula en el aparato con lo que ya cargaste. Lo poco que se guarda va en este aparato (localStorage «lfh.*»), nunca sale a internet.
   Va después de asistentes.js (usa KIT y los ayudantes kit*). */

const hpLS=(k,d)=>{ try{ const v=localStorage.getItem('lfh.'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } };
const hpSet=(k,v)=>{ try{ localStorage.setItem('lfh.'+k,JSON.stringify(v)); }catch(e){} };
const hpEsc=()=>{ try{ return esPC(); }catch(e){ return false; } };
const hpCsv=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';
function hpBajar(texto,nombre,tipo){
  const blob=new Blob(['﻿'+texto],{type:tipo||'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=nombre; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function hpBtn(txt,fn,cls){ const b=el('button','btn'+(cls?' '+cls:'')); b.type='button'; b.textContent=txt; b.addEventListener('click',fn); return b; }
function hpBase(){ return (cur&&months[cur])?cur:currentMonthId(); }
function hpNada(c,txt,irA,btn){
  kitP(c,txt); if(irA){ const b=hpBtn(btn||'Ir a cargarlo',()=>kitIrA(irA),'primary'); b.style.margin='6px 4px'; c.append(b); }
}
function hpTabla(cab,filas,opts){
  const t=el('table','hpTabla'); const th=el('thead'), tr=el('tr');
  cab.forEach((x,i)=>{ const c=el('th'); c.textContent=x; if(i>0) c.className='n'; tr.append(c); }); th.append(tr); t.append(th);
  const tb=el('tbody');
  filas.forEach(f=>{
    const r=el('tr'); if(f.cls) r.className=f.cls;
    f.c.forEach((x,i)=>{ const d=el('td'); if(i>0) d.className='n'; if(x&&x.t!=null){ d.textContent=x.t; if(x.go){ d.classList.add('go'); d.addEventListener('click',x.go); } if(x.cls) d.classList.add(x.cls); } else d.textContent=x==null?'':x; r.append(d); });
    tb.append(r);
  });
  t.append(tb); const w=el('div','hpScroll'); w.append(t); return w;
}

/* ---------- 1) Simulador de deudas: «¿y si pago más cada mes?» ---------- */
Object.assign(ICONOS,{
  kDeudaX:'<path d="M4 7h16v10H4z"/><path d="M4 11h16"/><path d="M8 15h3"/>',
  kInfl:'<path d="M4 18V6"/><path d="M4 18h16"/><path d="M7 14l4-4 3 3 5-6"/>',
  kTarj:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  kGrande:'<path d="M12 3l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.3 6.8 19l1-5.8L3.6 9.1l5.8-.8z"/>',
  kHogar:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><circle cx="12" cy="14" r="2"/>',
  kPlanilla:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16"/>',
  kAnual:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 17l2-3 2 2 3-4"/>',
  kBanco:'<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  kPlantilla:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  kPanel:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
  kCarpeta:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 11v5M9.5 13.5L12 11l2.5 2.5"/>'
});

function hpDeudas(v){
  const c=kitSec(v,'Prueba cuánto cambia el final de tus deudas si pagas algo más cada mes. Usa las deudas que cargaste en «Metas y deudas» y la estrategia que elegiste allí.',true);
  const ds=extras.deudas.filter(d=>num(d.saldo)>0&&num(d.cuota)>0);
  if(!ds.length){ hpNada(c,'Todavía no hay deudas con saldo y cuota. Cárgalas y vuelve.','plan','Ir a Metas y deudas'); return; }
  const st=kitSt.dx||(kitSt.dx={extra:null});
  const ord=extras.orden==='avalancha'?'avalancha':'bola';
  const out=el('div');
  const pinta=()=>{
    out.replaceChildren();
    const e=num(st.extra), fin=k=>monthLabel(addMonthsId(currentMonthId(),k));
    const base=simDeudas(extras.deudas,0,ord,true);
    if(base.sinFin){ kitP(out,'⚠ Alguna cuota no alcanza ni para cubrir los intereses: así la deuda no se termina. Sube esa cuota o haz un pago extra.','small neg'); }
    const esc=[0,e,e*2,e*3].filter((x,i,a)=>i===0||x>0&&a.indexOf(x)===i);
    const filas=esc.map(x=>{
      const s=simDeudas(extras.deudas,x,ord,true);
      return {x,s,ahorro:s.sinFin||base.sinFin?null:base.interes-s.interes,mesesMenos:s.sinFin||base.sinFin?null:base.meses-s.meses};
    });
    const t=hpTabla(['Pagas de más','Terminas en','Libre en','Intereses','Te ahorras'],filas.map(f=>({cls:f.x===e&&e>0?'hpSel':'',c:[
      f.x?'+ '+cf.format(f.x)+' al mes':'Solo las cuotas',
      f.s.sinFin?'No termina':f.s.meses+(f.s.meses===1?' mes':' meses'),
      f.s.sinFin?'—':fin(f.s.meses),
      f.s.sinFin?'—':cf.format(f.s.interes),
      f.ahorro==null||!f.x?'—':cf.format(f.ahorro)+(f.mesesMenos>0?' · '+f.mesesMenos+(f.mesesMenos===1?' mes antes':' meses antes'):'')
    ]})));
    out.append(t);
    const m=filas.find(f=>f.x===e&&e>0);
    if(m&&m.ahorro!=null&&m.ahorro>0) kitP(out,'Pagando '+cf.format(e)+' más cada mes terminas '+m.mesesMenos+(m.mesesMenos===1?' mes':' meses')+' antes y te ahorras '+cf.format(m.ahorro)+' de intereses.','small');
    else if(e>0&&!base.sinFin) kitP(out,'Con ese extra casi no cambia el resultado: prueba con un monto mayor.','small');
    kitP(out,'Estrategia usada: '+(ord==='avalancha'?'avalancha (primero la de mayor interés)':'bola de nieve (primero la más chica)')+'. Puedes cambiarla en Metas y deudas.','hint');
  };
  const tot=ds.reduce((s,d)=>s+num(d.cuota),0);
  c.append(kitMonto('Pago extra por mes',()=>st.extra,x=>{ st.extra=x; },pinta,pinta,'Ej.: '+cf.format(Math.round(tot*0.25/1000)*1000||1000)));
  const q=el('div'); q.style.cssText='display:flex; gap:8px; flex-wrap:wrap; margin:6px 4px';
  [10,25,50].forEach(p=>{ q.append(hpBtn('+'+p+' % de tus cuotas',()=>{ st.extra=Math.round(tot*p/100); renderKit(); })); });
  c.append(q,out); pinta();
}

/* ---------- 2) Pesos de hoy: tus gastos con la inflación ---------- */
function hpInflacion(v){
  const c=kitSec(v,'Compara tus gastos de meses pasados «en pesos de hoy». Así ves si de verdad gastas más o solo subieron los precios. Tú eliges la inflación mensual (puedes mirar la del INDEC); aquí es solo una referencia y no se manda a ningún lado.',true);
  const base=hpBase();
  const ids=Object.keys(months).filter(m=>m<=base&&monthTotals(m).egresos>0).sort().slice(-12);
  if(ids.length<2){ hpNada(c,'Hacen falta al menos dos meses con gastos cargados.','q1','Ir al Libro'); return; }
  const st=kitSt.inf||(kitSt.inf={i:hpLS('inflMes',3)});
  const out=el('div');
  const pinta=()=>{
    out.replaceChildren();
    const i=Math.max(0,Math.min(60,Number(st.i)||0))/100; hpSet('inflMes',Math.round(i*1000)/10);
    const f=id=>Math.pow(1+i,monthDiff(id,base));
    const filas=ids.map(id=>{ const e=monthTotals(id).egresos; return {id,e,h:e*f(id)}; });
    const mx=Math.max(...filas.map(x=>x.h));
    filas.forEach(x=>{
      const r=el('div'); r.style.cssText='display:grid; grid-template-columns:110px 1fr; gap:8px; align-items:center; margin:4px 0';
      const l=el('span','small'); l.textContent=monthLabel(x.id); const b=el('div');
      const b1=kitBarra(x.h/mx,'e'); const t=el('span','small'); t.textContent=cf.format(x.e)+' → hoy valdría '+cf.format(x.h);
      b.append(b1,t); r.append(l,b); out.append(r);
    });
    const a=filas[0], z=filas[filas.length-1];
    const nom=a.e>0?z.e/a.e-1:0, real=a.h>0?z.h/a.h-1:0, sg=x=>(x>=0?'+':'')+pctTxt(x);
    kitBig(out,'En términos reales: '+sg(real),real>0.02?'neg':(real<-0.02?'pos':''));
    kitP(out,'De '+monthLabel(a.id)+' a '+monthLabel(z.id)+' tus gastos cambiaron '+sg(nom)+' en pesos de cada mes, pero '+sg(real)+' si todo se mide en pesos de hoy.'+(real<nom-0.01?' Parte del aumento es solo inflación.':'')+(real>0.02?' Estás gastando de verdad más.':''),'small');
  };
  c.append(kitMonto('Inflación mensual (%)',()=>st.i,x=>{ st.i=x; },pinta,pinta,'%'),out); pinta();
}

/* ---------- 3) Calendario de la tarjeta ---------- */
function hpProximoDia(dia){
  const h=new Date(), y=h.getFullYear(), m=h.getMonth(), dim=n=>new Date(y,n+1,0).getDate();
  let d=new Date(y,m,Math.min(dia,dim(m))); const hoy=new Date(y,m,h.getDate());
  if(d<hoy) d=new Date(y,m+1,Math.min(dia,new Date(y,m+2,0).getDate()));
  return {fecha:d,dias:Math.round((d-hoy)/86400000)};
}
function hpTarjeta(v){
  const c=kitSec(v,'Lo que ya tienes en cuotas con la tarjeta, mes por mes, y cuándo cierra y vence. Se arma con las compras que cargaste en «Tarjeta de crédito».',true);
  const ini=currentMonthId();
  const filas=Array.from({length:12},(_,k)=>{ const id=addMonthsId(ini,k); return {id,t:QS.reduce((a,q)=>a+monthTarjetaTotal(id,q),0)}; });
  const dias=hpLS('tarjDias',{cierre:null,venc:null});
  const out=el('div');
  const pinta=()=>{
    out.replaceChildren(); hpSet('tarjDias',dias);
    const f=[]; [['cierre','Cierre de la tarjeta'],['venc','Vence el pago']].forEach(([k,t])=>{ const d=Number(dias[k]); if(d>=1&&d<=31){ const p=hpProximoDia(d); f.push(t+': '+p.fecha.toLocaleDateString('es-AR',{day:'numeric',month:'long'})+(p.dias===0?' (hoy)':p.dias===1?' (mañana)':' (en '+p.dias+' días)')); } });
    if(f.length) f.forEach(x=>kitP(out,x,'small'));
    const mx=Math.max(1,...filas.map(x=>x.t));
    filas.forEach(x=>{
      const r=el('div'); r.style.cssText='display:grid; grid-template-columns:110px 1fr; gap:8px; align-items:center; margin:4px 0';
      const l=el('span','small'); l.textContent=monthLabel(x.id); const b=el('div'); const t=el('span','small'); t.textContent=x.t>0?cf.format(x.t):'Sin cuotas';
      b.append(kitBarra(x.t/mx,'e'),t); r.append(l,b); out.append(r);
    });
    const u=[...filas].reverse().find(x=>x.t>0);
    if(!u) kitP(out,'No tienes cuotas cargadas para los próximos 12 meses.','small');
    else kitP(out,(u===filas[filas.length-1]?'Tus cuotas siguen más allá de '+monthLabel(u.id)+'. ':'Tu última cuota cae en '+monthLabel(u.id)+': desde el mes siguiente la tarjeta queda libre. ')+'Lo que más pesa es '+monthLabel(filas.reduce((a,b)=>b.t>a.t?b:a).id)+' con '+cf.format(Math.max(...filas.map(x=>x.t)))+'.','small');
  };
  const nd=(k,t)=>{ const i=el('input','txt num'); i.type='text'; i.inputMode='numeric'; i.maxLength=2; i.placeholder='Día'; i.value=dias[k]||''; i.setAttribute('aria-label',t); i.addEventListener('change',()=>{ const n=Math.round(Number(i.value)); dias[k]=(n>=1&&n<=31)?n:null; i.value=dias[k]||''; pinta(); }); return lbl(t+' (día del mes)',i); };
  c.append(nd('cierre','Cierre'),nd('venc','Vencimiento'),out); pinta();
}

/* ---------- 4) Gastos grandes y aguinaldo ---------- */
function hpGrandes(v){
  const c=kitSec(v,'Cuánto apartar por mes para llegar a tus metas con fecha, y qué hacer con el aguinaldo (que se cobra el 30 de junio y el 18 de diciembre).',true);
  const hoy=currentMonthId();
  const metas=extras.metas.filter(m=>num(m.meta)>0&&num(m.ahorrado)<num(m.meta));
  const h=el('h3'); h.textContent='Tus metas'; h.style.margin='4px'; c.append(h);
  if(!metas.length) kitP(c,'No tienes metas pendientes. Crea una en «Metas y deudas».','small');
  let total=0;
  metas.forEach(m=>{
    const r=metaRitmo(m,hoy); const fila=el('p','small'); fila.style.margin='6px 4px';
    if(r&&r.porMes!=null){ total+=r.porMes; fila.textContent='• '+(m.n||'Meta')+': faltan '+cf.format(r.restante)+' para '+monthLabel(m.fecha)+' → apartar '+cf.format(r.porMes)+' por mes.'; }
    else if(r&&r.estado==='vencida') fila.textContent='• '+(m.n||'Meta')+': la fecha ya pasó (faltan '+cf.format(r.restante)+').';
    else fila.textContent='• '+(m.n||'Meta')+': faltan '+cf.format(r?r.restante:0)+' (sin fecha, no puedo calcular el ritmo).';
    c.append(fila);
  });
  if(total>0){
    const p=kitPromMeses(hoy,6); const libre=p.n?p.balance:null;
    kitP(c,'En total tendrías que apartar '+cf.format(total)+' por mes.'+(libre!=null?(libre>=total?' Tu balance medio de los últimos meses es '+cf.format(libre)+': alcanza.':' Tu balance medio de los últimos meses es '+cf.format(libre)+': hoy no alcanza para todo, conviene alargar alguna fecha.'):''),'small');
  }
  /* aguinaldo */
  const h2=el('h3'); h2.textContent='Aguinaldo'; h2.style.cssText='margin:16px 4px 4px'; c.append(h2);
  const ids=Object.keys(months).filter(m=>m<=hoy).sort().slice(-6);
  const mejor=ids.length?Math.max(...ids.map(id=>monthTotals(id).ingresos)):0;
  const st=kitSt.ag||(kitSt.ag={sueldo:mejor>0?Math.round(mejor):null,rep:hpLS('aguiRep',{deu:40,meta:30})});
  const out=el('div');
  const pinta=()=>{
    out.replaceChildren(); const s=num(st.sueldo), sac=s/2; hpSet('aguiRep',st.rep);
    const d=new Date(), y=d.getFullYear(); const f1=new Date(y,5,30), f2=new Date(y,11,18);
    const prox=d<=f1?f1:(d<=f2?f2:new Date(y+1,5,30));
    kitBig(out,'Aguinaldo estimado: '+cf.format(sac));
    kitP(out,'Es la mitad del mejor sueldo del semestre. Se cobra el '+prox.toLocaleDateString('es-AR',{day:'numeric',month:'long'})+' (en '+Math.round((prox-d)/86400000)+' días).','small');
    const dd=Math.round(sac*st.rep.deu/100), mm=Math.round(sac*st.rep.meta/100), li=Math.max(0,sac-dd-mm);
    kitP(out,'Reparto sugerido: '+cf.format(dd)+' a deudas · '+cf.format(mm)+' a metas · '+cf.format(li)+' libre.','small');
  };
  c.append(kitMonto('Mejor sueldo del semestre',()=>st.sueldo,x=>{ st.sueldo=x; },pinta,pinta,'Monto'));
  [['deu','% para deudas'],['meta','% para metas']].forEach(([k,t])=>{ const i=el('input','txt num'); i.type='text'; i.inputMode='numeric'; i.maxLength=3; i.value=String(st.rep[k]); i.setAttribute('aria-label',t); i.addEventListener('change',()=>{ st.rep[k]=Math.max(0,Math.min(100,Math.round(Number(i.value))||0)); if(st.rep.deu+st.rep.meta>100){ st.rep[k]=100-(k==='deu'?st.rep.meta:st.rep.deu); } i.value=String(st.rep[k]); pinta(); }); c.append(lbl(t,i)); });
  c.append(out); pinta();
}

/* ---------- 5) Hogar compartido: quién cargó cada gasto ---------- */
const HP_ROW_SECS=['ingresos','ingresosVar','egresos','anticipados'];
function hpMiNombre(){ return String(hpLS('miNombre','')||'').slice(0,14); }
function hpHogar(v){
  const c=kitSec(v,'Cuando tu pareja y tú comparten el hogar, aquí ves quién cargó cada gasto. Cada uno pone su nombre en su propio teléfono o computador.',true);
  const i=el('input','txt'); i.type='text'; i.maxLength=14; i.placeholder='Ej.: Jorge'; i.value=hpMiNombre(); i.setAttribute('aria-label','Tu nombre en este hogar');
  i.addEventListener('change',()=>{ hpSet('miNombre',i.value.trim().slice(0,14)); toast(i.value.trim()?'Listo: lo que cargues desde ahora lleva tu nombre':'Nombre quitado'); renderKit(); });
  c.append(lbl('Tu nombre en este hogar (solo en este aparato)',i));
  const base=hpBase(); const md=months[base]; const porQ={};
  if(md){ QS.forEach(q=>HP_ROW_SECS.filter(s=>s==='egresos'||s==='anticipados').forEach(s=>(md[q][s]||[]).forEach(r=>{ if(isBlank(r,s)) return; const k=r.by||'Sin nombre'; const o=porQ[k]||(porQ[k]={n:0,m:0}); o.n++; o.m+=num(r.m); }))); }
  const ks=Object.keys(porQ);
  const h=el('h3'); h.textContent='Gastos de '+monthLabel(base)+' por persona'; h.style.cssText='margin:14px 4px 4px'; c.append(h);
  if(!ks.length) kitP(c,'Todavía no hay gastos cargados este mes.','small');
  else{
    const tot=ks.reduce((s,k)=>s+porQ[k].m,0);
    c.append(hpTabla(['Quién','Líneas','Total','%'],ks.sort((x,y)=>porQ[y].m-porQ[x].m).map(k=>({c:[k,String(porQ[k].n),cf.format(porQ[k].m),tot>0?pctTxt(porQ[k].m/tot):'—']}))));
    if(porQ['Sin nombre']) kitP(c,'«Sin nombre» son las líneas cargadas antes de esta función o sin que nadie haya puesto su nombre.','hint');
  }
  kitP(c,'Para dejarle un mensaje a la otra persona, abre una línea y escribe una nota (Alt + clic en el computador o el botón de nota en el teléfono): la ven los dos.','hint');
}
/* Cada línea nueva lleva el nombre de quien la cargó. Una línea es «nueva» si no salió de los datos guardados ni de los que mandó el otro aparato. */
const hpConocidas=new Set();
if(typeof hydrate==='function'){
  const hy0=hydrate;
  hydrate=function(src){
    const md=hy0.apply(this,arguments);
    try{ ALLQ.forEach(q=>SECS.forEach(s=>(md[q][s]||[]).forEach(r=>{ if(r&&r.id) hpConocidas.add(r.id); }))); }catch(e){}
    return md;
  };
}
if(typeof serialize==='function'){
  const se0=serialize;
  serialize=function(md){
    try{
      const yo=hpMiNombre();
      if(yo&&md) ALLQ.forEach(q=>HP_ROW_SECS.forEach(s=>((md[q]&&md[q][s])||[]).forEach(r=>{ if(!r||hpConocidas.has(r.id)||isBlank(r,s)) return; if(!r.by) r.by=yo; hpConocidas.add(r.id); })));
    }catch(e){}
    return se0.apply(this,arguments);
  };
}

/* ---------- Solo en el computador: planilla, reporte anual, conciliación, plantilla, panel, carpeta ---------- */
function hpAnios(){ return [...new Set(Object.keys(months).map(m=>m.slice(0,4)))].sort().reverse(); }
function hpAnioSel(c,k){
  const an=hpAnios(); if(!an.length) return null;
  const st=kitSt[k]||(kitSt[k]={y:(cur&&cur.slice(0,4))||an[0]}); if(!an.includes(st.y)) st.y=an[0];
  c.append(lbl('Año',kitSelect(an.map(a=>[a,a]),st.y,x=>{ st.y=x; renderKit(); },'Año')));
  return st.y;
}
const hpMes12=y=>Array.from({length:12},(_,i)=>y+'-'+String(i+1).padStart(2,'0'));
function hpDatosAnio(y){
  const ids=hpMes12(y), tot=ids.map(id=>months[id]?monthTotals(id):null), cats={};
  ids.forEach((id,i)=>{ if(!months[id]) return; const ct=monthCategoryTotals(months[id]); Object.keys(ct).forEach(k=>{ (cats[k]||(cats[k]=Array(12).fill(0)))[i]=ct[k]; }); });
  return {ids,tot,cats};
}
function hpPlanilla(v){
  const c=kitSec(v,'Todo el año en una tabla: cada mes en una columna. Toca un número para abrir ese mes.',true);
  const y=hpAnioSel(c,'pl'); if(!y){ hpNada(c,'Aún no hay meses cargados.','q1','Ir al Libro'); return; }
  const {ids,tot,cats}=hpDatosAnio(y);
  const ab=id=>()=>{ cur=id; tab='q1'; if(typeof render==='function') render(); showTab(); window.scrollTo(0,0); };
  const fila=(t,get,cls)=>{ const vs=ids.map((id,i)=>tot[i]?get(tot[i],id,i):null); const S=vs.reduce((a,b)=>a+(b||0),0), n=vs.filter(x=>x!=null).length;
    return {cls,c:[t,...vs.map((x,i)=>x==null?'·':{t:cf.format(x),go:ab(ids[i])}),cf.format(S),n?cf.format(S/n):'—']}; };
  const mm=ids.map(id=>monthLabel(id).split(' ')[0].slice(0,3));
  const filas=[fila('Ingresos',x=>x.ingresos,'hpIng'),fila('Egresos',x=>x.egresos,'hpEgr'),fila('Fondo',x=>x.fondo),fila('Balance',x=>x.balance,'hpBal')];
  Object.keys(cats).sort((a,b)=>cats[b].reduce((s,x)=>s+x,0)-cats[a].reduce((s,x)=>s+x,0)).forEach(k=>{
    const S=cats[k].reduce((s,x)=>s+x,0), n=cats[k].filter(x=>x>0).length;
    filas.push({cls:'hpCat',c:['   '+k,...cats[k].map((x,i)=>tot[i]?(x>0?{t:cf.format(x),go:ab(ids[i])}:'·'):'·'),cf.format(S),n?cf.format(S/ids.filter((_,i)=>tot[i]).length):'—']});
  });
  const w=hpTabla(['',...mm,'Total','Prom.'],filas); w.classList.add('hpAncha'); c.append(w);
  const bar=el('div'); bar.style.cssText='display:flex; gap:8px; margin:10px 4px; flex-wrap:wrap';
  bar.append(hpBtn('⬇ Exportar a Excel (CSV)',()=>{
    const l=[['Concepto',...mm,'Total'].map(hpCsv).join(';')];
    filas.forEach(f=>l.push([f.c[0].trim(),...f.c.slice(1,13).map(x=>x&&x.t!=null?x.t:''),f.c[13]].map(hpCsv).join(';')));
    hpBajar(l.join('\r\n'),'planilla-'+y+'.csv'); toast('Planilla descargada');
  }),hpBtn('🖨 Imprimir',()=>hpImprimir()));
  c.append(bar);
}
function hpImprimir(){ document.body.classList.add('kitPrint'); const q=()=>{ document.body.classList.remove('kitPrint'); window.removeEventListener('afterprint',q); }; window.addEventListener('afterprint',q); setTimeout(()=>window.print(),80); setTimeout(q,60000); }
function hpReporteAnual(v){
  const c=kitSec(v,'Un resumen completo del año para mirar, imprimir o guardar en PDF.',true);
  const y=hpAnioSel(c,'ra'); if(!y){ hpNada(c,'Aún no hay meses cargados.','q1','Ir al Libro'); return; }
  const {ids,tot,cats}=hpDatosAnio(y), hay=ids.map((_,i)=>tot[i]).filter(Boolean);
  if(!hay.length){ kitP(c,'Ese año no tiene meses.'); return; }
  const I=hay.reduce((s,x)=>s+x.ingresos,0), E=hay.reduce((s,x)=>s+x.egresos,0), F=hay.reduce((s,x)=>s+x.fondo,0);
  const h=el('h2'); h.textContent='Reporte del año '+y; h.style.margin='10px 4px'; c.append(h);
  const k=el('div','kitCols');
  [['Ingresos',cf.format(I)],['Egresos',cf.format(E)],['Balance',cf.format(I-E-F)],['Gastaste',I>0?pctTxt(E/I)+' de lo que ganaste':'—']].forEach(([a,b])=>{ const d=el('div','planItem'); const t=el('span','small'); t.textContent=a; const bb=el('div','kitBig'); bb.textContent=b; d.append(t,bb); k.append(d); });
  c.append(k);
  const con=ids.map((id,i)=>tot[i]?{id,t:tot[i]}:null).filter(Boolean);
  const mejor=con.reduce((a,b)=>b.t.balance>a.t.balance?b:a), peor=con.reduce((a,b)=>b.t.balance<a.t.balance?b:a), mas=con.reduce((a,b)=>b.t.egresos>a.t.egresos?b:a);
  kitP(c,'Mejor mes: '+monthLabel(mejor.id)+' (balance '+cf.format(mejor.t.balance)+'). Más difícil: '+monthLabel(peor.id)+' (balance '+cf.format(peor.t.balance)+'). El mes de más gasto fue '+monthLabel(mas.id)+' con '+cf.format(mas.t.egresos)+'.','small');
  const h2=el('h3'); h2.textContent='Mes por mes'; h2.style.margin='14px 4px 4px'; c.append(h2);
  const mx=Math.max(1,...con.map(x=>Math.max(x.t.ingresos,x.t.egresos)));
  con.forEach(x=>{ const r=el('div'); r.style.cssText='display:grid; grid-template-columns:100px 1fr; gap:8px; align-items:center; margin:3px 0'; const l=el('span','small'); l.textContent=monthLabel(x.id); const b=el('div'); b.append(kitBarra(x.t.ingresos/mx,'i'),kitBarra(x.t.egresos/mx,'e')); r.append(l,b); c.append(r); });
  const h3=el('h3'); h3.textContent='Dónde se fue el dinero'; h3.style.margin='14px 4px 4px'; c.append(h3);
  const top=Object.keys(cats).map(n=>({n,s:cats[n].reduce((a,b)=>a+b,0)})).sort((a,b)=>b.s-a.s).slice(0,8), tm=top.length?top[0].s:1;
  top.forEach(x=>{ const r=el('div'); r.style.cssText='display:grid; grid-template-columns:150px 1fr; gap:8px; align-items:center; margin:3px 0'; const l=el('span','small'); l.textContent=x.n+' · '+(E>0?pctTxt(x.s/E):''); const b=el('div'); const t=el('span','small'); t.textContent=cf.format(x.s); b.append(kitBarra(x.s/tm,'e'),t); r.append(l,b); c.append(r); });
  const bar=el('div'); bar.style.cssText='margin:12px 4px'; bar.append(hpBtn('🖨 Imprimir o guardar en PDF',()=>hpImprimir(),'primary')); c.append(bar);
}
function hpConciliacion(v){
  const c=kitSec(v,'Elige el extracto de tu banco (Excel o CSV con columnas Fecha y Monto). Te muestro qué movimientos ya están en tu libro y cuáles faltan. Todo se compara en tu computador.',true);
  const st=kitSt.cn||(kitSt.cn={});
  const fi=el('input'); fi.type='file'; fi.accept='.csv,.xlsx,.xls'; fi.hidden=true;
  c.append(hpBtn('📎 Elegir el extracto del banco',()=>fi.click(),'primary'),fi);
  const out=el('div'); out.style.marginTop='10px'; c.append(out);
  const pinta=()=>{
    out.replaceChildren(); if(!st.r) return;
    const {ya,faltan,sobran,omitidas}=st.r;
    kitBig(out,ya.length+' ya están · '+faltan.length+' faltan');
    kitP(out,(sobran.length?sobran.length+' líneas de tu libro no aparecen en el extracto (puede ser efectivo u otra cuenta). ':'')+(omitidas?omitidas+' filas del archivo no se pudieron leer. ':''),'small');
    if(faltan.length){
      out.append(hpTabla(['Fecha','Concepto','Monto'],faltan.slice(0,40).map(g=>({c:[g.fecha,g.n,cf.format(g.m)]}))));
      if(faltan.length>40) kitP(out,'Se muestran 40 de '+faltan.length+'.','hint');
      const b=hpBtn('Cargar las '+faltan.length+' que faltan',()=>{
        const csv='Fecha,Concepto,Monto,Categoría\r\n'+faltan.map(g=>[g.fecha,hpCsv(g.n),String(g.m).replace('.',','),hpCsv(g.cat||'')].join(',')).join('\r\n');
        importarGastosArchivo(new File(['﻿'+csv],'faltan-del-banco.csv',{type:'text/csv'}));
      },'primary'); b.style.marginTop='8px'; out.append(b);
    }
  };
  fi.addEventListener('change',async()=>{
    const f=fi.files&&fi.files[0]; if(!f) return;
    if(typeof XLSX==='undefined'){ toast('No se pudo cargar la herramienta de Excel'); return; }
    try{
      const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true,raw:true,codepage:65001});
      const r=parsearGastosImport(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''}));
      if(r.error){ toast(r.error); return; }
      const usados=new Set(), ya=[], faltan=[], meses=new Set(r.gastos.map(g=>g.fecha.slice(0,7)));
      const lineas=[]; meses.forEach(id=>{ if(!months[id]) return; QS.forEach(q=>['egresos','anticipados'].forEach(s=>months[id][q][s].forEach(x=>{ if(!isBlank(x,s)&&num(x.m)>0) lineas.push({id,x,k:id+'|'+x.id}); }))); });
      r.gastos.forEach(g=>{
        const mId=g.fecha.slice(0,7), l=lineas.find(z=>z.id===mId&&!usados.has(z.k)&&Math.abs(num(z.x.m)-g.m)<0.5);
        if(l){ usados.add(l.k); ya.push(g); } else faltan.push(g);
      });
      st.r={ya,faltan,omitidas:r.omitidas,sobran:lineas.filter(z=>!usados.has(z.k))}; pinta();
    }catch(e){ toast('No pude leer ese archivo. Usa .csv o .xlsx'); }
    fi.value='';
  });
  pinta();
}
function hpPlantilla(v){
  const c=kitSec(v,'Crea el mes que viene igual a este, con los gastos fijos listos, en un solo paso.',true);
  const base=hpBase(), md=months[base];
  if(!md){ hpNada(c,'Primero necesitas un mes cargado.','q1','Ir al Libro'); return; }
  const sig=nextMonthId(); const ya=!!months[sig];
  const cnt=sec=>QS.reduce((s,q)=>s+md[q][sec].filter(r=>!isBlank(r,sec)).length,0), sum=sec=>QS.reduce((s,q)=>s+md[q][sec].reduce((a,r)=>a+num(r.m),0),0);
  const op={plat:true,ing:true,ingVar:false,egr:true,egrVar:false}; const lista=[
    ['plat','Plataformas y reparto',cnt('plataformas'),sum('plataformas')],['ing','Ingresos fijos',cnt('ingresos'),sum('ingresos')],['ingVar','Ingresos variables',cnt('ingresosVar'),sum('ingresosVar')],
    ['egr','Egresos fijos (sin marcar pagados)',cnt('egresos'),sum('egresos')],['egrVar','Egresos variables (sin marcar pagados)',cnt('anticipados'),sum('anticipados')]];
  lista.forEach(([k,t,n,s])=>{ const l=el('label'); l.style.cssText='display:flex; gap:8px; align-items:center; margin:6px 4px'; const i=el('input'); i.type='checkbox'; i.checked=op[k]; i.addEventListener('change',()=>{ op[k]=i.checked; }); l.append(i,t+' · '+n+(n===1?' línea':' líneas')+(s>0?' · '+cf.format(s):'')); c.append(l); });
  kitP(c,ya?'Ya existe '+monthLabel(sig)+'. Elige otro mes desde «Nuevo mes».':'Se creará '+monthLabel(sig)+' copiando desde '+monthLabel(base)+'.','small');
  if(!ya){ const b=hpBtn('Crear '+monthLabel(sig),()=>{ createMonth(sig,op); toast(monthLabel(sig)+' creado'); },'primary'); b.style.margin='8px 4px'; c.append(b); }
}
/* Panel del Resumen a tu gusto (orden y bloques visibles) */
function hpPanelItems(){
  const r=document.getElementById('view-resumen'); if(!r) return [];
  return [...r.children].filter(x=>x.matches('section.card,div.two,div.quick')).map((x,i)=>{ const h=x.querySelector('h2'); return {key:x.id||('b'+i),n:(h?h.textContent:(x.classList.contains('two')?'Periodos e ingresos vs. egresos':x.classList.contains('quick')?'Guía y consejos':'Bloque '+(i+1)))}; }).filter(x=>x.key!=='consejosCard');
}
function hpPanelAplicar(){
  const r=document.getElementById('view-resumen'); if(!r) return;
  const cfg=hpLS('panelResumen',null); document.body.classList.toggle('hpPanel',!!(cfg&&(cfg.orden&&cfg.orden.length||cfg.oculto&&cfg.oculto.length)));
  const itemsDom=[...r.children].filter(x=>x.matches('section.card,div.two,div.quick'));
  itemsDom.forEach((x,i)=>{ const key=x.id||('b'+i); const pos=cfg&&cfg.orden?cfg.orden.indexOf(key):-1; x.style.order=pos>=0?String(pos+1):''; x.classList.toggle('hpOculto',!!(cfg&&cfg.oculto&&cfg.oculto.includes(key))); });
}
function hpPanel(v){
  const c=kitSec(v,'Elige qué bloques ver en el Resumen y en qué orden. Se guarda en este computador.',true);
  const items=hpPanelItems(); if(!items.length){ hpNada(c,'Abre una vez el Resumen y vuelve.','resumen','Ir al Resumen'); return; }
  let cfg=hpLS('panelResumen',null)||{orden:[],oculto:[]};
  const orden=[...cfg.orden.filter(k=>items.some(i=>i.key===k)),...items.map(i=>i.key).filter(k=>!cfg.orden.includes(k))];
  const guarda=()=>{ cfg.orden=orden; hpSet('panelResumen',cfg); hpPanelAplicar(); renderKit(); };
  orden.forEach((k,idx)=>{
    const it=items.find(i=>i.key===k); const f=el('div'); f.style.cssText='display:flex; gap:8px; align-items:center; margin:6px 4px';
    const i=el('input'); i.type='checkbox'; i.checked=!cfg.oculto.includes(k); i.setAttribute('aria-label','Mostrar '+it.n); i.addEventListener('change',()=>{ cfg.oculto=i.checked?cfg.oculto.filter(x=>x!==k):[...cfg.oculto,k]; guarda(); });
    const t=el('span'); t.textContent=it.n; t.style.flex='1';
    const up=hpBtn('↑',()=>{ if(idx>0){ [orden[idx-1],orden[idx]]=[orden[idx],orden[idx-1]]; guarda(); } }), dn=hpBtn('↓',()=>{ if(idx<orden.length-1){ [orden[idx+1],orden[idx]]=[orden[idx],orden[idx+1]]; guarda(); } });
    up.setAttribute('aria-label','Subir'); dn.setAttribute('aria-label','Bajar'); f.append(i,t,up,dn); c.append(f);
  });
  const b=hpBtn('Volver al orden de fábrica',()=>{ hpSet('panelResumen',null); hpPanelAplicar(); renderKit(); }); b.style.margin='10px 4px'; c.append(b);
}
/* Respaldo automático a una carpeta (por ejemplo la de Google Drive o OneDrive para escritorio) */
const hpDBabre=()=>new Promise((ok,er)=>{ const r=indexedDB.open('lfh-hp',1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>ok(r.result); r.onerror=()=>er(r.error); });
async function hpKV(op,k,val){ const db=await hpDBabre(); return new Promise((ok,er)=>{ const tx=db.transaction('kv',op==='get'?'readonly':'readwrite'); const s=tx.objectStore('kv'); const q=op==='get'?s.get(k):(op==='del'?s.delete(k):s.put(val,k)); q.onsuccess=()=>ok(q.result); q.onerror=()=>er(q.error); }); }
async function hpRespaldoEscribir(forzar){
  const h=await hpKV('get','dir'); if(!h) return false;
  let p=await h.queryPermission({mode:'readwrite'}); if(p!=='granted'){ if(!forzar) return false; p=await h.requestPermission({mode:'readwrite'}); if(p!=='granted') return false; }
  const f=backupFile(), fh=await h.getFileHandle(f.name,{create:true}), w=await fh.createWritable(); await w.write(f.text); await w.close();
  hpSet('carpetaTs',Date.now()); try{ marcarRespaldo(); }catch(e){} return f.name;
}
async function hpRespaldoAuto(){
  try{
    if(!window.showDirectoryPicker||!ready||!Object.keys(months).length) return;
    if(Date.now()-Number(hpLS('carpetaTs',0))<20*3600*1000) return;
    if(!(await hpKV('get','dir'))) return;
    const n=await hpRespaldoEscribir(false); if(n) toast('Respaldo guardado en tu carpeta: '+n);
  }catch(e){}
}
function hpCarpeta(v){
  const c=kitSec(v,'La app guarda sola una copia de tus datos en una carpeta de tu computador, una vez por día cuando la abres. Si eliges la carpeta de Google Drive o de OneDrive para escritorio, la copia sube sola a tu nube.',true);
  if(!window.showDirectoryPicker){ kitP(c,'Este navegador no permite elegir una carpeta. Usa Chrome o Edge en el computador.','small'); return; }
  const ts=Number(hpLS('carpetaTs',0)); const info=el('p','small'); info.style.margin='6px 4px'; info.textContent='Cargando…'; c.append(info);
  hpKV('get','dir').then(h=>{ info.textContent=h?('Carpeta elegida: «'+h.name+'». Último respaldo: '+(ts?new Date(ts).toLocaleString('es-AR'):'todavía ninguno')+'.'):'Todavía no elegiste ninguna carpeta.'; }).catch(()=>{ info.textContent='No se pudo leer la carpeta guardada.'; });
  const bar=el('div'); bar.style.cssText='display:flex; gap:8px; flex-wrap:wrap; margin:8px 4px';
  bar.append(hpBtn('📁 Elegir carpeta',async()=>{ try{ const h=await window.showDirectoryPicker({mode:'readwrite'}); await hpKV('put','dir',h); const n=await hpRespaldoEscribir(true); toast(n?'Carpeta lista. Primer respaldo: '+n:'Carpeta elegida'); renderKit(); }catch(e){ if(!e||e.name!=='AbortError') toast('No se pudo usar esa carpeta'); } },'primary'),
    hpBtn('Respaldar ahora',async()=>{ try{ const n=await hpRespaldoEscribir(true); toast(n?'Guardado: '+n:'Primero elige una carpeta'); renderKit(); }catch(e){ toast('No se pudo guardar'); } }),
    hpBtn('Dejar de usar',async()=>{ try{ await hpKV('del','dir'); }catch(e){} toast('Listo: ya no se guarda en carpeta'); renderKit(); }));
  c.append(bar);
  kitP(c,'Ojo: es la misma copia en texto que descargas con «Respaldo», sin contraseña. Guárdala en una carpeta tuya y privada.','hint');
}

/* ---------- Registro en la lista de Asistentes ---------- */
[ {k:'deudasX',ic:'kDeudaX',n:'Simulador de deudas',d:'¿Qué pasa si pago algo más cada mes?',f:hpDeudas},
  {k:'inflacion',ic:'kInfl',n:'Pesos de hoy',d:'Tus gastos descontando la inflación',f:hpInflacion},
  {k:'tarjeta',ic:'kTarj',n:'Calendario de la tarjeta',d:'Cuotas por mes, cierre y vencimiento',f:hpTarjeta},
  {k:'grandes',ic:'kGrande',n:'Gastos grandes y aguinaldo',d:'Cuánto apartar por mes y qué hacer con el aguinaldo',f:hpGrandes},
  {k:'hogar',ic:'kHogar',n:'Hogar compartido',d:'Quién cargó cada gasto',f:hpHogar},
  {k:'planilla',ic:'kPlanilla',n:'Planilla del año',d:'Los 12 meses por categoría, como en Excel',f:hpPlanilla,pc:true},
  {k:'anual',ic:'kAnual',n:'Reporte anual',d:'Resumen del año para imprimir o guardar en PDF',f:hpReporteAnual,pc:true},
  {k:'banco',ic:'kBanco',n:'Conciliar con el banco',d:'Qué movimientos del extracto ya cargaste',f:hpConciliacion,pc:true},
  {k:'plantilla',ic:'kPlantilla',n:'Plantilla de mes',d:'El mes siguiente igual a este, en un clic',f:hpPlantilla,pc:true},
  {k:'panel',ic:'kPanel',n:'Panel a tu gusto',d:'Elige qué ver en el Resumen y en qué orden',f:hpPanel,pc:true},
  {k:'carpeta',ic:'kCarpeta',n:'Respaldo en carpeta',d:'Copia diaria automática a Drive u OneDrive',f:hpCarpeta,pc:true}
].forEach(x=>KIT.push(x));
const hpResumen0=kitResumen;
kitResumen=function(k){
  try{
    if(k==='deudasX'){ const n=extras.deudas.filter(d=>num(d.saldo)>0).length; return n?(n+(n===1?' deuda':' deudas')):'Sin deudas cargadas'; }
    if(k==='tarjeta'){ const t=QS.reduce((a,q)=>a+monthTarjetaTotal(addMonthsId(currentMonthId(),1),q),0); return t>0?('Mes que viene: '+cf.format(t)):''; }
    if(k==='hogar'){ return hpMiNombre()?('Tú: '+hpMiNombre()):'Pon tu nombre'; }
  }catch(e){}
  return hpResumen0(k);
};

/* ======================= Celular: QR de facturas, voz, compartir, accesos directos y avisos ======================= */
function hpScript(src){ return new Promise((ok,er)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>er(new Error('No se pudo cargar')); document.head.append(s); }); }
/* QR de factura electrónica argentina: https://www.afip.gob.ar/fe/qr/?p=<JSON en base64> */
function hpParseQR(txt){
  try{
    const u=new URL(String(txt).trim()); const p=u.searchParams.get('p'); if(!p) return null;
    const b=p.replace(/-/g,'+').replace(/_/g,'/'); const j=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0))));
    const imp=Number(j.importe); if(!(imp>0)) return null;
    const k=(j.moneda&&j.moneda!=='PES')?(Number(j.ctz)||1):1;
    return {fecha:/^\d{4}-\d{2}-\d{2}$/.test(j.fecha||'')?j.fecha:'',m:Math.round(imp*k*100)/100,cuit:String(j.cuit||''),nro:(j.ptoVta!=null?String(j.ptoVta).padStart(4,'0')+'-':'')+(j.nroCmp!=null?String(j.nroCmp).padStart(8,'0'):'')};
  }catch(e){ return null; }
}
function hpRellenaCompra(d){
  const f=document.querySelector('.rapForm'); if(!f){ toast('No pude abrir la compra rápida'); return; }
  const set=(sel,val)=>{ const i=f.querySelector(sel); if(i&&val!=null&&val!==''){ i.value=val; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); } };
  set('[aria-label="Concepto"]',d.n); set('[aria-label="Monto"]',d.m!=null?String(d.m).replace('.',','):''); set('[aria-label="Fecha"]',d.fecha);
}
async function hpDecodificarFoto(file){
  const bm=await createImageBitmap(file); const cv=document.createElement('canvas'); const k=Math.min(1,1600/Math.max(bm.width,bm.height)); cv.width=Math.round(bm.width*k); cv.height=Math.round(bm.height*k);
  const cx=cv.getContext('2d',{willReadFrequently:true}); cx.drawImage(bm,0,0,cv.width,cv.height);
  if(window.BarcodeDetector){ try{ const r=await new BarcodeDetector({formats:['qr_code']}).detect(cv); if(r.length) return r[0].rawValue; }catch(e){} }
  if(typeof jsQR==='undefined') await hpScript('vendor/jsqr/jsQR.js');
  const id=cx.getImageData(0,0,cv.width,cv.height); const r=jsQR(id.data,id.width,id.height); return r?r.data:null;
}
function hpAlEscanear(txt){
  const d=hpParseQR(txt);
  if(!d){ toast('Ese QR no es de una factura electrónica. Prueba con la foto del ticket.'); return false; }
  sonar&&sonar('guardar');
  compraRapida();
  setTimeout(()=>{ hpRellenaCompra({n:'Factura '+d.nro,m:d.m,fecha:d.fecha}); toast('Leí la factura: '+cf.format(d.m)+(d.fecha?' del '+d.fecha.split('-').reverse().join('/'):'')+'. Ponle un nombre y guarda.'); },60);
  return true;
}
async function hpEscanearQR(){
  const body=el('div'); const vid=el('video'); vid.setAttribute('playsinline',''); vid.muted=true; vid.style.cssText='width:100%; border-radius:12px; background:#000; max-height:55vh';
  const st=el('p','small'); st.textContent='Apunta la cámara al QR de la factura…'; st.setAttribute('role','status'); body.append(vid,st);
  let stream=null, vivo=true; const fin=()=>{ vivo=false; if(stream) stream.getTracks().forEach(t=>t.stop()); };
  const fi=el('input'); fi.type='file'; fi.accept='image/*'; fi.hidden=true; body.append(fi);
  fi.addEventListener('change',async()=>{ const f=fi.files&&fi.files[0]; if(!f) return; fin(); try{ const t=await hpDecodificarFoto(f); closeModal(); if(!t||!hpAlEscanear(t)) { if(!t) toast('No encontré un QR en esa foto'); } }catch(e){ toast('No pude leer esa foto'); } });
  modal('Escanear QR de la factura',body,[{label:'Cancelar',onClick:()=>{ fin(); }},{label:'Elegir foto del QR',onClick:()=>{ fin(); setTimeout(()=>fi.click(),0); return false; }}]);
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false}); vid.srcObject=stream; await vid.play();
  }catch(e){ st.textContent='No pude usar la cámara (permiso o aparato). Usa «Elegir foto del QR».'; return; }
  const det=window.BarcodeDetector?new BarcodeDetector({formats:['qr_code']}):null; let cv=null, cx=null;
  if(!det&&typeof jsQR==='undefined'){ try{ await hpScript('vendor/jsqr/jsQR.js'); }catch(e){ st.textContent='No pude cargar el lector. Usa «Elegir foto del QR».'; return; } }
  const lee=async()=>{
    if(!vivo||!vid.isConnected){ fin(); return; }
    try{
      let txt=null;
      if(det){ const r=await det.detect(vid); if(r.length) txt=r[0].rawValue; }
      else if(vid.videoWidth){ if(!cv){ cv=document.createElement('canvas'); cx=cv.getContext('2d',{willReadFrequently:true}); } cv.width=vid.videoWidth; cv.height=vid.videoHeight; cx.drawImage(vid,0,0); const id=cx.getImageData(0,0,cv.width,cv.height); const r=jsQR(id.data,id.width,id.height); if(r) txt=r.data; }
      if(txt){ if(hpParseQR(txt)){ fin(); closeModal(); hpAlEscanear(txt); return; } st.textContent='Ese QR no es de una factura. Sigo buscando…'; }
    }catch(e){}
    setTimeout(lee,250);
  };
  lee();
}
/* Voz: «gasté cuatro mil quinientos en la farmacia» */
const HP_NUM={cero:0,un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiun:21,veintiuno:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100,ciento:100,doscientos:200,trescientos:300,cuatrocientos:400,quinientos:500,seiscientos:600,setecientos:700,ochocientos:800,novecientos:900};
const hpSinAc=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function hpDictado(txt){
  const raw=String(txt||'').trim(); const toks=raw.split(/\s+/); const used=new Array(toks.length).fill(false); let monto=null;
  /* 1) con cifras: «4500», «4.500», «4,5», «4 mil», «2 millones» */
  for(let i=0;i<toks.length&&monto==null;i++){
    const t=toks[i].replace(/^\$/,''); if(!/^\d[\d.,]*$/.test(t)) continue;
    let n=/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)?Number(t.replace(/\./g,'').replace(',','.')):Number(t.replace(',','.')); if(!isFinite(n)) continue;
    used[i]=true; const sig=hpSinAc(toks[i+1]||''); if(sig==='mil'){ n*=1000; used[i+1]=true; } else if(/^millon/.test(sig)){ n*=1e6; used[i+1]=true; }
    monto=n;
  }
  /* 2) con palabras */
  if(monto==null){
    let i=0; while(i<toks.length){
      const w=hpSinAc(toks[i]);
      if(HP_NUM[w]!=null||w==='mil'||/^millon/.test(w)){
        let total=0, cur=0, j=i, vio=false;
        while(j<toks.length){ const x=hpSinAc(toks[j]);
          if(HP_NUM[x]!=null){ cur+=HP_NUM[x]; vio=true; }
          else if(x==='y'&&vio&&j+1<toks.length&&HP_NUM[hpSinAc(toks[j+1])]!=null){ }
          else if(x==='mil'){ total+=(cur||1)*1000; cur=0; vio=true; }
          else if(/^millon/.test(x)){ total+=(cur||1)*1e6; cur=0; vio=true; }
          else break;
          j++; }
        if(vio&&j-i===1&&(w==='un'||w==='una'||w==='uno')){ i++; continue; }
        if(vio){ monto=total+cur; for(let k=i;k<j;k++) used[k]=true; break; }
      }
      i++;
    }
  }
  let fecha=''; const bajo=hpSinAc(raw);
  if(/\bayer\b/.test(bajo)){ fecha=ymd(new Date(Date.now()-86400000)); }
  const relleno=new Set(['gaste','gasto','gastamos','compre','compramos','pague','pagamos','en','el','la','los','las','de','del','pesos','peso','por','con','un','una','unos','unas','hoy','ayer','a','y','me','sali','salio','costo','cuesta']);
  const n=toks.filter((t,i)=>!used[i]&&!relleno.has(hpSinAc(t).replace(/[^a-z0-9ñ]/g,''))).join(' ');
  return {n:n?n.charAt(0).toUpperCase()+n.slice(1):'',m:monto,fecha};
}
function hpDictar(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ toast('Este navegador no tiene dictado. En el teléfono usa Chrome o la app.'); return; }
  const r=new SR(); r.lang='es-AR'; r.interimResults=false; r.maxAlternatives=1;
  toast('Te escucho… di, por ejemplo: «gasté cuatro mil quinientos en la farmacia»');
  r.onresult=e=>{ const t=e.results[0][0].transcript; const d=hpDictado(t); if(!(d.m>0)){ toast('Escuché «'+t+'» pero no encontré el monto. Inténtalo otra vez.'); return; } hpRellenaCompra(d); toast('Entendí: '+(d.n||'gasto')+' · '+cf.format(d.m)); };
  r.onerror=e=>{ toast(e&&e.error==='not-allowed'?'Permite el micrófono para poder dictar':'No pude escucharte. Inténtalo otra vez.'); };
  try{ r.start(); }catch(e){ toast('No pude activar el micrófono'); }
}
const hpCompra0=compraRapida;
compraRapida=function(){
  const r=hpCompra0.apply(this,arguments);
  try{
    const f=document.querySelector('.rapForm'); if(f&&!f.querySelector('.hpAtajos')){
      const fila=el('div','hpAtajos'); fila.style.cssText='display:flex; gap:8px; flex-wrap:wrap';
      fila.append(hpBtn('▣ Escanear QR',()=>{ closeModal(); hpEscanearQR(); }),hpBtn('🎤 Decir el gasto',()=>hpDictar()));
      f.insertBefore(fila,f.firstChild);
    }
  }catch(e){}
  return r;
};

/* Compartir hacia la app, accesos directos (?accion=) y avisos */
async function hpCompartidoLeer(){
  try{
    const c=await caches.open('lfh-compartido'); const a=await c.match('archivo'), t=await c.match('texto');
    await caches.delete('lfh-compartido');
    if(a){ const b=await a.blob(); const f=new File([b],a.headers.get('X-Name')||'compartido',{type:b.type}); hpRecibirArchivo(f); return; }
    if(t){ const txt=await t.text(); if(hpParseQR(txt)||/afip\.gob\.ar/.test(txt)){ hpAlEscanear((txt.match(/https?:\/\/\S+/)||[txt])[0]); return; } toast('Me compartiste un texto, pero no es una factura ni un comprobante.'); }
  }catch(e){}
}
function hpRecibirArchivo(f){
  const n=f.name.toLowerCase();
  if(/\.(csv|xlsx|xls)$/.test(n)){ importarGastosArchivo(f); return; }
  compraRapida();
  setTimeout(()=>{ const fi=document.querySelector('.rapForm input[type=file]:not([capture])'); if(!fi){ toast('No pude abrir la compra rápida'); return; } const dt=new DataTransfer(); dt.items.add(f); fi.files=dt.files; fi.dispatchEvent(new Event('change',{bubbles:true})); },80);
}
function hpAccionInicial(){
  let q; try{ q=new URLSearchParams(location.search); }catch(e){ return; }
  const acc=q.get('accion'), comp=q.get('compartido'); if(!acc&&!comp) return;
  let n=0; const t=setInterval(()=>{
    n++; if(n>60){ clearInterval(t); return; }
    if(!ready||!cur||!months[cur]) return; clearInterval(t);
    try{ history.replaceState(null,'',location.pathname); }catch(e){}
    if(comp) hpCompartidoLeer();
    else if(acc==='compra') compraRapida();
    else if(acc==='qr') hpEscanearQR();
    else if(acc==='voz'){ compraRapida(); setTimeout(hpDictar,400); }
    else if(acc==='calendario'){ tab='cal'; showTab(); }
  },500);
}
hpAccionInicial();

/* Avisos de vencimientos: lo que vence hoy o mañana, más lo atrasado */
function hpVencimientos(dias){
  const hoy=ymd(new Date()), lim=ymd(new Date(Date.now()+(dias||1)*86400000)), out=[];
  (typeof notas!=='undefined'?notas:[]).filter(n=>n.tipo&&!n.hecho&&n.fecha&&n.fecha<=lim).forEach(n=>out.push({fecha:n.fecha,t:n.texto+(n.monto!=null?' ('+cf.format(n.monto)+')':''),atras:n.fecha<hoy}));
  const d=hpLS('tarjDias',{}); if(d&&d.venc){ const p=hpProximoDia(Number(d.venc)); if(p.dias<=(dias||1)) out.push({fecha:ymd(p.fecha),t:'Vence el pago de la tarjeta',atras:false}); }
  return out.sort((a,b)=>a.fecha<b.fecha?-1:1);
}
function hpAvisoTexto(l){ const a=l.slice(0,2).map(x=>x.t).join(' y '); return (l.some(x=>x.atras)?'Atrasado o por vencer: ':'Vence pronto: ')+a+(l.length>2?' y '+(l.length-2)+' más':''); }
async function hpAvisosProgramar(){
  const L=cpAvisoPlugin(); if(!L) return false;
  const ids=Array.from({length:40},(_,i)=>({id:7300+i}));
  try{ await L.cancel({notifications:ids}); }catch(e){}
  const hoy=new Date(), lista=hpVencimientos(30).filter(x=>!x.atras); const nots=[];
  lista.slice(0,38).forEach((x,i)=>{ const [y,m,d]=x.fecha.split('-').map(Number); const at=new Date(y,m-1,d,9,0,0); if(at.getTime()>hoy.getTime()) nots.push({id:7300+i,title:'Libro de Finanzas',body:x.t+' vence hoy.',schedule:{at,allowWhileIdle:true}}); });
  if(nots.length) await L.schedule({notifications:nots}); return true;
}
async function hpAvisosActivar(){
  const L=cpAvisoPlugin();
  try{
    if(L){ let pm=await L.checkPermissions(); if(pm.display!=='granted') pm=await L.requestPermissions(); if(pm.display!=='granted'){ toast('Permite las notificaciones de la app en los ajustes del teléfono'); return false; } await hpAvisosProgramar(); }
    else if('Notification' in window){ const p=await Notification.requestPermission(); if(p!=='granted'){ toast('No diste permiso de notificaciones'); return false; } }
    else{ toast('Este aparato no permite notificaciones'); return false; }
    hpSet('avisoVenc',true); toast('Avisos activados'); return true;
  }catch(e){ toast('No se pudieron activar los avisos'); return false; }
}
function hpAvisosVista(v){
  const c=kitSec(v,'Te recuerda lo que vence: los pagos que agendaste en el Calendario y el vencimiento de tu tarjeta. En la app de Android llega una notificación a las 9:00 del día; en el navegador solo se ve un aviso al abrir la app.',true);
  const l=hpVencimientos(14);
  if(!l.length) kitP(c,'No hay nada por vencer en los próximos 14 días.','small');
  l.forEach(x=>kitP(c,(x.atras?'⚠ Atrasado · ':'')+x.fecha.split('-').reverse().slice(0,2).join('/')+' · '+x.t,x.atras?'small neg':'small'));
  const on=hpLS('avisoVenc',false);
  const bar=el('div'); bar.style.cssText='display:flex; gap:8px; flex-wrap:wrap; margin:10px 4px';
  bar.append(on?hpBtn('Desactivar avisos',async()=>{ const L=cpAvisoPlugin(); try{ if(L) await L.cancel({notifications:Array.from({length:40},(_,i)=>({id:7300+i}))}); }catch(e){} hpSet('avisoVenc',false); toast('Avisos desactivados'); renderKit(); }):hpBtn('Activar avisos',async()=>{ if(await hpAvisosActivar()) renderKit(); },'primary'));
  c.append(bar);
  if(!cpAvisoPlugin()) kitP(c,'Para notificaciones del teléfono hace falta la app de Android (APK). En el navegador solo aparece el aviso al abrir.','hint');
}
KIT.push({k:'venc',ic:'kAlerta',n:'Avisos de vencimientos',d:'Qué vence hoy, mañana y esta semana',f:hpAvisosVista});
setTimeout(()=>{
  try{
    if(!hpLS('avisoVenc',false)||!ready) return;
    const l=hpVencimientos(1); if(l.length){ toast(hpAvisoTexto(l)); if(!cpAvisoPlugin()&&'Notification' in window&&Notification.permission==='granted'&&document.visibilityState==='hidden') new Notification('Libro de Finanzas',{body:hpAvisoTexto(l)}); }
    if(cpAvisoPlugin()) hpAvisosProgramar();
  }catch(e){}
},9000);

/* Panel del Resumen y respaldo diario a carpeta: se aplican al dibujar y al abrir */
if(typeof render==='function'){ const r0=render; render=function(){ const x=r0.apply(this,arguments); try{ hpPanelAplicar(); }catch(e){} return x; }; }
if(typeof showTab==='function'){ const s0=showTab; showTab=function(){ const x=s0.apply(this,arguments); try{ hpPanelAplicar(); }catch(e){} return x; }; }
setTimeout(hpRespaldoAuto,12000);
setInterval(hpRespaldoAuto,30*60*1000);

/* ======================= QR dentro de fotos y PDF de tickets (2.33.0) ======================= */
/* Busca el QR de la factura electrónica en una foto (también en tickets largos, por tramos) o en las primeras páginas de un PDF.
   Si lo encuentra devuelve {m,fecha,cuit,nro}: el monto y la fecha salen exactos, sin leer letras. */
async function hpQRenLienzo(c){
  if(window.BarcodeDetector){ try{ const r=await new BarcodeDetector({formats:['qr_code']}).detect(c); for(const x of r){ if(hpParseQR(x.rawValue)) return x.rawValue; } }catch(e){} }
  if(typeof jsQR==='undefined') await hpScript('vendor/jsqr/jsQR.js');
  const g=c.getContext('2d',{willReadFrequently:true}); const id=g.getImageData(0,0,c.width,c.height);
  const r=jsQR(id.data,id.width,id.height,{inversionAttempts:'attemptBoth'}); return r&&hpParseQR(r.data)?r.data:null;
}
async function hpQRenImagen(file){
  const bm=await createImageBitmap(file); const W=bm.width, H=bm.height;
  const lienzo=(sx,sy,sw,sh,k)=>{ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(sw*k)); c.height=Math.max(1,Math.round(sh*k)); const g=c.getContext('2d',{willReadFrequently:true}); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(bm,sx,sy,sw,sh,0,0,c.width,c.height); return c; };
  try{
    /* 1) toda la imagen */
    let t=await hpQRenLienzo(lienzo(0,0,W,H,Math.min(1,1600/Math.max(W,H))));
    if(t) return t;
    /* 2) tramos al tamaño original, de abajo hacia arriba (el QR suele estar al final del ticket) */
    const k=Math.min(1,1800/W), tr=Math.round(W*1.1);
    if(H>tr*1.2){
      const paso=Math.round(tr*0.7); let n=0;
      for(let y=H-tr;;y-=paso){ const sy=Math.max(0,y); t=await hpQRenLienzo(lienzo(0,sy,W,Math.min(tr,H-sy),k)); if(t) return t; if(sy===0||++n>14) break; }
    }
    /* 3) toda la imagen, más grande (QR chico) */
    if(Math.max(W,H)<2600){ t=await hpQRenLienzo(lienzo(0,0,W,H,Math.min(2,2400/Math.max(W,H)))); if(t) return t; }
  } finally { if(bm.close) bm.close(); }
  return null;
}
async function hpQRenPDF(file){
  const lib=await pdfjsCargar();
  const pdf=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:false}).promise;
  for(let n=1;n<=Math.min(pdf.numPages,3);n++){
    const page=await pdf.getPage(n);
    for(const esc of [2,3]){
      const vp=page.getViewport({scale:esc}); const c=document.createElement('canvas'); c.width=Math.round(vp.width); c.height=Math.round(vp.height);
      const g=c.getContext('2d',{willReadFrequently:true}); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height);
      await page.render({canvasContext:g,viewport:vp}).promise;
      const t=await hpQRenLienzo(c); if(t) return t;
    }
  }
  return null;
}
async function hpQRArchivo(file){
  try{
    const esPDF=/pdf$/i.test(file.type||'')||/\.pdf$/i.test(file.name||'');
    const t=esPDF?await hpQRenPDF(file):await hpQRenImagen(file);
    return t?hpParseQR(t):null;
  }catch(e){ return null; }
}
