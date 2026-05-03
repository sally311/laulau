// services/whatsappService.js - WhatsApp Integration Service
const twilio = require('twilio');

class WhatsAppService {
  constructor() {
    this.client = null;
    this.fromNumber = null;
  }

  async sendDocumentViaWhatsApp(options) {
    const { recipientPhone, documentTitle, downloadLink, recipientName } = options;

    if (!recipientPhone) {
      throw new Error('Numero WhatsApp destinataire obligatoire.');
    }

    const formattedPhone = this._formatPhoneNumber(recipientPhone);
    const message = [
      `Bonjour ${recipientName || ''},`,
      '',
      `Votre document "${documentTitle}" est pret.`,
      downloadLink ? `Telechargement PDF: ${downloadLink}` : '',
      '',
      'LAULAU',
    ].filter(Boolean).join('\n');

    if (!this._isConfigured()) {
      return {
        manual: true,
        manualWhatsAppUrl: this._buildManualWhatsAppUrl(formattedPhone, message),
      };
    }

    const client = this._getClient();

    const payload = {
      body: message,
      from: `whatsapp:${this.fromNumber}`,
      to: `whatsapp:${formattedPhone}`,
    };

    if (downloadLink && !/localhost|127\.0\.0\.1/i.test(downloadLink)) {
      payload.mediaUrl = [downloadLink];
    }

    await client.messages.create(payload);
    return true;
  }

  async sendNotification(options) {
    try {
      const client = this._getClient();
      const formattedPhone = this._formatPhoneNumber(options.recipientPhone);

      await client.messages.create({
        body: options.message,
        from: `whatsapp:${this.fromNumber}`,
        to: `whatsapp:${formattedPhone}`,
      });

      return true;
    } catch (error) {
      console.error('WhatsApp notification error:', error.message);
      return false;
    }
  }

  _getClient() {
    if (this.client) {
      return this.client;
    }

    const required = ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER'];
    const missing = required.filter((key) => !process.env[key] || process.env[key].startsWith('your_'));

    if (missing.length > 0) {
      throw new Error(`Configuration Twilio incomplete: ${missing.join(', ')}. Renseignez TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN et TWILIO_PHONE_NUMBER dans backend/.env.`);
    }

    this.client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    this.fromNumber = this._formatPhoneNumber(process.env.TWILIO_PHONE_NUMBER, false);
    return this.client;
  }

  _formatPhoneNumber(phone, addDefaultCountryCode = true) {
    const originalPhone = String(phone || '').trim();
    let cleanPhone = originalPhone.replace(/\D/g, '');

    if (!cleanPhone) {
      throw new Error('Numero de telephone invalide.');
    }

    if (
      addDefaultCountryCode &&
      !originalPhone.startsWith('+') &&
      !cleanPhone.startsWith('221') &&
      !cleanPhone.startsWith('225')
    ) {
      cleanPhone = `221${cleanPhone}`;
    }

    return `+${cleanPhone}`;
  }

  _isConfigured() {
    return Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_PHONE_NUMBER &&
      !process.env.TWILIO_ACCOUNT_SID.startsWith('your_') &&
      !process.env.TWILIO_AUTH_TOKEN.startsWith('your_')
    );
  }

  _buildManualWhatsAppUrl(phone, message) {
    const cleanPhone = phone.replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }
}

module.exports = new WhatsAppService();
