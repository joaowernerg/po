
const API_URL = 'http://localhost:3000';
const state = {
  user: JSON.parse(sessionStorage.getItem('user')) || null
};

function setUser(u){
  state.user = u;
  if(u) sessionStorage.setItem('user', JSON.stringify(u));
  else sessionStorage.removeItem('user');
  renderUserNav();
}

async function api(path, opts={}){
  const res = await fetch(`${API_URL}/${path}`, {...opts, headers:{'Content-Type':'application/json', ...(opts.headers||{})}});
  if(!res.ok) throw new Error('Erro API: '+res.status);
  return res.json();
}

function renderUserNav(){
  const favLink = document.getElementById('nav-favs');
  const loginBtn = document.getElementById('nav-login');
  const logoutBtn = document.getElementById('nav-logout');
  const cadastroLink = document.getElementById('nav-cadastro');

  if(!favLink || !loginBtn || !logoutBtn) return;
  if(state.user){
    favLink.style.display = 'inline-flex';
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'inline-flex';
    if(cadastroLink) cadastroLink.style.display = state.user.admin ? 'inline-flex' : 'none';
  } else {
    favLink.style.display = 'none';
    loginBtn.style.display = 'inline-flex';
    logoutBtn.style.display = 'none';
    if(cadastroLink) cadastroLink.style.display = 'none';
  }
}

function heart(el, filled){ el.textContent = filled ? '❤' : '♡'; }

async function isFav(livroId){
  if(!state.user) return false;
  const list = await api(`favoritos?usuarioId=${state.user.id}&livroId=${livroId}`);
  return list.length > 0;
}

async function toggleFav(livroId, el){
  if(!state.user){ alert('Faça login para favoritar.'); return; }
  const list = await api(`favoritos?usuarioId=${state.user.id}&livroId=${livroId}`);
  if(list.length){
    await fetch(`${API_URL}/favoritos/${list[0].id}`, {method:'DELETE'});
    heart(el, false);
  } else {
    await api(`favoritos`, {method:'POST', body: JSON.stringify({usuarioId: state.user.id, livroId})});
    heart(el, true);
  }
}

document.addEventListener('DOMContentLoaded', renderUserNav);
window.app = { state, setUser, api, isFav, toggleFav, heart };
