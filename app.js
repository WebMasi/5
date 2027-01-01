(()=> {
  const $=id=>document.getElementById(id), cfg=window.firebaseConfig;
  const names={medical:'Cita médica',travel:'Viaje',meeting:'Reunión',appointment:'Cita pendiente',personal:'Personal',task:'Tarea'};
  const visuals={
    medical:{photo:'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=480&q=80',emoji:'✚',tone:'mint'},
    travel:{photo:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=480&q=80',emoji:'✈',tone:'sky'},
    meeting:{photo:'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=480&q=80',emoji:'◉',tone:'violet'},
    appointment:{photo:'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=480&q=80',emoji:'◷',tone:'amber'},
    personal:{photo:'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=480&q=80',emoji:'♡',tone:'rose'},
    task:{photo:'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=480&q=80',emoji:'✓',tone:'blue'}
  };
  const inspirations=[
    'Un pequeño paso hoy también cuenta.',
    'Organizar tu tiempo es regalarte tranquilidad.',
    'Haz espacio para lo importante.',
    'Avanza a tu ritmo, pero no dejes de avanzar.',
    'Cada pendiente completado libera espacio para nuevas ideas.',
    'Tu día mejora cuando empiezas por una prioridad.'
  ];
  function showInspiration(){
    const day=Math.floor(Date.now()/86400000);
    const current=Number($('inspire').dataset.index||day%inspirations.length);
    const next=(current+1)%inspirations.length;
    $('inspire').dataset.index=next;
    $('inspiretext').textContent=inspirations[next];
  }
  const esc=s=>String(s||'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const toast=s=>{$('toast').textContent=s;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',3000)};
  let auth,db,user=null,events=[],edit=null,signup=false,view='home',unsubscribeEvents=null;
  const themeToggle=$('darkmode');
  function applyTheme(enabled){document.documentElement.dataset.theme=enabled?'dark':'light';if(themeToggle)themeToggle.checked=enabled;try{localStorage.setItem('teavixo-theme',enabled?'dark':'light');}catch(_){}}
  let savedTheme='light';try{savedTheme=localStorage.getItem('teavixo-theme')||'light';}catch(_){}
  applyTheme(savedTheme==='dark');
  if(themeToggle)themeToggle.addEventListener('change',()=>applyTheme(themeToggle.checked));
  const reminderTimers=new Map();
  let swRegistration=null;
  try {
    if(!cfg || !cfg.apiKey || !cfg.projectId) throw new Error('Falta la configuración de Firebase.');
    if(!firebase.apps.length) firebase.initializeApp(cfg);
    auth=firebase.auth(); db=firebase.firestore();
  } catch(e) { toast(e.message); }

  function showPanel(){ $('app').hidden=false; $('calendar').hidden=true; $('events').hidden=true; $('settings').hidden=true; }
  function eventRow(e){
    const d=e.startsAt.toDate ? e.startsAt.toDate() : new Date(e.startsAt);
    const visual=visuals[e.type]||visuals.task;
    return `<article class="event-card ${visual.tone}">
      <div class="event-photo"><img src="${visual.photo}" alt="" loading="lazy" onerror="this.style.display='none';this.parentElement.classList.add('photo-fallback')"><span>${visual.emoji}</span></div>
      <div class="datebox"><b>${d.getDate()}</b>${d.toLocaleDateString('es-CO',{month:'short'})}</div>
      <div class="info"><strong>${esc(e.title)}</strong><small>${d.toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'})}${e.location?' · '+esc(e.location):''}</small><span class="tag">${names[e.type]||'Evento'}</span></div>
      <div class="event-actions"><button data-done="${e.id}" title="Cambiar estado" aria-label="Cambiar estado">${e.status==='completed'?'↶':'✓'}</button><button data-edit="${e.id}" title="Editar" aria-label="Editar">✎</button><button data-del="${e.id}" title="Eliminar" aria-label="Eliminar">×</button></div>
    </article>`;
  }
  const eventsRef=()=>db.collection('users').doc(user.uid).collection('events');
  function asDate(value){ return value && value.toDate ? value.toDate() : new Date(value); }
  function scheduleReminders(){
    for(const timer of reminderTimers.values()) clearTimeout(timer);
    reminderTimers.clear();
    if(!user || !('Notification' in window) || Notification.permission!=='granted') return;
    const now=Date.now();
    events.forEach(event=>{
      if(event.status==='completed') return;
      const starts=asDate(event.startsAt).getTime();
      (event.reminderMinutes||[]).forEach(minutes=>{
        const when=starts-(Number(minutes)*60000), delay=when-now;
        const key=event.id+':'+minutes;
        if(delay<=0 || delay>2147480000) return;
        const timer=setTimeout(async()=>{
          if(!user) return;
          try{
            const registration=swRegistration || await navigator.serviceWorker.ready;
            const lead=minutes>=1440?`${minutes/1440} día(s)`:minutes>=60?`${minutes/60} hora(s)`: `${minutes} minutos`;
            await registration.showNotification('TeAviXo · '+event.title,{
              body:'Tu evento comienza en '+lead+'.',
              icon:'./assets/teavixo-logo.webp',badge:'./assets/favicon.svg',
              tag:'teavixo-'+key,data:{url:'./'}
            });
          }catch(_){ toast('No se pudo mostrar un recordatorio.'); }
          reminderTimers.delete(key);
        },delay);
        reminderTimers.set(key,timer);
      });
    });
  }
  function subscribeEvents(){
    if(unsubscribeEvents) unsubscribeEvents();
    unsubscribeEvents=eventsRef().orderBy('startsAt','asc').onSnapshot(snap=>{
      events=snap.docs.map(doc=>({id:doc.id,...doc.data()}));
      render();scheduleReminders();
    },e=>toast('No se pudieron sincronizar los eventos: '+e.message));
  }
  if($('inspiretext')){$('inspire').dataset.index=Math.floor(Date.now()/86400000)%inspirations.length;$('inspiretext').textContent=inspirations[Number($('inspire').dataset.index)];$('another-inspire').onclick=showInspiration;}
  function render(){
    const now=new Date(),day=new Date();day.setHours(0,0,0,0);
    const week=new Date(day);week.setDate(week.getDate()+7);
    const upcoming=events.filter(e=>e.status!=='completed' && (e.startsAt.toDate?e.startsAt.toDate():new Date(e.startsAt))>=day);
    const dateOf=e=>e.startsAt.toDate?e.startsAt.toDate():new Date(e.startsAt);
    $('todaycount').textContent=upcoming.filter(e=>dateOf(e)<new Date(day.getTime()+86400000)).length;
    $('weekcount').textContent=upcoming.filter(e=>dateOf(e)<week).length;
    $('pendingcount').textContent=events.filter(e=>e.status!=='completed').length;
    const completed=events.filter(e=>e.status==='completed').length;
    const progress=events.length?Math.round(completed/events.length*100):0;
    $('progressvalue').textContent=progress+'%';
    $('progressbar').style.width=progress+'%';
    $('progresscaption').textContent=events.length?`${completed} de ${events.length} eventos completados`:'Cuando completes eventos, verás tu progreso aquí.';
    const hour=now.getHours();
    $('greeting').textContent=hour<12?'¡Buenos días!':hour<19?'¡Buenas tardes!':'¡Buenas noches!';

    $('today').textContent=now.toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'});
    $('list').innerHTML=upcoming.length?upcoming.slice(0,10).map(eventRow).join(''):'<p>No tienes próximos eventos. Crea tu primer recordatorio.</p>';
    $('all').innerHTML=events.map(eventRow).join('')||'<p>No hay eventos todavía.</p>';
    const grouped={};events.forEach(e=>{const k=dateOf(e).toLocaleDateString('es-CO');(grouped[k]??=[]).push(e);});
    $('cal').innerHTML=Object.entries(grouped).map(([k,v])=>`<h3>${k}</h3>${v.map(eventRow).join('')}`).join('')||'<p>Sin eventos.</p>';
  }
  async function save(ev){
    ev.preventDefault();
    const date=new Date($('date').value);
    if(Number.isNaN(date.getTime())) return $('formmsg').textContent='Selecciona una fecha válida.';
    const payload={title:$('title').value.trim(),type:$('type').value,startsAt:firebase.firestore.Timestamp.fromDate(date),location:$('location').value.trim(),notes:$('notes').value.trim(),reminderMinutes:[...document.querySelectorAll('fieldset input:checked')].map(x=>+x.value),status:'pending',updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
    try{
      if(edit) await eventsRef().doc(edit).update(payload);
      else await eventsRef().add({...payload,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
      $('modal').close();edit=null;$('eventform').reset();toast('Evento guardado y sincronizado.');
    }catch(e){$('formmsg').textContent=e.message;}
  }
  function create(){
    edit=null;$('eventform').reset();
    $('date').value=new Date(Date.now()+3600000-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
    $('modaltitle').textContent='Nuevo recordatorio';$('modal').showModal();
  }
  async function listAction(ev){
    const target=ev.target.closest('button');if(!target)return;
    const id=target.dataset.done||target.dataset.edit||target.dataset.del;if(!id)return;
    const item=events.find(x=>x.id===id);if(!item)return;
    if(target.dataset.edit!==undefined){
      edit=id;$('title').value=item.title;$('type').value=item.type;
      const d=item.startsAt.toDate?item.startsAt.toDate():new Date(item.startsAt);
      $('date').value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
      $('location').value=item.location||'';$('notes').value=item.notes||'';
      document.querySelectorAll('fieldset input').forEach(x=>x.checked=(item.reminderMinutes||[]).includes(+x.value));
      $('modaltitle').textContent='Editar recordatorio';$('modal').showModal();
    } else if(target.dataset.done!==undefined){
      try{await eventsRef().doc(id).update({status:item.status==='completed'?'pending':'completed'});if(item.status!=='completed'){toast('¡Excelente! Un pendiente menos ✨');document.body.classList.remove('celebrate');void document.body.offsetWidth;document.body.classList.add('celebrate');setTimeout(()=>document.body.classList.remove('celebrate'),900);}}
      catch(e){toast(e.message);}
    } else if(confirm('¿Eliminar este evento?')){
      try{await eventsRef().doc(id).delete();}catch(e){toast(e.message);}
    }
  }
  async function enableNotifications(){
    if(!('Notification' in window)) return toast('Este navegador no admite notificaciones.');
    if(!('serviceWorker' in navigator)) return toast('Este navegador no admite la aplicación instalable.');
    try{
      const permission=await Notification.requestPermission();
      if(permission!=='granted') return toast('No se concedió permiso para notificaciones.');
      swRegistration=await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
      scheduleReminders();
      toast('Recordatorios activados en este dispositivo.');
    }catch(e){toast('No se pudieron activar las notificaciones: '+e.message);}
  }
  $('eventform').onsubmit=save;$('new').onclick=create;if($('new-from-banner'))$('new-from-banner').onclick=create;$('cancel').onclick=()=>$('modal').close();$('push').onclick=enableNotifications;
  $('logout').onclick=async()=>{if(auth)await auth.signOut();location.replace('./auth.html');};
  ['list','all','cal'].forEach(id=>$(id).addEventListener('click',listAction));
  document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
    view=b.dataset.view;$('app').hidden=view!=='home';$('calendar').hidden=view!=='calendar';$('events').hidden=view!=='events';$('settings').hidden=view!=='settings';
    $('heading').textContent={home:'Tu resumen',calendar:'Calendario',events:'Todos los eventos',settings:'Configuración'}[view];
  });
  $('search').oninput=e=>$('all').innerHTML=events.filter(x=>x.title.toLowerCase().includes(e.target.value.toLowerCase())).map(eventRow).join('');
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async reg=>{swRegistration=reg;try{await reg.update();}catch(_){}}).catch(()=>{});
  if(auth) auth.onAuthStateChanged(async current=>{
    user=current;
    if(user){showPanel();subscribeEvents();}
    else{if(unsubscribeEvents){unsubscribeEvents();unsubscribeEvents=null;}for(const t of reminderTimers.values())clearTimeout(t);reminderTimers.clear();events=[];location.replace('./auth.html');}
  });
})();