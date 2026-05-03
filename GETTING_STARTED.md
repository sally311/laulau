# LAULAU Platform - Getting Started Guide

## 🎯 Welcome!

Bienvenue sur la plateforme **LAULAU** - Un système complet de gestion de documents business pour l'Afrique!

Vous avez maintenant une **application web full-stack complète** avec plus de **34 fichiers** configurés et prêts à utiliser.

---

## ⚡ Quick Start (5 minutes)

### 1. **Première fois?** 
Exécutez le script de démarrage:

**Sur Windows:**
```bash
start.bat
```

**Sur Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

### 2. **Ouvrir l'application**
```
http://localhost:3000
```

### 3. **Se créer un compte**
- Cliquez sur "Inscription"
- Remplissez le formulaire
- Cliquez "S'Inscrire"

### 4. **Générer votre premier document**
- Cliquez sur "Business Plan"
- Remplissez le formulaire
- Cliquez "Générer le Business Plan"
- L'IA crée le document!

---

## 📋 Configuration Essentielle

Avant de démarrer, **vous DEVEZ configurer**:

### 1. **MongoDB** (Base de données)

**Option A: Local**
```bash
# Windows: Télécharger depuis https://www.mongodb.com/try/download/community
# Puis dans backend/.env:
MONGODB_URI=mongodb://localhost:27017/laulau_db
```

**Option B: Cloud (Recommandé)**
```bash
# 1. Créer compte: https://www.mongodb.com/cloud/atlas
# 2. Créer un cluster GRATUIT
# 3. Copier la connection string
# 4. Dans backend/.env:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/laulau_db
```

### 2. **OpenAI API** (Pour la génération IA)

```bash
# 1. Créer compte: https://platform.openai.com/signup
# 2. Ajouter un moyen de paiement
# 3. Créer une API Key: https://platform.openai.com/api-keys
# 4. Dans backend/.env:
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
```

### 3. **Email (SMTP)** (Pour envoyer les documents)

**Avec Gmail:**
```bash
# 1. Activer 2FA: https://myaccount.google.com/security
# 2. Générer App Password: https://myaccount.google.com/apppasswords
# 3. Dans backend/.env:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-app-password-16-caracteres
SMTP_FROM=votre-email@gmail.com
```

### 4. **WhatsApp (Twilio)** (Pour envoyer par WhatsApp)

```bash
# 1. Créer compte: https://www.twilio.com/console
# 2. Configurer WhatsApp Sandbox
# 3. Dans backend/.env:
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
```

---

## 🚀 Démarrage Complet

### Étape 1: Configuration

```bash
# Copier le fichier d'exemple
cp backend/.env.example backend/.env

# Éditer backend/.env avec vos valeurs
# Utilisez votre éditeur préféré pour remplir les variables
```

### Étape 2: Installation

```bash
cd backend
npm install
cd ..
```

### Étape 3: Démarrage

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Vous devez voir: ✅ Server running on port 5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
python -m http.server 3000
# ou: npx http-server -p 3000
```

### Étape 4: Accès

Ouvrez dans votre navigateur:
```
http://localhost:3000
```

---

## 📚 Structure des Fichiers

```
LAULAU-Platform/
├── backend/           → API Express
├── frontend/          → Pages HTML + CSS + JS
├── start.bat/start.sh → Scripts de démarrage
├── docker-compose.yml → Configuration Docker
└── Documentations...
```

**Documentation disponible:**
- `README.md` - Guide complet
- `DATABASE_SCHEMA.md` - Structure de la base de données
- `INSTALLATION_GUIDE.md` - Installation détaillée
- `PROJECT_STRUCTURE.md` - Structure du projet
- `API_TESTING.json` - Collection Postman

---

## 🎯 Cas d'Usage

### Cas 1: Créer un Business Plan

```
1. Se connecter
2. Cliquer "Business Plan"
3. Remplir le formulaire (9 sections)
4. Cliquer "Générer le Business Plan"
5. L'IA crée le document (30-60 secondes)
6. Options:
   - Télécharger le PDF
   - Envoyer par email
   - Envoyer par WhatsApp
   - Signer électroniquement
```

### Cas 2: Générer une Facture

```
1. Se connecter
2. Cliquer "Factures"
3. Remplir les détails
4. Cliquer "Générer Facture"
5. Document créé instantanément
6. Partager avec les clients
```

### Cas 3: Créer un Contrat

```
1. Se connecter
2. Cliquer "Contrats"
3. Sélectionner le type (Service, Location, etc)
4. Remplir les parties
5. Cliquer "Générer Contrat"
6. L'IA crée le contrat légal
7. Les deux parties peuvent signer
```

---

## 🛠️ Outils Utilitaires

### Gestion facile (Mac/Linux)

```bash
chmod +x utils.sh
./utils.sh

# Opérations disponibles:
# 1. Setup environment
# 2. Install dependencies
# 3. Verify MongoDB
# 4. Test API health
# 5. Backup database
# 6. Reset database
# etc...
```

### Gestion facile (Windows)

```bash
utils.bat

# Opérations disponibles:
# 1. Setup environment
# 2. Install dependencies
# 3. Verify MongoDB
# 4. Test API health
# etc...
```

---

## 🐳 Avec Docker (Production)

Si vous avez Docker et Docker Compose installés:

```bash
# Démarrer tout automatiquement
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Arrêter
docker-compose down
```

---

## 🧪 Tester l'API

### Avec Thunder Client ou Postman

Importez `API_TESTING.json` pour avoir toutes les requêtes prêtes à tester.

### Avec curl

```bash
# Test 1: Créer un compte
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jean",
    "lastName": "Dupont",
    "phone": "+221771234567",
    "email": "jean@example.com",
    "companyName": "TechCorp",
    "country": "Senegal",
    "password": "SecurePass123!"
  }'

# Test 2: Se connecter
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+221771234567",
    "password": "SecurePass123!"
  }'

# Vous obtenez un token JWT à utiliser pour les requêtes suivantes
```

---

## 📊 Architecture

```
Frontend (HTML/CSS/JS)
        ↓ HTTP/JSON
Backend (Express API)
        ↓
MongoDB (Database)
        
Intégrations:
├─ OpenAI (Génération IA)
├─ Nodemailer (Email)
├─ Twilio (WhatsApp)
└─ PDFKit (PDF)
```

---

## 🔐 Sécurité

- ✅ Authentification JWT
- ✅ Mots de passe hachés
- ✅ Variables d'environnement protégées
- ✅ Validation des données
- ✅ CORS configuré
- ✅ En-têtes de sécurité

**Ne jamais** partager le fichier `.env` ou les API keys!

---

## 🚀 Déploiement

### Heroku (Backend)

```bash
# 1. Installer Heroku CLI
# 2. heroku login
# 3. heroku create laulau-api
# 4. Configurer les variables d'env
# 5. git push heroku main
```

### Vercel (Frontend)

```bash
# 1. npm i -g vercel
# 2. vercel login
# 3. cd frontend && vercel deploy --prod
```

### DigitalOcean (Recommandé)

```bash
# 1. Créer un droplet
# 2. SSH dans le droplet
# 3. Cloner le repo
# 4. docker-compose up -d
```

Plus de détails dans `INSTALLATION_GUIDE.md`

---

## ❓ Dépannage

### "Port 5000 already in use"
```bash
# Trouver et tuer le processus
lsof -i :5000
kill -9 <PID>
```

### "MongoDB connection failed"
```bash
# Vérifier que MongoDB est en cours d'exécution
# Vérifier le MONGODB_URI dans .env
# Essayer: mongosh "mongodb_uri_here"
```

### "API key not found"
```bash
# Vérifier que backend/.env existe
# Vérifier la clé n'a pas d'espaces
# Relancer: npm run dev
```

Voir `INSTALLATION_GUIDE.md` pour plus de solutions.

---

## 🎓 Apprentissage

**Structures d'apprentissage:**

1. **Backend (Node.js + Express)**
   - Voir: `backend/server.js` → Point d'entrée
   - Voir: `backend/routes/` → Points d'accès API
   - Voir: `backend/services/` → Logique métier

2. **Frontend (HTML + CSS + JavaScript)**
   - Voir: `frontend/index.html` → Page de connexion
   - Voir: `frontend/dashboard.html` → Tableau de bord
   - Voir: `frontend/assets/js/api.js` → Communication API

3. **Base de données (MongoDB)**
   - Voir: `DATABASE_SCHEMA.md` → Structure
   - Voir: `backend/models/` → Schémas

---

## 📞 Support

- **Documentation**: README.md, DATABASE_SCHEMA.md
- **Questions API**: API_TESTING.json
- **Installation**: INSTALLATION_GUIDE.md
- **Structure**: PROJECT_STRUCTURE.md

---

## ✅ Checklist Avant Go-Live

- [ ] MongoDB configuré et testé
- [ ] OpenAI API key valide et financée
- [ ] Email SMTP testé
- [ ] WhatsApp Twilio configuré
- [ ] Frontend et backend connectés
- [ ] Tous les tests passent
- [ ] HTTPS configuré
- [ ] Backups automatiques activés
- [ ] Monitoring en place
- [ ] Documentation mise à jour

---

## 🎉 Prochaines Étapes

1. ✅ **MAINTENANT**: Configurer `.env`
2. ✅ **MAINTENANT**: Installer dépendances (`npm install`)
3. ✅ **MAINTENANT**: Démarrer l'application (`npm run dev`)
4. 📝 **SUIVANT**: Tester chaque fonctionnalité
5. 🚀 **SUIVANT**: Déployer en production
6. 📊 **SUIVANT**: Ajouter analytics/monitoring
7. 🎯 **SUIVANT**: Ajouter de nouvelles fonctionnalités

---

## 💡 Tips & Tricks

```bash
# Développement rapide
npm run dev              # Mode développement avec auto-reload

# Tester la base de données
mongosh                  # CLI MongoDB

# Voir les emails de test
# Utiliser un service comme MailHog ou Ethereal

# Optimiser les performances
# Activer le caching Redis (guide dans README)

# Déboguer l'API
# Utiliser Thunder Client ou Postman
# Voir API_TESTING.json pour toutes les requêtes
```

---

## 🙋‍♂️ Questions Fréquentes

**Q: Combien ça coûte?**  
R: L'application est gratuite. Les services externes (OpenAI, MongoDB, etc) ont des niveaux gratuits.

**Q: Puis-je modifier le code?**  
R: Oui! C'est du code open source. Modifiez-le comme vous le souhaitez.

**Q: Puis-je ajouter plus de fonctionnalités?**  
R: Bien sûr! L'architecture est modulaire et extensible.

**Q: Quel est le coût d'hébergement?**  
R: DigitalOcean: $5-12/mois. Heroku: Free-$25/mois. AWS: Variable.

**Q: Combien d'utilisateurs peut supporter?**  
R: Architecture peut gérer des milliers avec l'optimisation appropriée.

---

**Version**: 1.0.0  
**Dernière mise à jour**: May 2025  
**Statut**: ✅ Prêt pour production

**Commencez maintenant et générez votre premier document en 5 minutes!** 🚀
