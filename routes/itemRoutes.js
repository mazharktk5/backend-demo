import express from 'express';
import { getItems, createItem, updateItem, deleteItem } from '../controllers/itemController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// All item routes are protected — user must send a valid JWT
router.route('/')
    .get(protect, getItems)
    .post(protect, upload.single('image'), createItem);

router.route('/:id')
    .put(protect, upload.single('image'), updateItem)
    .delete(protect, deleteItem);

export default router;
