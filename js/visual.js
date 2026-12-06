'use strict';
/* Mejoras visuales: tarjeta "De un vistazo", avisos, logros suaves, gráfico interactivo, deslizar filas,
   apariencia (tema y color) y transición entre pestañas. Todo se calcula en el teléfono. */

/* ---------- Cálculos (sin DOM, probados en tests/calculos.test.js) ---------- */
/* Meses cerrados seguidos (hacia atrás desde el mes pasado) con ingresos y balance positivo. tot(id) → {ingresos,balance} o null si no hay mes. */
function rachaPositiva(hoyId,tot){
  let n=0, id=addMonthsId(hoyId,-1);
  for(let i=0;i<36;i++){
    const t=tot(id); if(!t||!(t.ingresos>0)||!(t.balance>0)) break;
    n++; id=addMonthsId(id,-1);
  }
  return n;
}
/* Categorías con tope que ya llegaron al 80 % (aviso) o al 100 % (pasado), de más a menos usadas */
function avisosPresupuesto(presu,gastado){
  const out=[];
  Object.keys(presu||{}).forEach(c=>{
    const tope=num(presu[c]); if(!(tope>0)) return;
    const p=num(gastado&&gastado[c])/tope;
    if(p>=0.8) out.push({c,p,nivel:p>=1?'b':'w'});
  });
  return out.sort((a,b)=>b.p-a.p);
}
/* Pago pendiente más cercano (o vencido) de la lista de notas; dias<0 = vencido */
function proximoPago(notas,hoyISO){
  const pend=(notas||[]).filter(n=>n&&n.tipo&&!n.hecho&&/^\d{4}-\d{2}-\d{2}$/.test(n.fecha||'')).sort((a,b)=>a.fecha<b.fecha?-1:(a.fecha>b.fecha?1:0));
  if(!pend.length) return null;
  const f=s=>{ const p=s.split('-').map(Number); return Date.UTC(p[0],p[1]-1,p[2]); };
  return {nota:pend[0], dias:Math.round((f(pend[0].fecha)-f(hoyISO))/86400000)};
}
/* Cuánto puedes gastar por día hasta fin de mes (cuenta el día de hoy) */
function porDiaHastaFinDeMes(balance,fecha){
  const dim=new Date(fecha.getFullYear(),fecha.getMonth()+1,0).getDate();
  const quedan=dim-fecha.getDate()+1;
  return {quedan,porDia:balance/quedan};
}
function textoDias(d){ return d<0?('vencido hace '+(-d)+(d===-1?' día':' días')):(d===0?'hoy':(d===1?'mañana':'en '+d+' días')); }

/* ---------- Pantalla: "De un vistazo" (arriba en Resumen) ---------- */
function renderGlance(){
  const host=document.getElementById('glanceCard'); if(!host) return;
  host.replaceChildren();
  if(!cur||!months[cur]){ host.hidden=true; return; }
  const filas=[]; let alerta=false;
  const t=monthTotals(cur), esMesActual=(cur===currentMonthId());
  /* 1) cuánto por día */
  if(esMesActual){
    if(t.balance>0){ const r=porDiaHastaFinDeMes(t.balance,new Date()); filas.push({ico:'💰',tit:'Te quedan '+cf.format(r.porDia)+' por día',sub:'hasta fin de mes ('+r.quedan+(r.quedan===1?' día':' días')+') con el balance de '+cf.format(t.balance)}); }
    else if(t.ingresos>0){ filas.push({ico:'⚠',tit:'Este mes ya gastaste todo lo que ingresó',sub:'El balance está en '+cf.format(t.balance),cls:'neg'}); alerta=true; }
  }
  /* 2) próximo pago */
  const pp=(typeof notas!=='undefined'&&notasListas)?proximoPago(notas,ymd(new Date())):null;
  if(pp){
    const n=pp.nota, urgente=pp.dias<=3;
    filas.push({ico:pp.dias<0?'⛔':(urgente?'⏰':'📅'),tit:(pp.dias<0?'Pago vencido: ':'Próximo pago: ')+n.texto,sub:textoDias(pp.dias)+(n.monto!=null?' · '+cf.format(n.monto):''),cls:pp.dias<0?'neg':(urgente?'warn':'')});
    if(urgente) alerta=true;
  }
  /* 3) presupuesto */
  const av=avisosPresupuesto(extras.presupuesto,gastoPorCategoria(months[cur]));
  if(av.length){
    av.slice(0,3).forEach(a=>filas.push({ico:a.nivel==='b'?'⛔':'⚠',tit:a.c+': '+(a.nivel==='b'?'pasaste el tope':'al '+Math.round(a.p*100)+' % del tope'),sub:cf.format(num(gastoPorCategoria(months[cur])[a.c]))+' de '+cf.format(extras.presupuesto[a.c]),cls:a.nivel==='b'?'neg':'warn'}));
    alerta=true;
  }
  /* 4) logro suave */
  const racha=rachaPositiva(cur,id=>months[id]?monthTotals(id):null);
  if(racha>=2) filas.push({ico:'🌱',tit:racha+' meses seguidos cerrando en positivo',sub:'¡Sigue así!',cls:'ok'});
  else if(racha===1) filas.push({ico:'🌱',tit:'Cerraste el mes pasado en positivo',sub:'Un buen comienzo',cls:'ok'});
  host.hidden=!filas.length;
  const h=el('header'); const h2=el('h2'); h2.textContent='De un vistazo'; h.append(h2); host.append(h);
  filas.forEach(f=>{
    const r=el('div','gRow'+(f.cls?' '+f.cls:''));
    const i=el('span','gIco'); i.textContent=f.ico; i.setAttribute('aria-hidden','true');
    const tx=el('div','gTxt'); const b=el('b'); b.textContent=f.tit; const s=el('span'); s.textContent=f.sub; tx.append(b,s);
    r.append(i,tx); host.append(r);
  });
  /* punto de aviso en "Resumen" de la barra de abajo */
  const nb=document.querySelector('#bottomNav button[data-g="inicio"]'); if(nb) nb.classList.toggle('alerta',alerta);
}

/* ---------- Gráfico de categorías: toca una porción o una categoría para ver el detalle ---------- */
let pieSel=-1, pieMes=null, pieTabPrev=null;
/* Al cambiar de sección, el gráfico vuelve a su estado original: todos los colores y ninguna porción marcada. */
function pieReiniciar(){
  pieSel=-1;
  const host=document.getElementById('pieWrap'); if(!host) return;
  host.querySelectorAll('.gx.on,.pie-row.on').forEach(x=>x.classList.remove('on'));
  const sv=host.querySelector('.pie-svg'); if(sv) sv.classList.remove('sel');
  host.querySelectorAll('.pie-row').forEach(r=>r.setAttribute('aria-pressed','false'));
  const det=host.querySelector('.pie-det'); if(det) det.textContent='Toca una porción o una categoría para ver el detalle.';
}
function pieInteractivo(host){
  const svg=host.querySelector('.pie-svg'); if(!svg) return;
  const paths=[...svg.querySelectorAll('.gx')], rows=[...host.querySelectorAll('.pie-row')], det=host.querySelector('.pie-det');
  if(pieMes!==cur){ pieMes=cur; pieSel=-1; }
  const poner=i=>{
    pieSel=(i===pieSel)?-1:i;
    paths.forEach((p,j)=>p.classList.toggle('on',j===pieSel)); rows.forEach((r,j)=>{ r.classList.toggle('on',j===pieSel); r.setAttribute('aria-pressed',String(j===pieSel)); });
    svg.classList.toggle('sel',pieSel>=0);
    if(det){ const r=rows[pieSel]; det.textContent=r?(r.dataset.det||''):'Toca una porción o una categoría para ver el detalle.'; }
  };
  paths.forEach((p,i)=>{ p.style.setProperty('--i',i); p.addEventListener('click',()=>poner(i)); });
  rows.forEach((r,i)=>{ r.setAttribute('role','button'); r.tabIndex=0; r.setAttribute('aria-pressed','false'); r.addEventListener('click',()=>poner(i)); r.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); poner(i); } }); });
  if(pieSel>=0&&pieSel<paths.length){ const k=pieSel; pieSel=-1; poner(k); }
}

/* ---------- Deslizar una fila: → marca pagado, ← quita (con confirmación) ---------- */
(function(){
  const main=document.getElementById('main'); if(!main) return;
  let st=null;
  const UMBRAL=72;
  main.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch') return;
    const row=e.target.closest&&e.target.closest('.row'); if(!row||row.classList.contains('blank')) return;
    if(e.target.closest('button,select,textarea')) return;
    st={row,x:e.clientX,y:e.clientY,dx:0,activo:false,id:e.pointerId};
  },{passive:true});
  main.addEventListener('pointermove',e=>{
    if(!st||e.pointerId!==st.id) return;
    const dx=e.clientX-st.x, dy=e.clientY-st.y;
    if(!st.activo){ if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){ st=null; return; } if(Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.6){ st.activo=true; try{ st.row.setPointerCapture(e.pointerId); }catch(x){} } else return; }
    st.dx=Math.max(-110,Math.min(110,dx));
    const hayPago=!!st.row.querySelector('.pay'); const accion=st.dx>0?(hayPago?'pay':''):'del';
    st.row.style.transform='translateX('+st.dx+'px)'; st.row.style.transition='none';
    st.row.dataset.sw=Math.abs(st.dx)>=UMBRAL?accion:'';
  },{passive:true});
  const fin=e=>{
    if(!st||(e&&e.pointerId!==st.id)) return;
    const {row,dx,activo}=st; st=null;
    row.style.transition='transform .18s ease'; row.style.transform=''; setTimeout(()=>{ row.style.transition=''; },220);
    const acc=row.dataset.sw; row.dataset.sw='';
    if(!activo||!acc) return;
    if(acc==='pay'){ const b=row.querySelector('.pay'); if(b){ b.click(); try{ navigator.vibrate&&navigator.vibrate(12); }catch(x){} } }
    else if(acc==='del'){
      const x=row.querySelector('.x'); if(!x) return;
      const nombre=(row.querySelector('input[type="text"]')||{}).value||'esta línea';
      const p=el('p'); p.textContent='¿Quitar “'+nombre+'”?';
      modal('Quitar línea',p,[{label:'Cancelar'},{label:'Quitar',cls:'danger solid',onClick:()=>{ x.click(); }}]);
    }
  };
  main.addEventListener('pointerup',fin,{passive:true});
  main.addEventListener('pointercancel',fin,{passive:true});
})();

/* ---------- Transición suave al cambiar de pestaña ---------- */
let vistaPrevia=null;
function animarVista(id){
  if(id===vistaPrevia) return; vistaPrevia=id;
  const v=document.getElementById('view-'+id); if(!v) return;
  v.classList.remove('vistaNueva'); void v.offsetWidth; v.classList.add('vistaNueva');
  setTimeout(()=>v.classList.remove('vistaNueva'),900);
  if(typeof animContar==='function') animContar(v);
}

try{ localStorage.removeItem('lfh.idioma'); }catch(e){}   /* el inglés se quitó: se limpia lo que haya quedado guardado */
/* ---------- Apariencia: tema (automático, claro, oscuro) y color. Se guarda solo en este teléfono ---------- */
const TEMAS=[['auto','Automático'],['claro','Claro'],['oscuro','Oscuro']];
const ACENTOS=[['clasico','De fábrica','#1b3f7a'],['azul','Azul marino','#14327a'],['celeste','Celeste','#1fa3e0'],['rojo','Rojo','#c4262e'],['amarillo','Amarillo','#f2c200'],['rosado','Rosado','#e0508a'],['violeta','Morado','#5b3fb0'],['verde','Verde','#1e6b45'],['turquesa','Turquesa','#0aa699'],['bordo','Bordo','#6d1428'],['lila','Lila','#a98af0'],['negro','Negro','#2a2a2e'],['dorado','Dorado','#d4a52e']];
const ACENTO_VIEJO={naranja:'dorado'};   /* colores que ya no están en la lista: pasan al más parecido */
function aparienciaLeer(){ let t='auto',a='clasico'; try{ t=localStorage.getItem('lfh.tema')||'auto'; a=localStorage.getItem('lfh.acento')||'clasico'; }catch(e){} a=ACENTO_VIEJO[a]||a; return {t:TEMAS.some(x=>x[0]===t)?t:'auto',a:ACENTOS.some(x=>x[0]===a)?a:'clasico'}; }
function aparienciaAplicar(t,a){
  const r=document.documentElement;
  if(t==='claro') r.setAttribute('data-theme','light'); else if(t==='oscuro') r.setAttribute('data-theme','dark'); else r.removeAttribute('data-theme');
  if(a&&a!=='clasico') r.setAttribute('data-acento',a); else r.removeAttribute('data-acento');
}
function aparienciaGuardar(t,a){ try{ localStorage.setItem('lfh.tema',t); localStorage.setItem('lfh.acento',a); }catch(e){} aparienciaAplicar(t,a); }
function buildApariencia(){
  const c=el('section','card'); c.id='aparienciaCard'; c.style.marginTop='16px';
  const h=el('header'); const t=el('h2'); t.textContent='Apariencia'; h.append(t); c.append(h);
  const p=el('p','hint'); p.textContent='Elige el tema, el color y cómo ver los cuadros de la app. Se guarda solo en este teléfono.'; c.append(p);
  let {t:tema,a:acento}=aparienciaLeer();
  const sel=el('select'); sel.setAttribute('aria-label','Tema');
  TEMAS.forEach(([k,n])=>{ const o=el('option'); o.value=k; o.textContent=n; if(k===tema) o.selected=true; sel.append(o); });
  sel.addEventListener('change',()=>{ tema=sel.value; aparienciaGuardar(tema,acento); });
  const lt=el('label','planLbl'); const st=el('span','small'); st.textContent='Tema'; lt.append(st,sel); c.append(lt);
  const sg=el('select'); sg.setAttribute('aria-label','Tipo de gráfico');
  GRAFICOS.forEach(([k,n])=>{ const o=el('option'); o.value=k; o.textContent=n; if(k===graficoTipo()) o.selected=true; sg.append(o); });
  sg.addEventListener('change',()=>{ graficoGuardar(sg.value); pieSel=-1; if(cur&&months[cur]&&typeof renderPie==='function') renderPie(months[cur]); });
  const lg=el('label','planLbl'); lg.style.marginTop='8px'; const sgt=el('span','small'); sgt.textContent='Gráfico de egresos por categoría'; lg.append(sgt,sg); c.append(lg);
  /* Cuadros de la app: desplegables (se pliegan tocando el título) o recuadros fijos */
  const sq=el('select'); sq.setAttribute('aria-label','Cuadros de la app');
  [['desplegables','Desplegables (toca el título para plegar)'],['recuadros','Recuadros fijos (siempre abiertos)']].forEach(([k,n])=>{ const o=el('option'); o.value=k; o.textContent=n; if(k===plgModo()) o.selected=true; sq.append(o); });
  const lq=el('label','planLbl'); lq.style.marginTop='8px'; const sqt=el('span','small'); sqt.textContent='Cuadros de la app'; lq.append(sqt,sq); c.append(lq);
  const bq=el('div'); bq.style.cssText='display:flex; gap:8px; flex-wrap:wrap; margin:8px 4px 0';
  const bA=el('button','btn'); bA.type='button'; bA.textContent='Abrir todos'; bA.addEventListener('click',()=>{ plgTodos(false); toast('Todos los cuadros abiertos'); });
  const bP=el('button','btn'); bP.type='button'; bP.textContent='Plegar todos'; bP.addEventListener('click',()=>{ plgTodos(true); toast('Todos los cuadros plegados'); });
  bq.append(bA,bP); bq.hidden=plgModo()!=='desplegables';
  sq.addEventListener('change',()=>{ plgGuardarModo(sq.value); bq.hidden=sq.value!=='desplegables'; });
  c.append(bq);
  const sc=el('p','small'); sc.style.margin='12px 4px 6px'; sc.textContent='Color'; c.append(sc);
  const fila=el('div'); fila.style.cssText='display:flex; gap:10px; flex-wrap:wrap'; fila.setAttribute('role','group'); fila.setAttribute('aria-label','Color de la app');
  ACENTOS.forEach(([k,n,col])=>{
    const b=el('button','btn swatch'); b.type='button'; b.setAttribute('aria-pressed',String(k===acento)); b.setAttribute('aria-label','Color '+n);
    const d=el('span','swDot'); d.style.background=col; d.style.background='linear-gradient(180deg,color-mix(in srgb,'+col+' 45%,#fff) 0%,'+col+' 50%,color-mix(in srgb,'+col+' 75%,#000) 52%,'+col+' 100%)'; if(k==='clasico') d.style.background='linear-gradient(135deg,#1b3f7a 0 50%,#f28c28 50% 100%)';   /* de fábrica: azul y naranja, los colores con que nació la app */ d.setAttribute('aria-hidden','true'); const tx=el('span'); tx.textContent=n; b.append(d,tx);
    b.addEventListener('click',()=>{ acento=k; aparienciaGuardar(tema,acento); fila.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); });
    fila.append(b);
  });
  c.append(fila);
  /* Velocidad del último arranque (para saber dónde se va el tiempo) */
  try{
    const a=JSON.parse(localStorage.getItem('lfh.arranque')||'null');
    if(a&&Array.isArray(a.m)&&a.m.length){
      const det=el('details'); det.style.marginTop='14px'; const sm=el('summary'); sm.className='small'; sm.style.cursor='pointer';
      const tot=a.m[a.m.length-1][1]; sm.textContent='Velocidad del último arranque: '+(tot/1000).toFixed(1).replace('.',',')+' s';
      const p=el('p','hint'); p.style.whiteSpace='pre-line';
      p.textContent=a.m.map((x,i)=>x[0]+': '+((x[1]-(i?a.m[i-1][1]:0))/1000).toFixed(2).replace('.',',')+' s').join('\n')+'\nSi te parece lento, cuéntale esto a quien te da soporte.';
      det.append(sm,p); c.append(det);
    }
  }catch(e){}
  return c;
}
