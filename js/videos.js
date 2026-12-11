'use strict';
/* Videos de ayuda: 26 videos cortos con voz y subtítulos (carpeta videos/ del sitio). Se ven con el reproductor del teléfono;
   hace falta internet para verlos (no se guardan en el teléfono). Más → Videos de ayuda. */
const VIDEOS=[
 {id:'por-que-libro-de-finanzas',t:'Lo mejor de la app (minuto y medio)',d:'Un vistazo a lo que hace distinta a Finanzas del Hogar en Orden.'},
 {id:'conoce-la-app',t:'1. Conoce la app',d:'Resumen, Libro, Compras, Calendario y Más.'},
 {id:'anotar-gastos',t:'2. Anota tus ingresos y gastos',d:'Libro, categorías, pagado, deslizar y compra rápida con nota.'},
 {id:'comprobantes-y-tickets',t:'3. Comprobantes y tickets',d:'Carga pagos de tu billetera virtual o banco (cámara, foto o PDF) y tickets del súper.'},
 {id:'resumen-y-presupuesto',t:'4. Resumen, presupuesto y metas',d:'Entiende a dónde va tu dinero y ponle límites.'},
 {id:'calendario-y-ano',t:'5. Calendario y año',d:'Pagos que no se olvidan y tu año completo.'},
 {id:'seguridad-y-respaldo',t:'6. Seguridad y tu información',d:'Cifrado, bloqueo, ojito en las claves, respaldo y apariencia.'},
 {id:'herramientas',t:'7. Herramientas útiles',d:'Buscador, ahorro en dólares, calculadoras, importar y respaldar.'},
 {id:'analisis-y-control',t:'8. Análisis y control',d:'Año, comparativas, evolución de precios, metas y deudas, tarjeta y fondos.'},
 {id:'asistentes',t:'9. Asistentes',d:'Fondo de emergencia, simulador, gastos compartidos, suscripciones, reporte, alertas y largo plazo.'},
 {id:'orden-y-busqueda',t:'10. Orden en tu app',d:'Cuadros desplegables o fijos, y búsqueda de productos en Compras.'},
 {id:'compras-del-super',t:'11. Compras del súper',d:'Tu lista, cadenas, Mi lista y cuánto subió o bajó cada precio.'},
 {id:'primeros-pasos',t:'12. Primeros pasos',d:'Bienvenida, compartir el hogar con tu pareja y qué hacer en un teléfono nuevo.'},
 {b:1,id:'h1-buscador',t:'H1. Buscador en todos tus meses',d:'Encuentra en segundos cuánto pagaste de algo, en cualquier mes.'},
 {b:1,id:'h2-dolares',t:'H2. Ahorro en dólares',d:'Cuánto valen tus dólares hoy y cuánto te falta para tu meta.'},
 {b:1,id:'h3-calculadoras',t:'H3. Las tres calculadoras',d:'Común con conversor, dividir un gasto en pareja y préstamo o cuotas.'},
 {b:1,id:'h4-comercios-importar',t:'H4. Comercios recordados e importar gastos',d:'Que la app recuerde tus comercios y cargar tu planilla de Excel o CSV.'},
 {b:1,id:'h5-ticket-camara',t:'H5. Cargar un ticket (cámara o archivo)',d:'Tomar foto al ticket, o elegir una foto o factura PDF guardada.'},
 {b:1,id:'h6-eventos',t:'H6. Planificación de eventos y fiestas',d:'Presupuesto, invitados, tareas y notas para un cumpleaños, Navidad o Año Nuevo.'},
 {b:1,id:'h7-qr-voz',t:'H7. QR de facturas y voz',d:'Escanear el QR de una factura o decir el gasto con la voz, y compartir hacia la app.'},
 {b:2,id:'a1-fondo-emergencia',t:'A1. Fondo de emergencia',d:'Cuántos meses de gastos cubres y cuánto te falta para tu meta.'},
 {b:2,id:'a2-simulador',t:'A2. Simulador: ¿y si gasto menos?',d:'Prueba un recorte y mira cuánto te sobra al mes y al año.'},
 {b:2,id:'a3-gastos-compartidos',t:'A3. Gastos compartidos',d:'Quién pagó, entre quiénes se reparte y quién le debe a quién.'},
 {b:2,id:'a4-suscripciones',t:'A4. Suscripciones',d:'Todos los cobros que se repiten, por mes y por año.'},
 {b:2,id:'a5-reporte-mes',t:'A5. Reporte del mes',d:'Tu mes en una página: PDF, imagen o texto para compartir.'},
 {b:2,id:'a6-alertas-gasto',t:'A6. Alertas de gasto',d:'Aviso cuando una categoría se sale de tu promedio.'},
 {b:2,id:'a7-largo-plazo',t:'A7. Largo plazo',d:'Qué pasaría si ahorras cada mes durante 10, 20 o 30 años.'},
 {b:2,id:'a8-deudas-pesos',t:'A8. Simulador de deudas y Pesos de hoy',d:'¿Qué pasa si pago más cada mes? Y tus gastos con la inflación.'},
 {b:2,id:'a9-tarjeta-aguinaldo',t:'A9. Tarjeta, aguinaldo, hogar y avisos',d:'Cuotas por mes, aguinaldo, quién cargó cada gasto y qué vence pronto.'},
 {b:3,id:'pc-atajos',t:'PC. Atajos del computador',d:'Ctrl+K, teclas rápidas, clic derecho, selección, panel de detalle y arrastrar archivos.'},
 {b:3,id:'pc-planilla',t:'PC. Planilla, reporte anual y banco',d:'Los 12 meses en una tabla, el informe del año y conciliar el extracto del banco.'},
 {b:3,id:'pc-panel',t:'PC. Plantilla, panel y respaldo en carpeta',d:'El mes siguiente en un clic, ordenar el Resumen y copia diaria a Drive u OneDrive.'}
];
/* Bloques de la lista: 0 = la app completa (los 13 primeros), 1 = Herramientas, 2 = Asistentes */
const BLOQUES=[
 {t:'La app paso a paso',d:'13 videos para conocer todo lo que hace la app.'},
 {t:'Herramientas',d:'7 videos: una herramienta por video.'},
 {t:'Asistentes',d:'9 videos sobre los asistentes.'},
 {t:'Computador',d:'3 videos: atajos y herramientas solo para el computador.'}
];
const esPC=()=>window.matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)').matches;   /* el bloque «Computador» solo se muestra en PC */
const nVideos=()=>VIDEOS.filter(v=>v.b!==3||esPC()).length;
const videoUrl=(id,ext)=>new URL('videos/'+id+'.'+ext,document.baseURI).href;
function verVideo(i){
  const v=VIDEOS[i]; if(!v) return;
  const body=el('div');
  const vd=el('video'); vd.controls=true; vd.setAttribute('playsinline',''); vd.preload='metadata'; vd.poster=videoUrl(v.id,'jpg'); vd.src=videoUrl(v.id,'mp4');
  vd.style.cssText='width:100%; max-height:62vh; border-radius:12px; background:#0f2a52; display:block';
  vd.setAttribute('data-i18n-skip','');
  const p=el('p','small'); p.textContent=v.d; p.style.marginTop='8px'; p.setAttribute('data-i18n-skip','');
  const n=el('p','hint'); n.textContent='Con voz y subtítulos. Necesitas internet para verlo.';
  body.append(vd,p,n);
  const acc=[{label:'Todos los videos',onClick:()=>{ setTimeout(abrirVideos,0); }}];
  if(i<VIDEOS.length-1&&(VIDEOS[i+1].b!==3||esPC())) acc.push({label:'Siguiente ▶',cls:'primary',onClick:()=>{ setTimeout(()=>verVideo(i+1),0); }});
  else acc.push({label:'Cerrar',cls:'primary'});
  modal(v.t,body,acc);
  const h=document.querySelector('#modal-root h3'); if(h) h.setAttribute('data-i18n-skip','');
  vd.play&&vd.play().catch(()=>{});
}
function abrirVideos(){
  const body=el('div'); body.className='masList';
  const intro=el('p','hint'); intro.textContent='Aprende a usar la app en '+nVideos()+' videos cortos, con voz y subtítulos, en tres bloques que puedes abrir y cerrar con la flecha (cada video pesa unos 2 MB).'; body.append(intro);
  /* Un bloque desplegable por grupo, con flecha para abrir y cerrar. Se hace con un botón y una caja que se oculta (no con <details>):
     en algunos teléfonos Android el <details> no oculta los botones de adentro y el bloque quedaba fijo. */
  let bq=-1, caja=null;
  VIDEOS.forEach((v,i)=>{
    if(v.b===3&&!esPC()) return;
    const nb=v.b||0;
    if(nb!==bq){
      bq=nb;
      const marco=el('div'); marco.className='vidBloque';
      marco.style.cssText='margin:10px 0; border:1px solid var(--line,#d9d9d9); border-radius:14px; padding:2px 10px 10px';
      const sm=el('button'); sm.type='button'; sm.style.cssText='all:unset; box-sizing:border-box; width:100%; cursor:pointer; display:flex; align-items:center; gap:8px; padding:10px 0 6px; min-height:44px';
      const fl=el('span'); fl.textContent='▾'; fl.className='vidFlecha'; fl.setAttribute('aria-hidden','true'); fl.style.cssText='font-size:18px; transition:transform .2s; flex:none';
      const tx=el('span'); tx.style.cssText='display:grid; gap:2px; min-width:0; text-align:left'; const t=el('b'); t.textContent=BLOQUES[nb].t; t.style.fontSize='16px'; const d=el('small'); d.textContent=BLOQUES[nb].d; tx.append(t,d);
      sm.append(fl,tx);
      const cj=el('div'); cj.className='vidCaja'; caja=cj;
      const poner=ab=>{ cj.hidden=!ab; cj.style.display=ab?'':'none'; fl.style.transform=ab?'rotate(0deg)':'rotate(-90deg)'; sm.setAttribute('aria-expanded',String(ab)); };
      poner(typeof plgModo==='function'&&plgModo()==='recuadros');   /* plegados al abrir; abiertos si elegiste «Recuadros fijos» en Opciones */
      sm.addEventListener('click',()=>poner(cj.hidden));
      marco.append(sm,cj); body.append(marco);
    }
    const b=el('button','btn masItem'); b.type='button';
    b.innerHTML='<img alt="" width="56" height="56" loading="lazy" style="border-radius:12px; object-fit:cover; flex:none; background:var(--chip)" src="'+videoUrl(v.id,'jpg')+'"><span><b></b><small></small></span>';
    b.querySelector('b').textContent=v.t; b.querySelector('small').textContent=v.d; b.querySelector('span').setAttribute('data-i18n-skip','');
    b.addEventListener('click',()=>{ closeModal(); verVideo(i); });
    caja.append(b);
  });
  modal('Videos de ayuda',body,[{label:'Cerrar'}]);
}
/* Tarjeta en Herramientas */
function buildVideosCard(){
  const c=el('section','card'); c.id='videosCard'; c.style.marginTop='16px';
  const h=el('header'); const t=el('h2'); t.textContent='Videos de ayuda'; h.append(t); c.append(h);
  const p=el('p','hint'); p.textContent='Aprende a usar la app en '+nVideos()+' videos cortos, con voz y subtítulos. Necesitas internet para verlos.'; c.append(p);
  const tools=el('div','tools'); const b=el('button','btn primary'); b.type='button'; b.textContent='▶ Ver los videos'; b.addEventListener('click',abrirVideos); tools.append(b); c.append(tools);
  return c;
}
