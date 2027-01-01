(()=>{
  const $=id=>document.getElementById(id);
  const cfg=window.firebaseConfig;
  let auth,signup=false;
  try{
    if(!cfg||!cfg.apiKey||!cfg.projectId) throw new Error('Falta la configuración de Firebase en config.js.');
    if(!firebase.apps.length) firebase.initializeApp(cfg);
    auth=firebase.auth();
  }catch(e){$('authmsg').textContent=e.message;}
  if(auth) auth.onAuthStateChanged(user=>{if(user) location.replace('./3746592873.html');});
  $('authform').onsubmit=async ev=>{
    ev.preventDefault();
    if(!auth) return $('authmsg').textContent='Revisa la configuración de Firebase.';
    const email=$('email').value.trim(),password=$('password').value;
    $('authmsg').textContent='Procesando…';
    try{
      if(signup){await auth.createUserWithEmailAndPassword(email,password);$('authmsg').textContent='Cuenta creada correctamente. Abriendo tu panel…';}
      else{await auth.signInWithEmailAndPassword(email,password);$('authmsg').textContent='Acceso correcto. Abriendo tu panel…';}
    }catch(e){$('authmsg').textContent=e.message;}
  };
  $('signup').onclick=()=>{
    signup=!signup;
    $('authform').querySelector('button').textContent=signup?'Crear cuenta':'Iniciar sesión';
    $('signup').textContent=signup?'Volver a iniciar sesión':'Crear cuenta';
    $('authmsg').textContent='';
  };
})();
