'use strict';
/* Asistentes (parte 2): la página «Asistentes» con 7 herramientas (deudas, metas y sobres viven en «Metas y deudas» y «Presupuesto por categoría»). Todo se calcula en el teléfono con lo que ya cargaste.
   Solo se guarda lo mínimo, dentro del documento de extras del hogar (cifrado como el resto): gastos compartidos, fondo de emergencia
   y desde cuándo ahorras para cada meta. Usa asistentes-calculo.js y las globales de la app. Va después de asistentes-calculo.js. */
Object.assign(ICONOS,{
  kFondo:'<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  kSimula:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  kCompartir:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c3 .2 5 2.2 5 5.2"/>',
  kSubs:'<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>',
  kReporte:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 17v-3M12 17v-5M15 17v-2"/>',
  kAlerta:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  kFuturo:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'
});

/* ---------- Ayudas de pantalla ---------- */
const kitSt={};   /* lo que escribes en cada asistente mientras la app está abierta (no se guarda) */
const kitNum1=x=>(Math.round(x*10)/10).toString().replace('.',',');
function kitSec(v,hint,primera){
  const c=el('section','card'); c.style.marginTop=primera?'0':'16px';
  if(hint){ const p=el('p','hint'); p.textContent=hint; c.append(p); }
  v.append(c); return c;
}
function kitP(c,t,cls){ const p=el('p',cls||'small'); p.style.margin='6px 4px'; p.textContent=t; c.append(p); return p; }
function kitBig(c,t,cls){ const d=el('div','kitBig'+(cls?' '+cls:'')); d.textContent=t; c.append(d); return d; }
function kitBarra(pct,cls){
  const bar=el('div','bar'); bar.style.cssText='grid-template-columns:1fr; margin:6px 0';
  const tk=el('div','track'), f=el('div','fill '+(cls||'i')); f.style.width=Math.min(100,Math.max(0,pct*100))+'%'; tk.append(f); bar.append(tk); return bar;
}
function kitMonto(label,get,set,live,done,ph){ return lbl(label,moneyInput(get,set,live||(()=>{}),done||(()=>{}),ph||label)); }
function kitSelect(opts,val,onCh,aria){
  const s=el('select','txt'); s.setAttribute('aria-label',aria||'Elegir'); s.style.cssText='width:100%; max-width:100%';
  opts.forEach(([k,t])=>{ const o=el('option'); o.value=k; o.textContent=t; if(String(k)===String(val)) o.selected=true; s.append(o); });
  s.addEventListener('change',()=>onCh(s.value)); return s;
}
function kitIrA(t){ tab=t; showTab(); window.scrollTo(0,0); }
async function kitCompartirTexto(texto,titulo){
  if(navigator.share){ try{ await navigator.share({title:titulo,text:texto}); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(texto); toast('Copiado: pégalo en WhatsApp, correo o notas'); }catch(e){ toast('No se pudo compartir ni copiar'); }
}
const kitMes=()=>currentMonthId();

/* ---------- 1) Fondo de emergencia ---------- */
function kitFondo(v){
  const ids=Object.keys(months).filter(m=>!cur||m<=cur).sort();     /* solo hasta el mes abierto: lo que vino después no cuenta todavía */
  const aportes=ids.reduce((s,id)=>s+monthTotals(id).fondo,0);
  const prom=kitPromMeses(cur,6);
  const f3=ids.slice(-3).map(id=>monthTotals(id).fondo), aporteProm=f3.length?f3.reduce((a,b)=>a+b,0)/f3.length:0;
  const meta=()=>Math.min(24,Math.max(1,Math.round(num(extras.feMeses))||3));
  const c=kitSec(v,'Cuántos meses de gastos podrías cubrir con lo que tienes guardado para emergencias. Suma lo que anotas en «Fondo de emergencia» cada mes más lo que ya tenías ahorrado antes.',true);
  const out=el('div'); out.setAttribute('aria-live','polite');
  const pinta=()=>{
    out.replaceChildren();
    const guardado=num(extras.feBase)+aportes, r=feCalc(guardado,prom.egresos,meta());
    if(!r){ kitP(out,'Carga los egresos de uno o más meses y te digo cuántos meses cubres.'); return; }
    kitBig(out,kitNum1(r.meses)+(kitNum1(r.meses)==='1'?' mes cubierto':' meses cubiertos'),r.nivel==='ok'?'pos':(r.nivel==='bajo'?'neg':''));
    out.append(kitBarra(r.pct,r.nivel==='ok'?'i':(r.nivel==='bajo'?'b':'w')));
    kitP(out,'Tienes '+cf.format(guardado)+' guardados y gastas cerca de '+cf.format(prom.egresos)+' por mes (promedio de '+prom.n+(prom.n===1?' mes':' meses')+').');
    if(r.nivel==='ok') kitP(out,'🎉 Llegaste a tu meta de '+r.metaMeses+' meses. Cuida este fondo para emergencias de verdad.','small pos');
    else {
      kitP(out,(r.nivel==='bajo'?'Todavía no cubres ni un mes. Un buen primer objetivo es juntar 1 mes de gastos ('+cf.format(prom.egresos)+').':'Vas bien: ya cubres más de un mes.')+' Para tu meta de '+r.metaMeses+' meses necesitas '+cf.format(r.objetivo)+' y te faltan '+cf.format(r.falta)+'.');
      if(aporteProm>0){ const k=Math.ceil(r.falta/aporteProm); kitP(out,'Al ritmo de tus últimos meses ('+cf.format(aporteProm)+' por mes) llegas en '+k+(k===1?' mes':' meses')+' ('+monthLabel(addMonthsId(cur||kitMes(),k))+').'); }
      else kitP(out,'Si apartas '+cf.format(r.falta/12)+' por mes, llegas en 12 meses. Anótalo en «Fondo de emergencia» del Libro.');
    }
  };
  const g=el('div','planGrid');
  g.append(kitMonto('Ya tenía guardado antes (opcional)',()=>extras.feBase,x=>{ extras.feBase=x>0?x:null; },pinta,()=>{ saveExtras(); pinta(); },'Monto'));
  g.append(lbl('Meta de meses cubiertos',kitSelect([3,4,6,9,12].map(n=>[n,n+' meses']),meta(),x=>{ extras.feMeses=Number(x); saveExtras(); pinta(); },'Meta en meses')));
  c.append(g,out); pinta();
  kitP(c,'Lo ideal para empezar es entre 3 y 6 meses de gastos. Si tus ingresos cambian mucho, apunta a más.','hint');
}

/* ---------- 2) Simulador «¿y si…?» ---------- */
function kitSimula(v){
  const c=kitSec(v,'Prueba cambios sin tocar tus datos: ¿qué pasaría si gastas menos en algo o ganas un extra? Usa el promedio de tus últimos meses.',true);
  if(!cur||!months[cur]){ kitP(c,'Abre un mes para simular.'); return; }
  const pm=kitPromMeses(cur,3), pc=kitPromCats(cur,3), prom=pc.n?pc.prom:kitCatMes(cur);
  const cats=Object.entries(prom).filter(([k,x])=>x>0&&k!=='Sin categoría').sort((a,b)=>b[1]-a[1]).slice(0,12);
  if(!cats.length){ kitP(c,'Todavía no hay gastos con categoría para simular. Anota egresos con su categoría y vuelve.'); return; }
  const st=kitSt.sim||(kitSt.sim={aj:[{cat:cats[0][0],pct:-10},{cat:'',pct:0},{cat:'',pct:0}],extra:null});
  kitP(c,'Base: promedio de '+pm.n+(pm.n===1?' mes':' meses')+'. Hoy te sobran en promedio '+cf.format(pm.balance)+' por mes.');
  const out=el('div'); out.setAttribute('aria-live','polite');
  const pinta=()=>{
    out.replaceChildren();
    const r=simulaAhorro(pm.balance,prom,st.aj,st.extra);
    if(!r.det.length&&!(num(st.extra)!==0)){ kitP(out,'Elige una categoría y mueve el control para ver el efecto.'); return; }
    kitBig(out,'Te sobrarían '+cf.format(r.despues)+' por mes',r.difMes>=0?'pos':'neg');
    kitP(out,(r.difMes>=0?'▲ ':'▼ ')+cf.format(Math.abs(r.difMes))+' '+(r.difMes>=0?'más':'menos')+' cada mes · '+(r.difAnio>=0?'+':'−')+cf.format(Math.abs(r.difAnio))+' en 12 meses.','small '+(r.difMes>=0?'pos':'neg'));
    r.det.forEach(d=>kitP(out,'· '+d.cat+': gastas '+Math.abs(d.pct)+' % '+(d.pct<0?'menos':'más')+' ('+(d.efecto>=0?'+':'−')+cf.format(Math.abs(d.efecto))+' por mes)'));
  };
  st.aj.forEach((a,i)=>{
    const it=el('div','planItem');
    const val=el('span','small'); val.style.cssText='display:block; margin-top:6px; font-weight:700';
    const rotulo=()=>{ val.textContent=a.pct===0?'Sin cambio':'Gastas '+Math.abs(a.pct)+' % '+(a.pct<0?'menos':'más'); };
    const sel=kitSelect([['','— Elige un gasto —']].concat(cats.map(([k,x])=>[k,k+' (promedio '+cf.format(x)+')'])),a.cat,x=>{ a.cat=x; pinta(); },'Gasto a cambiar '+(i+1));
    const rg=el('input'); rg.type='range'; rg.min='-50'; rg.max='50'; rg.step='5'; rg.value=String(a.pct); rg.setAttribute('aria-label','Cambio del gasto en porcentaje'); rg.style.width='100%';
    rg.addEventListener('input',()=>{ a.pct=Number(rg.value); rotulo(); pinta(); });
    rotulo(); it.append(lbl('Gasto '+(i+1),sel),rg,val); c.append(it);
  });
  const g=el('div','planGrid'); g.append(kitMonto('Ingreso extra por mes (opcional)',()=>st.extra,x=>{ st.extra=x; },pinta,pinta,'Monto'));
  c.append(g,out); pinta();
  kitP(c,'Es una proyección con tus promedios: no cambia nada en tu libro.','hint');
}

/* ---------- 5) Gastos compartidos ---------- */

/* Resumen por persona como imagen(es) para mandar por WhatsApp: qué le toca de cada gasto compartido, menos lo que ya pagó. */
function cpResumenLineas(persona,P,gastos,pagos,desde,hasta){
  const ids=P.map(x=>x.id), en=r=>(!desde||(r.f||'')>=desde)&&(!hasta||(r.f||'')<=hasta);
  const items=[]; let total=0;
  (gastos||[]).filter(en).forEach(g=>{
    const pp=(g.partes&&typeof g.partes==='object'&&Object.keys(g.partes).length)?g.partes:null;
    if(pp){ const pm=num(pp[persona]); if(!(pm>0)||g.quien===persona) return; items.push({f:g.f,n:g.n,m:pm}); total+=pm; return; }
    const ent=((g.entre&&g.entre.length)?g.entre:ids).filter(i=>ids.includes(i));
    if(!ent.includes(persona)||g.quien===persona||!ent.length) return;
    const parte=Math.round(num(g.m)/ent.length*100)/100;
    items.push({f:g.f,n:g.n+(ent.length>1?' (÷'+ent.length+')':''),m:parte}); total+=parte;
  });
  (pagos||[]).filter(en).forEach(x=>{
    if(x.de===persona){ items.push({f:x.f,n:'Pago recibido',m:-num(x.m)}); total-=num(x.m); }
  });
  items.sort((a,b)=>(a.f||'')<(b.f||'')?-1:1);
  return {items,total:Math.round(total*100)/100};
}
async function cpResumenImagenes(nombre,lin,desde,hasta){
  const W=1080, POR=11, pags=Math.max(1,Math.ceil(lin.items.length/POR)), blobs=[];
  const fd=f=>f?f.split('-').reverse().join('/'):'';
  for(let p=0;p<pags;p++){
    const fil=lin.items.slice(p*POR,(p+1)*POR), H=300+fil.length*80+(p===pags-1?190:60);
    const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
    g.fillStyle='#ffffff'; g.fillRect(0,0,W,H);
    g.fillStyle='#1f3a5f'; g.fillRect(0,0,W,150);
    g.fillStyle='#fff'; g.font='700 52px sans-serif'; g.textBaseline='alphabetic'; g.fillText('Resumen para '+nombre,50,75);
    g.font='400 32px sans-serif'; g.fillText((desde||hasta?('Del '+(fd(desde)||'…')+' al '+(fd(hasta)||'…')):'Todos los movimientos')+(pags>1?'  ·  hoja '+(p+1)+' de '+pags:''),50,122);
    g.fillStyle='#667085'; g.font='600 28px sans-serif'; g.fillText('Concepto',50,215); g.textAlign='right'; g.fillText('Te toca',W-50,215); g.textAlign='left';
    fil.forEach((r,i)=>{
      const y=250+i*80;
      g.fillStyle=i%2?'#f6f8fb':'#ffffff'; g.fillRect(30,y,W-60,80);
      g.fillStyle='#101828'; g.font='500 34px sans-serif';
      let t=r.n; while(g.measureText(t).width>640&&t.length>3) t=t.slice(0,-2); if(t!==r.n) t+='…';
      g.fillText(t,50,y+40); g.fillStyle='#667085'; g.font='400 26px sans-serif'; g.fillText(fd(r.f),50,y+70);
      g.fillStyle=r.m<0?'#1a7f4b':'#101828'; g.font='600 36px sans-serif'; g.textAlign='right'; g.fillText((r.m<0?'− ':'')+cf.format(Math.abs(r.m)),W-50,y+52); g.textAlign='left';
    });
    if(!lin.items.length){ g.fillStyle='#667085'; g.font='400 34px sans-serif'; g.fillText('No hay gastos para este período.',50,270); }
    if(p===pags-1){
      const y=250+fil.length*80+30;
      g.fillStyle='#1f3a5f'; g.fillRect(30,y,W-60,110);
      g.fillStyle='#fff'; g.font='700 38px sans-serif'; g.fillText(lin.total>0.005?'TOTAL A PAGAR':(lin.total<-0.005?'SALDO A TU FAVOR':'ESTÁS AL DÍA'),55,y+68);
      g.textAlign='right'; g.font='700 50px sans-serif'; g.fillText(cf.format(Math.abs(lin.total)),W-55,y+72); g.textAlign='left';
      g.fillStyle='#98a2b3'; g.font='400 24px sans-serif'; g.fillText('Finanzas del Hogar en Orden',50,y+160);
    }
    blobs.push(await new Promise(res=>c.toBlob(res,'image/png')));
  }
  return blobs;
}
/* ---------- Aviso del resumen: los días 14-15 y los dos últimos del mes se ofrece mandar el resumen de la quincena ---------- */
function cpAvisoPersonas(hoy){
  const per=cpPeriodoAviso(hoy); if(!per||extras.cpPersonas.length<2) return null;
  const P=extras.cpPersonas, out=[];
  P.forEach(p=>{ const lin=cpResumenLineas(p.id,P,extras.cpGastos,extras.cpPagos,per.desde,per.hasta); if(lin.total>0.005) out.push({p,lin}); });
  return out.length?{per,out}:null;
}
/* Recordatorio en el teléfono (solo app de Android): notificación local el día 15 y el último día del mes a las 9:00 */
function cpAvisoPlugin(){ const PL=(window.Capacitor&&Capacitor.Plugins)||{}; return PL.LocalNotifications||null; }
function cpAvisoFechas(){
  const out=[], ahora=Date.now(), d0=new Date();
  for(let k=0;k<3;k++){ const y=d0.getFullYear(), mo=d0.getMonth()+k, ult=new Date(y,mo+1,0).getDate(); [15,ult].forEach(dia=>{ const f=new Date(y,mo,dia,9,0,0); if(f.getTime()>ahora) out.push(f); }); }
  return out.slice(0,4);
}
async function cpAvisoProgramar(){
  const L=cpAvisoPlugin(); if(!L) return false;
  const ids=[1,2,3,4].map(i=>({id:7100+i}));
  try{ await L.cancel({notifications:ids}); }catch(e){}
  await L.schedule({notifications:cpAvisoFechas().map((at,i)=>({id:7101+i,title:'Hogar en Orden',body:'Hoy toca mandar el resumen de gastos compartidos.',schedule:{at,allowWhileIdle:true}}))});
  return true;
}
async function cpAvisoActivar(){
  const L=cpAvisoPlugin(); if(!L){ toast('Para esto instala el APK nuevo de la app de Android'); return false; }
  try{
    let pm=await L.checkPermissions(); if(pm.display!=='granted') pm=await L.requestPermissions();
    if(pm.display!=='granted'){ toast('Permite las notificaciones de la app en los ajustes del teléfono'); return false; }
    await cpAvisoProgramar(); try{ localStorage.setItem('lfh.cpAviso','1'); }catch(e){}
    toast('Listo: te aviso el 15 y el último día del mes a las 9:00'); return true;
  }catch(e){ toast('No se pudo activar el aviso'); return false; }
}
async function cpAvisoQuitar(){
  const L=cpAvisoPlugin(); try{ if(L) await L.cancel({notifications:[1,2,3,4].map(i=>({id:7100+i}))}); }catch(e){}
  try{ localStorage.removeItem('lfh.cpAviso'); }catch(e){}
  toast('Aviso desactivado');
}
/* Carga sola, una vez por mes, los gastos compartidos que se repiten. Id fijo: si dos teléfonos lo hacen a la vez no se duplica. */
function cpGenerarRepetidos(){
  const mes=currentMonthId(); const ids=extras.cpPersonas.map(x=>x.id); let cambio=false;
  const dm=new Date(Number(mes.slice(0,4)),Number(mes.slice(5,7)),0).getDate();
  (extras.cpRepite||[]).forEach(t=>{
    if(t.generado&&t.generado>=mes) return;
    if(!ids.includes(t.quien)) return;
    const gid='r'+t.id+mes.replace('-','');
    t.generado=mes; cambio=true;
    if(extras.cpGastos.some(g=>g.id===gid)) return;
    if(extras.cpGastos.length>=300) extras.cpGastos.shift();
    extras.cpGastos.push({id:gid,f:mes+'-'+String(Math.min(t.dia,dm)).padStart(2,'0'),n:t.n,quien:t.quien,m:t.m,entre:(t.entre||[]).slice(),rid:t.id,...(t.partes?{partes:{...t.partes}}:{})});
  });
  if(cambio) saveExtras();
}
async function cpResumenCompartir(nombre,lin,desde,hasta){
  const blobs=await cpResumenImagenes(nombre,lin,desde,hasta);
  const arch=blobs.filter(Boolean).map((b,i)=>new File([b],'resumen-'+nombre.replace(/[^A-Za-z0-9]+/g,'-')+(blobs.length>1?'-'+(i+1):'')+'.png',{type:'image/png'}));
  if(!arch.length){ toast('No se pudo generar la imagen'); return; }
  /* App de Android (APK): menú de compartir nativo, con el archivo guardado un momento en la caché del teléfono */
  if(typeof lkNativo==='function'&&lkNativo()){
    try{
      const PL=(window.Capacitor&&Capacitor.Plugins)||{};
      if(PL.Filesystem&&PL.Share){
        const uris=[];
        for(const f of arch){
          const b64=await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result).split(',')[1]||''); r.onerror=()=>rej(r.error); r.readAsDataURL(f); });
          const w=await PL.Filesystem.writeFile({path:f.name,data:b64,directory:'CACHE'}); uris.push(w.uri);
        }
        await PL.Share.share({title:'Resumen para '+nombre,files:uris,dialogTitle:'Enviar resumen'}); return;
      }
    }catch(e){ if(e&&/cancel/i.test(String(e.message||e))) return; }
  }
  if(navigator.canShare&&navigator.canShare({files:arch})){ try{ await navigator.share({files:arch,title:'Resumen para '+nombre}); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
  arch.forEach(f=>downloadBlob(f,f.name)); toast('Imagen guardada en tus descargas: envíala por WhatsApp');
}
function kitCompartidos(v){
  if(extras.cpPersonas.length>=2) cpGenerarRepetidos();
  const P=extras.cpPersonas, nom=id=>{ const p=P.find(x=>x.id===id); return p?p.n:'(quitada)'; };
  const c=kitSec(v,'Para un viaje, la casa o una salida: anota quién pagó cada gasto y la app calcula quién le debe a quién para quedar a mano.',true);
  { const av=cpAvisoPersonas();
    if(av){
      const bx=el('div'); bx.style.cssText='margin:6px 0 12px; padding:12px; border:2px solid var(--accent,#f59e0b); border-radius:12px';
      const tt=el('b'); tt.textContent='🔔 Hoy toca mandar el resumen ('+av.per.etq+')'; bx.append(tt);
      av.out.forEach(x=>{
        const row=el('div'); row.style.cssText='display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:8px';
        const tx=el('span'); tx.style.flex='1 1 140px'; tx.textContent=x.p.n+' · '+cf.format(x.lin.total);
        const bt=el('button','btn primary'); bt.type='button'; bt.textContent='Crear resumen';
        bt.addEventListener('click',async()=>{ bt.disabled=true; try{ await cpResumenCompartir(x.p.n,x.lin,av.per.desde,av.per.hasta); }finally{ bt.disabled=false; } });
        row.append(tx,bt); bx.append(row);
      });
      c.append(bx);
    }
  }
  /* personas */
  const t0=el('p'); t0.style.cssText='margin:6px 4px; font-weight:700'; t0.textContent='Quiénes comparten'; c.append(t0);
  const chips=el('div','kitChips');
  P.forEach(p=>{
    const s=el('span','kitChip'); s.append(document.createTextNode(p.n));
    s.append(delBtn(()=>{
      if(extras.cpGastos.some(g=>g.quien===p.id||(g.entre||[]).includes(p.id))||extras.cpPagos.some(x=>x.de===p.id||x.a===p.id)){ toast('No se puede quitar: ya tiene gastos o pagos. Primero borra esos movimientos.'); return; }
      extras.cpPersonas=extras.cpPersonas.filter(x=>x!==p); saveExtras(); renderKit();
    }));
    chips.append(s);
  });
  c.append(chips);
  const nuevo=el('input','txt'); nuevo.type='text'; nuevo.maxLength=30; nuevo.placeholder='Nombre (ej: Ana)'; nuevo.setAttribute('aria-label','Nombre de la persona'); nuevo.autocomplete='off';
  const addP=el('button','btn'); addP.type='button'; addP.textContent='＋ Agregar persona';
  const agregarPersona=n=>{ if(extras.cpPersonas.length>=8){ toast('Máximo 8 personas'); return false; } const nid=shortId(uid()); extras.cpPersonas.push({id:nid,n:capIni(n).slice(0,30)}); if(kitSt.cp&&Array.isArray(kitSt.cp.entre)) kitSt.cp.entre.push(nid); return true; };
  addP.addEventListener('click',()=>{ const n=nuevo.value.trim(); if(!n){ toast('Escribe el nombre'); return; } if(agregarPersona(n)){ saveExtras(); renderKit(); } });
  const fp=el('div','notaAdd'); fp.style.cssText='display:flex; gap:8px; flex-wrap:wrap; margin-top:8px'; nuevo.style.flex='1 1 160px'; fp.append(nuevo,addP); c.append(fp);
  if(P.length<2){
    const q=el('button','btn primary'); q.type='button'; q.textContent='Usar «Yo» y «Mi pareja»'; q.style.marginTop='10px';
    q.addEventListener('click',()=>{ if(!P.length) agregarPersona('Yo'); while(extras.cpPersonas.length<2) agregarPersona('Mi pareja'); saveExtras(); renderKit(); });
    c.append(q); kitP(c,'Agrega al menos dos personas para empezar.'); return;
  }
  /* nuevo gasto */
  const c2=kitSec(v,null); const h2=el('h2'); h2.textContent='Anotar un gasto'; c2.append(h2);
  const st=kitSt.cp||(kitSt.cp={quien:'',n:'',m:null,f:'',entre:null});
  if(!P.some(x=>x.id===st.quien)) st.quien=P[0].id;
  if(!st.f) st.f=hoyISO();
  st.entre=(st.entre||P.map(x=>x.id)).filter(i=>P.some(x=>x.id===i)); if(!st.entre.length) st.entre=P.map(x=>x.id);
  const fi=el('input','txt'); fi.type='text'; fi.maxLength=60; fi.placeholder='Concepto (ej: Cena)'; fi.value=st.n; fi.setAttribute('aria-label','Concepto'); fi.autocomplete='off'; fi.addEventListener('input',()=>{ st.n=fi.value; });
  const fd=el('input','txt'); fd.type='date'; fd.value=st.f; fd.setAttribute('aria-label','Fecha'); fd.addEventListener('change',()=>{ st.f=fd.value; });
  const g=el('div','planGrid');
  g.append(lbl('Concepto',fi),kitMonto('Monto',()=>st.m,x=>{ st.m=x; }),lbl('Pagó',kitSelect(P.map(x=>[x.id,x.n]),st.quien,x=>{ st.quien=x; },'Quién pagó')),lbl('Fecha',fd));
  c2.append(g);
  const ent=el('div','kitChips'); ent.style.marginTop='8px';
  const e0=el('p','small'); e0.style.margin='8px 4px 0'; e0.textContent='Se reparte en partes iguales entre:'; c2.append(e0);
  P.forEach(p=>{
    const l=el('label','kitChk'); const ck=el('input'); ck.type='checkbox'; ck.checked=st.entre.includes(p.id);
    ck.addEventListener('change',()=>{ st.entre=ck.checked?[...new Set([...st.entre,p.id])]:st.entre.filter(i=>i!==p.id); });
    l.append(ck,document.createTextNode(' '+p.n)); ent.append(l);
  });
  c2.append(ent);
  /* montos distintos por persona */
  const ld=el('label','kitChk'); ld.style.cssText='display:flex; gap:8px; align-items:center; margin-top:10px'; const cd=el('input'); cd.type='checkbox'; cd.checked=!!st.dist; ld.append(cd,document.createTextNode('Cada persona pone un monto distinto (no partes iguales)')); c2.append(ld);
  const dbox=el('div'); dbox.style.marginTop='6px'; c2.append(dbox);
  st.partes=st.partes||{};
  const pintaDist=()=>{
    dbox.replaceChildren(); if(!st.dist) return;
    const suma=el('p','small'); suma.style.margin='4px';
    const act=()=>{ const s=P.filter(p=>st.entre.includes(p.id)).reduce((a,p)=>a+(st.partes[p.id]||0),0); suma.textContent='Suman '+cf.format(s)+(st.m>0?' de '+cf.format(st.m)+(s>st.m+0.005?' · ¡se pasan del total!':(s<st.m-0.005?' · lo que falte ('+cf.format(st.m-s)+') lo pone quien pagó':'')):''); };
    const g2=el('div','planGrid');
    P.filter(p=>st.entre.includes(p.id)).forEach(p=>{ g2.append(lbl('Le toca a '+p.n,moneyInput(()=>st.partes[p.id]||null,x=>{ st.partes[p.id]=x; },act,()=>{},p.n))); });
    const ig=el('button','btn'); ig.type='button'; ig.textContent='Rellenar en partes iguales'; ig.addEventListener('click',()=>{ const q=P.filter(p=>st.entre.includes(p.id)); if(!(st.m>0)||!q.length){ toast('Escribe primero el monto'); return; } q.forEach(p=>{ st.partes[p.id]=Math.round(st.m/q.length*100)/100; }); pintaDist(); });
    dbox.append(g2,suma,ig); act();
  };
  cd.addEventListener('change',()=>{ st.dist=cd.checked; pintaDist(); });
  ent.querySelectorAll('input').forEach(ck=>ck.addEventListener('change',()=>{ if(st.dist) pintaDist(); }));
  pintaDist();
  const lr=el('label','kitChk'); lr.style.cssText='display:flex; gap:8px; align-items:center; margin-top:10px'; const cr=el('input'); cr.type='checkbox'; cr.checked=!!st.rep; cr.addEventListener('change',()=>{ st.rep=cr.checked; }); lr.append(cr,document.createTextNode('Se repite todos los meses (el mismo día de la fecha elegida)')); c2.append(lr);
  const ab=el('button','btn primary'); ab.type='button'; ab.textContent='Agregar gasto'; ab.style.marginTop='10px';
  ab.addEventListener('click',()=>{
    if(!(st.m>0)){ toast('Escribe el monto'); return; }
    if(!st.entre.length){ toast('Elige entre quiénes se reparte'); return; }
    if(extras.cpGastos.length>=300){ toast('Llegaste al máximo de gastos: borra los viejos o empieza de nuevo'); return; }
    let partesG=null;
    if(st.dist){
      partesG={}; P.filter(p=>st.entre.includes(p.id)).forEach(p=>{ if(st.partes[p.id]>0) partesG[p.id]=st.partes[p.id]; });
      const sm=Object.values(partesG).reduce((a,b)=>a+b,0);
      if(!Object.keys(partesG).length){ toast('Escribe cuánto le toca a cada persona'); return; }
      if(sm>st.m+0.005){ toast('Las partes suman más que el monto total: revísalas'); return; }
    }
    const nombreG=capIni(st.n.trim())||'Gasto compartido', entreG=partesG?Object.keys(partesG):(P.length===st.entre.length?[]:st.entre.slice());
    if(st.rep){
      if((extras.cpRepite||[]).length>=20){ toast('Llegaste al máximo de gastos que se repiten (20)'); return; }
      const tp={id:shortId(uid()),n:nombreG,m:st.m,quien:st.quien,entre:entreG.slice(),dia:Number(st.f.slice(8,10))||1,generado:st.f.slice(0,7),...(partesG?{partes:{...partesG}}:{})};
      (extras.cpRepite=extras.cpRepite||[]).push(tp);
      extras.cpGastos.push({id:'r'+tp.id+tp.generado.replace('-',''),f:st.f,n:nombreG,quien:st.quien,m:st.m,entre:entreG,rid:tp.id,...(partesG?{partes:{...partesG}}:{})});
    } else extras.cpGastos.push({id:shortId(uid()),f:st.f,n:nombreG,quien:st.quien,m:st.m,entre:entreG,...(partesG?{partes:{...partesG}}:{})});
    st.n=''; st.m=null; st.rep=false; st.dist=false; st.partes={}; saveExtras(); toast('Gasto anotado'); renderKit();
  });
  c2.append(ab);
  /* quién le debe a quién */
  const c3=kitSec(v,null); const h3=el('h2'); h3.textContent='Cómo están las cuentas'; c3.append(h3);
  const r=cpSaldos(P,extras.cpGastos,extras.cpPagos);
  P.forEach(p=>{ const s=r.saldo[p.id]; kitP(c3,p.n+': '+(s>0.005?'le deben '+cf.format(s):(s<-0.005?'debe '+cf.format(-s):'está a mano')),s>0.005?'small pos':(s<-0.005?'small neg':'small')); });
  if(!r.mov.length){ kitP(c3,extras.cpGastos.length?'✓ Todo a mano: nadie le debe nada a nadie.':'Cuando anotes gastos, aquí verás quién le debe a quién.','small pos'); }
  r.mov.forEach(m=>{
    const row=el('div','planTop'); row.style.margin='8px 0';
    const tx=el('b'); tx.style.flex='1'; tx.textContent=nom(m.de)+' le paga '+cf.format(m.m)+' a '+nom(m.a);
    const pb=el('button','btn'); pb.type='button'; pb.textContent='Ya pagó';
    pb.addEventListener('click',()=>{
      const w=el('div'); const p0=el('p'); p0.textContent=nom(m.de)+' le paga '+cf.format(m.m)+' a '+nom(m.a)+'.'; w.append(p0);
      const lk=el('label','kitChk'); lk.style.cssText='display:flex; gap:8px; align-items:center'; const ck=el('input'); ck.type='checkbox'; ck.checked=!!(cur&&months[cur]);
      lk.append(ck,document.createTextNode('Anotarlo también como ingreso en mi libro')); w.append(lk);
      const nm=el('input','txt'); nm.type='text'; nm.maxLength=60; nm.value='Aporte '+nom(m.de); nm.setAttribute('aria-label','Nombre del ingreso'); nm.style.cssText='width:100%; box-sizing:border-box; margin-top:8px'; w.append(nm);
      const ayu=el('p','small'); ayu.textContent='Se agrega como ingreso variable en la quincena de hoy. Si ya lo anotaste a mano, desmarca la casilla.'; w.append(ayu);
      modal('Registrar pago',w,[{label:'Cancelar'},{label:'Registrar',cls:'primary',onClick:()=>{
        if(extras.cpPagos.length>=200) extras.cpPagos.shift();
        extras.cpPagos.push({id:shortId(uid()),f:hoyISO(),de:m.de,a:m.a,m:m.m});
        let extra='';
        if(ck.checked&&cur&&months[cur]){
          const hoyMes=currentMonthId(), mId=months[hoyMes]?hoyMes:cur;
          const dq=qDeDia(Number(hoyISO().slice(8,10))), q=(mId===hoyMes&&QS.includes(dq))?dq:QS[0];
          const arr=months[mId][q].ingresosVar; let row=arr.find(r=>isBlank(r,'ingresosVar')); if(!row){ row=blank('ingresosVar'); arr.push(row); }
          row.n=capIni(nm.value.trim())||('Aporte '+nom(m.de)); row.m=m.m; padSec(months[mId][q],'ingresosVar');
          if(mId===cur) renderList(q,'ingresosVar'); refreshComputed(); markDirty(mId);
          extra=' y anotado como ingreso en '+monthLabel(mId)+' · '+qname(q);
        }
        saveExtras(); toast('Pago registrado'+extra); renderKit();
      }}]);
    });
    row.append(tx,pb); c3.append(row);
  });
  const tools=el('div','tools');
  if(r.mov.length){ const sb=el('button','btn'); sb.type='button'; sb.textContent='Compartir resumen'; sb.addEventListener('click',()=>kitCompartirTexto('Gastos compartidos — Finanzas del Hogar en Orden\n'+r.mov.map(m=>nom(m.de)+' le paga '+cf.format(m.m)+' a '+nom(m.a)).join('\n'),'Gastos compartidos')); tools.append(sb); }
  c3.append(tools);
  /* gastos que se repiten cada mes */
  if((extras.cpRepite||[]).length){
    const cR=kitSec(v,null); const hR=el('h2'); hR.textContent='Se repiten cada mes'; cR.append(hR);
    kitP(cR,'Se cargan solos el día indicado. Cuando cambie un monto (por ejemplo el alquiler), corrígelo aquí: se actualiza el de este mes y los que vengan.');
    extras.cpRepite.forEach(t=>{
      const row=el('div','planTop'); row.style.cssText+='; border-top:1px solid var(--line); padding:8px 0; flex-wrap:wrap';
      const tx=el('div'); tx.style.flex='1 1 160px'; const a=el('b'); a.textContent=t.n; const b=el('span','small'); b.style.display='block';
      const ptxt=t.partes?Object.keys(t.partes).map(i=>nom(i)+' '+cf.format(t.partes[i])).join(' · '):'';
      b.textContent='día '+t.dia+' · pagó '+nom(t.quien)+' · '+(t.partes?'montos: '+ptxt:'entre '+((t.entre&&t.entre.length)?t.entre.map(nom).join(', '):'todos')); tx.append(a,b);
      const mi=moneyInput(()=>t.m,x=>{ if(x>0) t.m=x; },()=>{},()=>{
        const g=extras.cpGastos.find(y=>y.rid===t.id&&y.f.slice(0,7)===currentMonthId()); if(g) g.m=t.m;
        saveExtras(); toast('Monto actualizado'); renderKit();
      },'Monto'); mi.style.maxWidth='140px';
      let ctrl=mi;
      if(t.partes){
        ctrl=el('div'); ctrl.style.cssText='display:flex; gap:6px; flex-wrap:wrap; flex:1 1 100%';
        Object.keys(t.partes).forEach(i=>{
          const old={v:t.partes[i]};
          const inp=moneyInput(()=>t.partes[i],x=>{ if(x>0) t.partes[i]=x; },()=>{},()=>{
            t.m=Math.round((t.m-old.v+t.partes[i])*100)/100; old.v=t.partes[i];
            const g=extras.cpGastos.find(y=>y.rid===t.id&&y.f.slice(0,7)===currentMonthId()); if(g){ g.m=t.m; g.partes={...t.partes}; }
            saveExtras(); toast('Monto actualizado'); renderKit();
          },nom(i)); inp.style.maxWidth='130px'; inp.title='Le toca a '+nom(i);
          const w=el('label','small'); w.style.cssText='display:flex; flex-direction:column; gap:2px'; w.append(nom(i),inp); ctrl.append(w);
        });
      }
      row.append(tx,ctrl,delBtn(()=>{ extras.cpRepite=extras.cpRepite.filter(i=>i!==t); saveExtras(); toast('Ya no se repetirá'); renderKit(); }));
      cR.append(row);
    });
  }
  if(typeof lkNativo==='function'&&lkNativo()){
    const cv=kitSec(v,null); const lv=el('label','kitChk'); lv.style.cssText='display:flex; gap:8px; align-items:center'; const cc=el('input'); cc.type='checkbox';
    try{ cc.checked=localStorage.getItem('lfh.cpAviso')==='1'; }catch(e){}
    cc.addEventListener('change',async()=>{ if(cc.checked){ if(!(await cpAvisoActivar())) cc.checked=false; } else cpAvisoQuitar(); });
    lv.append(cc,document.createTextNode('Avisarme en el teléfono el día 15 y el último día del mes (a las 9:00)')); cv.append(lv);
  }
  /* resumen por persona (imagen para WhatsApp) */
  { const c5=kitSec(v,null); const h5=el('h2'); h5.textContent='Resumen para enviar (imagen)'; c5.append(h5);
    kitP(c5,'Elige a quién se lo mandas y el período: la app arma una o varias imágenes con lo que le toca de cada gasto, menos lo que ya pagó.');
    const rs=kitSt.cpRes||(kitSt.cpRes={p:'',d:'',h:''});
    if(typeof rs.p!=='string'||!rs.p||P.some(x=>x.id===rs.p)) rs.p=(P.find(x=>x.id===rs.p)||P.find(x=>x.id!==st.quien)||P[0]).n;
    if(!rs.d){ const hoy=hoyISO(); rs.d=hoy.slice(0,8)+'01'; rs.h=hoy; }
    const di=el('input','txt'); di.type='date'; di.value=rs.d; di.setAttribute('aria-label','Desde'); di.addEventListener('change',()=>{ rs.d=di.value; });
    const hi=el('input','txt'); hi.type='date'; hi.value=rs.h; hi.setAttribute('aria-label','Hasta'); hi.addEventListener('change',()=>{ rs.h=hi.value; });
    const pi=el('input','txt'); pi.type='text'; pi.maxLength=30; pi.value=rs.p; pi.placeholder='Escribe el nombre'; pi.autocomplete='off'; pi.setAttribute('aria-label','Para quién'); pi.setAttribute('list','cpResPers');
    const pdl=el('datalist'); pdl.id='cpResPers'; P.forEach(x=>{ const o=el('option'); o.value=x.n; pdl.append(o); }); pi.addEventListener('input',()=>{ rs.p=pi.value; });
    c5.append(pdl);
    const g5=el('div','planGrid'); g5.append(lbl('Para',pi),lbl('Desde',di),lbl('Hasta',hi)); c5.append(g5);
    const b5=el('button','btn primary'); b5.type='button'; b5.textContent='Crear imagen y compartir'; b5.style.marginTop='10px';
    b5.addEventListener('click',async()=>{ const q=String(rs.p||'').trim().toLowerCase(); const per=P.find(x=>x.n.trim().toLowerCase()===q); if(!per){ toast('No encuentro a «'+String(rs.p||'').trim()+'» entre las personas de arriba: escribe su nombre igual o agrégala primero'); return; } const lin=cpResumenLineas(per.id,P,extras.cpGastos,extras.cpPagos,rs.d,rs.h); b5.disabled=true; try{ await cpResumenCompartir(per.n,lin,rs.d,rs.h); }finally{ b5.disabled=false; } });
    c5.append(b5); }
  /* movimientos */
  if(extras.cpGastos.length||extras.cpPagos.length){
    const c4=kitSec(v,null); const h4=el('h2'); h4.textContent='Movimientos'; c4.append(h4);
    const todos=[...extras.cpGastos.map(g=>({t:'g',x:g})),...extras.cpPagos.map(p=>({t:'p',x:p}))].sort((a,b)=>(b.x.f||'')<(a.x.f||'')?-1:1).slice(0,40);
    todos.forEach(({t,x})=>{
      const row=el('div','planTop'); row.style.cssText+='; border-top:1px solid var(--line); padding:8px 0';
      const tx=el('div'); tx.style.flex='1'; const a=el('b'); const b=el('span','small'); b.style.display='block';
      const f=(x.f||'').split('-').reverse().join('/');
      if(t==='g'){ a.textContent=x.n+' · '+cf.format(x.m); b.textContent=f+' · pagó '+nom(x.quien)+' · '+((x.partes&&Object.keys(x.partes).length)?'montos distintos: '+Object.keys(x.partes).map(i=>nom(i)+' '+cf.format(x.partes[i])).join(' · '):'entre '+((x.entre&&x.entre.length)?x.entre.length:P.length)); }
      else { a.textContent='Pago: '+nom(x.de)+' → '+nom(x.a)+' · '+cf.format(x.m); b.textContent=f; }
      tx.append(a,b);
      const ed=el('button','btn'); ed.type='button'; ed.textContent='✎'; ed.title='Cambiar el monto'; ed.setAttribute('aria-label','Cambiar el monto');
      ed.addEventListener('click',()=>{
        if(t==='g'&&x.partes&&Object.keys(x.partes).length){
          const w=el('div'); const nuevo={...x.partes}; const sobra=Math.max(0,x.m-Object.values(x.partes).reduce((a,b)=>a+b,0));
          Object.keys(x.partes).forEach(i=>{ w.append(lbl('Le toca a '+nom(i),moneyInput(()=>nuevo[i],q=>{ nuevo[i]=q; },()=>{},()=>{},nom(i)))); });
          modal('Cambiar montos: '+x.n,w,[{label:'Cancelar'},{label:'Guardar',cls:'primary',onClick:()=>{
            if(Object.values(nuevo).some(v=>!(v>0))){ toast('Escribe un monto válido para cada persona'); return false; }
            x.partes=nuevo; x.m=Math.round((Object.values(nuevo).reduce((a,b)=>a+b,0)+sobra)*100)/100; saveExtras(); renderKit();
          }}]);
          return;
        }
        let nv=x.m; const w=el('div'); w.append(moneyInput(()=>nv,q=>{ nv=q; },()=>{},()=>{},'Monto')); modal('Cambiar monto: '+(x.n||'pago'),w,[{label:'Cancelar'},{label:'Guardar',cls:'primary',onClick:()=>{ if(!(nv>0)){ toast('Escribe un monto válido'); return false; } x.m=nv; saveExtras(); renderKit(); }}]); });
      row.append(tx,ed,delBtn(()=>{ if(t==='g') extras.cpGastos=extras.cpGastos.filter(i=>i!==x); else extras.cpPagos=extras.cpPagos.filter(i=>i!==x); saveExtras(); renderKit(); }));
      c4.append(row);
    });
    const rb=el('button','btn danger'); rb.type='button'; rb.textContent='Borrar todos los movimientos'; rb.style.marginTop='10px';
    rb.addEventListener('click',()=>{ const p=el('p'); p.textContent='Se borrarán todos los gastos y pagos compartidos (las personas se quedan). Esto no se puede deshacer.'; modal('¿Empezar de nuevo?',p,[{label:'Cancelar'},{label:'Borrar',cls:'danger',onClick:()=>{ extras.cpGastos=[]; extras.cpPagos=[]; saveExtras(); renderKit(); }}]); });
    c4.append(rb);
  }
}

/* ---------- 6) Suscripciones ---------- */
function kitSubsDatos(){
  const ultimos=Object.keys(months).filter(m=>!cur||m<=cur).sort().reverse().slice(0,4);
  const plat=(cur&&months[cur])?QS.flatMap(q=>autoPlat(months[cur][q])):[];
  return subsUnir(extras.recurrentes,plat,subsDetectar(months,ultimos));
}
function kitSubs(v){
  const c=kitSec(v,'Todos tus cobros que se repiten: gastos recurrentes, plataformas y los que la app detecta que aparecen mes tras mes. Mira cuánto suman al año.',true);
  const lista=kitSubsDatos();
  if(!lista.length){ c.append(estadoVacio('recurrente','Aún no hay cobros que se repitan','Anota tus suscripciones como gastos recurrentes o márcalas como plataformas en tus egresos y aparecerán aquí.','Cargar gastos recurrentes',()=>kitIrA('plan'))); return; }
  const mes=lista.reduce((s,x)=>s+x.m,0), ing=cur&&months[cur]?monthTotals(cur).ingresos:0;
  kitBig(c,cf.format(mes)+' por mes');
  kitP(c,'Son '+cf.format(mes*12)+' al año en '+lista.length+(lista.length===1?' cobro':' cobros')+(ing>0?' ('+pctTxt(mes/ing)+' de tu ingreso de '+monthLabel(cur)+')':'')+'. El más caro es «'+lista[0].n+'» ('+cf.format(lista[0].m)+' al mes).');
  const hoy=new Date();
  lista.forEach(s=>{
    const it=el('div','planItem'); const t=el('div','planTop'); const n=el('b'); n.style.flex='1'; n.textContent=s.n; const m=el('b'); m.textContent=cf.format(s.m); t.append(n,m); it.append(t);
    let d=cf.format(s.m*12)+' al año';
    if(s.fuente==='recurrente'&&s.dia){ const k=subsDiasHasta(s.dia,hoy); d+=' · se cobra el día '+s.dia+' ('+textoDias(k)+')'; }
    else if(s.fuente==='plataforma') d+=' · plataforma o servicio';
    else d+=' · parece recurrente: aparece en 3 o más de tus últimos meses';
    kitP(it,d);
    if(s.fuente==='detectado'){
      const b=el('button','btn'); b.type='button'; b.textContent='Cargar como gasto recurrente';
      b.addEventListener('click',()=>{ if(extras.recurrentes.length>=40){ toast('Llegaste al máximo de gastos recurrentes'); return; } extras.recurrentes.push({id:shortId(uid()),n:s.n,m:s.m,cat:'',dia:1,generado:cur||kitMes()}); saveExtras(); toast('Listo. Ajusta el día y la categoría en Metas y deudas'); renderKit(); });
      it.append(b);
    }
    c.append(it);
  });
  kitP(c,'Revisa cada tanto si usas todas: cancelar una que no usas es ahorro seguro.','hint');
}

/* ---------- 8) Reporte mensual ---------- */
function repMesHTML(d){
  const td='style="padding:6px 8px; border-bottom:1px solid #e4e8f0; text-align:right"', tdl='style="padding:6px 8px; border-bottom:1px solid #e4e8f0; text-align:left"';
  const mx=Math.max(1,...d.cats.map(([,x])=>x));
  let h='<div style="font-family:Arial,Helvetica,sans-serif; color:#111827; background:#fff; padding:28px">'+
   '<h1 style="margin:0; color:#0f2a52; font-size:26px">Finanzas del Hogar en Orden — '+esc(monthLabel(d.id))+'</h1>'+
   '<p style="margin:4px 0 18px; color:#5d6679; font-size:13px">Tu hogar, tu dinero, con propósito · Generado el '+esc(new Date().toLocaleDateString('es-AR'))+'</p>'+
   '<table style="width:100%; border-collapse:collapse; font-size:14px; margin-bottom:16px"><tr>'+
   [['Ingresos',d.ingresos],['Egresos',d.egresos],['Fondo de emergencia',d.fondo],['Balance',d.balance]].map(([l,x])=>'<td style="padding:10px; background:#eef2f9; width:25%"><div style="font-size:12px; color:#5d6679">'+l+'</div><b style="font-size:16px">'+esc(cf.format(x))+'</b></td>').join('<td style="width:6px"></td>')+'</tr></table>';
  if(d.anterior&&d.anterior.egresos>0){ const dif=d.egresos-d.anterior.egresos; h+='<p style="font-size:13px">Contra '+esc(monthLabel(d.anterior.id))+': gastaste <b>'+(dif>=0?'▲ ':'▼ ')+esc(cf.format(Math.abs(dif)))+'</b> '+(dif>=0?'más':'menos')+'.</p>'; }
  if(d.cats.length){
    h+='<h3 style="color:#0f2a52; font-size:15px; margin:16px 0 6px">En qué se fue el dinero</h3>';
    d.cats.forEach(([c,x])=>{ h+='<div style="font-size:13px; margin:5px 0"><div style="display:flex; justify-content:space-between"><span>'+esc(c)+'</span><b>'+esc(cf.format(x))+'</b></div><div style="background:#eef2f9; height:10px; border-radius:5px"><div style="width:'+Math.max(2,x/mx*100).toFixed(0)+'%; background:#f28c28; height:10px; border-radius:5px"></div></div></div>'; });
  }
  if(d.top.length){
    h+='<h3 style="color:#0f2a52; font-size:15px; margin:16px 0 6px">Mayores gastos del mes</h3><table style="width:100%; border-collapse:collapse; font-size:13px">';
    d.top.forEach(x=>{ h+='<tr><td '+tdl+'>'+esc(x.n)+(x.cat?' <span style="color:#5d6679">· '+esc(x.cat)+'</span>':'')+'</td><td '+td+'>'+esc(cf.format(x.m))+'</td></tr>'; });
    h+='</table>';
  }
  return h+'<p style="font-size:11px; color:#5d6679; margin-top:14px">Moneda: '+esc(moneda.n)+' ('+esc(moneda.c)+'). Reporte informativo generado en tu teléfono.</p></div>';
}
function kitReporte(v){
  const c=kitSec(v,'Un resumen de una página de cualquier mes, listo para guardar en PDF, como imagen o para compartir.',true);
  const ids=Object.keys(months).sort().reverse();
  if(!ids.length){ kitP(c,'Todavía no hay meses cargados.'); return; }
  const st=kitSt.rep||(kitSt.rep={id:''}); if(!months[st.id]) st.id=(cur&&months[cur])?cur:ids[0];
  const sel=kitSelect(ids.map(i=>[i,monthLabel(i)]),st.id,x=>{ st.id=x; renderKit(); },'Mes del reporte');
  c.append(lbl('Mes',sel));
  const d=repMesDatos(st.id);
  const k=el('div','kpis'); k.style.marginTop='10px';
  [['Ingresos',d.ingresos],['Egresos',d.egresos],['Balance',d.balance]].forEach(([l,x])=>{ const dv=el('div','kpi'+(l==='Balance'?' soft':'')); const s=el('span'); s.textContent=l; const b=el('b'); b.textContent=cf.format(x); if(l==='Balance') b.classList.add(x<0?'neg':'pos'); dv.append(s,b); k.append(dv); });
  c.append(k);
  if(d.anterior&&d.anterior.egresos>0){ const dif=d.egresos-d.anterior.egresos; kitP(c,'Contra '+monthLabel(d.anterior.id)+': gastaste '+(dif>=0?'▲ ':'▼ ')+cf.format(Math.abs(dif))+(dif>=0?' más.':' menos.'),dif>0?'small neg':'small pos'); }
  if(d.cats.length){ kitP(c,'En qué se fue el dinero:'); d.cats.slice(0,3).forEach(([k2,x])=>kitP(c,'· '+k2+': '+cf.format(x)+' ('+pctTxt(d.catsTotal>0?x/d.catsTotal:0)+')')); }
  if(d.top.length){ kitP(c,'Mayores gastos:'); d.top.slice(0,3).forEach(x=>kitP(c,'· '+x.n+': '+cf.format(x.m))); }
  const tools=el('div','tools');
  const bp=el('button','btn primary'); bp.type='button'; bp.textContent='Descargar PDF'; bp.addEventListener('click',()=>captureAndDeliver(repMesHTML(d),680,'libro-finanzas-'+st.id,'pdf'));
  const bi=el('button','btn'); bi.type='button'; bi.textContent='Descargar imagen'; bi.addEventListener('click',()=>captureAndDeliver(repMesHTML(d),680,'libro-finanzas-'+st.id,'jpg'));
  const bs=el('button','btn'); bs.type='button'; bs.textContent='Compartir texto'; bs.addEventListener('click',()=>kitCompartirTexto(repMesTexto(d),'Resumen de '+monthLabel(st.id)));
  tools.append(bp,bi,bs); c.append(tools);
}

/* ---------- 9) Alertas de gasto inusual ---------- */
function kitAlertasDatos(){
  if(!cur||!months[cur]) return null;
  const previos=kitPrevios(cur,3);
  const r=alertasCalc(kitCatMes(cur),previos.map(kitCatMes),monthTotals(cur).ingresos,cur<kitMes());
  return {...r,previos};
}
function kitAlertas(v){
  const c=kitSec(v,'Te aviso con calma cuando una categoría se sale de tu promedio de los últimos 3 meses, para que revises si fue algo puntual.',true);
  const r=kitAlertasDatos();
  if(!r){ kitP(c,'Abre un mes para ver los avisos.'); return; }
  if(r.n<2){ kitP(c,'Necesito al menos 2 meses anteriores con gastos por categoría para comparar. Sigue cargando tus egresos con su categoría y volverás a ver esto con avisos.'); return; }
  kitP(c,'Se compara '+monthLabel(cur)+' con tus '+r.n+' meses anteriores.'+(cur===kitMes()?' Como el mes sigue en curso, los gastos pueden seguir subiendo.':''));
  if(!r.alertas.length) kitP(c,'✓ Todo en orden: ninguna categoría se salió de tu promedio.','small pos');
  r.alertas.forEach(a=>{
    const it=el('div','planItem'+(a.nivel==='alto'?' kitAlto':'')); const t=el('div','planTop'); const n=el('b'); n.style.flex='1'; n.textContent=(a.nivel==='alto'?'⚠ ':'• ')+a.c; const m=el('b'); m.className='neg'; m.textContent='▲ '+Math.round(a.pct*100)+' %'; t.append(n,m); it.append(t);
    kitP(it,'Llevas '+cf.format(a.actual)+' y tu promedio es '+cf.format(a.prom)+' ('+cf.format(a.dif)+' de más). ¿Fue algo puntual?');
    c.append(it);
  });
  if(r.mejor.length){ kitP(c,'Vas mejor que tu promedio en:'); r.mejor.forEach(a=>kitP(c,'▼ '+a.c+': '+cf.format(a.actual)+' contra '+cf.format(a.prom)+' de promedio','small pos')); }
}

/* ---------- 10) Largo plazo ---------- */
function kitFuturo(v){
  const c=kitSec(v,'Mira en qué se puede convertir lo que ahorras si lo aportas cada mes durante años. Es una simulación con números que tú eliges.',true);
  const st=kitSt.fu||(kitSt.fu={inicial:null,aporte:null,tasa:8,infl:3,anios:20,meta:null});
  const out=el('div'); out.setAttribute('aria-live','polite');
  const pinta=()=>{
    out.replaceChildren();
    if(!(num(st.inicial)>0||num(st.aporte)>0)){ kitP(out,'Escribe cuánto tienes hoy y/o cuánto puedes aportar por mes.'); return; }
    const anios=[...new Set([10,20,30,Math.round(num(st.anios))].filter(a=>a>=1&&a<=60))].sort((a,b)=>a-b);
    const tbl=el('div'); tbl.style.cssText='display:grid; grid-template-columns:auto 1fr 1fr; gap:6px 12px; font-size:13px; margin:10px 4px';
    ['Años','Tendrías','Tú pondrías'].forEach(h=>{ const b=el('b'); b.textContent=h; tbl.append(b); });
    anios.forEach(a=>{
      const r=futuroCalc(st.inicial,st.aporte,st.tasa,a,st.infl); if(!r) return;
      const x=el('b'); x.textContent=a+(a===Math.round(num(st.anios))?' ★':''); const y=el('span'); y.textContent=cf.format(r.total)+(num(st.infl)>0?' (hoy valdría '+cf.format(r.real)+')':''); const z=el('span'); z.textContent=cf.format(r.aportado)+' · ganancia '+cf.format(r.ganancia);
      tbl.append(x,y,z);
    });
    out.append(tbl);
    kitP(out,'★ = los años que elegiste arriba. «Hoy valdría» descuenta la inflación.','hint');
    if(num(st.meta)>0){ const ap=futuroAporte(st.meta,st.inicial,st.tasa,st.anios); kitP(out,ap===0?'Con lo que tienes hoy ya llegarías a '+cf.format(st.meta)+' en '+st.anios+' años.':'Para llegar a '+cf.format(st.meta)+' en '+Math.round(num(st.anios))+' años necesitas aportar unos '+cf.format(ap)+' por mes.','small pos'); }
    kitP(out,'Si la tasa real es distinta, el resultado cambia. Prueba con una tasa más baja para ser prudente.','hint');
  };
  const g=el('div','planGrid');
  g.append(kitMonto('Lo que tienes hoy',()=>st.inicial,x=>{ st.inicial=x; },pinta,pinta),
           kitMonto('Aporte por mes',()=>st.aporte,x=>{ st.aporte=x; },pinta,pinta),
           kitMonto('Rendimiento anual (%)',()=>st.tasa,x=>{ st.tasa=x; },pinta,pinta,'%'),
           kitMonto('Inflación anual (%)',()=>st.infl,x=>{ st.infl=x; },pinta,pinta,'%'),
           kitMonto('Años (1 a 60)',()=>st.anios,x=>{ st.anios=x; },pinta,pinta,'Años'),
           kitMonto('Quiero llegar a (opcional)',()=>st.meta,x=>{ st.meta=x; },pinta,pinta,'Meta'));
  c.append(g);
  const aprom=kitPromFondo();
  if(aprom>0){ const b=el('button','btn'); b.type='button'; b.textContent='Usar mi aporte al fondo ('+cf.format(aprom)+')'; b.style.marginTop='8px'; b.addEventListener('click',()=>{ st.aporte=Math.round(aprom); renderKit(); }); c.append(b); }
  c.append(out); pinta();
  kitP(c,'Esto es solo un cálculo para orientarte, no una promesa de ganancia ni una recomendación de inversión. Los rendimientos reales suben y bajan.','hint');
}
function kitPromFondo(){
  const t=Object.keys(months).filter(m=>!cur||m<=cur).sort().slice(-3).map(id=>monthTotals(id).fondo);
  return t.length?t.reduce((a,b)=>a+b,0)/t.length:0;
}

/* ---------- Lista de asistentes y menú ---------- */
const KIT=[
 {k:'fondo',ic:'kFondo',n:'Fondo de emergencia',d:'Cuántos meses de gastos tienes cubiertos',f:kitFondo},
 {k:'simula',ic:'kSimula',n:'Simulador «¿y si…?»',d:'Prueba un recorte o un ingreso extra',f:kitSimula},
 {k:'compartidos',ic:'kCompartir',n:'Gastos compartidos',d:'Quién le debe a quién',f:kitCompartidos},
 {k:'subs',ic:'kSubs',n:'Suscripciones',d:'Todo lo que se cobra solo',f:kitSubs},
 {k:'reporte',ic:'kReporte',n:'Reporte del mes',d:'Una página en PDF o imagen',f:kitReporte},
 {k:'alertas',ic:'kAlerta',n:'Alertas de gasto',d:'Avisos cuando algo se sale de lo normal',f:kitAlertas},
 {k:'futuro',ic:'kFuturo',n:'Largo plazo',d:'Qué pasa si ahorras por años',f:kitFuturo}
];
/* Texto corto en vivo de cada tarjeta del menú (si algo falla, se deja sin texto). */
function kitResumen(k){
  try{
    if(!cur||!months[cur]) return '';
    if(k==='fondo'){ const ids=Object.keys(months).filter(m=>m<=cur).sort(), ap=ids.reduce((s,id)=>s+monthTotals(id).fondo,0), r=feCalc(num(extras.feBase)+ap,kitPromMeses(cur,6).egresos,extras.feMeses); return r?('Cubres '+kitNum1(r.meses)+(kitNum1(r.meses)==='1'?' mes':' meses')):''; }
    if(k==='compartidos'){ if(extras.cpPersonas.length<2) return 'Sin configurar'; const r=cpSaldos(extras.cpPersonas,extras.cpGastos,extras.cpPagos); if(cpAvisoPersonas()) return '🔔 Toca mandar el resumen'; return r.mov.length?(r.mov.length+(r.mov.length===1?' pago pendiente':' pagos pendientes')):'Todo a mano'; }
    if(k==='subs'){ const l=kitSubsDatos(); return l.length?(l.length+' · '+cf.format(l.reduce((s,x)=>s+x.m,0))+'/mes'):''; }
    if(k==='reporte') return monthLabel(cur);
    if(k==='alertas'){ const r=kitAlertasDatos(); if(!r||r.n<2) return 'Faltan meses'; return r.alertas.length?(r.alertas.length+(r.alertas.length===1?' aviso':' avisos')):'Todo en orden'; }
  }catch(e){}
  return '';
}
let kitSel=null;
function buildKit(){ const v=el('div'); v.id='view-kit'; v.hidden=true; return v; }
function renderKit(){
  const v=document.getElementById('view-kit'); if(!v) return;
  v.replaceChildren();
  const t=KIT.find(x=>x.k===kitSel);
  if(!t){
    const c=kitSec(v,'Ayudas para decidir mejor con tu dinero. Se calculan con lo que ya cargaste en el libro y solo guardan lo mínimo, siempre cifrado dentro de tu hogar.',true);
    const h=el('h2'); h.textContent='Asistentes'; const hd=el('header'); hd.append(h); c.prepend(hd);
    const g=el('div','kitGrid');
    KIT.filter(x=>!x.pc||(typeof esPC==='function'&&esPC())).forEach(x=>{
      const b=el('button','kitTile'); b.type='button'; b.dataset.k=x.k;
      b.innerHTML='<span class="bub">'+icono(x.ic)+'</span><b></b><small></small><em></em>';
      b.querySelector('b').textContent=x.n; b.querySelector('small').textContent=x.d; b.querySelector('em').textContent=kitResumen(x.k);
      b.addEventListener('click',()=>{ kitSel=x.k; renderKit(); window.scrollTo(0,0); });
      g.append(b);
    });
    c.append(g); return;
  }
  const bar=el('div','kitBar'); const back=el('button','btn'); back.type='button'; back.textContent='‹ Asistentes';
  back.addEventListener('click',()=>{ kitSel=null; renderKit(); window.scrollTo(0,0); });
  const h=el('h2'); h.textContent=t.n; bar.append(back,h); v.append(bar);
  try{ t.f(v); }catch(e){ const p=el('p','small'); p.textContent='No se pudo mostrar este asistente. Vuelve atrás e inténtalo de nuevo.'; v.append(p); }
}
