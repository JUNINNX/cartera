(function () {
  if (Api.getToken()) {
    location.href = 'dashboard.html';
    return;
  }

  const form = document.getElementById('form-login');
  const errorDiv = document.getElementById('login-error');
  const btnSubmit = document.getElementById('btn-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorDiv.classList.add('hidden');
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Ingresando...';

    try {
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      const respuesta = await Api.post('/auth/login', { email, password });
      Api.setSesion(respuesta.data.token, respuesta.data.usuario);
      location.href = 'dashboard.html';
    } catch (error) {
      errorDiv.textContent = error.message;
      errorDiv.classList.remove('hidden');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Ingresar';
    }
  });
})();
