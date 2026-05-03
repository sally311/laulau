// frontend/assets/js/mydocuments.js - My Documents Logic

let allDocuments = [];
let currentDocument = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
  await loadDocuments();
  setupSearch();
});

async function loadDocuments() {
  try {
    const response = await api.getAllDocuments();
    allDocuments = response.documents;

    displayDocuments(allDocuments);
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function displayDocuments(documents) {
  const tbody = document.getElementById('documentsTableBody');
  const noMsg = document.getElementById('noDocumentsMessage');

  if (documents.length === 0) {
    tbody.innerHTML = '';
    noMsg.style.display = 'block';
    return;
  }

  noMsg.style.display = 'none';

  tbody.innerHTML = documents.map(doc => `
    <tr>
      <td>
        <span style="background: ${getTypeColor(doc.type)}; color: white; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: bold;">
          ${getTypeIcon(doc.type)} ${doc.type}
        </span>
      </td>
      <td>${doc.title || doc.number}</td>
      <td>${new Date(doc.createdAt).toLocaleDateString('fr-FR')}</td>
      <td>
        <span style="background: ${getStatusColor(doc.metadata?.status)}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
          ${doc.metadata?.status || 'generated'}
        </span>
      </td>
      <td>
        <button class="btn btn-primary" onclick="viewDocument('${doc._id}')">
          <i class="fas fa-eye"></i> Voir
        </button>
      </td>
    </tr>
  `).join('');
}

function getTypeIcon(type) {
  const icons = {
    'BusinessPlan': '📊',
    'Invoice': '📄',
    'Quote': '💬',
    'Contract': '📋'
  };
  return icons[type] || '📄';
}

function getTypeColor(type) {
  const colors = {
    'BusinessPlan': '#667eea',
    'Invoice': '#27ae60',
    'Quote': '#f39c12',
    'Contract': '#e74c3c'
  };
  return colors[type] || '#95a5a6';
}

function getStatusColor(status) {
  const colors = {
    'draft': '#95a5a6',
    'generated': '#667eea',
    'signed': '#27ae60',
    'sent': '#3498db'
  };
  return colors[status] || '#95a5a6';
}

function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  const filterType = document.getElementById('filterType');

  searchInput.addEventListener('input', filterDocuments);
  filterType.addEventListener('change', filterDocuments);
}

function filterDocuments() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const filterType = document.getElementById('filterType').value;

  const filtered = allDocuments.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm) || 
                         doc.number.toLowerCase().includes(searchTerm);
    const matchesType = !filterType || doc.type === filterType;
    return matchesSearch && matchesType;
  });

  displayDocuments(filtered);
}

async function viewDocument(docId) {
  try {
    const response = await api.getDocument(docId);
    currentDocument = response.document;

    document.getElementById('modalTitle').textContent = currentDocument.title;
    document.getElementById('modalContent').innerHTML = `
      <div class="form-group">
        <label>Type</label>
        <p>${currentDocument.type}</p>
      </div>
      <div class="form-group">
        <label>Numéro/Référence</label>
        <p>${currentDocument.number}</p>
      </div>
      <div class="form-group">
        <label>Date de Création</label>
        <p>${new Date(currentDocument.createdAt).toLocaleDateString('fr-FR')}</p>
      </div>
      <div class="form-group">
        <label>Statut</label>
        <p>${currentDocument.metadata?.status || 'generated'}</p>
      </div>
      <div class="form-group">
        <label>Contenu</label>
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; max-height: 300px; overflow-y: auto;">
          <pre style="font-size: 12px; line-height: 1.5; white-space: pre-wrap; word-wrap: break-word;">${currentDocument.content}</pre>
        </div>
      </div>
    `;

    showModal('documentModal');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function downloadFromModal() {
  if (!currentDocument) return;

  api.downloadDocument(currentDocument._id, `${currentDocument.title}.pdf`)
    .then(() => showAlert('Telechargement demarre!', 'success'))
    .catch((error) => showAlert(`Erreur: ${error.message}`, 'error'));
}

function sendFromModal() {
  if (!currentDocument) return;

  const email = prompt('Adresse email:');
  if (!email) return;

  const name = prompt('Nom du destinataire:');
  if (!name) return;

  performSendEmail(email, name);
}

function sendWhatsAppFromModal() {
  if (!currentDocument) return;

  const phone = prompt('Numero WhatsApp:');
  if (!phone) return;

  const name = prompt('Nom du destinataire:') || currentDocument.metadata?.clientName || 'Client';

  performSendWhatsApp(phone, name);
}

async function signFromModal() {
  if (!currentDocument) return;

  const signerName = prompt('Nom du signataire:');
  if (!signerName) return;

  try {
    const response = await api.addSignature({
      documentId: currentDocument._id,
      signerName,
      signatureData: signerName,
    });

    currentDocument = response.document;
    showAlert('Signature ajoutee au PDF!', 'success');
    await loadDocuments();
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

async function performSendEmail(email, name) {
  try {
    await api.sendByEmail({
      documentId: currentDocument._id,
      recipientEmail: email,
      recipientName: name,
    });

    showAlert('Email envoyé!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

async function performSendWhatsApp(phone, name) {
  try {
    const response = await api.sendByWhatsApp({
      documentId: currentDocument._id,
      recipientPhone: phone,
      recipientName: name,
    });

    if (response.manualWhatsAppUrl) {
      window.open(response.manualWhatsAppUrl, '_blank');
      showAlert('Twilio non configure: WhatsApp manuel ouvert.', 'info');
      return;
    }

    showAlert('WhatsApp envoye!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

async function deleteFromModal() {
  if (!currentDocument) return;

  if (!confirm('Êtes-vous sûr de vouloir supprimer ce document?')) return;

  try {
    await api.deleteDocument(currentDocument._id);
    showAlert('Document supprimé!', 'success');
    closeModal('documentModal');
    await loadDocuments();
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function showModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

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
