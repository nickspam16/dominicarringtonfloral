(function(){
  var ENDPOINT = 'https://mtnkkeftmcfxeygkbkja.supabase.co/functions/v1/floral-inquiry';
  var form = document.getElementById('inq'); if (!form) return;
  var ok = document.getElementById('inq-ok'), fail = document.getElementById('inq-fail'), wait = document.getElementById('inq-wait');
  var btn = form.querySelector('button'), started = Date.now();
  var PLACES = ['santa monica','venice','brentwood','pacific palisades','palisades','bel air','beverly hills','west hollywood','malibu','los angeles'];
  var m = /[?&]for=([a-z-]+)/.exec(location.search);
  if (m) { var map = {dinner:'dinner-party',event:'private-event',weekly:'weekly-home',oneoff:'one-off',wedding:'wedding',installation:'installation',other:'other'}; var v = map[m[1]]; if (v) form.elements.kind.value = v; }
  function bucket(a){ a = (a||'').toLowerCase(); for (var i=0;i<PLACES.length;i++) if (a.indexOf(PLACES[i])>-1) return PLACES[i]; return 'other'; }
  function track(kind, area, okFlag){ if (window.dcfSend) window.dcfSend('inquiry_submit', { kind: kind, area: bucket(area), ok: okFlag }); }
  function show(el){ [ok,fail,wait].forEach(function(x){ x.hidden = (x !== el); }); if (el) el.scrollIntoView({block:'center'}); }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var f = form.elements;
    if (f.website.value) { form.hidden = true; show(ok); return; }           // honeypot: pretend success, send nothing
    if (Date.now() - started < 3000) { show(wait); return; }                  // too fast for a person
    btn.disabled = true;
    var body = { name: f.name.value, email: f.email.value, phone: f.phone.value, kind: f.kind.value, date_needed: f.date_needed.value,
      area: f.area.value, guests: f.guests.value, message: f.message.value, website: '', started: started,
      page: location.pathname, referrer: document.referrer || '' };
    var ctl = ('AbortController' in window) ? new AbortController() : null, to = setTimeout(function(){ if (ctl) ctl.abort(); }, 15000);
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function(r){ return r.json().then(function(j){ return !!(r.ok && j && j.ok); }, function(){ return false; }); })
      .catch(function(){ return false; })
      .then(function(good){
        clearTimeout(to);
        track(body.kind, body.area, good);
        if (good) { form.hidden = true; show(ok); } else { btn.disabled = false; show(fail); }
      });
  });
})();
