// Carrossel de capas em alta — atualiza sozinho (cache de 7 dias no navegador).
// Fonte gratuita sem chave: Cinemeta (catálogo top de filmes e séries).
(function () {
  var CACHE_KEY = 'cineplay_capas_v1';
  var WEEK = 7 * 24 * 60 * 60 * 1000;
  var FALLBACK = [
    { name: 'Duna', poster: 'https://images.metahub.space/poster/medium/tt1160419/img' },
    { name: 'Esqueceram de Mim', poster: 'https://images.metahub.space/poster/medium/tt0099785/img' },
    { name: 'A Odisseia', poster: 'https://images.metahub.space/poster/medium/tt33764258/img' },
    { name: 'Clayface', poster: 'https://images.metahub.space/poster/medium/tt34890576/img' }
  ];

  function render(items) {
    var track = document.getElementById('capasTrack');
    if (!track || !items.length) return;
    track.innerHTML = items.map(function (it) {
      var name = String(it.name || '').replace(/[<>&"]/g, '');
      return '<figure class="capa"><img loading="lazy" src="' + it.poster + '" alt="' + name + '" onerror="this.parentNode.style.display=\'none\'"><figcaption>' + name + '</figcaption></figure>';
    }).join('');
  }

  function fromCatalog(data) {
    return (data && data.metas || [])
      .filter(function (m) { return m.poster && m.name; })
      .slice(0, 12)
      .map(function (m) {
        return { name: m.name, poster: m.poster.replace('/poster/small/', '/poster/medium/') };
      });
  }

  try {
    var cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.at < WEEK && cached.items.length) {
      render(cached.items);
      return;
    }
  } catch (e) { /* sem cache */ }

  render(FALLBACK);
  Promise.all([
    fetch('https://v3-cinemeta.strem.io/catalog/movie/top.json').then(function (r) { return r.json(); }),
    fetch('https://v3-cinemeta.strem.io/catalog/series/top.json').then(function (r) { return r.json(); })
  ]).then(function (res) {
    var movies = fromCatalog(res[0]).slice(0, 8);
    var series = fromCatalog(res[1]).slice(0, 8);
    var items = [];
    for (var i = 0; i < 8; i++) {
      if (movies[i]) items.push(movies[i]);
      if (series[i]) items.push(series[i]);
    }
    if (!items.length) return;
    render(items);
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), items: items })); } catch (e) {}
  }).catch(function () { /* mantém o fallback */ });
})();
