import Item from '../models/Item.js';
import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';

// Upload a buffer to Cloudinary and return the secure URL
const uploadToCloudinary = (buffer, mimetype) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'devmanager' },
            (error, result) => (error ? reject(error) : resolve(result.secure_url))
        );
        Readable.from(buffer).pipe(stream);
    });

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/items
// @access  Private — returns only items owned by the logged-in user
// ─────────────────────────────────────────────────────────────────────────────
const getItems = async (req, res) => {
    try {
        const items = await Item.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/items
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const createItem = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: 'Title and description are required' });
        }

        let imageUrl = null;
        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
        }

        const item = await Item.create({ title, description, imageUrl, user: req.user._id });
        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/items/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });

        // Only the owner can update
        if (item.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this item' });
        }

        let imageUrl = item.imageUrl;
        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
        }

        const updated = await Item.findByIdAndUpdate(
            req.params.id,
            { title: req.body.title, description: req.body.description, imageUrl },
            { new: true, runValidators: true }
        );

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   DELETE /api/items/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });

        // Only the owner can delete
        if (item.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this item' });
        }

        await item.deleteOne();
        res.json({ message: 'Item deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { getItems, createItem, updateItem, deleteItem };
