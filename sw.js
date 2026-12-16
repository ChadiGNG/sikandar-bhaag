/* Bhaag Sikandar Bhaag: offline support. Version badhao jab files badlo. */
var V='bsb-v2';
var CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-512-maskable.png','apple-touch-icon.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k.indexOf('bsb-')===0&&k.indexOf(V)!==0}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.hostname.indexOf('supabase.co')>=0)return;
  if(u.origin===location.origin){
    e.respondWith(
      fetch(r).then(function(res){
        if(res&&res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}
        return res;
      }).catch(function(){
        return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')});
      })
    );
    return;
  }
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(V+'-fonts').then(function(c){
      return c.match(r).then(function(m){
        var f=fetch(r).then(function(res){c.put(r,res.clone());return res}).catch(function(){return m||Response.error()});
        return m||f;
      });
    }));
  }
});
