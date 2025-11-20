const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.render('index', { chatLog: [] });
});

app.post('/chat', async (req, res) => {
    const userMessage = req.body.message;
    let chatLog = req.body.chatLog ? JSON.parse(req.body.chatLog) : [];

    chatLog.push({ sender: 'user', message: userMessage });

    try {
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-3.5-turbo',
            messages: chatLog.map(c => ({
                role: c.sender === 'user' ? 'user' : 'assistant',
                content: c.message
            }))
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        const botMessage = response.data.choices[0].message.content;
        chatLog.push({ sender: 'assistant', message: botMessage });
        res.render('index', { chatLog });

    } catch (error) {
        console.error(error.message);
        chatLog.push({ sender: 'assistant', message: 'Maaf, terjadi kesalahan pada server AI.' });
        res.render('index', { chatLog });
    }
});

app.listen(3000, () => console.log('Server berjalan di http://localhost:3000'));
