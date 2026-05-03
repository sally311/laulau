// controllers/authController.js - Authentication Controller
const User = require('../models/User');
const { generateToken } = require('../config/auth');

class AuthController {
  /**
   * Register a new user
   */
  async register(req, res) {
    try {
      const { firstName, lastName, phone, email, companyName, password, country } = req.body;
      const normalizedPhone = String(phone || '').trim();
      const normalizedEmail = String(email || '').trim().toLowerCase();

      // Validation
      if (!firstName || !lastName || !normalizedPhone || !password) {
        return res.status(400).json({ error: 'Prenom, nom, telephone et mot de passe sont obligatoires.' });
      }

      // Check if user exists
      const existingFilters = [{ phone: normalizedPhone }];
      if (normalizedEmail) {
        existingFilters.push({ email: normalizedEmail });
      }

      const existingUser = await User.findOne({ $or: existingFilters });
      if (existingUser) {
        return res.status(400).json({ error: 'Un compte existe deja avec ce telephone ou cet email.' });
      }

      // Create new user
      const user = new User({
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        phone: normalizedPhone,
        email: normalizedEmail || undefined,
        companyName: String(companyName || '').trim(),
        password,
        country: country || 'Senegal',
      });

      await user.save();

      // Generate token
      const token = generateToken(user._id);

      res.status(201).json({
        message: 'Inscription reussie',
        redirectTo: 'dashboard.html',
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          email: user.email,
          companyName: user.companyName,
          country: user.country,
        },
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Registration failed' });
    }
  }

  /**
   * Login user
   */
  async login(req, res) {
    try {
      const { phone, password } = req.body;
      const normalizedPhone = String(phone || '').trim();

      if (!normalizedPhone || !password) {
        return res.status(400).json({ error: 'Telephone et mot de passe obligatoires.' });
      }

      // Find user
      const user = await User.findOne({ phone: normalizedPhone });
      if (!user) {
        return res.status(400).json({ error: 'Compte introuvable.' });
      }

      // Check password
      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        return res.status(400).json({ error: 'Mot de passe incorrect.' });
      }

      // Generate token
      const token = generateToken(user._id);

      res.status(200).json({
        message: 'Connexion reussie',
        redirectTo: 'dashboard.html',
        token,
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          email: user.email,
          companyName: user.companyName,
          country: user.country,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  }

  /**
   * Get user profile
   */
  async getProfile(req, res) {
    try {
      const user = await User.findById(req.userId).populate('documents');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.status(200).json({
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          email: user.email,
          companyName: user.companyName,
          country: user.country,
          documents: user.documents,
        },
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Failed to get profile' });
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(req, res) {
    try {
      const { firstName, lastName, email, companyName, country } = req.body;

      const user = await User.findById(req.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Update fields
      if (firstName) user.firstName = firstName;
      if (lastName) user.lastName = lastName;
      if (email) user.email = email;
      if (companyName) user.companyName = companyName;
      if (country) user.country = country;

      await user.save();

      res.status(200).json({
        message: 'Profile updated successfully',
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          email: user.email,
          companyName: user.companyName,
          country: user.country,
        },
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }

  /**
   * Delete user account
   */
  async deleteAccount(req, res) {
    try {
      const user = await User.findByIdAndDelete(req.userId);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.status(200).json({ message: 'Account deleted successfully' });
    } catch (error) {
      console.error('Delete account error:', error);
      res.status(500).json({ error: 'Failed to delete account' });
    }
  }
}

module.exports = new AuthController();
