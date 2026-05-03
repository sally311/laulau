#!/bin/bash

# LAULAU Platform - Startup Script
# This script helps you start the application quickly

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}"
echo "╔════════════════════════════════════════╗"
echo "║   LAULAU Platform - Startup Script     ║"
echo "║      Document Management System        ║"
echo "╚════════════════════════════════════════╝"
echo -e "${NC}"

# Check prerequisites
echo -e "${YELLOW}[1/5] Checking prerequisites...${NC}"

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not installed. Please install Node.js 16+${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js found: $(node --version)${NC}"

if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm found: $(npm --version)${NC}"

# Check MongoDB
echo -e "${YELLOW}[2/5] Checking MongoDB...${NC}"
if ! command -v mongosh &> /dev/null && ! command -v mongo &> /dev/null; then
    echo -e "${YELLOW}⚠ MongoDB not found. Using docker-compose instead.${NC}"
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker not installed. Please install Docker or MongoDB${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Docker found${NC}"
    USE_DOCKER=true
else
    echo -e "${GREEN}✓ MongoDB found${NC}"
    USE_DOCKER=false
fi

# Backend setup
echo -e "${YELLOW}[3/5] Setting up backend...${NC}"

cd backend

if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠ Please edit backend/.env with your credentials!${NC}"
fi

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    npm install
else
    echo -e "${GREEN}✓ Dependencies already installed${NC}"
fi

cd ..

# Frontend setup
echo -e "${YELLOW}[4/5] Checking frontend...${NC}"
if [ ! -d "frontend" ]; then
    echo -e "${RED}❌ Frontend directory not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Frontend ready${NC}"

# Start services
echo -e "${YELLOW}[5/5] Starting services...${NC}"
echo ""

if [ "$USE_DOCKER" = true ]; then
    echo -e "${GREEN}Starting with Docker Compose...${NC}"
    docker-compose up -d
    echo -e "${GREEN}✓ Services started in background${NC}"
    echo ""
    echo -e "${GREEN}Waiting for services to be ready...${NC}"
    sleep 5
    echo -e "${GREEN}✓ Services are ready!${NC}"
else
    echo -e "${GREEN}Starting backend server...${NC}"
    cd backend
    npm run dev &
    BACKEND_PID=$!
    cd ..
    
    sleep 2
    
    echo -e "${GREEN}Starting frontend server...${NC}"
    if command -v python3 &> /dev/null; then
        cd frontend
        python3 -m http.server 3000 > /dev/null 2>&1 &
        FRONTEND_PID=$!
        cd ..
    else
        cd frontend
        npx http-server -p 3000 > /dev/null 2>&1 &
        FRONTEND_PID=$!
        cd ..
    fi
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          🚀 Ready to Use! 🚀           ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "${GREEN}📱 Frontend: http://localhost:3000${NC}"
echo -e "${GREEN}🔌 Backend:  http://localhost:5000${NC}"
echo -e "${GREEN}💾 Database: mongodb://localhost:27017/laulau_db${NC}"
echo ""
echo -e "${YELLOW}Default Test User:${NC}"
echo "   Phone: +221771234567"
echo "   Password: SecurePass123!"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Open http://localhost:3000 in your browser"
echo "2. Click 'Inscription' to create an account"
echo "3. Fill in the form and submit"
echo "4. Start generating documents!"
echo ""
echo -e "${YELLOW}Configuration:${NC}"
echo "- Backend: backend/.env"
echo "- API Key: Update OPENAI_API_KEY, SMTP_*, TWILIO_*"
echo "- Frontend: frontend/assets/js/api.js (API_BASE_URL)"
echo ""
echo -e "${YELLOW}Logs:${NC}"
if [ "$USE_DOCKER" = true ]; then
    echo "- docker-compose logs -f backend"
    echo "- docker-compose logs -f mongodb"
else
    echo "- Backend logs in terminal"
    echo "- Use Ctrl+C to stop services"
fi
echo ""
echo -e "${YELLOW}Documentation:${NC}"
echo "- README.md - Full guide"
echo "- DATABASE_SCHEMA.md - Database structure"
echo "- INSTALLATION_GUIDE.md - Detailed setup"
echo ""
echo -e "${GREEN}Happy Building! 🎉${NC}"
