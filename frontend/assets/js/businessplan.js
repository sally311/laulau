// frontend/assets/js/businessplan.js - Business Plan Logic

let generatedBPData = null;
let signatureCanvas = null;
let isDrawing = false;

document.addEventListener('DOMContentLoaded', () => {
  setupSignatureCanvas();
});

function setupSignatureCanvas() {
  signatureCanvas = document.getElementById('signatureCanvas');
  const ctx = signatureCanvas.getContext('2d');

  signatureCanvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    const rect = signatureCanvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  });

  signatureCanvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const rect = signatureCanvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  });

  signatureCanvas.addEventListener('mouseup', () => {
    isDrawing = false;
  });
}

async function generateBusinessPlan(event) {
  event.preventDefault();

  const formData = {
    projectName: document.getElementById('projectName').value,
    sector: document.getElementById('sector').value,
    country: document.getElementById('country').value,
    entrepreneurName: document.getElementById('entrepreneurName').value,
    summary: document.getElementById('summary').value,
    objectives: document.getElementById('objectives').value,
    problematics: document.getElementById('problematics').value,
    solution: document.getElementById('solution').value,
    targetMarket: document.getElementById('targetMarket').value,
    competition: document.getElementById('competition').value,
    marketingStrategy: document.getElementById('marketingStrategy').value,
    distribution: document.getElementById('distribution').value,
    budget: document.getElementById('budget').value,
    fixedCosts: document.getElementById('fixedCosts').value,
    variableCosts: document.getElementById('variableCosts').value,
    revenue: document.getElementById('revenue').value,
  };

  try {
    showAlert('Génération du Business Plan en cours...', 'info');

    const response = await api.generateBusinessPlan(formData);
    generatedBPData = response.document;

    document.getElementById('bpContent').textContent = response.document.content;
    document.getElementById('generatedBP').style.display = 'block';

    showAlert('Business Plan généré avec succès!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function downloadBP() {
  if (!generatedBPData) return;

  const element = document.createElement('a');
  const file = new Blob([generatedBPData.content], { type: 'text/plain' });
  element.href = URL.createObjectURL(file);
  element.download = `BusinessPlan_${generatedBPData.title}.txt`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

function sendBPEmail() {
  const email = prompt('Adresse email du destinataire:');
  if (!email) return;

  const recipientName = prompt('Nom du destinataire:');
  if (!recipientName) return;

  performSendEmail(email, recipientName);
}

async function performSendEmail(email, name) {
  try {
    await api.sendByEmail({
      documentId: generatedBPData.id,
      recipientEmail: email,
      recipientName: name,
    });

    showAlert('Email envoyé avec succès!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function sendBPWhatsApp() {
  const phone = prompt('Numéro WhatsApp (+221... ou +225...):');
  if (!phone) return;

  const recipientName = prompt('Nom du destinataire:');
  if (!recipientName) return;

  const downloadLink = prompt('Lien de téléchargement du document:');
  if (!downloadLink) return;

  performSendWhatsApp(phone, recipientName, downloadLink);
}

async function performSendWhatsApp(phone, name, link) {
  try {
    await api.sendByWhatsApp({
      documentId: generatedBPData.id,
      recipientPhone: phone,
      recipientName: name,
      downloadLink: link,
    });

    showAlert('Message WhatsApp envoyé!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function signBP() {
  showModal('signatureModal');
}

function clearSignature() {
  const ctx = signatureCanvas.getContext('2d');
  ctx.clearRect(0, 0, signatureCanvas.width, signatureCanvas.height);
}

function saveSignature() {
  const signerName = document.getElementById('signerName').value;
  if (!signerName) {
    alert('Veuillez entrer votre nom');
    return;
  }

  const signatureData = signatureCanvas.toDataURL();

  performAddSignature(signerName, signatureData);
}

async function performAddSignature(name, signature) {
  try {
    await api.addSignature({
      documentId: generatedBPData.id,
      signerName: name,
      signatureData: signature,
    });

    closeModal('signatureModal');
    showAlert('Signature ajoutée avec succès!', 'success');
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
    <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'info' ? 'info-circle' : 'check-circle'}"></i>
    ${message}
  `;
  document.body.insertBefore(alertDiv, document.body.firstChild);

  setTimeout(() => alertDiv.remove(), 5000);
}
