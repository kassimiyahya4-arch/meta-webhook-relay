const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'mon_token_secret_123';
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;

app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verified!');
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  res.sendStatus(200);
  if (!N8N_WEBHOOK_URL) {
    console.error('N8N_WEBHOOK_URL not set!');
    return;
  }
  try {
    await axios.post(N8N_WEBHOOK_URL, req.body);
    console.log('Forwarded to n8n');
  } catch (err) {
    console.error('Error forwarding to n8n:', err.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Relay running on port ${PORT}`));