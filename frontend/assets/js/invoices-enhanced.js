// frontend/assets/js/invoices-enhanced.js - Invoice Generator
const MARKET_SETTINGS = {
  Senegal: { tva: 18 },
  'Ivory Coast': { tva: 18 },
  Other: { tva: 18 },
};

let generatedInvoice = null;

document.addEventListener('DOMContentLoaded', () => {
  initializeInvoiceForm();
  resumeGenerationAfterPayment({
    documentType: 'Invoice',
    generateRequest: (payload) => api.generateInvoice(payload),
    onSuccess: (documentData) => {
      generatedInvoice = documentData;
      displayGeneratedInvoice(generatedInvoice);
    },
    notify,
    setLoading: (isLoading) => setFormLoading('invoiceForm', isLoading),
  });
});

function initializeInvoiceForm() {
  document.querySelectorAll('.service-quantity, .service-price').forEach((input) => {
    input.addEventListener('input', calculateInvoiceTotal);
  });

  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('invoiceDate');
  if (dateInput && !dateInput.value) {
    dateInput.value = today;
  }

  calculateInvoiceTotal();
}

function updateMarketSettings() {
  const country = document.getElementById('country')?.value || 'Senegal';
  const settings = MARKET_SETTINGS[country] || MARKET_SETTINGS.Senegal;
  const tvaInput = document.getElementById('tva');
  if (tvaInput) {
    tvaInput.value = settings.tva;
  }
  calculateInvoiceTotal();
}

function addServiceRow() {
  const tbody = document.querySelector('#servicesTable tbody');
  if (!tbody) return;

  const newRow = tbody.insertRow();
  newRow.innerHTML = `
    <td><input type="text" placeholder="Description" class="service-description" style="width: 100%;"></td>
    <td><input type="number" placeholder="1" class="service-quantity" value="1" step="1" style="width: 100%; text-align: center;"></td>
    <td><input type="number" placeholder="0" class="service-price" step="0.01" style="width: 100%; text-align: right;"></td>
    <td class="service-total" style="text-align: right; padding: 10px;">0</td>
    <td style="text-align: center;"><button type="button" class="btn btn-danger" onclick="removeServiceRow(this)"><i class="fas fa-trash"></i></button></td>
  `;

  newRow.querySelector('.service-quantity').addEventListener('input', calculateInvoiceTotal);
  newRow.querySelector('.service-price').addEventListener('input', calculateInvoiceTotal);
}

function removeServiceRow(button) {
  button.closest('tr').remove();
  calculateInvoiceTotal();
}

function calculateInvoiceTotal() {
  let subtotal = 0;

  document.querySelectorAll('#servicesTable tbody tr').forEach((row) => {
    const quantity = Number(row.querySelector('.service-quantity')?.value || 0);
    const price = Number(row.querySelector('.service-price')?.value || 0);
    const total = quantity * price;
    const totalCell = row.querySelector('.service-total');
    if (totalCell) {
      totalCell.textContent = total.toFixed(2);
    }
    subtotal += total;
  });

  const tva = Number(document.getElementById('tva')?.value || 0);
  const tvaAmount = subtotal * (tva / 100);
  const total = subtotal + tvaAmount;

  document.getElementById('amountHT').value = subtotal.toFixed(2);
  document.getElementById('tvaAmount').textContent = tvaAmount.toFixed(2);
  document.getElementById('totalAmount').textContent = total.toFixed(2);
}

async function generateInvoice(event) {
  event.preventDefault();
  calculateInvoiceTotal();

  const services = Array.from(document.querySelectorAll('#servicesTable tbody tr')).map((row) => ({
    description: row.querySelector('.service-description')?.value || 'Prestation',
    quantity: Number(row.querySelector('.service-quantity')?.value || 0),
    price: Number(row.querySelector('.service-price')?.value || 0),
  }));

  const invoiceData = {
    invoiceNumber: getValue('invoiceNumber'),
    date: getValue('invoiceDate'),
    issuerName: getValue('issuerName'),
    issuerEmail: getValue('issuerEmail'),
    issuerPhone: getValue('issuerPhone'),
    clientName: getValue('clientName'),
    clientEmail: getValue('clientEmail'),
    clientPhone: getValue('clientPhone'),
    country: getValue('country'),
    services,
    amountHT: Number(getValue('amountHT')),
    tva: Number(getValue('tva')),
    paymentTerms: getValue('paymentTerms'),
  };

  try {
    setFormLoading('invoiceForm', true);
    notify('Generation de la facture en cours...', 'info');

    await generateWithPaymentGate({
      documentType: 'Invoice',
      payload: invoiceData,
      generateRequest: (payload) => api.generateInvoice(payload),
      onSuccess: (documentData) => {
        generatedInvoice = documentData;
        displayGeneratedInvoice(generatedInvoice);
        notify('Facture generee avec succes.', 'success');
      },
      notify,
    });
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
  } finally {
    setFormLoading('invoiceForm', false);
  }
}

function displayGeneratedInvoice(documentData) {
  document.getElementById('invoiceContent').textContent = documentData.content || '';
  document.getElementById('generatedInvoice').style.display = 'block';
  document.getElementById('invoiceForm').style.display = 'none';
  document.getElementById('generatedInvoice').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function downloadInvoice() {
  await downloadGeneratedDocument(generatedInvoice, 'Facture');
}

async function sendInvoiceEmail() {
  await sendGeneratedDocumentByEmail(generatedInvoice);
}

async function sendInvoiceWhatsApp() {
  await sendGeneratedDocumentByWhatsApp(generatedInvoice);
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
