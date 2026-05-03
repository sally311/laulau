// frontend/assets/js/quotes-enhanced.js - Quote Generator
let generatedQuote = null;

document.addEventListener('DOMContentLoaded', () => {
  const dateInput = document.getElementById('quoteDate');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  resumeGenerationAfterPayment({
    documentType: 'Quote',
    generateRequest: (payload) => api.generateQuote(payload),
    onSuccess: (documentData) => {
      generatedQuote = documentData;
      displayGeneratedQuote(generatedQuote);
    },
    notify,
    setLoading: (isLoading) => setFormLoading('quoteForm', isLoading),
  });
});

async function generateQuote(event) {
  event.preventDefault();

  const quoteData = {
    quoteNumber: getValue('quoteNumber'),
    date: getValue('quoteDate'),
    issuerName: getValue('quoteIssuerName'),
    issuerEmail: getValue('quoteIssuerEmail'),
    issuerPhone: getValue('quoteIssuerPhone'),
    clientName: getValue('quoteClientName'),
    clientEmail: getValue('quoteClientEmail'),
    clientPhone: getValue('quoteClientPhone'),
    projectDescription: getValue('projectDescription'),
    amount: Number(getValue('quoteAmount')),
    validity: Number(getValue('quotValidity') || 30),
    paymentTerms: getValue('quotePaymentTerms'),
    deliveryTime: getValue('deliveryTime'),
  };

  try {
    setFormLoading('quoteForm', true);
    notify('Generation du devis en cours...', 'info');

    await generateWithPaymentGate({
      documentType: 'Quote',
      payload: quoteData,
      generateRequest: (payload) => api.generateQuote(payload),
      onSuccess: (documentData) => {
        generatedQuote = documentData;
        displayGeneratedQuote(generatedQuote);
        notify('Devis genere avec succes.', 'success');
      },
      notify,
    });
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  } finally {
    setFormLoading('quoteForm', false);
  }
}

function displayGeneratedQuote(documentData) {
  document.getElementById('quoteContent').textContent = documentData.content || '';
  document.getElementById('generatedQuote').style.display = 'block';
  document.getElementById('quoteForm').style.display = 'none';
  document.getElementById('generatedQuote').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function downloadQuote() {
  await downloadGeneratedDocument(generatedQuote, 'Devis');
}

async function sendQuoteEmail() {
  await sendGeneratedDocumentByEmail(generatedQuote);
}

async function sendQuoteWhatsApp() {
  await sendGeneratedDocumentByWhatsApp(generatedQuote);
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
