const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const axios = require('axios'); // ✅ keep this

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// Import and use routes
const authRoutes = require('./routes/auth');
const commentsRoutes = require('./routes/comments');
const documentsRoutes = require('./routes/documents');

app.use('/api/auth', authRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/documents', documentsRoutes);

// ✅ THIS IS CORRECT PLACE
app.post('/analyze', async (req, res) => {
  try {
    const { text } = req.body;

    const response = await axios.post('http://python-service:5001/analyze', {
      text: text
    });

    res.json(response.data);

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Python service error" });
  }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});