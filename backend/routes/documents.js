const express = require('express');
const router = express.Router();
const mysql = require('mysql2');
const util = require('util');
const { verifyAdmin } = require('../middleware/authMiddleware');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
const query = util.promisify(pool.query).bind(pool);

// GET all documents
router.get('/all', async (req, res) => {
    try {
        const documents = await query('SELECT id, title, description, published_at FROM draft_legislations ORDER BY published_at DESC');
        res.json(documents);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET a single document by ID
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [document] = await query('SELECT * FROM draft_legislations WHERE id = ?', [id]);
        if (!document) {
            return res.status(404).json({ message: 'Document not found' });
        }
        res.json(document);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST a new document (Admin only)
router.post('/add', verifyAdmin, async (req, res) => {
    const { title, description, content } = req.body;
    if (!title || !content) {
        return res.status(400).json({ message: 'Title and content are required.' });
    }
    try {
        await query('INSERT INTO draft_legislations (title, description, content) VALUES (?, ?, ?)', [title, description, content]);
        res.status(201).json({ message: 'Document added successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE a document (Admin only)
router.delete('/:id', verifyAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await query('DELETE FROM draft_legislations WHERE id = ?', [id]);
        res.json({ message: 'Document deleted successfully!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;