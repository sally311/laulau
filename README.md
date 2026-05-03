# LAULAU - Plateforme de Gestion de Documents Business pour l'Afrique

![Status](https://img.shields.io/badge/status-Production%20Ready-green) ![License](https://img.shields.io/badge/license-MIT-blue) ![Version](https://img.shields.io/badge/version-1.0.0-orange)

## 📋 Vue d'ensemble

LAULAU est une plateforme web complète et moderne spécialisée dans la gestion et la génération automatique de documents business pour entrepreneurs africains. La plateforme permet de générer facilement:

- **Business Plans** (Plans d'affaires)
- **Factures** (avec TVA, calculs automatiques)
- **Devis/Quotations** (adaptés au contexte africain)
- **Contrats** (conformes aux législations sénégalaise et ivoirienne)

### ✨ Caractéristiques principales

- 🤖 Génération automatique par IA (intégration OpenAI)
- 📄 Export PDF professionnel
- ✉️ Envoi par Email (SMTP)
- 📱 Intégration WhatsApp (Twilio)
- ✍️ Signature électronique
- 👤 Gestion complète des utilisateurs
- 📊 Stockage et historique des documents
- 🛡️ Authentification sécurisée (JWT)
- 📱 Responsive Design (Mobile, Tablet, Desktop)

---

## 🚀 Démarrage Rapide

### Prérequis

- **Node.js** (v16 ou supérieur)
- **MongoDB** (installé localement ou compte MongoDB Atlas)
- **npm** ou **yarn**

### 1. Installation du Backend

```bash
cd LAULAU-Platform/backend

# Installer les dépendances
npm install

# Créer un fichier .env (copier depuis .env.example)
cp .env.example .env

# Configurer les variables d'environnement (voir section Configuration)
# Puis lancer le serveur
npm run dev
```

Le serveur démarrera sur `http://localhost:5000`

### 2. Installation du Frontend

```bash
cd ../frontend

# Aucune dépendance npm requise (HTML/CSS/JS vanille)
# Servez simplement les fichiers statiques

# Option 1: Utiliser un serveur HTTP simple
python -m http.server 3000

# Option 2: Utiliser Node.js http-server
npx http-server -p 3000

# Option 3: Utiliser VSCode Live Server extension
```

Le frontend sera accessible sur `http://localhost:3000`

---

## ⚙️ Configuration

### Variables d'environnement (Backend)

Créez un fichier `.env` dans le dossier `backend/` avec les configurations suivantes:

```env
# ========== DATABASE ==========
MONGODB_URI=mongodb://localhost:27017/laulau_db
# OU pour MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/laulau_db

# ========== JWT SECRET ==========
JWT_SECRET=votre_clé_secrète_très_longue_et_sécurisée_changez_en_production

# ========== EMAIL (SMTP) ==========
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre_email@gmail.com
SMTP_PASS=votre_mot_de_passe_application
SMTP_FROM=noreply@laulau.com

# ========== IA (OpenAI) ==========
OPENAI_API_KEY=sk-xxxxxxxxxxxxx
AI_MODEL=gpt-3.5-turbo

# ========== WhatsApp (Twilio) ==========
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1234567890

# ========== SERVER ==========
PORT=5000
NODE_ENV=development

# ========== FRONTEND URL (CORS) ==========
FRONTEND_URL=http://localhost:3000
```

### Configuration Gmail (SMTP)

1. Activer l'authentification à deux facteurs sur votre compte Google
2. Générer un mot de passe d'application: https://myaccount.google.com/apppasswords
3. Utiliser ce mot de passe dans `SMTP_PASS`

### Configuration OpenAI API

1. Créer un compte sur https://platform.openai.com
2. Générer une clé API
3. Copier la clé dans `OPENAI_API_KEY`

### Configuration Twilio (WhatsApp)

1. Créer un compte sur https://www.twilio.com
2. Configurer WhatsApp Sandbox
3. Copier vos identifiants dans les variables correspondantes

---

## 📁 Structure du Projet

```
LAULAU-Platform/
│
├── backend/
│   ├── config/
│   │   ├── auth.js                 # Configuration JWT
│   │   └── database.js             # Connexion MongoDB
│   │
│   ├── controllers/
│   │   ├── authController.js       # Authentification
│   │   ├── businessPlanController.js
│   │   ├── invoiceController.js
│   │   ├── quoteController.js
│   │   ├── contractController.js
│   │   └── documentController.js
│   │
│   ├── models/
│   │   ├── User.js                 # Schéma utilisateur
│   │   └── Document.js             # Schéma document
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── businessPlanRoutes.js
│   │   ├── invoiceRoutes.js
│   │   ├── quoteRoutes.js
│   │   ├── contractRoutes.js
│   │   └── documentRoutes.js
│   │
│   ├── services/
│   │   ├── aiService.js            # Intégration IA
│   │   ├── pdfService.js           # Génération PDF
│   │   ├── emailService.js         # Envoi Email
│   │   └── whatsappService.js      # Intégration WhatsApp
│   │
│   ├── server.js                   # Point d'entrée
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── assets/
│   │   ├── css/
│   │   │   └── style.css           # Feuille de style principale
│   │   └── js/
│   │       ├── api.js              # Client API
│   │       ├── auth.js             # Logique authentification
│   │       ├── dashboard.js        # Logique tableau de bord
│   │       ├── businessplan.js
│   │       ├── documents.js        # Fonctions documents partagées
│   │       └── mydocuments.js
│   │
│   ├── index.html                  # Page de connexion/inscription
│   ├── dashboard.html              # Tableau de bord
│   ├── businessplan.html
│   ├── invoices.html
│   ├── quotes.html
│   ├── contracts.html
│   └── mydocuments.html
│
└── README.md
```

---

## 🔌 API Endpoints

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
GET /api/auth/profile (requires token)
PUT /api/auth/profile (requires token)
DELETE /api/auth/account (requires token)
```

### Business Plans

```http
POST /api/business-plans/generate (requires token)
GET /api/business-plans/list (requires token)
```

### Invoices

```http
POST /api/invoices/generate (requires token)
GET /api/invoices/list (requires token)
```

### Quotes

```http
POST /api/quotes/generate (requires token)
GET /api/quotes/list (requires token)
```

### Contracts

```http
POST /api/contracts/generate (requires token)
GET /api/contracts/list (requires token)
```

### Documents

```http
GET /api/documents/list (requires token)
GET /api/documents/:documentId (requires token)
POST /api/documents/send-email (requires token)
POST /api/documents/send-whatsapp (requires token)
POST /api/documents/add-signature (requires token)
DELETE /api/documents/:documentId (requires token)
```

---

## 💾 Schéma Base de Données

### Collection: Users

```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  phone: String (unique),
  email: String (optional),
  companyName: String (optional),
  password: String (hashed),
  country: String ("Senegal" | "Ivory Coast" | "Other"),
  documents: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: Documents

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref User),
  type: String ("BusinessPlan" | "Invoice" | "Quote" | "Contract"),
  title: String,
  number: String,
  content: String,
  metadata: {
    clientName: String,
    clientEmail: String,
    clientPhone: String,
    amount: Number,
    currency: String,
    country: String,
    status: String ("draft" | "generated" | "signed" | "sent")
  },
  pdfPath: String (optional),
  signatures: [
    {
      name: String,
      date: Date,
      signatureData: String (Base64)
    }
  ],
  isSent: {
    email: Boolean,
    whatsapp: Boolean
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🛠️ Utilisation des Formulaires

### Business Plan

Le formulaire collecte:
- Informations générales (nom, secteur, pays)
- Porteur de projet
- Description du projet
- Analyse de marché
- Stratégie commerciale
- Prévisions financières

L'IA génère un document structuré avec:
1. Résumé exécutif
2. Présentation du projet
3. Étude de marché
4. Stratégie commerciale
5. Plan opérationnel
6. Prévisions financières
7. Conclusion

### Facture

- Numéro de facture automatique
- Informations de l'émetteur et du client
- Détails des lignes avec quantités et prix
- Calcul automatique de la TVA
- Total TTC

### Devis

Adapté au contexte africain avec:
- Modalités de paiement africaines (Mobile Money, Virement, etc.)
- Validité configurable
- Délais de réalisation
- Possibilité de paiement échelonné

### Contrat

Adapté pour Sénégal et Côte d'Ivoire:
- Types: Service, Location, Bail, Prestation, Partenariat
- Conformité avec législation locale (généralisée, sans conseil juridique)
- Clauses standards
- Possibilité de conditions spéciales

---

## 🔐 Sécurité

- ✅ JWT pour l'authentification
- ✅ Mots de passe hashés (bcryptjs)
- ✅ CORS configuré
- ✅ Validation des inputs
- ✅ Séparation des données par utilisateur
- ✅ Variables d'environnement pour clés sensibles
- ⚠️ À implémenter en production: HTTPS, Rate limiting, Audit logging

---

## 📱 Personnalisation

### Modifier les modèles de documents

#### Business Plan

Fichier: `backend/services/aiService.js` - Fonction `generateBusinessPlan()`

Modifiez le prompt pour adapter:
- Structure et sections
- Ton et style
- Sections additionnelles
- Focus par secteur

#### Contrats

Fichier: `backend/services/aiService.js` - Fonction `generateContract()`

Adaptez pour:
- Législation spécifique
- Clauses sectorielles
- Traductions (français/anglais/autres)

#### Factures/Devis

Fichier: `backend/services/aiService.js` - Fonctions `generateInvoice()` et `generateQuote()`

Personnalisez:
- En-têtes
- Conditions de paiement locales
- Formats de devise
- Modalités de TVA

---

## 🚀 Déploiement

### Backend (Heroku)

```bash
# 1. Créer une app Heroku
heroku create laulau-api

# 2. Configurer variables d'environnement
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set JWT_SECRET=...
heroku config:set OPENAI_API_KEY=...
# ... etc

# 3. Déployer
git push heroku main
```

### Frontend (Vercel/Netlify)

```bash
# Vercel
vercel deploy

# Netlify
netlify deploy --prod --dir=frontend
```

---

## 🐛 Troubleshooting

### Problème: "Cannot find module"

```bash
npm install
```

### Problème: MongoDB connexion échouée

- Vérifier MongoDB est en cours d'exécution
- Vérifier `MONGODB_URI` dans `.env`
- Vérifier les identifiants MongoDB Atlas

### Problème: Erreur d'authentification

- Vérifier `JWT_SECRET` est défini
- Vérifier le token est envoyé dans l'en-tête Authorization
- Vérifier le token n'a pas expiré

### Problème: Email n'arrive pas

- Vérifier les identifiants SMTP
- Vérifier Gmail app password (si Gmail)
- Vérifier `SMTP_FROM` est valide
- Vérifier les logs du serveur

### Problème: WhatsApp ne marche pas

- Vérifier identifiants Twilio
- Vérifier numéro WhatsApp au format international
- Vérifier numéro est configuré dans Twilio Sandbox

---

## 📊 Statistiques et Monitoring

À implémenter:
- Dashboard administrateur
- Statistiques d'utilisation
- Monitoring de performance
- Logs d'audit

---

## 🤝 Contribution

Les contributions sont bienvenues! Pour contribuer:

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

---

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour les détails.

---

## 👥 Support et Contact

- 📧 Email: support@laulau.com
- 💬 WhatsApp: +221 XX XXX XX XX
- 🌐 Website: https://www.laulau.com
- 📝 Issues: Créer une issue sur GitHub

---

## 🙏 Remerciements

- OpenAI pour l'IA
- MongoDB pour la base de données
- Twilio pour l'intégration WhatsApp
- La communauté entrepreneuriale africaine

---

## 📝 Roadmap

- [ ] Support multilingue (Wolof, Français, Anglais)
- [ ] Signature numérique (certificats SSL)
- [ ] Intégration paiement en ligne
- [ ] Templates personnalisables
- [ ] Fonctionnalité de collaboration
- [ ] API publique
- [ ] Application mobile (React Native)
- [ ] Support Blockchain pour documents

---

**Version**: 1.0.0  
**Dernière mise à jour**: Mai 2026  
**Développé avec ❤️ pour l'Afrique**
