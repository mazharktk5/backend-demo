import express from 'express';
import { signup, signin } from '../controllers/authController.js';

const router = express.Router();

// POST /api/auth/signup  — Register a new user
router.post('/signup', signup);

// POST /api/auth/signin  — Login and get JWT
router.post('/signin', signin);

export default router;
