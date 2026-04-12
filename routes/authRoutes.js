const express = require('express');
const passport = require('passport');
const { body } = require('express-validator');
const authController = require('../controllers/authController');


const router = express.Router();

// GET signup form
router.get('/signup', (req, res) => {
  res.render('auth/signup', {
    title: 'Signup - Kundu Technology',
    errors: req.flash('error'),
    success: req.flash('success')
  });
});

// GET login form
router.get('/login', (req, res) => {
  res.render('auth/login', {
    title: 'Login - Kundu Technology',
    errors: req.flash('error'),
    success: req.flash('success'),
    user: req.user
  });
});

// GET forgot password form
router.get('/forgot', (req, res) => {
  res.render('auth/forgot', {
    title: 'Forgot Password - Kundu Technology',
    message: req.flash('success')[0] || req.flash('error')[0]
  });
});

// Signup validation
const signupValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
  body('role').isIn(['student', 'parent', 'teacher', 'admin']).withMessage('Invalid role')
];

// Routes
router.post('/signup', signupValidation, authController.signup);
router.post('/login', passport.authenticate('local', { session: false }), authController.login);
router.get('/verify/:token', authController.verifyEmail);
router.post('/forgot', authController.forgotPassword);
router.put('/reset/:token', [
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars')
], authController.resetPassword);

module.exports = router;

