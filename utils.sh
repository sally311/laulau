#!/bin/bash

# LAULAU Platform - Utility Scripts

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Function to print colored output
print_header() {
    echo -e "\n${BLUE}═══════════════════════════════════════${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Function to setup environment
setup_env() {
    print_header "Setting up Environment"
    
    if [ ! -f "backend/.env" ]; then
        print_warning "Creating .env file from template..."
        cp backend/.env.example backend/.env
        print_success ".env file created"
        print_warning "Please edit backend/.env with your credentials"
    else
        print_success ".env file already exists"
    fi
}

# Function to install dependencies
install_deps() {
    print_header "Installing Dependencies"
    
    cd backend
    print_warning "Installing backend dependencies..."
    npm install
    
    if [ $? -eq 0 ]; then
        print_success "Backend dependencies installed"
    else
        print_error "Failed to install backend dependencies"
        exit 1
    fi
    
    cd ..
}

# Function to verify MongoDB connection
verify_mongo() {
    print_header "Verifying MongoDB Connection"
    
    if command -v mongosh &> /dev/null; then
        print_success "MongoDB CLI found"
        # mongosh --eval "db.adminCommand('ping')"
        print_warning "Run manually: mongosh --eval \"db.adminCommand('ping')\""
    elif command -v mongo &> /dev/null; then
        print_success "MongoDB CLI (legacy) found"
    else
        print_warning "MongoDB CLI not found - check MongoDB is running"
    fi
}

# Function to test API health
test_api() {
    print_header "Testing API Health"
    
    if command -v curl &> /dev/null; then
        response=$(curl -s http://localhost:5000/api/health)
        if [ $? -eq 0 ]; then
            print_success "API is responding: $response"
        else
            print_error "Cannot reach API at http://localhost:5000"
        fi
    else
        print_warning "curl not installed - cannot test API"
    fi
}

# Function to clean up
cleanup() {
    print_header "Cleanup"
    
    print_warning "Removing node_modules..."
    rm -rf backend/node_modules
    print_success "Cleanup complete"
}

# Function to backup database
backup_db() {
    print_header "Backing up Database"
    
    if command -v mongodump &> /dev/null; then
        timestamp=$(date +%Y%m%d_%H%M%S)
        backup_dir="backups/mongodb_${timestamp}"
        mkdir -p "$backup_dir"
        
        print_warning "Starting database backup..."
        mongodump --out "$backup_dir"
        
        if [ $? -eq 0 ]; then
            print_success "Database backed up to $backup_dir"
        else
            print_error "Backup failed"
        fi
    else
        print_error "mongodump not found"
    fi
}

# Function to reset database
reset_db() {
    print_header "Resetting Database"
    
    print_warning "This will delete all data!"
    read -p "Are you sure? (yes/no): " confirm
    
    if [ "$confirm" = "yes" ]; then
        if command -v mongosh &> /dev/null; then
            mongosh --eval "db.dropDatabase()"
            print_success "Database reset"
        else
            print_error "mongosh not found"
        fi
    else
        print_warning "Reset cancelled"
    fi
}

# Function to show logs
show_logs() {
    print_header "Showing Logs"
    
    if command -v docker-compose &> /dev/null; then
        echo "Available logs:"
        echo "1. Backend logs"
        echo "2. Database logs"
        echo "3. All logs"
        read -p "Choose (1-3): " choice
        
        case $choice in
            1) docker-compose logs -f backend ;;
            2) docker-compose logs -f mongodb ;;
            3) docker-compose logs -f ;;
            *) print_error "Invalid choice" ;;
        esac
    else
        print_warning "Docker Compose not available"
    fi
}

# Function to display menu
show_menu() {
    echo ""
    echo -e "${BLUE}LAULAU Platform - Utility Menu${NC}"
    echo "================================"
    echo "1. Setup environment (.env)"
    echo "2. Install dependencies"
    echo "3. Verify MongoDB"
    echo "4. Test API health"
    echo "5. Backup database"
    echo "6. Reset database"
    echo "7. Show logs"
    echo "8. Cleanup (remove node_modules)"
    echo "9. Exit"
    echo "================================"
    read -p "Choose an option (1-9): " choice
}

# Main menu loop
main() {
    while true; do
        show_menu
        
        case $choice in
            1) setup_env ;;
            2) install_deps ;;
            3) verify_mongo ;;
            4) test_api ;;
            5) backup_db ;;
            6) reset_db ;;
            7) show_logs ;;
            8) cleanup ;;
            9) echo "Goodbye!"; exit 0 ;;
            *) print_error "Invalid option. Please try again." ;;
        esac
    done
}

# Run main if script is executed directly
if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
    main
fi
