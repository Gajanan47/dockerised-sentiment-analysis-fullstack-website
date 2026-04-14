const express = require('express');
const { spawn } = require('child_process');
const router = express.Router();
const mysql = require('mysql2');
const util = require('util');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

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

// Add a new comment (stakeholder access)
router.post('/add', verifyToken, async (req, res) => {
    const { comment_text } = req.body;
    const user_id = req.user.id;

    // Call Python script for analysis, but don't pass data via command line
    const pythonProcess = spawn('python', ['ai-processing/sentiment_analyzer.py']);

    let pyOutput = '';
    pythonProcess.stdout.on('data', (data) => {
        pyOutput += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error(`Python Error: ${data.toString()}`);
    });

    pythonProcess.on('close', async (code) => {
        if (code !== 0) {
            return res.status(500).json({ message: 'AI analysis failed.' });
        }
        try {
            const result = JSON.parse(pyOutput);

            // You can optionally check for missing properties
            if (!result.sentiment || !result.summary) {
                return res.status(500).json({ message: 'AI analysis returned incomplete data.' });
            }

            const { sentiment, summary } = result;

            // Insert comment and analysis results into the database
            await query('INSERT INTO comments (user_id, comment_text, sentiment, summary) VALUES (?, ?, ?, ?)',
                [user_id, comment_text, sentiment, summary]
            );

            res.status(201).json({ message: 'Comment submitted and analyzed successfully!' });
        } catch (dbError) {
            res.status(500).json({ error: dbError.message });
        }
    });

    // Pipe the comment text to the Python script's standard input
    pythonProcess.stdin.write(comment_text);
    pythonProcess.stdin.end();
});

// Fetch all analyzed comments (admin access only)
router.get('/all', verifyAdmin, async (req, res) => {
    try {
        const comments = await query('SELECT * FROM comments ORDER BY created_at DESC');
        res.json(comments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;