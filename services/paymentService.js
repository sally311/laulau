// services/paymentService.js - Payment access control and checkout helpers
const axios = require('axios');
const Document = require('../models/Document');
const Payment = require('../models/Payment');

const DOCUMENT_LABELS = {
  Invoice: 'Facture',
  Quote: 'Devis',
  BusinessPlan: 'Business plan',
  Contract: 'Contrat',
};

const FREE_LIMIT_PER_TYPE = Number(process.env.FREE_DOCUMENT_LIMIT || 1);
const ONE_TIME_PRICE = Number(process.env.PAYMENT_ONE_TIME_AMOUNT || 1000);
const MONTHLY_PRICE = Number(process.env.PAYMENT_MONTHLY_AMOUNT || 15000);
const CURRENCY = (process.env.PAYMENT_CURRENCY || 'XOF').toUpperCase();

function getPublicConfig() {
  return {
    currency: CURRENCY,
    freeLimitPerType: FREE_LIMIT_PER_TYPE,
    oneTimeAmount: ONE_TIME_PRICE,
    monthlyAmount: MONTHLY_PRICE,
    publicKey: process.env.PAYMENT_PUBLIC_KEY || '',
    provider: getPaymentProvider(),
  };
}

function getPaymentProvider() {
  return (process.env.PAYMENT_PROVIDER || 'paystack').toLowerCase();
}

async function hasActiveSubscription(userId) {
  const subscription = await Payment.findOne({
    userId,
    plan: 'monthly',
    status: 'paid',
    subscriptionEndsAt: { $gt: new Date() },
  }).sort({ subscriptionEndsAt: -1 });

  return Boolean(subscription);
}

async function getFreeUsage(userId, documentType) {
  return Document.countDocuments({ userId, type: documentType });
}

async function getPaidAccess(userId, documentType, paymentId) {
  if (!paymentId) return null;

  const payment = await Payment.findOne({
    _id: paymentId,
    userId,
    documentType,
    plan: 'one_time',
    status: 'paid',
  });

  if (!payment) return null;

  return payment;
}

async function assertCanGenerate(userId, documentType, paymentId) {
  if (await hasActiveSubscription(userId)) {
    return { access: 'subscription' };
  }

  const currentUsage = await getFreeUsage(userId, documentType);
  if (currentUsage < FREE_LIMIT_PER_TYPE) {
    return { access: 'free', remainingFree: FREE_LIMIT_PER_TYPE - currentUsage - 1 };
  }

  const paidPayment = await getPaidAccess(userId, documentType, paymentId);
  if (paidPayment) {
    return { access: 'paid', paymentId: paidPayment._id };
  }

  const label = DOCUMENT_LABELS[documentType] || 'document';
  const error = new Error(`Paiement requis: votre ${label.toLowerCase()} gratuit a deja ete utilise.`);
  error.statusCode = 402;
  error.paymentRequired = {
    documentType,
    label,
    oneTimeAmount: ONE_TIME_PRICE,
    monthlyAmount: MONTHLY_PRICE,
    currency: CURRENCY,
  };
  throw error;
}

async function markPaymentConsumed(paymentId) {
  if (!paymentId) return null;

  return Payment.findOneAndUpdate(
    { _id: paymentId, plan: 'one_time', status: 'paid' },
    { $set: { status: 'consumed', consumedAt: new Date() } },
    { new: true }
  );
}

async function createStripeCheckout(payment, customer, returnUrl) {
  const secretKey = process.env.PAYMENT_SECRET_KEY;
  if (!secretKey) {
    throw new Error('La cle secrete de paiement n est pas configuree.');
  }

  const successUrl = appendPaymentParams(returnUrl, payment._id.toString(), 'success');
  const cancelUrl = appendPaymentParams(returnUrl, payment._id.toString(), 'cancel');
  const params = new URLSearchParams();

  params.append('mode', payment.plan === 'monthly' ? 'subscription' : 'payment');
  params.append('success_url', `${successUrl}&session_id={CHECKOUT_SESSION_ID}`);
  params.append('cancel_url', cancelUrl);
  params.append('client_reference_id', payment._id.toString());
  params.append('line_items[0][quantity]', '1');
  params.append('line_items[0][price_data][currency]', CURRENCY.toLowerCase());
  params.append('line_items[0][price_data][product_data][name]', payment.metadata.label);
  params.append('line_items[0][price_data][unit_amount]', String(payment.amount));

  if (payment.plan === 'monthly') {
    params.append('line_items[0][price_data][recurring][interval]', 'month');
  }

  if (customer?.email) {
    params.append('customer_email', customer.email);
  }

  const response = await axios.post('https://api.stripe.com/v1/checkout/sessions', params, {
    auth: { username: secretKey, password: '' },
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  return response.data;
}

async function createPaystackCheckout(payment, customer, returnUrl) {
  const secretKey = process.env.PAYMENT_SECRET_KEY;
  if (!secretKey) {
    throw new Error('La cle secrete de paiement n est pas configuree.');
  }

  const reference = `LAULAU-${payment._id}`;
  const callbackUrl = appendPaymentParams(returnUrl, payment._id.toString(), 'success');
  const customerEmail = customer?.email || process.env.PAYMENT_DEFAULT_EMAIL || 'client@laulau.local';

  const response = await axios.post(
    'https://api.paystack.co/transaction/initialize',
    {
      email: customerEmail,
      amount: payment.amount,
      currency: CURRENCY,
      reference,
      callback_url: callbackUrl,
      metadata: {
        paymentId: payment._id.toString(),
        documentType: payment.documentType,
        plan: payment.plan,
        label: payment.metadata.label,
        customerName: customer?.name || '',
        customerPhone: customer?.phone || '',
      },
    },
    {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.data?.status || !response.data?.data?.authorization_url) {
    throw new Error(response.data?.message || 'Paystack n a pas cree le lien de paiement.');
  }

  return {
    id: reference,
    url: response.data.data.authorization_url,
    reference: response.data.data.reference,
  };
}

async function createSenePayCheckout(payment, customer, returnUrl) {
  const publicKey = process.env.PAYMENT_PUBLIC_KEY;
  const secretKey = process.env.PAYMENT_SECRET_KEY;

  if (!publicKey || !secretKey) {
    throw new Error('Les cles SenePay ne sont pas configurees.');
  }

  const orderReference = `LAULAU-${payment._id}`;
  const successUrl = appendPaymentParams(returnUrl, payment._id.toString(), 'success');
  const cancelUrl = appendPaymentParams(returnUrl, payment._id.toString(), 'cancel');
  const payload = {
    amount: payment.amount,
    currency: CURRENCY,
    country: process.env.PAYMENT_COUNTRY || 'SN',
    orderReference,
    description: payment.metadata.label,
    metadata: {
      paymentId: payment._id.toString(),
      documentType: payment.documentType,
      plan: payment.plan,
      customerEmail: customer?.email || '',
      customerName: customer?.name || '',
      customerPhone: customer?.phone || '',
    },
    expiresInMinutes: 60,
  };

  if (isPublicCallbackUrl(successUrl)) {
    payload.successUrl = successUrl;
  }

  if (isPublicCallbackUrl(cancelUrl)) {
    payload.cancelUrl = cancelUrl;
  }

  const response = await axios.post(
    'https://api.sene-pay.com/api/v1/checkout/sessions',
    payload,
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': publicKey,
        'X-Api-Secret': secretKey,
      },
    }
  );

  if (!response.data?.checkoutUrl || !response.data?.sessionToken) {
    throw new Error(response.data?.error || response.data?.message || 'SenePay n a pas cree le lien de paiement.');
  }

  return {
    id: response.data.sessionToken,
    url: response.data.checkoutUrl,
  };
}

function isPublicCallbackUrl(url) {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    return parsed.protocol === 'https:' && !['localhost', '127.0.0.1', '::1'].includes(hostname);
  } catch (error) {
    return false;
  }
}

function appendPaymentParams(url, paymentId, status) {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}payment_id=${paymentId}&payment_status=${status}`;
}

async function createCheckout({ userId, documentType, plan, returnUrl, customer = {} }) {
  const normalizedPlan = plan === 'monthly' ? 'monthly' : 'one_time';
  const label = normalizedPlan === 'monthly'
    ? 'Abonnement mensuel LAULAU'
    : `${DOCUMENT_LABELS[documentType] || 'Document'} LAULAU`;

  const payment = new Payment({
    userId,
    documentType: normalizedPlan === 'monthly' ? 'Subscription' : documentType,
    plan: normalizedPlan,
    amount: normalizedPlan === 'monthly' ? MONTHLY_PRICE : ONE_TIME_PRICE,
    currency: CURRENCY,
    provider: getPaymentProvider(),
    metadata: { label },
  });

  await payment.save();

  try {
    let checkout;
    if (getPaymentProvider() === 'stripe') {
      checkout = await createStripeCheckout(payment, customer, returnUrl);
    } else if (getPaymentProvider() === 'paystack') {
      checkout = await createPaystackCheckout(payment, customer, returnUrl);
    } else {
      checkout = await createSenePayCheckout(payment, customer, returnUrl);
    }

    payment.providerSessionId = checkout.id || checkout.reference;
    payment.checkoutUrl = checkout.url;
    await payment.save();
  } catch (error) {
    payment.status = 'failed';
    payment.metadata = {
      ...payment.metadata,
      providerError: error.response?.data?.error || error.response?.data?.message || error.message,
    };
    await payment.save();
    throw error;
  }

  return payment;
}

async function refreshPaymentStatus(payment) {
  if (!payment || payment.status !== 'pending' || !payment.providerSessionId) {
    return payment;
  }

  const secretKey = process.env.PAYMENT_SECRET_KEY;
  if (!secretKey) return payment;

  if (payment.provider === 'senepay') {
    const response = await axios.get(
      `https://api.sene-pay.com/api/v1/checkout/sessions/${payment.providerSessionId}`,
      {
        headers: {
          'X-Api-Key': process.env.PAYMENT_PUBLIC_KEY,
          'X-Api-Secret': secretKey,
        },
      }
    );

    const session = response.data;
    payment.providerPaymentId = session?.payment?.transactionId || payment.providerPaymentId;

    if (['Complete', 'Completed'].includes(session?.status)) {
      payment.status = 'paid';
      if (payment.plan === 'monthly') {
        payment.subscriptionEndsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      }
    } else if (session?.status === 'Failed') {
      payment.status = 'failed';
    } else if (['Cancelled', 'Expired'].includes(session?.status)) {
      payment.status = 'cancelled';
    }

    await payment.save();
    return payment;
  }

  if (payment.provider === 'paystack') {
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${payment.providerSessionId}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
      }
    );

    const transaction = response.data?.data;
    payment.providerPaymentId = transaction?.id || payment.providerPaymentId;

    if (response.data?.status && transaction?.status === 'success') {
      payment.status = 'paid';
      if (payment.plan === 'monthly') {
        payment.subscriptionEndsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      }
    } else if (['failed', 'abandoned'].includes(transaction?.status)) {
      payment.status = transaction.status === 'failed' ? 'failed' : 'cancelled';
    }

    await payment.save();
    return payment;
  }

  const response = await axios.get(
    `https://api.stripe.com/v1/checkout/sessions/${payment.providerSessionId}`,
    { auth: { username: secretKey, password: '' } }
  );

  const session = response.data;
  payment.providerPaymentId = session.payment_intent || session.subscription || payment.providerPaymentId;

  if (session.payment_status === 'paid' || session.status === 'complete') {
    payment.status = 'paid';
    if (payment.plan === 'monthly') {
      payment.subscriptionEndsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
  } else if (session.status === 'expired') {
    payment.status = 'cancelled';
  }

  await payment.save();
  return payment;
}

async function getPaymentForUser(userId, paymentId) {
  const payment = await Payment.findOne({ _id: paymentId, userId });
  if (!payment) return null;
  return refreshPaymentStatus(payment);
}

module.exports = {
  assertCanGenerate,
  createCheckout,
  getPaymentForUser,
  getPublicConfig,
  markPaymentConsumed,
};
