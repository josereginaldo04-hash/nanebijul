const CACHE = "nanebijus-v2";
const ESSENCIAIS = [
  "/",
  "/manifest.webmanifest",
  "/images/icon-192.png",
  "/images/icon-512.png",
  "/images/pedrinhas-cristal.jpg",
  "/images/pulseira-olho-grego.jpg",
  "/images/colar-micangas.jpg"
];

self.addEventListener("install", evento => {
  evento.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ESSENCIAIS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", evento => {
  evento.waitUntil(
    caches.keys()
      .then(chaves => Promise.all(chaves.filter(chave => chave !== CACHE).map(chave => caches.delete(chave))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", evento => {
  const url = new URL(evento.request.url);
  if (evento.request.method !== "GET" || url.origin !== self.location.origin) return;

  // Página principal: busca a versão mais nova e usa o cache se estiver offline.
  if (evento.request.mode === "navigate") {
    evento.respondWith(
      fetch(evento.request)
        .then(resposta => {
          const copia = resposta.clone();
          caches.open(CACHE).then(cache => cache.put("/", copia));
          return resposta;
        })
        .catch(() => caches.match("/"))
    );
    return;
  }

  // Imagens e arquivos da loja: usa cache e atualiza em segundo plano.
  evento.respondWith(
    caches.match(evento.request).then(cacheado => {
      const rede = fetch(evento.request)
        .then(resposta => {
          if (resposta.ok) {
            const copia = resposta.clone();
            caches.open(CACHE).then(cache => cache.put(evento.request, copia));
          }
          return resposta;
        })
        .catch(() => cacheado);
      return cacheado || rede;
    })
  );
});
