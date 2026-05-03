// frontend/assets/js/businessplan-enhanced.js - Business Plan Generator
let generatedBusinessPlan = null;
let signaturePadReady = false;
let isDrawingSignature = false;

document.addEventListener('DOMContentLoaded', () => {
  resumeGenerationAfterPayment({
    documentType: 'BusinessPlan',
    generateRequest: (payload) => api.generateBusinessPlan(payload),
    onSuccess: (documentData) => {
      generatedBusinessPlan = documentData;
      displayGeneratedBusinessPlan(generatedBusinessPlan);
    },
    notify,
    setLoading: (isLoading) => setFormLoading('businessPlanForm', isLoading),
  });
});

async function generateBusinessPlan(event) {
  event.preventDefault();

  const formData = {
    projectName: getValue('projectName'),
    sector: getValue('sector'),
    country: getValue('country'),
    city: getValue('city'),
    entrepreneurName: getValue('entrepreneurName'),
    entrepreneurPhone: getValue('entrepreneurPhone'),
    summary: getValue('summary'),
    objectives: getValue('objectives'),
    problematics: getValue('problematics'),
    solution: getValue('solution'),
    targetMarket: getValue('targetMarket'),
    competition: getValue('competition'),
    marketingStrategy: getValue('marketingStrategy'),
    distribution: getValue('distribution'),
    budget: getValue('budget'),
    fixedCosts: getValue('fixedCosts'),
    variableCosts: getValue('variableCosts'),
    revenue: getValue('revenue'),
  };

  try {
    setFormLoading('businessPlanForm', true);
    notify('Generation du business plan en cours...', 'info');

    await generateWithPaymentGate({
      documentType: 'BusinessPlan',
      payload: formData,
      generateRequest: (payload) => api.generateBusinessPlan(payload),
      onSuccess: (documentData) => {
        generatedBusinessPlan = documentData;
        displayGeneratedBusinessPlan(generatedBusinessPlan);
        notify('Business plan genere avec succes.', 'success');
      },
      notify,
    });
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  } finally {
    setFormLoading('businessPlanForm', false);
  }
}

function displayGeneratedBusinessPlan(documentData) {
  document.getElementById('bpContent').textContent = documentData.content || '';
  document.getElementById('generatedBP').style.display = 'block';
  document.getElementById('businessPlanForm').style.display = 'none';
  document.getElementById('generatedBP').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function downloadBP() {
  await downloadGeneratedDocument(generatedBusinessPlan, 'BusinessPlan');
}

async function sendBPEmail() {
  await sendGeneratedDocumentByEmail(generatedBusinessPlan);
}

async function sendBPWhatsApp() {
  await sendGeneratedDocumentByWhatsApp(generatedBusinessPlan);
}

async function signBP() {
  if (!generatedBusinessPlan) {
    notify('Aucun business plan genere.', 'error');
    return;
  }

  showModal('signatureModal');
  setupSignatureCanvas();
}

async function saveSignature() {
  if (!generatedBusinessPlan) {
    notify('Aucun business plan genere.', 'error');
    return;
  }

  const signerName = getValue('signerName');
  if (!signerName) {
    notify('Ajoutez le nom du signataire.', 'error');
    return;
  }

  const canvas = document.getElementById('signatureCanvas');
  const signatureData = canvas.toDataURL('image/png');

  try {
    const response = await api.addSignature({
      documentId: getDocumentId(generatedBusinessPlan),
      signerName,
      signatureData,
    });
    generatedBusinessPlan = response.document;
    closeModal('signatureModal');
    notify('Signature ajoutee.', 'success');
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  }
}

function clearSignature() {
  const canvas = document.getElementById('signatureCanvas');
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);
}

function setupSignatureCanvas() {
  if (signaturePadReady) return;

  const canvas = document.getElementById('signatureCanvas');
  const context = canvas.getContext('2d');
  context.lineWidth = 2;
  context.lineCap = 'round';
  context.strokeStyle = '#111111';

  const getPoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    const source = event.touches?.[0] || event;
    return {
      x: (source.clientX - rect.left) * (canvas.width / rect.width),
      y: (source.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDrawing = (event) => {
    event.preventDefault();
    isDrawingSignature = true;
    const point = getPoint(event);
    context.beginPath();
    context.moveTo(point.x, point.y);
  };

  const draw = (event) => {
    if (!isDrawingSignature) return;
    event.preventDefault();
    const point = getPoint(event);
    context.lineTo(point.x, point.y);
    context.stroke();
  };

  const stopDrawing = () => {
    isDrawingSignature = false;
  };

  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  window.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('touchstart', startDrawing, { passive: false });
  canvas.addEventListener('touchmove', draw, { passive: false });
  window.addEventListener('touchend', stopDrawing);

  signaturePadReady = true;
}

function resetBusinessPlanForm() {
  document.getElementById('businessPlanForm').reset();
  document.getElementById('businessPlanForm').style.display = 'block';
  document.getElementById('generatedBP').style.display = 'none';
  generatedBusinessPlan = null;
}

function getValue(id) {
  return document.getElementById(id)?.value || '';
}

function getDocumentId(documentData) {
  return documentData?.id || documentData?._id;
}

async function downloadGeneratedDocument(documentData, prefix) {
  if (!documentData) {
    notify('Aucun document genere.', 'error');
    return;
  }

  try {
    const cleanTitle = String(documentData.title || prefix).replace(/[^\w-]+/g, '_');
    await api.downloadDocument(getDocumentId(documentData), `${prefix}_${cleanTitle}.pdf`);
    notify('Telechargement demarre.', 'success');
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  }
}

async function sendGeneratedDocumentByEmail(documentData) {
  if (!documentData) {
    notify('Aucun document genere.', 'error');
    return;
  }

  const recipientEmail = prompt('Adresse email du destinataire:');
  if (!recipientEmail) return;

  const recipientName = prompt('Nom du destinataire:') || 'Client';

  try {
    await api.sendByEmail({
      documentId: getDocumentId(documentData),
      recipientEmail,
      recipientName,
    });
    notify('Email envoye.', 'success');
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  }
}

async function sendGeneratedDocumentByWhatsApp(documentData) {
  if (!documentData) {
    notify('Aucun document genere.', 'error');
    return;
  }

  const recipientPhone = prompt('Numero WhatsApp du destinataire:');
  if (!recipientPhone) return;

  const recipientName = prompt('Nom du destinataire:') || 'Client';

  try {
    const response = await api.sendByWhatsApp({
      documentId: getDocumentId(documentData),
      recipientPhone,
      recipientName,
    });

    if (response.manualWhatsAppUrl) {
      window.open(response.manualWhatsAppUrl, '_blank');
      notify('Twilio non configure: WhatsApp manuel ouvert.', 'info');
      return;
    }

    notify('Message WhatsApp envoye.', 'success');
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  }
}

function setFormLoading(formId, isLoading) {
  const button = document.querySelector(`#${formId} button[type="submit"]`);
  if (!button) return;
  button.disabled = isLoading;
  button.dataset.originalText = button.dataset.originalText || button.innerHTML;
  button.innerHTML = isLoading
    ? '<i class="fas fa-spinner fa-spin"></i> Generation...'
    : button.dataset.originalText;
}

function notify(message, type = 'info') {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type}`;
  alertDiv.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i> ${message}`;
  document.body.insertBefore(alertDiv, document.body.firstChild);
  setTimeout(() => alertDiv.remove(), 5000);
}
