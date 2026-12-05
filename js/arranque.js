'use strict';
/* Arranque de Firebase y de la app */
/* ---------- Arranque ---------- */
async function boot(){
  setView('loading'); $('#loadingMsg').textContent='Cargando…'; splashFase(12,'Conectando…'); marca('boot');
  let cfg;
  /* Si el archivo de configuración no se puede bajar (poca señal), se reintenta; NO se muestra «Falta configurar Firebase», que es solo para cuando de verdad no está configurado. */
  let falloRed=false;
  for(let n=0;n<3&&!cfg;n++){
    try{ cfg=(await import(new URL('firebase-config.js',document.baseURI).href)).firebaseConfig; falloRed=false; }catch(e){ cfg=null; falloRed=true; if(n<2) await new Promise(r=>setTimeout(r,1500)); }
  }
  if(!cfg&&falloRed){
    $('#loadingMsg').textContent='No se pudo cargar la app'; $('#loadingErr').textContent='Parece que no hay buena señal. Cuando vuelva la conexión se reintenta sola, o cierra y abre la app.';
    window.addEventListener('online',()=>location.reload(),{once:true}); return;
  }
  if(!cfg || !cfg.apiKey || /PEGAR/.test(cfg.apiKey+cfg.projectId)){ setView('setup'); return; }
  try{
    const acP=import(FB+'firebase-app-check.js').catch(()=>null);   /* se descarga en paralelo */
    const [A,AUm,FSm]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-auth.js'),import(FB+'firebase-firestore.js')]);
    marca('firebase cargado'); splashFase(35,'Abriendo tu sesión…');
    AU=AUm; FS=wrapFS(FSm);
    fbApp=A.initializeApp(cfg);
    /* App Check: demuestra a Firebase que las solicitudes vienen de esta app (reCAPTCHA / Fraud Defense). */
    try{
      const AC=await acP; if(!AC) throw new Error('app-check');
      AC.initializeAppCheck(fbApp,{provider:new AC.ReCaptchaEnterpriseProvider('6LfdSRMuAAAAANDcFLuzLPgIYcr7wO_UH88kFpZ0'),isTokenAutoRefreshEnabled:true});
    }catch(e){ /* si falla, la app sigue; el cumplimiento se activa solo cuando está verificado */ }
    auth=AU.getAuth(fbApp);
    /* Copia local de los datos en el teléfono (funciona sin internet y se sincroniza al volver). */
    /* experimentalAutoDetectLongPolling: en algunas redes/teléfonos la conexión en tiempo real queda colgada sin dar error;
       así la app lo detecta y cambia sola a otro modo de conexión (la pantalla «Sigue cargando…» no se quedaba nunca). */
    try{ db=FS.initializeFirestore(fbApp,{localCache:FS.persistentLocalCache({tabManager:FS.persistentMultipleTabManager()}),experimentalAutoDetectLongPolling:true}); }
    catch(e){ db=FS.getFirestore(fbApp); }
    netSync(); netUI();
  }catch(e){
    $('#loadingMsg').textContent='No se pudo cargar Firebase. Revisa tu conexión a internet y recarga.'; if(typeof diagBoton==='function') diagBoton(); return;
  }
  AU.onAuthStateChanged(auth,user=>{
    marca('sesión'); splashFase(55,'Buscando tu hogar…');
    if(user){ if(idleExpirado()){ idleCerrar(); return; } me=user; idleMarcar(true); if(user.emailVerified) resolveHogar(); else showVerify(); }
    else { const hPrev=hogarId; me=null; stopData(); /* La llave de cifrado se CONSERVA siempre al cerrar sesión (Salir, inactividad, intentos de PIN, «Olvidé mi PIN»): vive solo en este teléfono, no se puede copiar y sin tu correo y contraseña no se llega a los datos. Así no se vuelve a pedir la clave del hogar. */ window.e2eConservarLlave=false; if(lockCfg){ lkStore(null); } lkOcultar(); $('#lockCfg').hidden=true; setView('login'); }
  });
}
/* ¿Este hogar ya tiene meses guardados? (se cuenta sin descifrar) */
async function hogarTieneDatos(id){
  try{
    const raw=e2eRawFS||FS;
    const s=await Promise.race([raw.getDocs(raw.collection(db,'hogares',id,'meses')), new Promise((_,rj)=>setTimeout(()=>rj(new Error('tiempo')),6000))]);
    return !s.empty;
  }catch(e){ return false; }
}
/* Si la cuenta tiene más de un hogar (por haberlo creado dos veces con mala conexión), se queda con el que tiene datos:
   primero el que ya estaba recordado en este teléfono, si tiene datos; si no, el primero que los tenga. */
async function elegirHogar(docs,previo){
  if(docs.length<2) return docs[0];
  const orden=[...docs].sort((a,b)=>(b.id===previo?1:0)-(a.id===previo?1:0));
  for(const d of orden){ if(await hogarTieneDatos(d.id)) return d; }
  return orden[0];
}
/* No se pudo saber si ya tienes hogar (conexión lenta o caída): NO se ofrece «crear hogar» (se crearía uno duplicado y vacío). */
function hogarSinRespuesta(){
  setView('loading');
  $('#loadingMsg').textContent='No pudimos conectar con tu hogar. Revisa tu conexión a internet.'; if(typeof diagBoton==='function') diagBoton();
  $('#loadingErr').textContent='';
  const ant=document.getElementById('loadingBtn'); if(ant) ant.remove();
  const b=el('button','btn'); b.id='loadingBtn'; b.type='button'; b.textContent='Reintentar'; b.style.marginTop='14px';
  b.addEventListener('click',()=>{ b.remove(); resolveHogar(); });
  $('#loading').append(b);
}
/* Con el hogar ya recordado en este teléfono la app abre al instante y lo confirma con el servidor por detrás (antes esperaba hasta 8 s). */
async function confirmarHogar(idPrevio){
  if(!navigator.onLine) return;
  try{
    const q=FS.query(FS.collection(db,'hogares'), FS.where('miembros','array-contains',me.uid));
    const snap=await Promise.race([FS.getDocs(q), new Promise((_,rj)=>setTimeout(()=>rj(new Error('tiempo')),15000))]);
    if(!snap||snap.metadata&&snap.metadata.fromCache) return;
    if(snap.empty){ try{ localStorage.removeItem(hogarCacheKey()); }catch(e){} if(hogarId===idPrevio) location.reload(); return; }
    const d=await elegirHogar(snap.docs,idPrevio);
    if(d.id!==idPrevio){ try{ localStorage.setItem(hogarCacheKey(),JSON.stringify({id:d.id,info:d.data()})); }catch(e){} location.reload(); return; }
    if(hogarId===idPrevio){ hogarInfo=d.data(); try{ localStorage.setItem(hogarCacheKey(),JSON.stringify({id:hogarId,info:hogarInfo})); }catch(e){} }
  }catch(e){ /* sin respuesta: se sigue con lo guardado */ }
}
async function resolveHogar(){
  setView('loading'); $('#loadingMsg').textContent='Buscando tu hogar…'; $('#loadingErr').textContent='';
  try{
    const c=JSON.parse(localStorage.getItem(hogarCacheKey())||'null');
    if(c && c.id && c.info){ hogarId=c.id; hogarInfo=c.info; marca('hogar (guardado)'); splashFase(70,'Cargando tus datos…'); startData(); confirmarHogar(c.id); return; }
  }catch(e){}
  let snap=null;
  if(navigator.onLine){
    try{
      const q=FS.query(FS.collection(db,'hogares'), FS.where('miembros','array-contains',me.uid));
      snap=await Promise.race([FS.getDocs(q), new Promise((_,rj)=>setTimeout(()=>rj(new Error('tiempo')),8000))]);
    }catch(e){ snap=null; }
  }
  if(snap && !snap.empty){
    const d=await elegirHogar(snap.docs,null);
    hogarId=d.id; hogarInfo=d.data(); marca('hogar (servidor)'); splashFase(70,'Cargando tus datos…');
    try{ localStorage.setItem(hogarCacheKey(),JSON.stringify({id:hogarId,info:hogarInfo})); }catch(e){}
    startData();
    return;
  }
  if(!snap || snap.empty && snap.metadata && snap.metadata.fromCache){
    /* Sin internet o sin respuesta: usa el hogar recordado en este teléfono. */
    try{
      const c=JSON.parse(localStorage.getItem(hogarCacheKey())||'null');
      if(c && c.id){ hogarId=c.id; hogarInfo=c.info||{}; startData(); return; }
    }catch(e){}
  }
  if(!snap || (snap.empty && snap.metadata && snap.metadata.fromCache)){ hogarSinRespuesta(); return; }
  showNoHogar();
}
function showNoHogar(){
  setView('nohogar');
  $('#nhErr').textContent=''; $('#nhCode').value=''; nhInicio();
}
setAuthMode('login');
boot();
