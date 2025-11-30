
async function guard(){
  if(!app.state.user || !app.state.user.admin){
    alert('Acesso restrito a administradores.');
    location.href = 'index.html'; return false;
  }
  return true;
}

async function carregarAutores(){
  const autores = await app.api('autores?_sort=nome');
  const sel = document.querySelector('select[name=autorId]');
  autores.forEach(a=>{
    const o=document.createElement('option'); o.value=a.id; o.textContent=a.nome; sel.appendChild(o);
  });
}

async function renderTabela(){
  const list = await app.api('livros?_expand=autor&_sort=titulo');
  const tbl = document.getElementById('tbl');
  tbl.innerHTML = '<tr><th>Título</th><th>Autor</th><th>Gênero</th><th>Ano</th><th></th></tr>';
  list.forEach(l=>{
    const tr=document.createElement('tr');
    tr.innerHTML = `<td>${l.titulo}</td><td>${l.autor?.nome||''}</td><td>${l.genero}</td><td>${l.ano}</td>
    <td class="row"><button class="icon-btn" data-id="${l.id}" data-act="edit">Editar</button>
    <button class="icon-btn" data-id="${l.id}" data-act="del">Excluir</button></td>`;
    tbl.appendChild(tr);
  });
  tbl.addEventListener('click', async (e)=>{
    const btn = e.target.closest('button'); if(!btn) return;
    const id = btn.dataset.id; const act = btn.dataset.act;
    if(act==='del'){ if(confirm('Excluir?')){ await fetch(`${API_URL}/livros/${id}`,{method:'DELETE'}); renderTabela(); } }
    if(act==='edit'){
      const l = await app.api(`livros/${id}`);
      const f = document.getElementById('formLivro');
      f.dataset.editId = id;
      f.titulo.value = l.titulo; f.genero.value=l.genero; f.ano.value=l.ano; f.paginas.value=l.paginas;
      f.autorId.value=l.autorId; f.imagem.value=l.imagem; f.destaque.checked=!!l.destaque; f.descricao.value=l.descricao;
      f.scrollIntoView({behavior:'smooth', block:'start'});
    }
  }, {once:true});
}

async function onSubmit(evt){
  evt.preventDefault();
  const f = evt.target;
  const body = {
    titulo:f.titulo.value, genero:f.genero.value, ano:Number(f.ano.value||0), paginas:Number(f.paginas.value||0),
    autorId:f.autorId.value, imagem:f.imagem.value || 'assets/img/capa1.svg', destaque:f.destaque.checked,
    descricao:f.descricao.value||'Sem descrição', avaliacao: 4.0, localizacao:{cidade:'Belo Horizonte',lat:-19.92,lng:-43.94},
    dataPublicacao: new Date().toISOString().slice(0,10)
  };
  if(f.dataset.editId){
    await fetch(`${API_URL}/livros/${f.dataset.editId}`, {method:'PUT', body: JSON.stringify({...body, id:f.dataset.editId}), headers:{'Content-Type':'application/json'}});
    f.dataset.editId='';
  } else {
    await app.api('livros', {method:'POST', body: JSON.stringify({...body, id: crypto.randomUUID()})});
  }
  f.reset(); renderTabela();
}

document.addEventListener('DOMContentLoaded', async ()=>{
  if(await guard()){
    await carregarAutores();
    await renderTabela();
    document.getElementById('formLivro').addEventListener('submit', onSubmit);
  }
});
