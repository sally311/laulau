// frontend/assets/js/api.js - API Communication Service
const API_BASE_URL = (() => {
  if (window.LAULAU_API_BASE_URL) {
    return window.LAULAU_API_BASE_URL;
  }

  const isHttp = window.location.protocol.startsWith('http');
  const isLocalFrontend = ['localhost', '127.0.0.1'].includes(window.location.hostname) && window.location.port !== '5000';

  if (isHttp && !isLocalFrontend) {
    return `${window.location.origin}/api`;
  }

  return 'http://localhost:5000/api';
})();

class APIClient {
  constructor() {
    this.token = localStorage.getItem('authToken');
    this.user = this.getUser();
  }

  /**
   * Make API request
   */
  async request(endpoint, options = {}) {
    // Always get fresh token from localStorage
    this.token = localStorage.getItem('authToken');
    
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const contentType = response.headers.get('Content-Type') || '';
      const text = await response.text();
      const isJson = contentType.includes('application/json');
      let data = null;

      if (text) {
        if (isJson) {
          try {
            data = JSON.parse(text);
          } catch (parseError) {
            console.warn('API response is not valid JSON:', parseError);
            data = text;
          }
        } else {
          data = text;
        }
      }

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          this.logout();
          window.location.href = 'index.html';
        }

        const errorMessage = (data && (data.error || data.message)) || response.statusText || 'API Error';
        const apiError = new Error(errorMessage);
        apiError.status = response.status;
        apiError.data = data;
        if (data?.paymentRequired) {
          apiError.paymentRequired = data.paymentRequired;
        }
        throw apiError;
      }

      if (response.status === 204) {
        return null;
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  /**
   * Authentication Endpoints
   */
  async register(data) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async updateProfile(data) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAccount() {
    return this.request('/auth/account', {
      method: 'DELETE',
    });
  }

  /**
   * Business Plan Endpoints
   */
  async generateBusinessPlan(data) {
    return this.request('/business-plans/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getBusinessPlans() {
    return this.request('/business-plans/list');
  }

  /**
   * Invoice Endpoints
   */
  async generateInvoice(data) {
    return this.request('/invoices/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getInvoices() {
    return this.request('/invoices/list');
  }

  /**
   * Quote Endpoints
   */
  async generateQuote(data) {
    return this.request('/quotes/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getQuotes() {
    return this.request('/quotes/list');
  }

  /**
   * Contract Endpoints
   */
  async generateContract(data) {
    return this.request('/contracts/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getContracts() {
    return this.request('/contracts/list');
  }

  /**
   * Payment Endpoints
   */
  async createPaymentCheckout(data) {
    return this.request('/payments/checkout', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPaymentStatus(paymentId) {
    return this.request(`/payments/${paymentId}/status`);
  }

  /**
   * Document Endpoints
   */
  async getAllDocuments() {
    return this.request('/documents/list');
  }

  async getDocument(documentId) {
    return this.request(`/documents/${documentId}`);
  }

  async downloadDocument(documentId, fileName = 'document.pdf') {
    this.token = localStorage.getItem('authToken');

    if (!this.token) {
      throw new Error('Session expiree. Reconnectez-vous avant de telecharger le PDF.');
    }

    const response = await fetch(`${API_BASE_URL}/documents/${documentId}/download`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
    });

    if (!response.ok) {
      let message = response.statusText || 'Download failed';
      try {
        const data = await response.json();
        message = data.error || data.message || message;
      } catch (error) {
        // Keep the HTTP message when the response is not JSON.
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async sendByEmail(data) {
    return this.request('/documents/send-email', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async sendByWhatsApp(data) {
    return this.request('/documents/send-whatsapp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async addSignature(data) {
    return this.request('/documents/add-signature', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteDocument(documentId) {
    return this.request(`/documents/${documentId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Authentication Methods
   */
  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  setUser(user) {
    this.user = user;
    if (user) {
      localStorage.setItem('authUser', JSON.stringify(user));
    }
  }

  getUser() {
    const rawUser = localStorage.getItem('authUser');
    if (!rawUser) return null;

    try {
      return JSON.parse(rawUser);
    } catch (error) {
      localStorage.removeItem('authUser');
      return null;
    }
  }

  getToken() {
    return this.token;
  }

  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
  }

  isAuthenticated() {
    return !!this.token;
  }
}

// Create global API client instance
const api = new APIClient();

// Check authentication on page load
const currentPath = window.location.pathname;
const isAuthPage = currentPath.includes('index.html') || currentPath === '/' || currentPath === '';

if (!api.isAuthenticated() && !isAuthPage) {
  window.location.href = 'index.html';
}
