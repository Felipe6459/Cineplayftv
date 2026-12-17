// Carrossel de capas em alta — atualiza sozinho (cache de 7 dias no navegador).
// Fontes gratuitas sem chave: Cinemeta (catálogo) + Wikidata (título em português).
(function () {
  var CACHE_KEY = 'cineplay_capas_v2_pt';
  var PT = {'Dune':'Duna','Dune: Part Two':'Duna: Parte Dois','Home Alone':'Esqueceram de Mim','The Odyssey':'A Odisseia','Wednesday':'Wandinha','Money Heist':'La Casa de Papel','Squid Game':'Round 6','House of the Dragon':'A Casa do Dragão','Avengers: Doomsday':'Vingadores: Doutor Destino','Spider-Man: Brand New Day':'Homem-Aranha: Um Novo Dia','Avatar: Fire and Ash':'Avatar: Fogo e Cinzas','Inside Out 2':'Divertida Mente 2','A Minecraft Movie':'Um Filme Minecraft','How to Train Your Dragon':'Como Treinar o Seu Dragão','The Batman':'Batman','Joker':'Coringa','John Wick: Chapter 4':'John Wick 4: Baba Yaga','Fast X':'Velozes & Furiosos 10','Guardians of the Galaxy Vol. 3':'Guardiões da Galáxia Vol. 3','Black Panther: Wakanda Forever':'Pantera Negra: Wakanda Para Sempre','Doctor Strange in the Multiverse of Madness':'Doutor Estranho no Multiverso da Loucura','Thor: Love and Thunder':'Thor: Amor e Trovão','The Nun II':'A Freira 2','It':'It: A Coisa','The Conjuring':'Invocação do Mal','A Quiet Place':'Um Lugar Silencioso','The Hunger Games':'Jogos Vorazes','The Queen\'s Gambit':'O Gambito da Rainha','You':'Você','Shogun':'Xógum','Shōgun':'Xógum','Severance':'Ruptura','The Bear':'O Urso','Moon Knight':'Cavaleiro da Lua','Hawkeye':'Gavião Arqueiro','The Falcon and the Winter Soldier':'Falcão e o Soldado Invernal'};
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
        return { id: m.imdb_id || m.id || '', name: PT[m.name] || m.name, original: m.name, poster: m.poster.replace('/poster/small/', '/poster/medium/') };
      });
  }

  function cleanArticle(url) {
    try {
      var t = decodeURIComponent(String(url).split('/wiki/')[1] || '').replace(/_/g, ' ');
      return t.replace(/\s*\((?:filme|série|serie)?\s*(?:de\s*)?\d{4}\)\s*$/i, '').trim();
    } catch (e) { return ''; }
  }

  function traduzir(items) {
    var ids = items.map(function (i) { return i.id; }).filter(function (x) { return /^tt\d+$/.test(x); });
    if (!ids.length) return Promise.resolve(items);
    var values = ids.map(function (id) { return '"' + id + '"'; }).join(' ');
    var q = 'SELECT ?imdb ?article ?alias WHERE { VALUES ?imdb { ' + values + ' } ?item wdt:P345 ?imdb. OPTIONAL { ?article schema:about ?item; schema:inLanguage "pt"; schema:isPartOf <https://pt.wikipedia.org/>. } OPTIONAL { ?item skos:altLabel ?alias. FILTER(LANG(?alias)="pt") } }';
    return fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'Accept': 'application/sparql-results+json' } })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var byId = {};
        ((data.results && data.results.bindings) || []).forEach(function (b) {
          var id = b.imdb && b.imdb.value; if (!id) return;
          byId[id] = byId[id] || { article: '', aliases: [] };
          if (b.article) byId[id].article = cleanArticle(b.article.value);
          if (b.alias && byId[id].aliases.indexOf(b.alias.value) < 0) byId[id].aliases.push(b.alias.value);
        });
        items.forEach(function (it) {
          if (PT[it.original]) { it.name = PT[it.original]; return; }
          var found = byId[it.id]; if (!found) return;
          var art = found.article;
          if (art && art.toLowerCase() !== String(it.original).toLowerCase()) { it.name = art; return; }
          for (var i = 0; i < found.aliases.length; i++) {
            var a = found.aliases[i].replace(/\s*\(\d{4}\)\s*$/, '').trim();
            if (a && a.toLowerCase() !== String(it.original).toLowerCase() && !/\d{4}$/.test(a)) { it.name = a; break; }
          }
        });
        return items;
      })
      .catch(function () { return items; });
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
    return traduzir(items).then(function (traduzidos) {
      render(traduzidos);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), items: traduzidos })); } catch (e) {}
    });
  }).catch(function () { /* mantém o fallback */ });
})();
