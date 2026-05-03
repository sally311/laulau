// frontend/assets/js/auth.js - Authentication Logic
async function switchAuthTab(tab, clickEvent = window.event) {
  document.getElementById('login').classList.remove('active');
  document.getElementById('register').classList.remove('active');

  document.querySelectorAll('.form-tab').forEach((item) => item.classList.remove('active'));
  document.getElementById(tab).classList.add('active');

  if (clickEvent?.target) {
    clickEvent.target.classList.add('active');
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const phone = document.getElementById('loginPhone').value.trim();
  const password = document.getElementById('loginPassword').value;
  const messageDiv = document.getElementById('authMessage');

  try {
    messageDiv.innerHTML = '<div class="spinner"></div><p>Connexion en cours...</p>';

    const response = await api.login({ phone, password });
    api.setToken(response.token);
    api.setUser(response.user);

    messageDiv.innerHTML = '<div class="alert alert-success"><i class="fas fa-check-circle"></i> Connexion reussie ! Redirection...</div>';

    setTimeout(() => {
      window.location.href = response.redirectTo || 'dashboard.html';
    }, 500);
  } catch (error) {
    messageDiv.innerHTML = `<div class="alert alert-error"><i class="fas fa-exclamation-circle"></i> ${error.message}</div>`;
  }
}

async function handleRegister(event) {
  event.preventDefault();

  const payload = {
    firstName: document.getElementById('registerFirstName').value.trim(),
    lastName: document.getElementById('registerLastName').value.trim(),
    phone: document.getElementById('registerPhone').value.trim(),
    email: document.getElementById('registerEmail').value.trim(),
    companyName: document.getElementById('registerCompany').value.trim(),
    password: document.getElementById('registerPassword').value,
    country: document.getElementById('registerCountry').value,
  };
  const messageDiv = document.getElementById('authMessage');

  try {
    messageDiv.innerHTML = '<div class="spinner"></div><p>Creation du compte...</p>';

    const response = await api.register(payload);
    api.setToken(response.token);
    api.setUser(response.user);

    messageDiv.innerHTML = '<div class="alert alert-success"><i class="fas fa-check-circle"></i> Inscription reussie ! Redirection...</div>';

    setTimeout(() => {
      window.location.href = response.redirectTo || 'dashboard.html';
    }, 500);
  } catch (error) {
    messageDiv.innerHTML = `<div class="alert alert-error"><i class="fas fa-exclamation-circle"></i> ${error.message}</div>`;
  }
}
