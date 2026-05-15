require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const OLLAMA_URL = 'http://localhost:11434/api/generate';

app.post('/api/chat', async (req, res) => {
    const userMessage = req.body.message;
    if (!userMessage) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        const response = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'tinyllama',          // stable, low‑memory model
                prompt: userMessage,
                stream: false
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ollama error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const reply = data.response || "I couldn't generate a response.";
        res.json({ reply });
    } catch (error) {
        console.error('Ollama error:', error.message);
        res.status(500).json({ error: 'Local AI not reachable. Is Ollama running? (ollama serve)' });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Nova AI (local Ollama, tinyllama) running at http://localhost:${PORT}`);
});