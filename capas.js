// Carrossel de capas em alta — atualiza sozinho (cache de 7 dias no navegador).
// Fontes gratuitas sem chave: Cinemeta (catálogo) + Wikidata (título em português).
(function () {
  var CACHE_KEY = 'cineplay_capas_v3_sinopse';
  var PT = {'Dune':'Duna','Dune: Part Two':'Duna: Parte Dois','Home Alone':'Esqueceram de Mim','The Odyssey':'A Odisseia','Wednesday':'Wandinha','Money Heist':'La Casa de Papel','Squid Game':'Round 6','House of the Dragon':'A Casa do Dragão','Avengers: Doomsday':'Vingadores: Doutor Destino','Spider-Man: Brand New Day':'Homem-Aranha: Um Novo Dia','Avatar: Fire and Ash':'Avatar: Fogo e Cinzas','Inside Out 2':'Divertida Mente 2','A Minecraft Movie':'Um Filme Minecraft','How to Train Your Dragon':'Como Treinar o Seu Dragão','The Batman':'Batman','Joker':'Coringa','John Wick: Chapter 4':'John Wick 4: Baba Yaga','Fast X':'Velozes & Furiosos 10','Guardians of the Galaxy Vol. 3':'Guardiões da Galáxia Vol. 3','Black Panther: Wakanda Forever':'Pantera Negra: Wakanda Para Sempre','Doctor Strange in the Multiverse of Madness':'Doutor Estranho no Multiverso da Loucura','Thor: Love and Thunder':'Thor: Amor e Trovão','The Nun II':'A Freira 2','It':'It: A Coisa','The Conjuring':'Invocação do Mal','A Quiet Place':'Um Lugar Silencioso','The Hunger Games':'Jogos Vorazes','The Queen\'s Gambit':'O Gambito da Rainha','You':'Você','Shogun':'Xógum','Shōgun':'Xógum','Severance':'Ruptura','The Bear':'O Urso','Moon Knight':'Cavaleiro da Lua','Hawkeye':'Gavião Arqueiro','The Falcon and the Winter Soldier':'Falcão e o Soldado Invernal'};
  var WEEK = 7 * 24 * 60 * 60 * 1000;
  var FALLBACK = [
    { id: 'tt1160419', type: 'movie', name: 'Duna', original: 'Dune', poster: 'https://images.metahub.space/poster/medium/tt1160419/img' },
    { id: 'tt0099785', type: 'movie', name: 'Esqueceram de Mim', original: 'Home Alone', poster: 'https://images.metahub.space/poster/medium/tt0099785/img' },
    { id: 'tt33764258', type: 'movie', name: 'A Odisseia', original: 'The Odyssey', poster: 'https://images.metahub.space/poster/medium/tt33764258/img' },
    { id: 'tt34890576', type: 'movie', name: 'Clayface', original: 'Clayface', poster: 'https://images.metahub.space/poster/medium/tt34890576/img' }
  ];
  var ITENS = [];
  var sinopses = {};

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function render(items) {
    var track = document.getElementById('capasTrack');
    if (!track || !items.length) return;
    ITENS = items;
    track.innerHTML = items.map(function (it, i) {
      var name = esc(it.name);
      return '<button type="button" class="capa" data-capa="' + i + '" aria-label="Ver sinopse de ' + name + '"><img loading="lazy" src="' + esc(it.poster) + '" alt="' + name + '" onerror="this.parentNode.style.display=\'none\'"><span class="capa-nome" style="display:block;margin-top:8px;font-size:13px;color:#ddd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + name + '</span></button>';
    }).join('');
  }

  function fecharModal() {
    var modal = document.getElementById('capaModal');
    if (!modal) return;
    modal.classList.remove('aberto');
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  function sinopseWikipedia(titulo) {
    if (!titulo) return Promise.resolve('');
    var url = 'https://pt.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(String(titulo).replace(/ /g, '_'));
    return fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || d.type === 'disambiguation' || !d.extract) return '';
      var texto = String(d.extract).trim();
      return texto.length >= 60 ? texto : '';
    }).catch(function () { return ''; });
  }

  function buscarSinopse(it) {
    var chave = it.id || it.name;
    if (sinopses[chave]) return Promise.resolve(sinopses[chave]);
    var titulos = [];
    var ano = String(it.year || '').slice(0, 4);
    [it.wiki, it.name, ano && it.name ? it.name + ' (' + ano + ')' : '', it.original, ano && it.original ? it.original + ' (' + ano + ')' : ''].forEach(function (t) {
      if (t && titulos.indexOf(t) < 0) titulos.push(t);
    });
    var tentar = function (i) {
      if (i >= titulos.length) return Promise.resolve('');
      return sinopseWikipedia(titulos[i]).then(function (texto) {
        return texto || tentar(i + 1);
      });
    };
    return tentar(0).then(function (texto) {
      if (!texto) texto = 'Sinopse em português ainda não disponível para este título. Peça o teste grátis de 6 horas e confira no aplicativo.';
      if (texto.length > 700) texto = texto.slice(0, 700).replace(/\s+\S*$/, '') + '…';
      sinopses[chave] = texto;
      return texto;
    });
  }

  function abrirModal(it) {
    var modal = document.getElementById('capaModal');
    if (!modal || !it) return;
    var img = document.getElementById('capaModalImg');
    var titulo = document.getElementById('capaModalTitulo');
    var meta = document.getElementById('capaModalMeta');
    var sinopse = document.getElementById('capaModalSinopse');
    var whats = document.getElementById('capaModalWhats');
    titulo.textContent = it.name || '';
    var partes = [];
    partes.push(it.type === 'series' ? 'Série' : 'Filme');
    if (it.year) partes.push(String(it.year).slice(0, 4));
    if (it.rating) partes.push('⭐ ' + it.rating);
    meta.textContent = partes.join(' • ');
    img.alt = it.name || '';
    img.onerror = function () { img.onerror = null; img.src = it.poster; };
    img.src = String(it.poster || '').replace('/poster/medium/', '/poster/large/');
    var numero = '5582996062108';
    try {
      var cfg = window.cineplaySiteConfig;
      if (cfg && cfg.whatsapp) numero = String(cfg.whatsapp).replace(/\D/g, '') || numero;
    } catch (e) {}
    whats.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent('Oi, quero meu teste grátis de 6 horas para assistir ' + (it.name || '') + '.');
    sinopse.textContent = 'Carregando sinopse…';
    modal.hidden = false;
    modal.classList.add('aberto');
    document.body.style.overflow = 'hidden';
    // A sinopse só é buscada agora, depois do clique.
    buscarSinopse(it).then(function (texto) {
      if (titulo.textContent === (it.name || '')) sinopse.textContent = texto;
    });
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-capa]') : null;
    if (btn) { abrirModal(ITENS[Number(btn.getAttribute('data-capa'))]); return; }
    if (ev.target.id === 'capaModal' || ev.target.id === 'capaModalFechar') fecharModal();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') fecharModal();
  });

  function fromCatalog(data) {
    return (data && data.metas || [])
      .filter(function (m) { return m.poster && m.name; })
      .slice(0, 12)
      .map(function (m) {
        return { id: m.imdb_id || m.id || '', type: m.type || '', year: m.releaseInfo || m.year || '', rating: m.imdbRating || '', name: PT[m.name] || m.name, original: m.name, poster: m.poster.replace('/poster/small/', '/poster/medium/') };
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
          if (b.article) { byId[id].article = cleanArticle(b.article.value); try { byId[id].articleRaw = decodeURIComponent(String(b.article.value).split('/wiki/')[1] || '').replace(/_/g, ' '); } catch (e) {} }
          if (b.alias && byId[id].aliases.indexOf(b.alias.value) < 0) byId[id].aliases.push(b.alias.value);
        });
        items.forEach(function (it) {
          if (PT[it.original]) { it.name = PT[it.original]; return; }
          var found = byId[it.id]; if (!found) return;
          if (found.articleRaw || found.article) it.wiki = found.articleRaw || found.article;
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
