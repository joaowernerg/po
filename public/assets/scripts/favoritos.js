
async function render(){
  if(!app.state.user){ alert('Faça login.'); location.href='login.html'; return; }
  const favs = await app.api(`favoritos?usuarioId=${app.state.user.id}`);
  const lista = document.getElementById('lista');
  lista.innerHTML = '';
  for(const f of favs){
    const l = await app.api(`livros/${f.livroId}`);
    const card = document.createElement('a');
    card.href = `detalhes.html?id=${l.id}`;
    card.className = 'card';
    card.innerHTML = `
      <img src="${l.imagem}" alt="${l.titulo}"/>
      <div class="p">
        <div class="badge">${l.genero}</div>
        <h3>${l.titulo}</h3>
        <p style="color:#cbd5e1">${l.descricao.substring(0,110)}...</p>
      </div>`;
    lista.appendChild(card);
  }
}
document.addEventListener('DOMContentLoaded', render);
