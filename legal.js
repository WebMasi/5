(function(){
  const KEY='teavixo_cookie_preferences_v1';
  const defaults={essential:true,analytics:false,ads:false,updatedAt:new Date().toISOString()};
  function read(){try{return JSON.parse(localStorage.getItem(KEY))||null}catch(_){return null}}
  function save(value){try{localStorage.setItem(KEY,JSON.stringify(value));return true}catch(_){return false}}
  const analytics=document.getElementById('analytics'),ads=document.getElementById('ads');
  if(analytics)analytics.checked=false;if(ads)ads.checked=false;
  const msg=document.getElementById('prefMessage');
  function persist(){const ok=save(defaults);if(msg)msg.textContent=ok?'Tus preferencias se guardaron en este dispositivo.':'No fue posible guardar la preferencia en este navegador.';}
  document.getElementById('savePrefs')?.addEventListener('click',persist);
  document.getElementById('rejectOptional')?.addEventListener('click',persist);
})();
(function(){
 const KEY='teavixo_cookie_preferences_v1';
 let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){}
 if(saved)return;
 const box=document.createElement('section');box.className='cookie-notice';box.setAttribute('aria-label','Aviso de privacidad y cookies');
 box.innerHTML='<div><strong>Tu privacidad importa</strong><p>TeAviXo utiliza almacenamiento esencial para recordar ajustes. No activamos analítica ni publicidad personalizada. Puedes consultar la <a href="privacy.html">política de privacidad</a> y cambiar tus <a href="cookies.html">preferencias</a>.</p></div><div class="cookie-actions"><button type="button" data-choice="ok">Aceptar</button><button type="button" class="secondary" data-choice="no">Rechazar opcionales</button></div>';
 function close(){try{localStorage.setItem(KEY,JSON.stringify({essential:true,analytics:false,ads:false,updatedAt:new Date().toISOString()}))}catch(_){}box.remove()}
 box.addEventListener('click',e=>{if(e.target.closest('button'))close()});document.body.appendChild(box);
})();
