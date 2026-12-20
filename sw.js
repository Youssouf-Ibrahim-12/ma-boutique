var CACHE='ma-boutique-cache-v1';
var CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==CACHE}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}));
});
function put(req,res){if(res&&(res.ok||res.type==='opaque')){var c=res.clone();caches.open(CACHE).then(function(ch){ch.put(req,c)})}return res}
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.protocol!=='http:'&&url.protocol!=='https:')return;
  if(req.mode==='navigate'||(url.origin===location.origin&&/index\.html$|\/$/.test(url.pathname))){
    e.respondWith(new Promise(function(resolve){
      var done=false;
      var t=setTimeout(function(){caches.match('./index.html').then(function(m){if(m&&!done){done=true;resolve(m)}})},3000);
      fetch(req).then(function(r){clearTimeout(t);if(!done){done=true;resolve(put('./index.html',r))}else put('./index.html',r)}).catch(function(){clearTimeout(t);caches.match('./index.html').then(function(m){if(!done){done=true;resolve(m||new Response('Hors ligne',{status:503}))}})});
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function(m){
    var net=fetch(req).then(function(r){return put(req,r)}).catch(function(){return m});
    return m||net;
  }));
});
