const CACHE_NAME='room00-shell-v1';
const APP_SHELL=['/room-00/','/room-00/manifest.json','/room-00/icon.svg'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(request).then(response=>{
  if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
  return response;
 }).catch(()=>caches.match(request).then(cached=>cached||caches.match('/room-00/'))));
});
self.addEventListener('push',event=>{
 let data={title:'ROOM 00',body:'هناك أثر جديد ينتظرك داخل الغرفة.',url:'/room-00/'};
 try{if(event.data)data={...data,...event.data.json()};}catch(_){}
 event.waitUntil(self.registration.showNotification(data.title,{body:data.body,icon:'/room-00/icon.svg',badge:'/room-00/icon.svg',data:{url:data.url||'/room-00/'},dir:'rtl',lang:'ar'}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL(event.notification.data&&event.notification.data.url||'/room-00/',self.location.origin).href;
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const client of list){if(client.url.startsWith(self.location.origin+'/room-00/'))return client.focus().then(()=>client.navigate(target));}
  return clients.openWindow(target);
 }));
});
