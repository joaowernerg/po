
function getId(){ const u=new URL(location.href); return u.searchParams.get('id'); }

async function render(){
  const id = getId();
  if(!id){ document.getElementById('content').textContent='ID inválido'; return; }
  const livro = await app.api(`livros/${id}`);
  const autor = await app.api(`autores/${livro.autorId}`);
  const fav = await app.isFav(livro.id);
  const el = document.getElementById('content');
  el.innerHTML = `
    <div class="grid" style="grid-template-columns: 320px 1fr">
      <img src="${livro.imagem}" alt="${livro.titulo}" style="width:100%;border-radius:16px;border:1px solid #263045"/>
      <div>
        <div class="row" style="justify-content:space-between;align-items:center">
          <h1>${livro.titulo}</h1>
          <button class="icon-btn heart" id="favBtn">?</button>
        </div>
        <p><span class="badge">${livro.genero}</span> · ${livro.ano} · ${livro.paginas} páginas · ⭐ ${livro.avaliacao}</p>
        <p style="color:#cbd5e1">${livro.descricao}</p>
        <h3>Autor</h3>
        <table class="table">
          <tr><th>Nome</th><td>${autor.nome}</td></tr>
          <tr><th>País</th><td>${autor.pais}</td></tr>
        </table>
      </div>
    </div>
  `;
  const btn = document.getElementById('favBtn');
  app.heart(btn, fav);
  btn.onclick = ()=> app.toggleFav(livro.id, btn);
}
document.addEventListener('DOMContentLoaded', render);
