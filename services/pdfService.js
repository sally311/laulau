// services/pdfService.js - PDF Generation Service
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PDFService {
  async generatePDF(options) {
    return new Promise((resolve, reject) => {
      try {
        const { title, content, fileName, userId, signatures = [] } = options;
        const outputDir = path.join(__dirname, '../uploads', String(userId));

        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }

        const safeFileName = this._sanitizeFileName(fileName || title || 'document');
        const filePath = path.join(outputDir, `${safeFileName}.pdf`);
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const stream = fs.createWriteStream(filePath);

        doc.pipe(stream);

        doc.fillColor('#111111').fontSize(19).font('Helvetica-Bold').text(title || 'Document', {
          align: 'center',
        });
        doc.moveDown();
        doc.strokeColor('#d8d8d8').lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
        doc.moveDown();

        this._writeContent(doc, content || '');

        this._writeSignatures(doc, signatures);

        doc.moveDown(2);
        doc.fontSize(9).fillColor('#777777').text('LAULAU - Plateforme de gestion de documents', {
          align: 'center',
        });

        doc.end();

        stream.on('finish', () => resolve(filePath));
        stream.on('error', reject);
      } catch (error) {
        reject(error);
      }
    });
  }

  _writeContent(doc, content) {
    const lines = String(content).split('\n');

    lines.forEach((line) => {
      const trimmed = line.trim();

      if (!trimmed) {
        doc.moveDown(0.4);
        return;
      }

      const isHeading = /^[0-9]+[.)]\s+/.test(trimmed) || trimmed === trimmed.toUpperCase();
      doc.font(isHeading ? 'Helvetica-Bold' : 'Helvetica');
      doc.fontSize(isHeading ? 13 : 11);
      doc.fillColor('#111111').text(trimmed, {
        align: 'left',
        width: 495,
        lineGap: 4,
      });
      doc.moveDown(isHeading ? 0.35 : 0.15);
    });
  }

  _writeSignatures(doc, signatures) {
    if (!Array.isArray(signatures) || signatures.length === 0) {
      return;
    }

    doc.addPage();
    doc.fillColor('#111111').fontSize(16).font('Helvetica-Bold').text('Signatures', { align: 'center' });
    doc.moveDown();

    signatures.forEach((signature, index) => {
      const signerName = signature.name || 'Signataire';
      const signatureDate = signature.date
        ? new Date(signature.date).toLocaleDateString('fr-FR')
        : new Date().toLocaleDateString('fr-FR');

      doc.fontSize(12).font('Helvetica-Bold').fillColor('#111111').text(`Signature ${index + 1}`);
      doc.fontSize(11).font('Helvetica').text(`Nom: ${signerName}`);
      doc.text(`Date: ${signatureDate}`);
      doc.moveDown(0.5);

      if (!this._drawSignatureImage(doc, signature.signatureData)) {
        doc.fontSize(22).font('Helvetica-Oblique').fillColor('#222222').text(`/s/ ${signerName}`, {
          width: 250,
        });
      }

      doc.moveDown();
      doc.strokeColor('#b8b8b8').lineWidth(1).moveTo(50, doc.y).lineTo(300, doc.y).stroke();
      doc.moveDown(1.5);
    });
  }

  _drawSignatureImage(doc, signatureData) {
    if (!signatureData || typeof signatureData !== 'string' || !signatureData.startsWith('data:image')) {
      return false;
    }

    try {
      const base64 = signatureData.split(',')[1];
      if (!base64) return false;

      const imageBuffer = Buffer.from(base64, 'base64');
      doc.image(imageBuffer, {
        fit: [220, 90],
        align: 'left',
      });
      return true;
    } catch (error) {
      console.warn('Unable to draw signature image:', error.message);
      return false;
    }
  }

  _sanitizeFileName(value) {
    return String(value)
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
      .replace(/\s+/g, '_')
      .slice(0, 120);
  }
}

module.exports = new PDFService();
