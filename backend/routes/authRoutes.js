import express from 'express';
import {
    login,
    signup,
    logout,
    forgotPassword,
    resetPassword
} from '../controllers/authController.js';

const router = express.Router();

// Route : POST /api/auth/login
router.post('/login', login);

// Route : POST /api/auth/signup
router.post('/signup', signup);

// Route : POST /api/auth/logout
router.post('/logout', logout);

// Route : POST /api/auth/forgot-password
router.post('/forgot-password', forgotPassword);

// Route : POST /api/auth/reset-password
router.post('/reset-password', resetPassword);

export default router;