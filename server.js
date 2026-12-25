const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '64kb' }));
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'roblox-cookie-refresher' });
});

app.post('/api/refresh', async (req, res) => {
  try {
    const { cookie } = req.body;
    if (!cookie || !cookie.startsWith('_|WARNING:-DO-NOT-SHARE-THIS.--')) {
      return res.status(400).json({ error: 'Cookie .ROBLOSECURITY tidak valid' });
    }

    // Step 1: Request authentication ticket from Roblox Auth API
    const ticketResponse = await axios.post(
      'https://auth.roblox.com/v1/session/refresh',
      {},
      {
        headers: {
          Cookie: `.ROBLOSECURITY=${cookie}`,
          'User-Agent': 'RobloxCookieRefresher/1.0'
        },
        maxRedirects: 0,
        validateStatus: () => true
      }
    );

    const authTicket = ticketResponse.headers['x-csrf-token'] || ticketResponse.headers['authentication-ticket'];
    if (!authTicket) {
      return res.status(401).json({ error: 'Gagal mendapatkan authentication ticket. Cookie mungkin expired atau invalid.' });
    }

    // Step 2: Redeem ticket for new cookie
    const redeemResponse = await axios.post(
      'https://auth.roblox.com/v1/authentication-ticket/redeem',
      {},
      {
        headers: {
          'X-CSRF-TOKEN': authTicket,
          'User-Agent': 'RobloxCookieRefresher/1.0'
        },
        maxRedirects: 0,
        validateStatus: () => true
      }
    );

    const newCookie = redeemResponse.headers['set-cookie'];
    if (!newCookie) {
      return res.status(500).json({ error: 'Gagal redeem cookie baru' });
    }

    const cookieMatch = newCookie.find(c => c.startsWith('.ROBLOSECURITY='));
    if (!cookieMatch) {
      return res.status(500).json({ error: 'Cookie baru tidak ditemukan dalam response' });
    }

    const newCookieValue = cookieMatch.split(';')[0].split('=')[1];

    res.json({
      success: true,
      newCookie: newCookieValue,
      message: 'Cookie berhasil di-refresh'
    });
  } catch (error) {
    console.error('Refresh error:', error.message);
    res.status(500).json({ error: 'Terjadi kesalahan saat refresh cookie: ' + error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Roblox Cookie Refresher running on port ${PORT}`);
});
