// services/emailService.js - Email Sending Service
const nodemailer = require('nodemailer');
const fs = require('fs');

class EmailService {
  constructor() {
    this.transporter = null;
  }

  async sendDocumentByEmail(options) {
    const { recipientEmail, documentPath, documentTitle, recipientName } = options;

    if (!recipientEmail) {
      throw new Error('Adresse email destinataire obligatoire.');
    }

    if (!documentPath || !fs.existsSync(documentPath)) {
      throw new Error('Le fichier PDF du document est introuvable.');
    }

    const transporter = this._getTransporter();

    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: recipientEmail,
      subject: `Document LAULAU - ${documentTitle}`,
      html: `
        <h2>Bonjour ${recipientName || ''},</h2>
        <p>Veuillez trouver en piece jointe le document <strong>${documentTitle}</strong>.</p>
        <p>Cordialement,</p>
        <p>LAULAU</p>
      `,
      attachments: [
        {
          filename: `${this._sanitizeFileName(documentTitle || 'document')}.pdf`,
          path: documentPath,
        },
      ],
    };

    await transporter.sendMail(mailOptions);
    return true;
  }

  async sendTestEmail() {
    try {
      const transporter = this._getTransporter();
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.SMTP_USER,
        subject: 'Test Email - LAULAU',
        html: '<h1>Test Email</h1><p>This is a test email from LAULAU.</p>',
      });
      return true;
    } catch (error) {
      console.error('Test email error:', error.message);
      return false;
    }
  }

  _getTransporter() {
    if (this.transporter) {
      return this.transporter;
    }

    const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
    const missing = required.filter((key) => !process.env[key] || process.env[key].startsWith('your_'));

    if (missing.length > 0) {
      throw new Error(`Configuration SMTP incomplete: ${missing.join(', ')}. Renseignez SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS et SMTP_FROM dans backend/.env.`);
    }

    const port = Number(process.env.SMTP_PORT);

    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    return this.transporter;
  }

  _sanitizeFileName(value) {
    return String(value).replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').slice(0, 120);
  }
}

module.exports = new EmailService();
