// frontend/assets/js/payment-flow.js - Shared paid generation flow
const PAYMENT_STORAGE_PREFIX = 'laulauPendingGeneration:';

function getReturnUrlWithoutPaymentParams() {
  const url = new URL(window.location.href);
  ['payment_id', 'payment_status', 'session_id'].forEach((key) => url.searchParams.delete(key));
  return url.toString();
}

function getPendingGenerationKey(documentType) {
  return `${PAYMENT_STORAGE_PREFIX}${documentType}`;
}

function getUrlPaymentId() {
  return new URLSearchParams(window.location.search).get('payment_id');
}

async function generateWithPaymentGate({
  documentType,
  payload,
  generateRequest,
  onSuccess,
  notify,
}) {
  try {
    const response = await generateRequest(payload);
    onSuccess(response.document);
    return response;
  } catch (error) {
    if (error.status !== 402 || !error.paymentRequired) {
      throw error;
    }

    await startPaymentForGeneration({ documentType, payload, paymentRequired: error.paymentRequired, notify });
    return null;
  }
}

async function startPaymentForGeneration({ documentType, payload, paymentRequired, notify }) {
  const selectedPlan = await showPaymentChoice(paymentRequired);
  if (!selectedPlan) {
    notify('Paiement annule. Le document ne sera pas genere.', 'info');
    return;
  }

  sessionStorage.setItem(getPendingGenerationKey(documentType), JSON.stringify(payload));
  notify('Preparation du paiement...', 'info');

  const checkout = await api.createPaymentCheckout({
    documentType,
    plan: selectedPlan,
    returnUrl: getReturnUrlWithoutPaymentParams(),
  });

  window.location.href = checkout.checkoutUrl;
}

function showPaymentChoice(paymentRequired) {
  return new Promise((resolve) => {
    const existingModal = document.getElementById('paymentChoiceModal');
    if (existingModal) existingModal.remove();

    const overlay = document.createElement('div');
    overlay.id = 'paymentChoiceModal';
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(15, 23, 42, 0.58);
    `;

    const modal = document.createElement('div');
    modal.style.cssText = `
      width: min(560px, 100%);
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 24px 70px rgba(15, 23, 42, 0.28);
      padding: 24px;
      color: #1f2937;
    `;

    const oneTimeAmount = formatPaymentAmount(paymentRequired.oneTimeAmount, paymentRequired.currency);
    const monthlyAmount = formatPaymentAmount(paymentRequired.monthlyAmount, paymentRequired.currency);

    modal.innerHTML = `
      <h2 style="margin: 0 0 10px; color: #1f2937; font-size: 22px;">Paiement requis</h2>
      <p style="margin: 0 0 18px; line-height: 1.5;">
        Votre essai gratuit pour ${paymentRequired.label.toLowerCase()} est termine. Choisissez votre paiement pour continuer.
      </p>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-bottom: 18px;">
        <button type="button" data-plan="one_time" style="
          border: 2px solid #667eea;
          background: #ffffff;
          border-radius: 8px;
          padding: 16px;
          cursor: pointer;
          text-align: left;
          color: #1f2937;
        ">
          <strong style="display: block; font-size: 18px; margin-bottom: 6px;">Payer ce document</strong>
          <span style="display: block; font-size: 24px; font-weight: 700; color: #667eea;">${oneTimeAmount}</span>
          <span style="display: block; margin-top: 6px;">Valable pour ce document seulement.</span>
        </button>
        <button type="button" data-plan="monthly" style="
          border: 2px solid #10b981;
          background: #f0fdf4;
          border-radius: 8px;
          padding: 16px;
          cursor: pointer;
          text-align: left;
          color: #1f2937;
        ">
          <strong style="display: block; font-size: 18px; margin-bottom: 6px;">Abonnement mensuel</strong>
          <span style="display: block; font-size: 24px; font-weight: 700; color: #059669;">${monthlyAmount}</span>
          <span style="display: block; margin-top: 6px;">Acces mensuel aux documents.</span>
        </button>
      </div>
      <button type="button" data-plan="cancel" style="
        width: 100%;
        border: 1px solid #d1d5db;
        background: #ffffff;
        border-radius: 8px;
        padding: 11px 14px;
        cursor: pointer;
        color: #374151;
      ">Annuler</button>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (event) => {
      const plan = event.target.closest('button')?.dataset.plan;
      if (!plan) return;

      overlay.remove();
      resolve(plan === 'cancel' ? null : plan);
    });
  });
}

function formatPaymentAmount(amount, currency) {
  return `${Number(amount).toLocaleString('fr-FR')} ${currency}`;
}

async function resumeGenerationAfterPayment({
  documentType,
  generateRequest,
  onSuccess,
  notify,
  setLoading,
}) {
  const paymentId = getUrlPaymentId();
  if (!paymentId) return false;

  const rawPayload = sessionStorage.getItem(getPendingGenerationKey(documentType));
  if (!rawPayload) return false;

  try {
    setLoading(true);
    notify('Verification du paiement...', 'info');
    const payment = await api.getPaymentStatus(paymentId);

    if (!['paid', 'consumed'].includes(payment.status)) {
      notify('Paiement non confirme. Le document ne sera pas genere.', 'error');
      return false;
    }

    const payload = JSON.parse(rawPayload);
    const response = await generateRequest({ ...payload, paymentId });
    sessionStorage.removeItem(getPendingGenerationKey(documentType));
    onSuccess(response.document);
    notify('Paiement confirme. Document genere avec succes.', 'success');
    window.history.replaceState({}, document.title, getReturnUrlWithoutPaymentParams());
    return true;
  } catch (error) {
    notify(`Erreur: ${error.message}`, 'error');
    return false;
  } finally {
    setLoading(false);
  }
}
