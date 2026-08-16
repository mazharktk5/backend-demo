import express from 'express';
import { generateBlog } from '../controllers/blogController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', protect, generateBlog);

export default router;
