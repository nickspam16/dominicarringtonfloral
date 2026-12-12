/* First-party analytics (cookieless, anonymous), same events table and logic as the home page.
   Events land in a private database only we can read. No cookies, no cross-visit tracking, no personal data. */
(function(){
  var live = location.protocol.indexOf('http') === 0 && location.hostname !== 'localhost' && !navigator.webdriver;
  var API = 'https://mtnkkeftmcfxeygkbkja.supabase.co/rest/v1/floral_site_events';
  var KEY = 'sb_publishable_OipEgSTTKx0LBNM4Am2wiA_9Ogx0lQh';
  function uuid(){
    if (crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){
      var r=Math.random()*16|0; return (c==='x'?r:(r&0x3|0x8)).toString(16);
    });
  }
  var SID = uuid(), t0 = Date.now(), maxScroll = 0, ended = false;
  function send(event, detail){
    if (!live) return;
    try {
      fetch(API, {
        method: 'POST', keepalive: true,
        headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({
          session_id: SID, event: event, detail: detail || {},
          path: location.pathname,
          referrer: (document.referrer || '').slice(0, 300) || null,
          ua: navigator.userAgent.slice(0, 300),
          viewport: innerWidth + 'x' + innerHeight,
          lang: navigator.language
        })
      }).catch(function(){});
    } catch (e) {}
  }
  window.dcfSend = send;
  send('pageview');
  document.querySelectorAll('.contact a').forEach(function(a){
    a.addEventListener('click', function(){
      var ev = a.href.indexOf('mailto:') === 0 ? 'email_click' : (a.href.indexOf('tel:') === 0 ? 'phone_click' : 'instagram_click');
      send(ev, { placement: 'footer' });
    });
  });
  document.querySelectorAll('.cta a, .sitenav a').forEach(function(a){
    a.addEventListener('click', function(){ send('nav_click', { to: a.getAttribute('href') }); });
  });
  addEventListener('scroll', function(){
    var d = document.documentElement;
    var pct = Math.round((scrollY + innerHeight) / d.scrollHeight * 100);
    if (pct > maxScroll) maxScroll = Math.min(pct, 100);
  }, { passive: true });
  function endSession(){
    if (ended) return; ended = true;
    send('session_end', { seconds: Math.round((Date.now() - t0) / 1000), max_scroll_pct: maxScroll });
  }
  addEventListener('pagehide', endSession);
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'hidden') endSession(); });
})();
