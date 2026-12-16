var C="ascent-v11",F=["/","/manifest.webmanifest","/icon-192.png","/icon-512.png","/apple-touch-icon.png"];
function clean(r){if(!r.redirected)return Promise.resolve(r);return r.blob().then(function(b){return new Response(b,{status:200,statusText:"OK",headers:r.headers})})}
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return Promise.all(F.map(function(u){return fetch(new Request(u,{cache:"reload"})).then(clean).then(function(r){return c.put(u,r)})}))}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var q=e.request;if(q.method!=="GET")return;
  if(q.mode==="navigate"){
    e.respondWith(fetch(q).then(clean).then(function(r){var cp=r.clone();caches.open(C).then(function(c){c.put("/",cp)});return r}).catch(function(){return caches.match("/")}));return}
  e.respondWith(caches.match(q).then(function(hit){
    var net=fetch(q).then(function(r){if(r&&(r.ok||r.type==="opaque")){var cp=r.clone();caches.open(C).then(function(c){c.put(q,cp)})}return r}).catch(function(){return hit||Response.error()});
    return hit||net}))});
