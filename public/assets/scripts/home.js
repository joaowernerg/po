
async function carregarDestaques(){
  const destaques = await app.api('livros?destaque=true&_expand=autor');
  const track = document.getElementById('track');
  track.innerHTML = '';
  for(const l of destaques){
    const div = document.createElement('div');
    div.className = 'item card';
    div.innerHTML = `
      <img src="${l.imagem}" alt="${l.titulo}" />
      <div class="p">
        <div class="badge">${l.genero}</div>
        <h3>${l.titulo}</h3>
        <p>${l.descricao.substring(0,90)}...</p>
        <a class="btn" href="detalhes.html?id=${l.id}">Ver detalhes</a>
      </div>`;
    track.appendChild(div);
  }
  let x=0;
  document.getElementById('prev').onclick = ()=>{ x=Math.max(0,x-300); track.style.transform=`translateX(-${x}px)`; };
  document.getElementById('next').onclick = ()=>{ x+=300; track.style.transform=`translateX(-${x}px)`; };
}

async function cardLivro(l){
  const fav = app.state.user ? await app.isFav(l.id) : false;
  const el = document.createElement('div');
  el.className = 'card';
  el.innerHTML = `
    <img src="${l.imagem}" alt="${l.titulo}"/>
    <div class="p">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span class="badge">${l.genero}</span>
        <span class="heart" title="Favoritar">?</span>
      </div>
      <h3 style="margin:8px 0">${l.titulo}</h3>
      <p style="color:#cbd5e1">${l.descricao.substring(0,110)}...</p>
      <a class="btn" href="detalhes.html?id=${l.id}">Detalhes</a>
    </div>`;
  const heartEl = el.querySelector('.heart');
  app.heart(heartEl, fav);
  heartEl.addEventListener('click', ()=> app.toggleFav(l.id, heartEl));
  return el;
}

async function carregarCatalogo(q=null){
  const container = document.getElementById('cards');
  container.innerHTML = '';
  let url = 'livros?_expand=autor&_sort=titulo';
  if(q && q.trim()){
    const s = encodeURIComponent(q);
    // filter by titulo or descricao or genero
    url += `&q=${s}`;
  }
  const list = await app.api(url);
  for(const l of list){
    container.appendChild(await cardLivro(l));
  }
}

async function graficoPorGenero(){
  const list = await app.api('livros');
  const counts = {};
  for(const l of list) counts[l.genero] = (counts[l.genero]||0)+1;
  const labels = Object.keys(counts);
  const data = Object.values(counts);
  const ctx = document.getElementById('chart').getContext('2d');
  new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets:[{ label:'Livros por gênero', data }]},
    options: { responsive:true, plugins:{ legend:{ display:false } } }
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  carregarDestaques();
  carregarCatalogo();
  graficoPorGenero();
  const q = document.getElementById('q');
  document.getElementById('btnBuscar').onclick = ()=> carregarCatalogo(q.value);
  document.getElementById('btnLimpar').onclick = ()=> { q.value=''; carregarCatalogo(null); };
});
