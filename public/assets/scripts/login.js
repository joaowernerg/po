
async function doLogin(evt){
  evt.preventDefault();
  const fd = new FormData(evt.target);
  const login = fd.get('login'); const senha = fd.get('senha');
  const res = await app.api(`usuarios?login=${encodeURIComponent(login)}&senha=${encodeURIComponent(senha)}`);
  if(res.length){
    app.setUser(res[0]);
    location.href = 'index.html';
  } else {
    alert('Login ou senha inválidos.');
  }
}
async function doCadastro(evt){
  evt.preventDefault();
  const fd = new FormData(evt.target);
  const body = {
    id: crypto.randomUUID(),
    nome: fd.get('nome'),
    email: fd.get('email'),
    login: fd.get('login'),
    senha: fd.get('senha'),
    admin: false,
    avatar: `https://api.dicebear.com/8.x/personas/svg?seed=${encodeURIComponent(fd.get('login')||'user')}`
  };
  await app.api('usuarios', {method:'POST', body: JSON.stringify(body)});
  alert('Cadastro realizado! Faça login.');
  evt.target.reset();
}
document.getElementById('formLogin').addEventListener('submit', doLogin);
document.getElementById('formCadastro').addEventListener('submit', doCadastro);
