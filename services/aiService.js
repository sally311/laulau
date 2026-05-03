// services/aiService.js - AI Integration Service for Generating Content
const axios = require('axios');

class AIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.model = process.env.AI_MODEL || 'gpt-4o-mini';
    this.baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  }

  async generateBusinessPlan(data) {
    const prompt = `
Tu es un expert en business planning pour entrepreneurs en Afrique.
Genere un business plan professionnel, concret et structure a partir des informations suivantes.

Nom du projet: ${data.projectName}
Secteur: ${data.sector}
Pays: ${data.country}
Ville: ${data.city || 'Non renseignee'}
Porteur: ${data.entrepreneurName}
Telephone: ${data.entrepreneurPhone || 'Non renseigne'}

Resume: ${data.summary}
Objectifs: ${data.objectives}
Problematique: ${data.problematics || 'Non renseignee'}
Solution: ${data.solution || 'Non renseignee'}
Marche cible: ${data.targetMarket || 'Non renseigne'}
Concurrence: ${data.competition || 'Non renseignee'}
Strategie marketing: ${data.marketingStrategy || 'Non renseignee'}
Distribution: ${data.distribution || 'Non renseignee'}
Budget: ${data.budget || 0} XOF
Couts fixes: ${data.fixedCosts || 0} XOF
Couts variables: ${data.variableCosts || 0} XOF
Previsions de chiffre d'affaires: ${data.revenue || 0} XOF

Le document doit contenir: resume executif, presentation du projet, marche, strategie,
organisation, plan financier, risques et conclusion.
    `;

    return this._generate(prompt, () => this._fallbackBusinessPlan(data));
  }

  async generateContract(data) {
    const prompt = `
Tu es un assistant de redaction juridique pour entrepreneurs.
Redige un contrat professionnel et clair a partir de ces informations.

Type: ${data.contractType}
Pays applicable: ${data.country}
Partie 1: ${data.party1Name}
Adresse partie 1: ${data.party1Address || 'Non renseignee'}
Partie 2: ${data.party2Name}
Adresse partie 2: ${data.party2Address || 'Non renseignee'}
Objet: ${data.subject}
Description des obligations: ${data.description || 'Non renseignee'}
Duree: ${data.duration}
Montant: ${data.amount || 0} XOF
Conditions particulieres: ${data.specialConditions || 'Non renseignees'}

Inclure: preambule, objet, obligations, duree, paiement, confidentialite si utile,
resiliation, force majeure, reglement des litiges et signatures.
    `;

    return this._generate(prompt, () => this._fallbackContract(data));
  }

  async generateInvoice(data) {
    const prompt = `
Genere une facture professionnelle prete a imprimer.

Numero: ${data.invoiceNumber}
Date: ${data.date}
Emetteur: ${data.issuerName}
Client: ${data.clientName}
Details: ${data.details}
Montant HT: ${data.amountHT} XOF
TVA: ${data.tva}%
Total TTC: ${data.totalTTC} XOF
Conditions de paiement: ${data.paymentTerms || 'Non renseignees'}
    `;

    return this._generate(prompt, () => this._fallbackInvoice(data));
  }

  async generateQuote(data) {
    const prompt = `
Genere un devis professionnel adapte au contexte business africain.

Numero: ${data.quoteNumber}
Date: ${data.date}
Emetteur: ${data.issuerName}
Client: ${data.clientName}
Projet/prestation: ${data.projectDescription}
Montant: ${data.amount} XOF
Validite: ${data.validity} jours
Delai de realisation: ${data.deliveryTime || 'Non renseigne'}
Conditions de paiement: ${data.paymentTerms || 'Non renseignees'}
    `;

    return this._generate(prompt, () => this._fallbackQuote(data));
  }

  async _generate(prompt, fallbackFactory) {
    if (!this._hasUsableApiKey()) {
      return fallbackFactory();
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'Tu rediges des documents professionnels en francais clair, structures et directement utilisables.',
            },
            { role: 'user', content: prompt },
          ],
          max_tokens: 2500,
          temperature: 0.6,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 45000,
        }
      );

      return response.data?.choices?.[0]?.message?.content || fallbackFactory();
    } catch (error) {
      console.error('AI API Error:', error.response?.data || error.message);
      if (process.env.AI_FALLBACK_ON_ERROR === 'false') {
        throw new Error('La generation IA a echoue. Verifiez OPENAI_API_KEY et AI_MODEL.');
      }
      return fallbackFactory();
    }
  }

  _hasUsableApiKey() {
    return Boolean(this.apiKey && !this.apiKey.includes('your-openai-key') && this.apiKey.startsWith('sk-'));
  }

  _fallbackBusinessPlan(data) {
    return [
      `BUSINESS PLAN - ${data.projectName}`,
      '',
      '1. Resume executif',
      `${data.projectName} est un projet porte par ${data.entrepreneurName} dans le secteur ${data.sector}. Le projet vise a repondre a un besoin identifie sur le marche de ${data.country || 'la zone cible'}.`,
      data.summary || '',
      '',
      '2. Presentation du projet',
      `Objectifs principaux: ${data.objectives || 'developper une activite rentable et durable.'}`,
      `Problematique: ${data.problematics || 'a preciser.'}`,
      `Solution proposee: ${data.solution || 'a preciser.'}`,
      '',
      '3. Marche cible',
      data.targetMarket || 'Le marche cible devra etre precise par segment de clients, zone geographique et pouvoir d achat.',
      `Concurrence: ${data.competition || 'Une analyse concurrentielle detaillee est recommandee.'}`,
      '',
      '4. Strategie commerciale',
      `Marketing: ${data.marketingStrategy || 'presence digitale, prospection directe et partenariats locaux.'}`,
      `Distribution: ${data.distribution || 'vente directe, reseaux sociaux, recommandations et partenaires.'}`,
      '',
      '5. Organisation et operations',
      'Le projet devra structurer ses activites autour de la production/prestation, de la relation client, du suivi financier et de la qualite de service.',
      '',
      '6. Plan financier',
      `Budget estime: ${this._money(data.budget)} XOF`,
      `Couts fixes mensuels: ${this._money(data.fixedCosts)} XOF`,
      `Couts variables: ${this._money(data.variableCosts)} XOF`,
      `Chiffre d affaires previsionnel annee 1: ${this._money(data.revenue)} XOF`,
      '',
      '7. Risques et mesures',
      'Les principaux risques concernent la tresorerie, l acquisition client et la concurrence. Les mesures proposees sont un suivi mensuel, des offres claires et une diversification des canaux de vente.',
      '',
      '8. Conclusion',
      `${data.projectName} presente un potentiel interessant si le positionnement, le budget et les actions commerciales sont suivis avec rigueur.`,
    ].join('\n');
  }

  _fallbackInvoice(data) {
    return [
      `FACTURE ${data.invoiceNumber}`,
      `Date: ${data.date || new Date().toISOString().split('T')[0]}`,
      '',
      `Emetteur: ${data.issuerName}`,
      `Client: ${data.clientName}`,
      '',
      'Details',
      data.details || 'Prestation / produit facture',
      '',
      `Montant HT: ${this._money(data.amountHT)} XOF`,
      `TVA (${data.tva || 0}%): ${this._money((Number(data.totalTTC) || 0) - (Number(data.amountHT) || 0))} XOF`,
      `Total TTC: ${this._money(data.totalTTC)} XOF`,
      '',
      `Conditions de paiement: ${data.paymentTerms || 'A definir entre les parties.'}`,
    ].join('\n');
  }

  _fallbackQuote(data) {
    return [
      `DEVIS ${data.quoteNumber}`,
      `Date: ${data.date || new Date().toISOString().split('T')[0]}`,
      `Validite: ${data.validity || 30} jours`,
      '',
      `Emetteur: ${data.issuerName}`,
      `Client: ${data.clientName}`,
      '',
      'Description de la prestation',
      data.projectDescription,
      '',
      `Montant propose: ${this._money(data.amount)} XOF`,
      `Delai de realisation: ${data.deliveryTime || 'A definir'}`,
      `Conditions de paiement: ${data.paymentTerms || 'A definir'}`,
      '',
      'Ce devis reste valable pendant la periode indiquee et pourra etre transforme en facture apres validation du client.',
    ].join('\n');
  }

  _fallbackContract(data) {
    return [
      `${String(data.contractType || 'CONTRAT').toUpperCase()}`,
      '',
      'Entre les soussignes:',
      `${data.party1Name}, ci-apres denommee "Partie 1",`,
      'Et',
      `${data.party2Name}, ci-apres denommee "Partie 2".`,
      '',
      '1. Objet',
      data.subject,
      data.description || '',
      '',
      '2. Obligations des parties',
      'Chaque partie s engage a executer ses obligations avec diligence, bonne foi et dans le respect des conditions convenues.',
      '',
      '3. Duree',
      `Le present contrat est conclu pour une duree de ${data.duration || 'a preciser'}.`,
      '',
      '4. Prix et paiement',
      `Montant convenu: ${this._money(data.amount)} XOF.`,
      '',
      '5. Conditions particulieres',
      data.specialConditions || 'Aucune condition particuliere ajoutee.',
      '',
      '6. Resiliation et litiges',
      `Tout litige sera recherche a l amiable avant toute procedure selon les regles applicables en ${data.country || 'pays applicable'}.`,
      '',
      '7. Signatures',
      'Fait en deux exemplaires originaux.',
    ].join('\n');
  }

  _money(value) {
    return Number(value || 0).toLocaleString('fr-FR');
  }
}

module.exports = new AIService();
