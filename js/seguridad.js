'use strict';
/* Bloqueo por claves erróneas, verificación de correo, borrar cuenta y bloqueo de la app */
/* ---------- Bloqueo por claves erróneas (en este teléfono) ---------- */
/* 3 fallos → 10 min de espera. Otros 3 fallos tras la espera → hay que restablecer la clave por correo. */
const LOCK_KEY='lfh.loginLock', LOCK_MAX=3, LOCK_MIN=10;
function lockLeer(){ try{ return JSON.parse(localStorage.getItem(LOCK_KEY)||'null')||{n:0,until:0,fase:0,reset:false}; }catch(e){ return {n:0,until:0,fase:0,reset:false}; } }
function lockGuardar(s){ try{ localStorage.setItem(LOCK_KEY,JSON.stringify(s)); }catch(e){} }
function lockLimpiar(){ try{ localStorage.removeItem(LOCK_KEY); }catch(e){} }
function lockActivo(){ const s=lockLeer(); return s.reset || s.until>Date.now(); }
function lockFallo(){
  const s=lockLeer(); s.n=(s.n||0)+1;
  if(s.n>=LOCK_MAX){
    s.n=0;
    if(s.fase>=1){ s.reset=true; s.until=0; } else { s.fase=1; s.until=Date.now()+LOCK_MIN*60000; }
  }
  lockGuardar(s);
  if(!s.reset && !(s.until>Date.now())) $('#lErr').textContent='Correo o clave incorrectos. Te quedan '+(LOCK_MAX-s.n)+(LOCK_MAX-s.n===1?' intento.':' intentos.');
}
let lockTimer=null;
function lockPintar(){
  const s=lockLeer(), btn=$('#lBtn'), err=$('#lErr'), rs=$('#lReset');
  clearTimeout(lockTimer);
  if(authMode!=='login'){ btn.disabled=false; rs.classList.remove('attn'); return; }
  if(s.reset){
    btn.disabled=true; err.textContent='Por seguridad se bloqueó el ingreso por varios intentos fallidos. Toca "Olvidé mi clave" para cambiarla por correo.';
    rs.classList.add('attn'); return;
  }
  rs.classList.remove('attn');
  const resta=s.until-Date.now();
  if(resta>0){
    btn.disabled=true; const m=Math.floor(resta/60000), sg=Math.ceil((resta%60000)/1000);
    err.textContent='Ingreso bloqueado por seguridad (3 claves erróneas). Prueba de nuevo en '+m+':'+String(sg%60).padStart(2,'0')+', o toca "Olvidé mi clave".';
    lockTimer=setTimeout(lockPintar,1000);
  } else if(btn.disabled && s.until){ btn.disabled=false; if(/bloqueado/.test(err.textContent)) err.textContent=''; }
}
lockPintar();
$('#nhBtn').addEventListener('click',async()=>{
  const btn=$('#nhBtn'); $('#nhErr').textContent=''; btn.disabled=true;
  try{ await joinHogarByCode($('#nhCode').value); startData(); }
  catch(e){ $('#nhErr').textContent=e.message||'No se pudo vincular el código.'; }
  finally{ btn.disabled=false; }
});
$('#nhMoneda').replaceChildren(...MONEDAS.map(m=>{ const o=el('option'); o.value=m.c; o.textContent=m.n+' ('+m.c+')'; return o; }));
$('#nhPeriodo').replaceChildren(...PERIODO_OPC.map(([k,txt])=>{ const o=el('option'); o.value=k; o.textContent=txt; if(k==='quincenal') o.selected=true; return o; }));
/* La moneda se propone según el país del teléfono (si no se reconoce, queda la primera de la lista). */
function monedaPorDefecto(){
  const reg=((navigator.language||'').split('-')[1]||'').toUpperCase();
  const m={AR:'ARS',VE:'VES',BR:'BRL',CO:'COP',PE:'PEN',CL:'CLP',PY:'PYG',MX:'MXN',UY:'UYU',CA:'CAD',US:'USD',EC:'USD',PA:'USD',SV:'USD',PR:'USD',ES:'EUR',DE:'EUR',FR:'EUR',IT:'EUR',PT:'EUR'};
  return m[reg]||MONEDAS[0].c;
}
/* El resumen de «Ajustes opcionales» muestra lo elegido, para que no pase desapercibido. */
function nhResumen(){
  const mo=MONEDAS.find(x=>x.c===$('#nhMoneda').value), pe=PERIODO_OPC.find(x=>x[0]===$('#nhPeriodo').value);
  $('#nhNuevo .nhMas summary').textContent='Ajustes opcionales · '+(mo?mo.n:'')+' · cobro '+(pe?pe[0]:'');
}
function nhModo(unir){
  $('#nhNuevo').hidden=unir; $('#nhUnirme').hidden=!unir;
  $('#nhOpNuevo').setAttribute('aria-pressed',String(!unir)); $('#nhOpUnir').setAttribute('aria-pressed',String(unir));
  $('#nhOpNuevo').classList.toggle('primary',!unir); $('#nhOpUnir').classList.toggle('primary',unir);
  $('#nhErr').textContent='';
  (unir?$('#nhCode'):$('#nhNombre')).focus();
}
function nhInicio(){
  $('#nhMoneda').value=monedaPorDefecto(); $('#nhPeriodo').value='quincenal'; nhResumen();
  $('#nhClave').value=''; $('#nhClave2').value=''; $('#nhNuevo .nhMas').open=false;
  nhModo(false);
}
$('#nhOpNuevo').addEventListener('click',()=>nhModo(false));
$('#nhOpUnir').addEventListener('click',()=>nhModo(true));
$('#nhMoneda').addEventListener('change',nhResumen); $('#nhPeriodo').addEventListener('change',nhResumen);
$('#nhCrear').addEventListener('click',async()=>{
  const btn=$('#nhCrear'), err=$('#nhErr'); err.textContent='';
  const a=e2eNormClave($('#nhClave').value), b=e2eNormClave($('#nhClave2').value);
  if(a.length<E2E_MIN){ err.textContent='La clave del hogar debe tener al menos '+E2E_MIN+' caracteres.'; return; }
  if(a!==b){ err.textContent='Las dos claves no coinciden.'; return; }
  if(!navigator.onLine){ err.textContent='Para crear tu hogar y activar el cifrado necesitas conexión a internet.'; return; }
  btn.disabled=true; btn.textContent='Creando…';
  try{ await createHogar($('#nhNombre').value); setPeriodo($('#nhPeriodo').value); e2eClaveInicial=a; await e2eAsegurar(); await saveMoneda($('#nhMoneda').value); startData(); }
  catch(e){ e2eClaveInicial=null; err.textContent=(e&&e.usuario)?e.message:'No se pudo crear el hogar ('+((e&&e.code)||'error')+').'; }
  finally{ btn.disabled=false; btn.textContent='Crear mi hogar'; }
});
$('#nhSalir').addEventListener('click',()=>{ if(auth) AU.signOut(auth); });

/* ---------- Verificación de correo ---------- */
function showVerify(){
  setView('verify'); $('#vErr').textContent='';
  $('#vMsg').textContent='Te mandamos un correo a '+(me.email||'')+' para confirmar que es tuyo.';
  verifVigilar();
}
/* Detecta solo cuando el correo ya está verificado (al volver a la app y cada pocos segundos), sin tener que tocar el botón. */
let verifTimer=null, verifBusy=false;
async function verifComprobar(manual){
  if(verifBusy||!me||vistaActual!=='verify') return false;
  verifBusy=true;
  try{
    await me.reload(); await me.getIdToken(true);
    if(me.emailVerified){ clearTimeout(verifTimer); verifTimer=null; resolveHogar(); return true; }
    if(manual) $('#vErr').textContent='Todavía no figura verificado. Abre el enlace del correo y prueba de nuevo.';
  }catch(e){ if(manual) $('#vErr').textContent='No se pudo comprobar ('+((e&&e.code)||'error')+').'; }
  finally{ verifBusy=false; }
  return false;
}
function verifVigilar(){
  clearTimeout(verifTimer);
  if(vistaActual!=='verify'||!me){ verifTimer=null; return; }
  verifTimer=setTimeout(async()=>{ if(!document.hidden) await verifComprobar(false); verifVigilar(); },4000);
}
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&vistaActual==='verify') verifComprobar(false); });
window.addEventListener('focus',()=>{ if(vistaActual==='verify') verifComprobar(false); });
$('#vOk').addEventListener('click',()=>verifComprobar(true));
$('#vResend').addEventListener('click',async()=>{
  $('#vErr').textContent='';
  try{ await AU.sendEmailVerification(me); toast('Te lo reenviamos'); }
  catch(e){ $('#vErr').textContent=(e&&e.code==='auth/too-many-requests')?'Espera unos minutos antes de pedir otro.':'No se pudo reenviar.'; }
});
$('#vSalir').addEventListener('click',()=>{ if(auth) AU.signOut(auth); });

/* ---------- Eliminar cuenta y datos ---------- */
async function deleteAllInCol(colRef){
  const snap=await (e2eRawFS||FS).getDocs(colRef);      /* sin descifrar: borrar funciona aunque no se pueda abrir la llave */
  for(const d of snap.docs) await FS.deleteDoc(d.ref);
}
function askDeleteAccount(){
  const body=el('div');
  const p=el('p','small');
  p.textContent='Se borra tu cuenta para siempre. Si eres la única persona del hogar, también se borran todos sus datos (meses, papelera, ahorro y lista de compras). Si tu pareja sigue en el hogar, ella conserva los datos. No se puede deshacer.';
  const l=el('label'); l.append('Escribe tu clave para confirmar: ');
  const inp=el('input'); inp.type='password'; inp.className='txt'; inp.autocomplete='current-password'; l.append(inp);
  const err=el('p','err'); err.setAttribute('role','alert');
  body.append(p,l,err);
  modal('Eliminar mi cuenta',body,[
    {label:'Cancelar'},
    {label:'Eliminar para siempre',cls:'danger',onClick:()=>{ doDeleteAccount(inp.value,err); return false; }}
  ]);
}
async function doDeleteAccount(pass,errEl){
  errEl.textContent='';
  if(!pass){ errEl.textContent='Escribe tu clave.'; return; }
  try{
    await AU.reauthenticateWithCredential(me,AU.EmailAuthProvider.credential(me.email,pass));
  }catch(e){ errEl.textContent='La clave no es correcta.'; return; }
  errEl.textContent='Borrando…';
  try{
    const hRef=FS.doc(db,'hogares',hogarId);
    const hSnap=await FS.getDoc(hRef);
    const miembros=hSnap.exists()?(hSnap.data().miembros||[]):[];
    if(miembros.length<=1){
      stopListening();
      for(const c of ['meses','papelera','ahorro','catalogo','notas']) await deleteAllInCol(FS.collection(db,'hogares',hogarId,c));
      const code=hSnap.exists()?hSnap.data().codigoHogar:null;
      if(code) await FS.deleteDoc(FS.doc(db,'codigosHogar',code));
      await FS.deleteDoc(hRef);
    } else {
      stopListening();
      await FS.updateDoc(hRef,{miembros:miembros.filter(u=>u!==me.uid)});
    }
    await AU.deleteUser(me);
    closeModal(); toast('Tu cuenta fue eliminada');
  }catch(e){ errEl.textContent='No se pudo eliminar ('+((e&&e.code)||'error')+'). Prueba de nuevo.'; }
}
function stopListening(){ if(unsub){ try{unsub();}catch(e){} unsub=null; } clearTimeout(saveTimer); clearTimeout(retryTimer); dirty.clear(); }

/* ---------- Bloqueo de la app (huella/rostro o PIN) ---------- */
/* Es un bloqueo local de este teléfono: la sesión de Firebase sigue abierta, pero la pantalla
   queda tapada hasta verificar. El método biométrico lo decide el teléfono (huella, rostro o bloqueo de pantalla). */
const LK='lfh.lock';
let lockCfg=null, lockBusy=false, lockHiddenAt=0, lockFails=0;
const lkEnc=new TextEncoder();
const lkB64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const lkUn64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const lkRand=n=>crypto.getRandomValues(new Uint8Array(n));
function lkLoad(){ try{ const c=JSON.parse(localStorage.getItem(LK)||'null'); if(c&&(c.mode==='bio'&&c.cred||c.mode==='pin'&&c.hash&&c.salt)) return c; }catch(e){} return null; }
function lkStore(c){ lockCfg=c; try{ if(c) localStorage.setItem(LK,JSON.stringify(c)); else localStorage.removeItem(LK); }catch(e){} }
async function lkHash(pin,salt){
  const k=await crypto.subtle.importKey('raw',lkEnc.encode(pin),'PBKDF2',false,['deriveBits']);
  return lkB64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:150000},k,256));
}
/* En la app de Android (APK) se usa el bloqueo del teléfono: huella, rostro, patrón o PIN del teléfono (complemento nativo).
   En el navegador se usa WebAuthn como antes. */
function lkNativo(){ try{ return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()); }catch(e){ return false; } }
function lkPlugin(){ /* la app carga la web desde internet: el puente nativo solo ofrece Capacitor.Plugins (no registerPlugin) */ const P=(Capacitor.Plugins||{}).BiometricAuthNative; if(P) return P; if(Capacitor.registerPlugin) return Capacitor.registerPlugin('BiometricAuthNative'); throw new Error('sin-plugin'); }
async function lkNativoAuth(){
  await lkPlugin().internalAuthenticate({reason:'Desbloquear Finanzas del Hogar en Orden',androidTitle:'Finanzas del Hogar en Orden',androidSubtitle:'Usa tu huella, rostro, patrón o PIN del teléfono',allowDeviceCredential:true,androidConfirmationRequired:false,cancelTitle:'Cancelar'});
}
async function lkBioOk(){
  if(lkNativo()){ try{ const r=await lkPlugin().checkBiometry(); return !!(r&&(r.isAvailable||r.deviceIsSecure)); }catch(e){ return false; } }
  try{ return !!(window.PublicKeyCredential && navigator.credentials && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); }catch(e){ return false; }
}
async function lkBioRegistrar(){
  if(lkNativo()){ await lkNativoAuth(); return 'native'; }
  const c=await navigator.credentials.create({publicKey:{
    challenge:lkRand(32), rp:{name:'Finanzas del Hogar en Orden'},
    user:{id:lkRand(16),name:'hogar',displayName:'Finanzas del Hogar en Orden'},
    pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
    authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},
    timeout:60000}});
  return lkB64(c.rawId);
}
async function lkBioVerificar(){
  if(lkNativo()){ await lkNativoAuth(); return; }
  await navigator.credentials.get({publicKey:{
    challenge:lkRand(32), userVerification:'required', timeout:60000,
    allowCredentials:[{type:'public-key',id:lkUn64(lockCfg.cred),transports:['internal']}]}});
}
function lkMostrar(){
  if(!lockCfg) return;
  $('#lockScreen').hidden=false; document.body.style.overflow='hidden';
  $('#lkErr').textContent=''; $('#lkPinIn').value='';
  const bio=lockCfg.mode==='bio';
  $('#lkBioBtn').hidden=!bio; $('#lkPinForm').hidden=bio;
  $('#lkSalir').textContent=bio?'Cerrar sesión':'Olvidé mi PIN / Cerrar sesión';
  if(bio) lkDesbloquearBio(); else setTimeout(()=>{ try{$('#lkPinIn').focus();}catch(e){} },50);
}
function lkOcultar(){ $('#lockScreen').hidden=true; document.body.style.overflow=''; lockFails=0; }
async function lkDesbloquearBio(){
  if(lockBusy) return; lockBusy=true; $('#lkErr').textContent='';
  try{ await lkBioVerificar(); lkOcultar(); }
  catch(e){ $('#lkErr').textContent='No se pudo verificar. Toca el botón para intentar de nuevo.'; }
  finally{ lockBusy=false; }
}
function lkFalla(){
  lockFails++;
  if(lockFails>=5){ lkStore(null); lkOcultar(); toast('Demasiados intentos. Inicia sesión de nuevo.'); if(auth) AU.signOut(auth); return; }
  $('#lkErr').textContent='PIN incorrecto. Intentos restantes: '+(5-lockFails);
}
$('#lkBioBtn').addEventListener('click',lkDesbloquearBio);
$('#lkPinForm').addEventListener('submit',async ev=>{
  ev.preventDefault(); const pin=$('#lkPinIn').value; $('#lkPinIn').value='';
  if(!lockCfg||!/^\d{4,6}$/.test(pin)){ lkFalla(); return; }
  try{ if(await lkHash(pin,lkUn64(lockCfg.salt))===lockCfg.hash) lkOcultar(); else lkFalla(); }catch(e){ lkFalla(); }
});
$('#lkSalir').addEventListener('click',()=>{ lkStore(null); lkOcultar(); if(auth) AU.signOut(auth); });
document.addEventListener('visibilitychange',()=>{
  if(!lockCfg) return;
  if(document.hidden){ if(!lockBusy) lockHiddenAt=Date.now(); return; }
  if(lockBusy||!lockHiddenAt||!me) return;
  const lejos=(Date.now()-lockHiddenAt)/60000; lockHiddenAt=0;
  if(lejos>=(lockCfg.min||0) && $('#lockScreen').hidden) lkMostrar();
});
/* Pantalla de configuración */
async function lkAbrirCfg(){
  const bioOk=await lkBioOk();
  $('#lkBioOpt').hidden=!bioOk;
  $('#lkBioNote').textContent=bioOk?'(huella, rostro o patrón, según tu teléfono)':'';
  const modo=lockCfg?lockCfg.mode:'off';
  document.querySelectorAll('input[name=lkMode]').forEach(r=>{ r.checked=r.value===modo; });
  $('#lkTime').value=String(lockCfg?lockCfg.min:1);
  $('#lkPin1').value=''; $('#lkPin2').value=''; $('#lkCfgErr').textContent='';
  lkVistaCfg(); $('#lockCfg').hidden=false;
}
function lkModoSel(){ const r=document.querySelector('input[name=lkMode]:checked'); return r?r.value:'off'; }
function lkVistaCfg(){
  const m=lkModoSel();
  $('#lkPinBox').hidden=m!=='pin'; $('#lkTimeBox').hidden=m==='off';
}
document.querySelectorAll('input[name=lkMode]').forEach(r=>r.addEventListener('change',lkVistaCfg));
$('#lockBtn').addEventListener('click',lkAbrirCfg);
$('#lkCancel').addEventListener('click',()=>{ $('#lockCfg').hidden=true; });
$('#lkSave').addEventListener('click',async ()=>{
  const m=lkModoSel(), min=parseInt($('#lkTime').value,10)||0, err=$('#lkCfgErr'); err.textContent='';
  try{
    if(m==='off'){ lkStore(null); toast('Bloqueo desactivado'); }
    else if(m==='bio'){
      if(lockCfg&&lockCfg.mode==='bio') lkStore({...lockCfg,min});
      else lkStore({mode:'bio',cred:await lkBioRegistrar(),min});
      toast('Bloqueo con huella o rostro activado');
    } else {
      const p1=$('#lkPin1').value, p2=$('#lkPin2').value;
      if(!(lockCfg&&lockCfg.mode==='pin'&&!p1&&!p2)){
        if(!/^\d{4,6}$/.test(p1)){ err.textContent='El PIN debe tener de 4 a 6 números.'; return; }
        if(p1!==p2){ err.textContent='Los PIN no coinciden.'; return; }
        const salt=lkRand(16); lkStore({mode:'pin',salt:lkB64(salt),hash:await lkHash(p1,salt),min});
      } else lkStore({...lockCfg,min});
      toast('Bloqueo con PIN activado');
    }
    $('#lockCfg').hidden=true;
  }catch(e){ err.textContent='No se pudo activar. Si cancelaste la verificación del teléfono, inténtalo de nuevo.'; }
});
lockCfg=lkLoad();
if(lockCfg) lkMostrar();

/* ---------- Cierre de sesión por inactividad (en este teléfono) ---------- */
/* El bloqueo con huella/PIN solo tapa la pantalla. Esto cierra la sesión de verdad si pasan varios días sin abrir la app
   (la llave de cifrado se conserva en el teléfono para no pedir la clave del hogar al volver a entrar). Se mide con la hora del teléfono. */
const IDLE_KEY='lfh.idleDias', ACT_KEY='lfh.ultimaActividad';
const IDLE_OPC=[[0,'Nunca'],[3,'3 días'],[7,'7 días'],[14,'14 días (recomendado)'],[30,'30 días']];
function idleDias(){
  try{ const v=localStorage.getItem(IDLE_KEY); if(v!=null){ const n=Number(v); if(IDLE_OPC.some(o=>o[0]===n)) return n; } }catch(e){}
  return 14;
}
function idleGuardar(d){ try{ localStorage.setItem(IDLE_KEY,String(d)); }catch(e){} idleMarcar(true); }
let idleUlt=0;
function idleMarcar(forzar){
  const t=Date.now(); if(!forzar && t-idleUlt<60000) return; idleUlt=t;
  try{ localStorage.setItem(ACT_KEY,String(t)); }catch(e){}
}
function idleExpirado(){
  const d=idleDias(); if(!d) return false;
  let ult=0; try{ ult=Number(localStorage.getItem(ACT_KEY))||0; }catch(e){}
  if(!ult) return false;
  return (Date.now()-ult)>d*86400000;
}
function idleCerrar(){
  try{ localStorage.removeItem(ACT_KEY); }catch(e){}
  toast('Cerramos tu sesión porque pasaron varios días sin usar la app. Ingresa de nuevo.');
  if(auth) AU.signOut(auth);
}
['pointerdown','keydown','scroll'].forEach(ev=>document.addEventListener(ev,()=>{ if(me) idleMarcar(false); },{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&me){ if(idleExpirado()) idleCerrar(); else idleMarcar(true); } });

/* ---------- Verificación en dos pasos (opcional): código de 6 números de una app autenticadora (Google Authenticator, etc.) ---------- */
/* Hay que activarla una vez en Firebase (Authentication → Método de acceso → Autenticación multifactor → TOTP). Si no está activada, la app lo avisa y todo sigue igual. */
function dpFactores(){ try{ return AU.multiFactor(auth.currentUser).enrolledFactors.filter(f=>f.factorId==='totp'); }catch(e){ return []; } }
function dpError(e){
  const c=(e&&e.code)||'';
  if(c==='auth/requires-recent-login') return 'Por seguridad, cierra sesión, vuelve a entrar con tu clave y repite este paso.';
  if(c==='auth/operation-not-allowed'||c==='auth/unsupported-first-factor'||c==='auth/admin-restricted-operation') return 'La verificación en dos pasos todavía no está activada en Firebase (hay que activarla una vez en la consola).';
  if(c==='auth/unverified-email') return 'Primero verifica tu correo.';
  if(c==='auth/invalid-verification-code'||c==='auth/code-expired') return 'Ese código no es correcto o venció. Escribe el que muestra tu app ahora.';
  if(c==='auth/network-request-failed') return 'Sin conexión a internet.';
  return 'No se pudo completar ('+(c||'error')+').';
}
/* Pantalla de ingreso: la cuenta tiene el segundo paso activado y pide el código. Devuelve una promesa que termina cuando entra o se cancela. */
function dpDesafio(e){
  const res=AU.getMultiFactorResolver(auth,e);
  const hint=(res.hints||[]).find(h=>h.factorId==='totp');
  if(!hint) return Promise.reject(e);
  return new Promise((ok,no)=>{
    const w=el('div'); const p=el('p'); p.textContent='Abre tu app autenticadora y escribe el código de 6 números de «Finanzas del Hogar en Orden».'; w.append(p);
    const inp=el('input','txt'); inp.type='text'; inp.inputMode='numeric'; inp.maxLength=6; inp.autocomplete='one-time-code'; inp.setAttribute('aria-label','Código de 6 números'); inp.style.cssText='width:100%; box-sizing:border-box; font-size:22px; letter-spacing:.3em; text-align:center';
    const er=el('p','err'); er.style.minHeight='1.2em'; w.append(inp,er);
    let ocupado=false;
    const verificar=async()=>{
      if(ocupado) return; const code=inp.value.trim();
      if(!/^\d{6}$/.test(code)){ er.textContent='Son 6 números.'; return; }
      ocupado=true; er.textContent='';
      try{ await res.resolveSignIn(AU.TotpMultiFactorGenerator.assertionForSignIn(hint.uid,code)); closeModal(); ok(); }
      catch(x){ er.textContent=dpError(x); inp.value=''; inp.focus(); }
      ocupado=false;
    };
    inp.addEventListener('keydown',ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); verificar(); } });
    modal('Verificación en dos pasos',w,[{label:'Cancelar',onClick:()=>{ no(Object.assign(new Error('cancelado'),{code:'dp/cancelado'})); }},{label:'Verificar',cls:'primary',onClick:()=>{ verificar(); return false; }}]);
    setTimeout(()=>inp.focus(),80);
  });
}
async function dpActivar(onListo){
  const user=auth&&auth.currentUser; if(!user){ toast('Entra primero con tu cuenta'); return; }
  let secret;
  try{ secret=await AU.TotpMultiFactorGenerator.generateSecret(await AU.multiFactor(user).getSession()); }
  catch(e){ toast(dpError(e)); return; }
  const url=secret.generateQrCodeUrl(user.email||'cuenta','Finanzas del Hogar en Orden');
  const w=el('div');
  const ol=el('ol'); ol.style.cssText='margin:0 0 10px; padding-left:20px';
  ['Instala una app autenticadora en tu teléfono (Google Authenticator, Microsoft Authenticator, Authy…).',
   'En la app elige «Agregar cuenta» → «Ingresar clave de configuración» y escribe esta clave (o toca el botón de abajo):',
  ].forEach(t=>{ const li=el('li'); li.textContent=t; ol.append(li); });
  const k=el('code'); k.textContent=secret.secretKey; k.style.cssText='display:block; word-break:break-all; font-size:16px; padding:8px; margin:6px 0; background:rgba(127,127,127,.15); border-radius:8px; user-select:all';
  const b1=el('a','btn'); b1.href=url; b1.textContent='Abrir en mi app autenticadora'; b1.style.cssText='display:inline-block; margin-right:8px; text-decoration:none';
  const b2=el('button','btn'); b2.type='button'; b2.textContent='Copiar clave'; b2.addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText(secret.secretKey); toast('Clave copiada'); }catch(e){ toast('Copia la clave a mano'); } });
  const li3=el('p'); li3.textContent='Luego escribe aquí el código de 6 números que te muestra la app:'; li3.style.margin='12px 0 6px';
  const inp=el('input','txt'); inp.type='text'; inp.inputMode='numeric'; inp.maxLength=6; inp.autocomplete='one-time-code'; inp.setAttribute('aria-label','Código de 6 números'); inp.style.cssText='width:100%; box-sizing:border-box; font-size:22px; letter-spacing:.3em; text-align:center';
  const er=el('p','err'); er.style.minHeight='1.2em';
  w.append(ol,k,b1,b2,li3,inp,er);
  let ocupado=false;
  const confirmar=async()=>{
    if(ocupado) return; const code=inp.value.trim();
    if(!/^\d{6}$/.test(code)){ er.textContent='Son 6 números.'; return; }
    ocupado=true; er.textContent='';
    try{ await AU.multiFactor(user).enroll(AU.TotpMultiFactorGenerator.assertionForEnrollment(secret,code),'Mi teléfono'); closeModal(); toast('Verificación en dos pasos activada'); if(onListo) onListo(); }
    catch(x){ er.textContent=dpError(x); inp.value=''; }
    ocupado=false;
  };
  inp.addEventListener('keydown',ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); confirmar(); } });
  modal('Activar verificación en dos pasos',w,[{label:'Cancelar'},{label:'Activar',cls:'primary',onClick:()=>{ confirmar(); return false; }}]);
}
async function dpDesactivar(onListo){
  const user=auth&&auth.currentUser, f=dpFactores()[0]; if(!user||!f) return;
  try{ await AU.multiFactor(user).unenroll(f); toast('Verificación en dos pasos desactivada'); if(onListo) onListo(); }
  catch(e){ toast(dpError(e)); }
}
function dpTarjeta(){
  const s=el('section','card'); s.style.marginTop='16px';
  const h=el('header'); const t=el('h2'); t.textContent='Verificación en dos pasos'; h.append(t); s.append(h);
  const p=el('p','small'); p.style.margin='6px 4px'; p.textContent='Protege tu cuenta con un código de 6 números de una app autenticadora, además de tu clave. Es opcional.'; s.append(p);
  const est=el('p'); est.style.cssText='margin:6px 4px; font-weight:700'; s.append(est);
  const bt=el('button','btn'); bt.type='button'; s.append(bt);
  const pinta=()=>{
    const on=dpFactores().length>0;
    est.textContent=on?'✓ Activada en esta cuenta':'Desactivada';
    bt.textContent=on?'Desactivar':'Activar'; bt.className='btn'+(on?' danger':' primary');
  };
  bt.addEventListener('click',()=>{ if(dpFactores().length) dpDesactivar(pinta); else dpActivar(pinta); });
  pinta(); return s;
}
