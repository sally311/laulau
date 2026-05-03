// frontend/assets/js/dashboard.js - Dashboard Logic
let currentUser = null;

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', async () => {
  // Verify token exists before trying to load profile
  const token = localStorage.getItem('authToken');
  if (!token) {
    console.error('No token found in localStorage');
    window.location.href = 'index.html';
    return;
  }

  currentUser = api.getUser();
  await loadUserProfile();
});

async function loadUserProfile() {
  try {
    console.log('Loading user profile...');
    const response = await api.getProfile();
    console.log('Profile response:', response);
    
    if (!response || !response.user) {
      throw new Error('Invalid profile response structure');
    }
    
    currentUser = response.user;
    api.setUser(currentUser);

    // Update greeting - check if element exists
    const greetingElement = document.getElementById('userGreeting');
    if (greetingElement) {
      greetingElement.textContent = `Bonjour, ${currentUser.firstName} ${currentUser.lastName}`;
    } else {
      console.warn('userGreeting element not found in DOM');
    }
  } catch (error) {
    console.error('Failed to load profile:', error);
    // Only redirect if it's a 401 (unauthorized), not other errors
    if (error.message && error.message.includes('Invalid or expired token')) {
      api.logout();
      window.location.href = 'index.html';
    } else {
      // Show error but don't redirect for other errors
      console.error(`Erreur lors du chargement du profil: ${error.message}`);
      // Still allow dashboard to display even if profile fails
      // Set a default greeting
      const greetingElement = document.getElementById('userGreeting');
      if (greetingElement) {
        const cachedUser = api.getUser();
        greetingElement.textContent = cachedUser
          ? `Bonjour, ${cachedUser.firstName} ${cachedUser.lastName}`
          : 'Bonjour, Utilisateur';
      }
    }
  }
}

function goToPage(page) {
  window.location.href = page;
}

function goToProfile() {
  showModal('profileModal');
  displayProfile();
}

function displayProfile() {
  const profileInfo = document.getElementById('profileInfo');
  if (!currentUser) {
    currentUser = api.getUser();
  }

  if (!currentUser) {
    profileInfo.innerHTML = '<p>Profil indisponible pour le moment.</p>';
    return;
  }

  profileInfo.innerHTML = `
    <div class="form-group">
      <label>Prénom</label>
      <p>${currentUser.firstName}</p>
    </div>
    <div class="form-group">
      <label>Nom</label>
      <p>${currentUser.lastName}</p>
    </div>
    <div class="form-group">
      <label>Téléphone</label>
      <p>${currentUser.phone}</p>
    </div>
    <div class="form-group">
      <label>Email</label>
      <p>${currentUser.email || 'Non renseigné'}</p>
    </div>
    <div class="form-group">
      <label>Entreprise</label>
      <p>${currentUser.companyName || 'Non renseignée'}</p>
    </div>
    <div class="form-group">
      <label>Pays</label>
      <p>${currentUser.country}</p>
    </div>
    <div class="form-group">
      <label>Nombre de documents</label>
      <p>${currentUser.documents ? currentUser.documents.length : 0}</p>
    </div>
  `;
}

function editProfile() {
  const newFirstName = prompt('Nouveau prénom:', currentUser.firstName);
  if (newFirstName === null) return;

  const newLastName = prompt('Nouveau nom:', currentUser.lastName);
  if (newLastName === null) return;

  updateUserProfile({
    firstName: newFirstName,
    lastName: newLastName,
  });
}

async function updateUserProfile(data) {
  try {
    await api.updateProfile(data);
    await loadUserProfile();
    alert('Profil mise à jour avec succès!');
  } catch (error) {
    alert(`Erreur: ${error.message}`);
  }
}

function deleteAccount() {
  if (!confirm('Êtes-vous sûr? Cette action est irréversible!')) return;

  if (!confirm('Confirmez la suppression de votre compte?')) return;

  performDeleteAccount();
}

async function performDeleteAccount() {
  try {
    await api.deleteAccount();
    alert('Compte supprimé avec succès!');
    api.logout();
    window.location.href = 'index.html';
  } catch (error) {
    alert(`Erreur: ${error.message}`);
  }
}

function handleLogout() {
  if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
    api.logout();
    window.location.href = 'index.html';
  }
}

// MODAL FUNCTIONS
function showModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

// Close modal when clicking outside
window.onclick = function (event) {
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    if (event.target === modal) {
      modal.classList.remove('active');
    }
  });
};

// UTILITY FUNCTIONS
function showAlert(message, type = 'success') {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type}`;
  alertDiv.innerHTML = `
    <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'check-circle'}"></i>
    ${message}
  `;
  document.body.insertBefore(alertDiv, document.body.firstChild);

  setTimeout(() => alertDiv.remove(), 5000);
}
