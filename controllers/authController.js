const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Generate token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register user
// @route   POST /auth/signup
exports.signup = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, role, grade } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    user = await User.create({
      name,
      email,
      password,
      role,
      grade
    });

    // Send verification email
    const verificationToken = crypto.randomBytes(20).toString('hex');
    user.emailVerificationToken = verificationToken;
    await user.save();

    const verifyUrl = `${req.protocol}://${req.get('host')}/auth/verify/${verificationToken}`;
    const message = `Please verify your email: <a href="${verifyUrl}">${verifyUrl}</a>`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Email Verification',
      html: message
    });

req.flash('success', 'User registered! Please check your email for verification.');
    res.redirect('/auth/login');
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Verify email
// @route   GET /auth/verify/:token
exports.verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({ emailVerificationToken: req.params.token });
    if (!user) {
      return res.status(400).json({ message: 'Invalid token' });
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Email verified' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Login user
// @route   POST /auth/login
exports.login = async (req, res, next) => {
  if (req.user) {
    // Generate and set JWT token cookie
    const token = generateToken(req.user._id);
    res.cookie('jwt', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });
    
    // Role-based redirect
    const roleRedirects = {
      admin: '/admin/dashboard',
      student: '/student/dashboard',
      parent: '/parent/dashboard',
      teacher: '/teacher/dashboard'
    };
    const redirectUrl = roleRedirects[req.user.role] || '/';
    
    req.flash('success', `Welcome back, ${req.user.name}!`);
    res.redirect(redirectUrl);
  } else {
    req.flash('error', 'Invalid credentials');
    res.redirect('/auth/login');
  }
};

// @desc    Forgot password
// @route   POST /auth/forgot
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Email not found' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 min

    await user.save();

    const resetUrl = `${req.protocol}://${req.get('host')}/auth/reset/${resetToken}`;
    const message = `Reset your password: <a href="${resetUrl}">${resetUrl}</a>`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Password Reset',
      html: message
    });

    res.json({ success: true, message: 'Reset email sent' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Reset password
// @route   PUT /auth/reset/:token
exports.resetPassword = async (req, res) => {
  const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  try {
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.json({ success: true, message: 'Password reset success' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

