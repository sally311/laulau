# LAULAU Platform - Installation & Setup Guide

## 🚀 Quick Start (5 minutes)

### Step 1: Prerequisites Check

```bash
# Check Node.js version (should be v16+)
node --version

# Check npm
npm --version

# Ensure MongoDB is running
# If not installed, download from https://www.mongodb.com/try/download/community
```

### Step 2: Clone/Extract Project

```bash
cd LAULAU-Platform
```

### Step 3: Backend Setup

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Create .env file
cp .env.example .env

# 3. Edit .env with your credentials (important!)
# nano .env  (or open with your editor)

# 4. Start backend server
npm run dev

# You should see: ✅ Server running on port 5000
```

### Step 4: Frontend Setup (new terminal)

```bash
cd frontend

# Option 1: Use Python (if installed)
python -m http.server 3000

# Option 2: Use Node.js
npx http-server -p 3000

# Option 3: Use VSCode Live Server
# Install extension, then right-click index.html → "Open with Live Server"
```

### Step 5: Access Application

Open browser and navigate to:
```
http://localhost:3000
```

---

## 🔐 Configuration Guide

### MongoDB Setup

**Option 1: Local MongoDB**

1. Install MongoDB: https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   ```bash
   # macOS
   brew services start mongodb-community
   
   # Windows
   "C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"
   
   # Linux
   sudo systemctl start mongod
   ```
3. In `.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/laulau_db
   ```

**Option 2: MongoDB Atlas (Cloud)**

1. Create account: https://www.mongodb.com/cloud/atlas
2. Create a cluster (Free tier available)
3. Get connection string
4. In `.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/laulau_db
   ```

### Email Configuration (Gmail)

1. Enable 2-Factor Authentication: https://myaccount.google.com/security
2. Generate App Password: https://myaccount.google.com/apppasswords
3. In `.env`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password-16-chars
   SMTP_FROM=your-email@gmail.com
   ```

### OpenAI Setup

1. Create account: https://platform.openai.com/signup
2. Add payment method
3. Generate API Key: https://platform.openai.com/api-keys
4. In `.env`:
   ```env
   OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
   AI_MODEL=gpt-3.5-turbo
   ```

### Twilio Setup (WhatsApp)

1. Create account: https://www.twilio.com/console
2. Get Account SID and Auth Token
3. Setup WhatsApp Sandbox
4. In `.env`:
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_PHONE_NUMBER=+1xxxxxxxxxx
   ```

---

## 🧪 Testing the Application

### Test User Registration

1. Go to http://localhost:3000
2. Click "Inscription"
3. Fill form:
   - Prénom: John
   - Nom: Doe
   - Téléphone: +221771234567
   - Pays: Sénégal
   - Mot de passe: Test1234
4. Click "S'Inscrire"

### Test Business Plan Generation

1. After login, click "Business Plan"
2. Fill the form with sample data
3. Click "Générer le Business Plan"
4. Wait for AI to generate
5. You should see generated content

### Test Email Sending

1. After generating a document
2. Click "Envoyer par Email"
3. Enter email address
4. Check email inbox

---

## 📊 Monitoring & Debugging

### Backend Logs

The backend will show:
- Request logs
- Database connections
- API calls
- Errors (with stack traces)

### Browser Console

Press `F12` to open Developer Tools:
- Network tab: See API calls
- Console: JavaScript errors
- Application: Check localStorage for auth token

### Database Inspection

```bash
# Access MongoDB CLI
mongo
# or for newer versions
mongosh

# Check collections
use laulau_db
show collections
db.users.find().pretty()
db.documents.find().pretty()
```

---

## 🚀 Production Deployment

### Backend Deployment (Heroku)

```bash
# 1. Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# 2. Login to Heroku
heroku login

# 3. Create app
heroku create laulau-api

# 4. Set environment variables
heroku config:set JWT_SECRET=your_secret_key
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set OPENAI_API_KEY=sk-...
# ... set all variables from .env

# 5. Deploy
git push heroku main

# 6. View logs
heroku logs --tail
```

### Frontend Deployment (Vercel)

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
cd frontend
vercel deploy --prod

# Update API URL in frontend/assets/js/api.js
# Change API_BASE_URL to your production backend URL
```

### Frontend Deployment (Netlify)

```bash
# 1. Install Netlify CLI
npm i -g netlify-cli

# 2. Login
netlify login

# 3. Deploy
cd frontend
netlify deploy --prod --dir .
```

---

## 🛠️ Troubleshooting

### "Port 5000 already in use"

```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or change port in backend/.env
PORT=5001
```

### "MongoDB connection failed"

```bash
# Check MongoDB is running
# Verify MONGODB_URI in .env
# Check network access (if using Atlas)
# Try connecting manually
mongo <your_connection_string>
```

### "OPENAI_API_KEY not found"

```bash
# Check .env file exists in backend/
# Check key is correctly set
# No spaces around =
OPENAI_API_KEY=sk-xxxx (correct)
OPENAI_API_KEY = sk-xxxx (wrong)
```

### "Emails not sending"

- Check Gmail app password is correct
- Verify 2FA is enabled
- Check firewall isn't blocking SMTP
- Check email is in SMTP_FROM

### "WhatsApp not working"

- Verify Twilio credentials
- Check phone number format (international)
- Verify WhatsApp Sandbox is setup
- Check phone is registered in sandbox

### "CORS errors"

- Check FRONTEND_URL in backend/.env
- Update API_BASE_URL in frontend/assets/js/api.js
- Ensure both URLs match

---

## 📚 Useful Commands

```bash
# Backend
npm run dev              # Start development server
npm start               # Start production server
npm test                # Run tests (if configured)

# Database
mongodump --db laulau_db  # Backup database
mongorestore               # Restore database

# Frontend
python -m http.server 3000 # Serve on port 3000
npx http-server -p 3000    # Alternative

# Git
git status              # Check changes
git add .               # Stage changes
git commit -m "msg"     # Commit
git push                # Push to remote
```

---

## 📞 Support

- **Documentation**: See README.md
- **Database Schema**: See DATABASE_SCHEMA.md
- **Issues**: Create GitHub issue
- **Email**: support@laulau.com

---

## ✅ Checklist Before Going Live

- [ ] MongoDB configured and tested
- [ ] OpenAI API key valid and funded
- [ ] Email (SMTP) tested
- [ ] WhatsApp (Twilio) configured
- [ ] JWT_SECRET changed (strong random string)
- [ ] Frontend API_BASE_URL updated
- [ ] HTTPS enabled (production)
- [ ] Environment variables secured
- [ ] Database backups scheduled
- [ ] Error monitoring setup
- [ ] Rate limiting configured
- [ ] Security headers added

---

**Version**: 1.0.0  
**Last Updated**: May 2026  
**Ready to Deploy!** 🚀
