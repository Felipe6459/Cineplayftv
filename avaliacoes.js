// Avaliações Cineplay — lê do Supabase (tabela cineplay_avaliacoes, só aprovadas)
(function(){
  var URL_SB='https://jbdjfmvdrwdfnuhqrprc.supabase.co';
  var KEY='sb_publishable_3ABEFAwN_wzmSu13EyVOwQ_h5Xfmz80';
  var grid=document.getElementById('avaliacoesGrid');
  var media=document.getElementById('avaliacoesMedia');
  if(!grid)return;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function estrelas(n){var s='';for(var i=1;i<=5;i++)s+=i<=n?'★':'☆';return s}
  fetch(URL_SB+'/rest/v1/cineplay_avaliacoes?select=nome,estrelas,comentario,created_at&aprovado=eq.true&order=created_at.desc&limit=30',{
    headers:{apikey:KEY,Authorization:'Bearer '+KEY}
  }).then(function(r){return r.ok?r.json():[]}).then(function(rows){
    if(!rows||!rows.length){
      media.innerHTML='';
      grid.innerHTML='<div class="avaliacao-card" style="grid-column:1/-1;text-align:center"><p>Seja o primeiro a avaliar! Toque no botão abaixo ⭐</p></div>';
      return;
    }
    var soma=rows.reduce(function(a,r){return a+Number(r.estrelas||0)},0);
    var m=(soma/rows.length);
    media.innerHTML='<span class="estrelas">'+estrelas(Math.round(m))+'</span><br><strong>'+m.toFixed(1).replace('.',',')+'</strong> de 5 • '+rows.length+(rows.length===1?' avaliação':' avaliações');
    grid.innerHTML=rows.slice(0,9).map(function(r){
      var d=r.created_at?new Date(r.created_at).toLocaleDateString('pt-BR'):'';
      return '<div class="avaliacao-card"><div class="estrelas">'+estrelas(Number(r.estrelas))+'</div><p>"'+esc(r.comentario)+'"</p><strong>'+esc(r.nome||'Cliente Cineplay')+'</strong>'+(d?' <small>• '+d+'</small>':'')+'</div>';
    }).join('');
  }).catch(function(){
    grid.innerHTML='<div class="avaliacao-card" style="grid-column:1/-1;text-align:center"><p>Seja o primeiro a avaliar! Toque no botão abaixo ⭐</p></div>';
  });
})();
