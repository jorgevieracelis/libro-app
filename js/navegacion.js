'use strict';
/* Pantalla de inicio animada, íconos de línea y barra de navegación inferior (teléfono) */
/* El logo animado se ve desde que abre la página. Se quita cuando la app ya está lista, pero no antes de SPLASH_MIN ms
   (para que se alcance a ver) y, por si algo tarda mucho, nunca después de 7,5 s (así se ve el mensaje de conexión). */
/* Cronómetro de arranque: se guardan los tiempos (ms desde que abrió la página) de cada etapa; el último se ve en Más → Opciones → Apariencia. */
const ARR_T=[];
function marca(nombre){ ARR_T.push([nombre,Math.round(performance.now())]); }
marca('página');
/* Últimos errores de JavaScript (para «Ver diagnóstico» cuando la carga se queda trabada) */
const ERR_D=[];
try{
  window.addEventListener('error',e=>{ ERR_D.push(String((e&&e.message)||'error').slice(0,160)); if(ERR_D.length>5) ERR_D.shift(); });
  window.addEventListener('unhandledrejection',e=>{ const r=e&&e.reason; ERR_D.push(String((r&&(r.code||r.message))||r||'promesa rechazada').slice(0,160)); if(ERR_D.length>5) ERR_D.shift(); });
}catch(e){}
/* Mensaje y barra de progreso bajo el logo, mientras la app abre */
function splashFase(pct,msg){
  const s=document.getElementById('splash'); if(!s) return;
  const m=s.querySelector('#spMsg'); if(m&&msg) m.textContent=msg;
  const b=s.querySelector('#spBar i'); if(b) b.style.width=pct+'%';
}
const SPLASH_MIN=900;
let splashQuitado=false;
function ocultarSplash(forzar){
  if(splashQuitado) return;
  const s=document.getElementById('splash');
  if(!s){ splashQuitado=true; return; }
  const falta=SPLASH_MIN-performance.now();
  if(falta>0&&!forzar){ setTimeout(()=>ocultarSplash(true),falta); return; }
  splashQuitado=true; s.classList.add('out'); setTimeout(()=>s.remove(),500);
}
setTimeout(()=>ocultarSplash(true),7500);

const ICONOS={
  tuerca:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  tarjeta:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6 15h4"/>',
  video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  inicio:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  libro:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 8h6M9 12h4"/>',
  compras:'<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.2h11L21 7H6"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  mas:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  anio:'<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  precios:'<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  comp:'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  metas:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  herr:'<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.5 2.5-2.2-.5-.5-2.2z"/>',
  guia:'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M9 13h6M9 17h6"/>',
  idea:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'
};
/* Un solo componente para todos los iconos: dibuja el mismo trazo en dos capas dentro del mismo <svg>.
   ico-line = el contorno (pathLength=1, para poder «dibujarlo» al seleccionar); ico-fill = el relleno blanco (solo formas cerradas).
   Las líneas abiertas (p. ej. «Año») no llevan relleno. El estilo y la animación están en index.html («Efecto de selección»). */
const ICO_RELLENO_ABIERTO={inicio:[0,1],compras:[2]};   /* trazos abiertos que sí se ven bien rellenos: techo y paredes de la casa, el carrito */
const icono=(k,cls)=>{
  const src=ICONOS[k]||''; let fill='', line='', i=0;
  src.replace(/<(path|circle|rect|ellipse)\b([^>]*?)\/>/g,(m,tag,at)=>{
    const d=(at.match(/\bd="([^"]*)"/)||[])[1]||'';
    const cerrada=tag!=='path'||/[zZ]\s*$/.test(d)||(ICO_RELLENO_ABIERTO[k]||[]).includes(i);
    if(cerrada&&!/\bfill=/.test(at)) fill+='<'+tag+at+'/>';
    line+='<'+tag+' pathLength="1"'+at+'/>'; i++; return m;
  });
  if(!line) return '<svg class="ico'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+src+'</svg>';
  return '<svg class="ico'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true"><g class="ico-fill">'+fill+'</g><g class="ico-line">'+line+'</g></svg>';
};

function grupoDe(k){
  if(k==='resumen') return 'inicio';
  if(/^q\d$/.test(k)) return 'libro';
  if(/^c\d$/.test(k)) return 'compras';
  if(k==='cal') return 'cal';
  return 'mas';
}
const ultimoGrupo={};
/* La quincena (o semana) que corresponde a hoy; si se está mirando otro mes, la primera. */
function qDeHoy(){
  if(cur&&cur===currentMonthId()){ const q=qDeDia(new Date().getDate()); if(QS.includes(q)) return q; }
  return QS[0];
}
function irAGrupo(g){
  if(g==='inicio') tab='resumen';
  else if(g==='libro') tab=(ultimoGrupo.libro&&QS.includes(ultimoGrupo.libro))?ultimoGrupo.libro:qDeHoy();
  else if(g==='compras'){ const u=ultimoGrupo.compras; tab=(u&&QS.includes('q'+u.slice(1)))?u:'c'+qDeHoy().slice(1); }
  else if(g==='cal') tab='cal';
  showTab(); window.scrollTo(0,0);
}
function renderBottomNav(){
  const nav=document.getElementById('bottomNav'); if(!nav) return;
  nav.replaceChildren();
  [['inicio','Resumen'],['libro','Libro'],['compras','Compras'],['cal','Calendario'],['mas','Más']].forEach(([g,t])=>{
    const b=el('button'); b.type='button'; b.dataset.g=g; b.innerHTML='<span class="bub">'+icono(g)+'</span><span>'+t+'</span>';
    b.addEventListener('click',()=>{ if(g==='mas') abrirMas(); else irAGrupo(g); });
    nav.append(b);
  });
  marcarNav();
}
/* Marca la sección activa en la barra de abajo y decide qué pestañas pequeñas se ven arriba */
function marcarNav(){
  const g=grupoDe(tab);
  document.body.dataset.grupo=g;
  document.body.classList.toggle('subtabs',(g==='libro'||g==='compras')&&QS.length>1);
  if(g==='libro'||g==='compras') ultimoGrupo[g]=tab;
  const nav=document.getElementById('bottomNav'); if(!nav) return;
  nav.querySelectorAll('button').forEach(b=>{ if(b.dataset.g===g) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
}
function abrirMas(){
  const body=el('div'); body.className='masList';
  const item=(ic,titulo,desc,fn,clave)=>{
    const b=el('button','btn masItem'); b.type='button';
    b.innerHTML='<span class="bub">'+icono(ic)+'</span><span><b>'+titulo+'</b><small>'+desc+'</small></span>';
    if(clave&&!puedeUsar(clave)) b.querySelector('b').append(' 🔒');      /* versión completa */
    b.addEventListener('click',()=>{ closeModal(); fn(); window.scrollTo(0,0); });
    body.append(b);
  };
  item('anio','Año','Resumen del año, evolución y reporte en PDF',()=>{ tab='anio'; showTab(); },'anio');
  item('comp','Comparativas','Compara meses, trimestres, semestres o años',()=>{ tab='comp'; showTab(); },'comp');
  item('precios','Evolución de precios','Qué subió y qué bajó: súper, alquiler y lo que cargues en egresos',()=>{ tab='precios'; showTab(); },'precios');
  item('metas','Metas y deudas','Metas de ahorro y calculadora de deudas',()=>{ tab='plan'; showTab(); },'plan');
  item('idea','Asistentes','Fondo de emergencia, sobres, simulador, gastos compartidos, suscripciones y más',()=>{ tab='kit'; showTab(); },'kit');
  item('tarjeta','Tarjeta y fondos','Tarjeta de crédito, retiro de efectivo por banco y fondo de emergencia',()=>{ tab='extra'; showTab(); },'extra');
  item('video','Videos de ayuda','Aprende la app en '+nVideos()+' videos cortos, con voz y subtítulos',abrirVideos);
  item('herr','Herramientas','Buscador, ahorro en dólares, comercios, calculadoras, importación y respaldo',()=>{ tab='herr'; showTab(); });
  item('tuerca','Opciones','Tu hogar, cifrado, sesión, apariencia, sonido, moneda y modalidad de cobro',()=>{ tab='opc'; showTab(); });
  modal('Más',body,[{label:'Cerrar'}]);
}

/* ---------- Botón flotante: compra rápida (egreso variable) y carga de comprobantes ---------- */
function qDeDia(dia){
  if(periodo==='mensual') return 'q1';
  if(periodo==='quincenal') return dia<=15?'q1':'q2';
  return dia<=7?'q1':(dia<=14?'q2':(dia<=21?'q3':'q4'));
}
function hoyISO(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function compraRapida(){
  if(!cur||!months[cur]) return;
  const f=el('div','rapForm');
  const lab=(t,c)=>{ const l=el('label'); l.append(t,c); return l; };
  /* Comprobante: foto con la cámara, o archivo (imagen o PDF) del teléfono. Se lee en el teléfono, sin internet */
  const cam=el('button','btn'); cam.type='button'; cam.textContent='📷 Tomar foto';
  const arch=el('button','btn'); arch.type='button'; arch.textContent='📎 Elegir archivo (foto o PDF)';
  const fiCam=el('input'); fiCam.type='file'; fiCam.accept='image/*'; fiCam.setAttribute('capture','environment'); fiCam.hidden=true;
  const fiArch=el('input'); fiArch.type='file'; fiArch.accept='image/*,application/pdf,.pdf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.heic,.heif'; fiArch.hidden=true;
  const estado=el('p','small'); estado.setAttribute('role','status'); estado.style.margin='0';
  cam.addEventListener('click',()=>fiCam.click());
  arch.addEventListener('click',()=>fiArch.click());
  const botonesComp=el('div'); botonesComp.style.cssText='display:flex; gap:8px; flex-wrap:wrap';
  botonesComp.append(cam,arch);
  const verTxt=el('details','small'); verTxt.hidden=true; const vtS=el('summary'); vtS.textContent='Ver lo que leí del comprobante'; const vtP=el('pre'); vtP.style.cssText='white-space:pre-wrap; margin:4px 0 0; max-height:140px; overflow:auto; font-size:12px'; verTxt.append(vtS,vtP);
  f.append(botonesComp,fiCam,fiArch,estado,verTxt);
  const iN=el('input','txt'); iN.type='text'; iN.placeholder='Ej.: Verdulería'; iN.maxLength=60; iN.autocomplete='off'; iN.setAttribute('aria-label','Concepto');
  const iM=el('input','txt num'); iM.type='text'; iM.inputMode='decimal'; iM.placeholder='Monto'; iM.autocomplete='off'; iM.setAttribute('aria-label','Monto'); iM.addEventListener('input',()=>iM.classList.remove('hpSug'));
  const iF=el('input','txt'); iF.type='date'; iF.setAttribute('aria-label','Fecha');
  iF.value=(cur===currentMonthId())?hoyISO():cur+'-01';
  const sC=catSelect('',()=>{});
  /* Sugerencias de comercios ya recordados: aparecen solo mientras escribes (máximo 6, los más usados primero) y se cierran al elegir uno */
  const sug=el('div'); sug.hidden=true; sug.style.cssText='display:flex; flex-direction:column; gap:4px; margin:2px 0 6px';
  const pintaSug=()=>{
    sug.replaceChildren(); const q=normComercio(iN.value); if(!q){ sug.hidden=true; return; }
    const m=(extras.comercios||[]).filter(c=>c.k&&c.k.includes(q)&&c.k!==q).sort((x,y)=>(y.veces||1)-(x.veces||1)).slice(0,6);
    if(!m.length){ sug.hidden=true; return; }
    m.forEach(c=>{
      const b=el('button','btn'); b.type='button'; b.textContent=c.n; b.style.cssText='text-align:left; justify-content:flex-start';
      b.addEventListener('mousedown',e=>e.preventDefault());
      b.addEventListener('click',()=>{ iN.value=c.n; sug.hidden=true; const k=aplicarConocido(); if(k&&k.cat) estado.textContent='Ya conozco "'+k.n+'": categoría '+k.cat+'.'; iM.focus(); });
      sug.append(b);
    });
    sug.hidden=false;
  };
  iN.addEventListener('input',pintaSug);
  iN.addEventListener('blur',()=>setTimeout(()=>{ sug.hidden=true; },200));
  f.append(lab('Concepto',iN),sug,lab('Monto',iM),lab('Fecha',iF),lab('Categoría',sC));
  let sQ=null;
  const qDeFecha=()=>{ const d=Number((iF.value||'').slice(8,10)); const m=(iF.value||'').slice(0,7); return (months[m]&&d)?qDeDia(d):qDeDia(Number(hoyISO().slice(8,10))); };
  if(QS.length>1){
    sQ=el('select'); sQ.setAttribute('aria-label','Período');
    QS.forEach(q=>{ const o=el('option'); o.value=q; o.textContent=qname(q); sQ.append(o); });
    sQ.value=QS.includes(qDeFecha())?qDeFecha():QS[0];
    f.append(lab('Va en',sQ));
    iF.addEventListener('change',()=>{ const q=qDeFecha(); if(QS.includes(q)) sQ.value=q; });
  }
  const rec=el('label'); rec.style.cssText='display:flex; gap:8px; align-items:center; font-weight:400';
  const cR=el('input'); cR.type='checkbox'; cR.checked=true; cR.style.cssText='width:20px; height:20px; flex:none';
  rec.append(cR,'Recordar este comercio y su categoría'); f.append(rec);
  const hint=el('p','small'); hint.textContent='Se guarda como egreso variable ya pagado.'; f.append(hint);
  const iNota=el('textarea','txt'); iNota.rows=2; iNota.maxLength=200; iNota.placeholder='Ej.: pan, leche y frutas'; iNota.setAttribute('aria-label','Nota: qué compraste'); iNota.style.cssText='width:100%; box-sizing:border-box; font:inherit; resize:vertical';
  f.append(lab('Nota (qué compraste)',iNota));
  const aplicarConocido=()=>{
    const c=comercioPorNombre(extras.comercios,iN.value);
    if(c&&c.cat&&!sC.value){ sC.value=c.cat; return c; }
    return c;
  };
  iN.addEventListener('input',()=>{ const c=aplicarConocido(); if(c&&c.cat) estado.textContent='Ya conozco "'+c.n+'": categoría '+c.cat+'.'; });
  iN.addEventListener('change',()=>{ const c=aplicarConocido(); if(c&&c.cat) estado.textContent='Ya conozco "'+c.n+'": categoría '+c.cat+'.'; });
  let opLeida='';
  const leerArchivo=async(fi)=>{
    const file=fi.files&&fi.files[0]; if(!file) return;
    cam.disabled=true; arch.disabled=true; verTxt.hidden=true;
    estado.textContent='Leyendo el comprobante en tu teléfono… (la primera vez puede tardar un poco)';
    try{
      /* 1) El QR de la factura (foto o PDF): monto y fecha exactos */
      estado.textContent='Buscando el QR de la factura…';
      const qr=(typeof hpQRArchivo==='function')?await hpQRArchivo(file):null;
      iM.classList.remove('hpSug');
      if(qr){
        iM.value=fmtPlano(qr.m);
        if(qr.fecha){ iF.value=qr.fecha; iF.dispatchEvent(new Event('change')); }
        opLeida='QR'+qr.cuit+qr.nro;
        const base='Leí el QR de la factura: '+cf.format(qr.m)+(qr.fecha?' del '+qr.fecha.split('-').reverse().join('/'):'')+' (monto y fecha exactos). ';
        let dup=comprobanteYaCargado(extras,opLeida)?' ⚠ Esta factura parece ya cargada antes.':'';
        if(!iN.value.trim()){
          estado.textContent=base+'Busco el nombre del comercio…';
          try{ const t2=await leerTicketArchivo(file,m=>{ estado.textContent=base+m; }); const r2=parseComprobante(t2); vtP.textContent=String(t2||'').trim(); verTxt.hidden=!vtP.textContent; if(r2.destino&&!iN.value.trim()) iN.value=capIni(r2.destino); }catch(e){}
          if(!iN.value.trim()) iN.value='Factura '+qr.nro;
        }
        const c=aplicarConocido(); estado.textContent=base+(c&&c.cat?'Ya conozco este comercio: categoría '+c.cat+'.':'Revisa el nombre y elige la categoría.')+dup;
        cam.disabled=false; arch.disabled=false; fi.value=''; return;
      }
      /* 2) Sin QR: se lee el texto, pero el monto queda como «sugerido» */
      const txt=await leerTicketArchivo(file,m=>{ estado.textContent=m; });
      const r=parseComprobante(txt);
      vtP.textContent=String(txt||'').trim(); verTxt.hidden=!vtP.textContent;
      const partes=[];
      if(r.monto!=null){ iM.value=fmtPlano(r.monto); partes.push(cf.format(r.monto)); iM.classList.add('hpSug'); }
      if(r.destino){ iN.value=capIni(r.destino); partes.push(r.destino); }
      if(r.fecha){ iF.value=r.fecha; iF.dispatchEvent(new Event('change')); partes.push(r.fecha.split('-').reverse().join('/')); }
      opLeida=r.op||'';
      if(!partes.length){ estado.textContent='No encontré el QR ni datos claros. Prueba con una foto de frente donde se vea el QR, un PDF, o completa a mano.'; }
      else {
        let m='No encontré el QR, así que leí el texto (puede tener errores): '+partes.join(' · ')+'. '+(r.monto!=null?'Compara el monto con el ticket antes de guardar. ':'Revisa y confirma. ');
        const c=r.destino?aplicarConocido():null;
        if(c&&c.cat) m+=' Ya conozco este comercio: categoría '+c.cat+'.';
        else if(r.destino) m+=' Elige la categoría y la app la recordará para la próxima.';
        if(r.op&&comprobanteYaCargado(extras,r.op)) m+=' ⚠ Este comprobante parece ya cargado antes (misma operación).';
        estado.textContent=m;
      }
    }catch(e){
      const heic=/hei[cf]/i.test((file.type||'')+' '+(file.name||''));
      estado.textContent=heic?'Ese formato de foto (HEIC) no lo puedo leer. Guárdala como JPG o haz una captura de pantalla.':'No se pudo leer el archivo ('+(e&&e.message?e.message:'error')+'). Revisa tu conexión la primera vez o completa a mano.';
    }
    cam.disabled=false; arch.disabled=false; fi.value='';
  };
  fiCam.addEventListener('change',()=>leerArchivo(fiCam));
  fiArch.addEventListener('change',()=>leerArchivo(fiArch));
  modal('Compra rápida',f,[
    {label:'Cancelar'},
    {label:'Guardar',cls:'primary',onClick:()=>{
      const m=parseMoney(iM.value);
      if(m==null||Number.isNaN(m)||m<=0){ toast('Escribe un monto válido'); iM.focus(); return false; }
      const fecha=/^\d{4}-\d{2}-\d{2}$/.test(iF.value)?iF.value:'';
      const mId=(fecha&&months[fecha.slice(0,7)])?fecha.slice(0,7):cur;
      const fueraDeMes=fecha&&mId!==fecha.slice(0,7);
      const q=(sQ&&mId===cur)?sQ.value:(QS.includes(qDeDia(Number(fecha.slice(8,10))||1))?qDeDia(Number(fecha.slice(8,10))||1):QS[0]);
      const arr=months[mId][q].anticipados;
      let row=arr.find(r=>isBlank(r,'anticipados'));
      if(!row){ row=blank('anticipados'); arr.push(row); }
      row.n=capIni(iN.value.trim())||'Compra rápida'; row.m=m; row.cat=normCat(sC.value); row.pagado=true;
      { const nt=iNota.value.trim().slice(0,200); if(nt) row.nota=nt; else delete row.nota; }
      padSec(months[mId][q],'anticipados');
      if(mId===cur) renderList(q,'anticipados');
      refreshComputed(); markDirty(mId);
      if(cR.checked && iN.value.trim() && row.cat){ comercioAprender(extras,iN.value,row.cat); }
      if(opLeida){ comprobanteAnotar(extras,opLeida,fecha); }
      if((cR.checked&&iN.value.trim()&&row.cat)||opLeida) saveExtras();
      { const tope=num(extras.presupuesto&&extras.presupuesto[row.cat]); let paso=false;
        if(tope>0&&months[mId]){ const g=num(gastoPorCategoria(months[mId])[row.cat]); paso=g>tope&&(g-num(row.m))<=tope; }
        sonar(paso?'aviso':'guardar'); }
      toast('Guardado en '+monthLabel(mId)+' · '+qname(q)+': '+row.n+(fueraDeMes?' (ese mes no existe en tu libro, quedó en el mes abierto)':''));
    }}
  ]);
  setTimeout(()=>iN.focus(),50);
}
(function(){ const b=document.getElementById('fabRapido'); if(b) b.addEventListener('click',compraRapida); const t=document.getElementById('topAgregar'); if(t) t.addEventListener('click',compraRapida); })();
/* v2.30.3 Atajos en escritorio: N = compra rápida; 1 a 4 = Resumen, Libro, Compras, Calendario. No actúan si estás escribiendo o hay una ventana abierta. */
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
  const t=e.target; if(t&&(/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)||t.isContentEditable)) return;
  if(document.body.classList.contains('modalOpen')) return;
  const sb=document.getElementById('sidebar'); if(!sb||sb.hidden||!cur) return;
  const k=e.key.toLowerCase();
  if(k==='n'){ e.preventDefault(); compraRapida(); return; }
  if(k>='1'&&k<='4'){ const its=sb.querySelectorAll('.sbIt'); const b=its[Number(k)-1]; if(b){ e.preventDefault(); b.click(); } }
});

/* ---------- Tirar para actualizar (app de Android y app instalada): deslizar hacia abajo desde arriba recarga la app ---------- */
(function(){
  const NECESARIO=80;
  let y0=null, dy=0, ind=null, ocupado=false;
  const permitido=()=>{
    try{ if(typeof lkNativo==='function'&&lkNativo()) return true; }catch(e){}
    try{ return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true; }catch(e){ return false; }
  };
  const indicador=()=>{
    if(ind) return ind;
    ind=document.createElement('div'); ind.setAttribute('aria-hidden','true');
    ind.style.cssText='position:fixed; left:50%; top:0; width:44px; height:44px; margin-left:-22px; border-radius:50%; background:var(--chrome,#1f3a5f); color:#fff; display:flex; align-items:center; justify-content:center; font-size:22px; z-index:9999; box-shadow:0 4px 14px rgba(0,0,0,.35); transform:translateY(-60px); transition:none; pointer-events:none';
    ind.textContent='↻'; document.body.append(ind); return ind;
  };
  const oculta=()=>{ if(!ind) return; ind.style.transition='transform .2s'; ind.style.transform='translateY(-60px)'; };
  document.addEventListener('touchstart',e=>{
    y0=null; dy=0;
    if(ocupado||!permitido()||e.touches.length!==1) return;
    if((window.scrollY||document.documentElement.scrollTop||0)>0) return;
    if(document.body.classList.contains('modalOpen')) return;
    const t=e.target; if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"],#modal-root,.overlay')) return;
    y0=e.touches[0].clientY;
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(y0==null) return;
    if((window.scrollY||document.documentElement.scrollTop||0)>0){ y0=null; oculta(); return; }
    dy=e.touches[0].clientY-y0;
    if(dy<=8){ oculta(); return; }
    const i=indicador(); const k=Math.min(dy,110)*0.7;
    i.style.transition='none'; i.style.transform='translateY('+(k-50)+'px) rotate('+Math.round(dy*3)+'deg)'; i.style.opacity=String(Math.min(1,dy/NECESARIO));
  },{passive:true});
  document.addEventListener('touchend',()=>{
    if(y0==null) return;
    const listo=dy>=NECESARIO; y0=null;
    if(!listo){ oculta(); dy=0; return; }
    dy=0;
    const pendiente=(typeof dirty!=='undefined'&&dirty&&dirty.size)||(typeof extrasSaving!=='undefined'&&extrasSaving);
    if(pendiente){ oculta(); try{ toast('Guardando tus cambios… intenta de nuevo en unos segundos'); }catch(e){} return; }
    ocupado=true; const i=indicador(); i.style.transition='transform .2s'; i.style.transform='translateY(14px)';
    try{ toast('Actualizando…'); }catch(e){}
    setTimeout(()=>{ location.reload(); },250);
  },{passive:true});
  document.addEventListener('touchcancel',()=>{ y0=null; dy=0; oculta(); },{passive:true});
})();

/* Recordatorio de gastos compartidos: se vuelve a programar cada vez que se abre la app (solo app de Android y si está activado) */
setTimeout(()=>{ try{ if(typeof lkNativo==='function'&&lkNativo()&&localStorage.getItem('lfh.cpAviso')==='1'&&typeof cpAvisoProgramar==='function') cpAvisoProgramar(); }catch(e){} },8000);
