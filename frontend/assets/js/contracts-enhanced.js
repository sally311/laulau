// frontend/assets/js/contracts-enhanced.js - Contract Generator
let generatedContract = null;

document.addEventListener('DOMContentLoaded', () => {
  resumeGenerationAfterPayment({
    documentType: 'Contract',
    generateRequest: (payload) => api.generateContract(payload),
    onSuccess: (documentData) => {
      generatedContract = documentData;
      displayGeneratedContract(generatedContract);
    },
    notify,
    setLoading: (isLoading) => setFormLoading('contractForm', isLoading),
  });
});

async function generateContract(event) {
  event.preventDefault();

  const contractData = {
    contractType: getValue('contractType'),
    country: getValue('contractCountry'),
    party1Name: getValue('party1Name'),
    party1Address: getValue('party1Address'),
    party1Phone: getValue('party1Phone'),
    party2Name: getValue('party2Name'),
    party2Address: getValue('party2Address'),
    party2Phone: getValue('party2Phone'),
    subject: getValue('contractSubject'),
    description: getValue('contractDescription'),
    duration: getValue('contractDuration') ? `${getValue('contractDuration')} mois` : '',
    amount: Number(getValue('contractAmount')),
    specialConditions: getValue('contractConditions'),
  };

  try {
    setFormLoading('contractForm', true);
    notify('Generation du contrat en cours...', 'info');

    await generateWithPaymentGate({
      documentType: 'Contract',
      payload: contractData,
      generateRequest: (payload) => api.generateContract(payload),
      onSuccess: (documentData) => {
        generatedContract = documentData;
        displayGeneratedContract(generatedContract);
        notify('Contrat genere avec succes.', 'success');
      },
      notify,
    });
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  } finally {
    setFormLoading('contractForm', false);
  }
}

function displayGeneratedContract(documentData) {
  document.getElementById('contractContent').textContent = documentData.content || '';
  document.getElementById('generatedContract').style.display = 'block';
  document.getElementById('contractForm').style.display = 'none';
  document.getElementById('generatedContract').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function downloadContract() {
  await downloadGeneratedDocument(generatedContract, 'Contrat');
}

async function sendContractEmail() {
  await sendGeneratedDocumentByEmail(generatedContract);
}

async function sendContractWhatsApp() {
  await sendGeneratedDocumentByWhatsApp(generatedContract);
}

async function addSignatureToContract() {
  if (!generatedContract) {
    notify('Aucun contrat genere.', 'error');
    return;
  }

  const signerName = prompt('Nom du signataire:');
  if (!signerName) return;

  try {
    const response = await api.addSignature({
      documentId: getDocumentId(generatedContract),
      signerName,
      signatureData: signerName,
    });
    generatedContract = response.document;
    notify('Signature ajoutee.', 'success');
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  }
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
    await api.downloadDocument(getDocumentId(documentData), `${prefix}_${documentData.number || documentData.title}.pdf`);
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
  const recipientName = prompt('Nom du destinataire:') || documentData.metadata?.clientName || 'Client';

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
  const recipientName = prompt('Nom du destinataire:') || documentData.metadata?.clientName || 'Client';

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
