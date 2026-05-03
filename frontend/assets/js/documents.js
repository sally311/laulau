// frontend/assets/js/documents.js - Shared Document Functions

let generatedDocumentData = null;

// INVOICE FUNCTIONS
async function generateInvoice(event) {
  event.preventDefault();

  const formData = {
    invoiceNumber: document.getElementById('invoiceNumber').value,
    date: document.getElementById('invoiceDate').value,
    issuerName: document.getElementById('issuerName').value,
    issuerEmail: document.getElementById('issuerEmail').value,
    issuerPhone: document.getElementById('issuerPhone').value,
    clientName: document.getElementById('clientName').value,
    clientEmail: document.getElementById('clientEmail').value,
    clientPhone: document.getElementById('clientPhone').value,
    details: document.getElementById('details').value,
    amountHT: document.getElementById('amountHT').value,
    tva: document.getElementById('tva').value,
    paymentTerms: document.getElementById('paymentTerms').value,
  };

  try {
    showAlert('Génération de la facture...', 'info');
    const response = await api.generateInvoice(formData);
    generatedDocumentData = response.document;

    document.getElementById('invoiceContent').textContent = response.document.content;
    document.getElementById('generatedInvoice').style.display = 'block';

    showAlert('Facture générée avec succès!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function downloadInvoice() {
  if (!generatedDocumentData) return;
  downloadDocument(generatedDocumentData);
}

function sendInvoiceEmail() {
  const email = prompt('Adresse email du destinataire:');
  if (!email) return;

  const name = prompt('Nom du destinataire:');
  if (!name) return;

  sendDocumentByEmail(email, name);
}

function sendInvoiceWhatsApp() {
  const phone = prompt('Numéro WhatsApp:');
  if (!phone) return;

  const name = prompt('Nom du destinataire:');
  if (!name) return;

  const link = prompt('Lien de téléchargement:');
  if (!link) return;

  sendDocumentByWhatsApp(phone, name, link);
}

// QUOTE FUNCTIONS
async function generateQuote(event) {
  event.preventDefault();

  const formData = {
    quoteNumber: document.getElementById('quoteNumber').value,
    date: document.getElementById('quoteDate').value,
    issuerName: document.getElementById('quoteIssuerName').value,
    issuerEmail: document.getElementById('quoteIssuerEmail').value,
    issuerPhone: document.getElementById('quoteIssuerPhone').value,
    clientName: document.getElementById('quoteClientName').value,
    clientEmail: document.getElementById('quoteClientEmail').value,
    clientPhone: document.getElementById('quoteClientPhone').value,
    projectDescription: document.getElementById('projectDescription').value,
    amount: document.getElementById('quoteAmount').value,
    validity: document.getElementById('quotValidity').value,
    paymentTerms: document.getElementById('quotePaymentTerms').value,
    deliveryTime: document.getElementById('deliveryTime').value,
  };

  try {
    showAlert('Génération du devis...', 'info');
    const response = await api.generateQuote(formData);
    generatedDocumentData = response.document;

    document.getElementById('quoteContent').textContent = response.document.content;
    document.getElementById('generatedQuote').style.display = 'block';

    showAlert('Devis généré avec succès!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function downloadQuote() {
  if (!generatedDocumentData) return;
  downloadDocument(generatedDocumentData);
}

function sendQuoteEmail() {
  const email = prompt('Adresse email du destinataire:');
  if (!email) return;

  const name = prompt('Nom du destinataire:');
  if (!name) return;

  sendDocumentByEmail(email, name);
}

function sendQuoteWhatsApp() {
  const phone = prompt('Numéro WhatsApp:');
  if (!phone) return;

  const name = prompt('Nom du destinataire:');
  if (!name) return;

  const link = prompt('Lien de téléchargement:');
  if (!link) return;

  sendDocumentByWhatsApp(phone, name, link);
}

// CONTRACT FUNCTIONS
async function generateContract(event) {
  event.preventDefault();

  const formData = {
    contractType: document.getElementById('contractType').value,
    party1Name: document.getElementById('party1Name').value,
    party1Address: document.getElementById('party1Address').value,
    party1Phone: document.getElementById('party1Phone').value,
    party2Name: document.getElementById('party2Name').value,
    party2Address: document.getElementById('party2Address').value,
    party2Phone: document.getElementById('party2Phone').value,
    subject: document.getElementById('contractSubject').value,
    duration: document.getElementById('contractDuration').value,
    amount: document.getElementById('contractAmount').value,
    specialConditions: document.getElementById('contractConditions').value,
    country: document.getElementById('contractCountry').value,
  };

  try {
    showAlert('Génération du contrat...', 'info');
    const response = await api.generateContract(formData);
    generatedDocumentData = response.document;

    document.getElementById('contractContent').textContent = response.document.content;
    document.getElementById('generatedContract').style.display = 'block';

    showAlert('Contrat généré avec succès!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

function downloadContract() {
  if (!generatedDocumentData) return;
  downloadDocument(generatedDocumentData);
}

function sendContractEmail() {
  const email = prompt('Adresse email du destinataire:');
  if (!email) return;

  const name = prompt('Nom du destinataire:');
  if (!name) return;

  sendDocumentByEmail(email, name);
}

function sendContractWhatsApp() {
  const phone = prompt('Numéro WhatsApp:');
  if (!phone) return;

  const name = prompt('Nom du destinataire:');
  if (!name) return;

  const link = prompt('Lien de téléchargement:');
  if (!link) return;

  sendDocumentByWhatsApp(phone, name, link);
}

// SHARED FUNCTIONS
function downloadDocument(doc) {
  const element = document.createElement('a');
  const file = new Blob([doc.content], { type: 'text/plain' });
  element.href = URL.createObjectURL(file);
  element.download = `${doc.title}.txt`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

async function sendDocumentByEmail(email, name) {
  try {
    await api.sendByEmail({
      documentId: generatedDocumentData.id,
      recipientEmail: email,
      recipientName: name,
    });

    showAlert('Email envoyé avec succès!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
}

async function sendDocumentByWhatsApp(phone, name, link) {
  try {
    await api.sendByWhatsApp({
      documentId: generatedDocumentData.id,
      recipientPhone: phone,
      recipientName: name,
      downloadLink: link,
    });

    showAlert('Message WhatsApp envoyé!', 'success');
  } catch (error) {
    showAlert(`Erreur: ${error.message}`, 'error');
  }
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
