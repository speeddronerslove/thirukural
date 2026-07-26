'use strict';

const catalyst = require('zcatalyst-sdk-node');
const axios = require('axios');

const CLIENT_ID = '1000.VJDWA7DD7TST9S7I3PNIGHZOJGCY4B';
const CLIENT_SECRET = '29eae4e38a0b267fbc0aef06ce3e209864a2a80d97';
const REFRESH_TOKEN = '1000.de649721ceb5be751fec5dc628f209c3.e2c0255cf7e95a43ccacacf9bda6827c';
const AUTH_URL = 'https://accounts.zoho.in/oauth/v2/token';

module.exports = (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  let bodyData = '';
  req.on('data', chunk => { bodyData += chunk; });
  req.on('end', async () => {
    try {
      let parsedBody = {};
      if (bodyData) {
        try {
          parsedBody = JSON.parse(bodyData);
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ status: 'error', message: 'Invalid JSON payload.' }));
        }
      }

      const question = parsedBody.question;
      if (!question) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'error', message: 'Field "question" is required.' }));
      }

      const app = catalyst.initialize(req);

      const connector = app.connection({
        ragConnector: {
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          auth_url: AUTH_URL,
          refresh_url: AUTH_URL,
          refresh_token: REFRESH_TOKEN
        }
      }).getConnector('ragConnector');

      const accessToken = await connector.getAccessToken();

      const ragResponse = await axios.post(
        'https://api.catalyst.zoho.in/quickml/v1/project/55398000000058008/rag/answer',
        { query: question, documents: ['6290000000004010'] },
        {
          headers: {
            'CATALYST-ORG': '60077891907',
            'Authorization': `Zoho-oauthtoken ${accessToken}`
          }
        }
      );

      const answerText = ragResponse.data?.response || ragResponse.data?.answer || JSON.stringify(ragResponse.data);

      const kuralMatches = [...answerText.matchAll(/kural\s*#?(\d+)/gi)];
      const kuralNumbers = [...new Set(kuralMatches.map(m => m[1]))];

      let kuralsData = [];
      if (kuralNumbers.length > 0) {
        const numbersList = kuralNumbers.join(',');
        const zcqlQuery = `SELECT number, section_ta, chapter_ta, line1, line2, meaning_en, meaning_ta_muva, meaning_ta_salamon FROM kurals WHERE number IN (${numbersList})`;
        const zcqlResult = await app.zcql().executeZCQLQuery(zcqlQuery);
        kuralsData = zcqlResult.map(row => row.kurals);
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ answer: answerText, kurals: kuralsData }));

    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        status: 'error',
        message: error.message,
        details: error.response?.data || null
      }));
    }
  });
};
