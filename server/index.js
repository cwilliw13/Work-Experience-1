const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_FORM_COMPLETION_TIME_MS = 3000;
const CONTACT_SUCCESS_RESPONSE = { ok: true };

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const website = req.body.website;
  if (website != null && (typeof website !== 'string' || website.trim() !== '')) {
    return res.json(CONTACT_SUCCESS_RESPONSE);
  }

  const formStartedAtValue = req.body.formStartedAt;
  const formStartedAt = typeof formStartedAtValue === 'number'
    ? formStartedAtValue
    : typeof formStartedAtValue === 'string' && formStartedAtValue.trim() !== ''
      ? Number(formStartedAtValue)
      : NaN;

  if (
    !Number.isFinite(formStartedAt) ||
    formStartedAt <= 0 ||
    Date.now() - formStartedAt < MIN_FORM_COMPLETION_TIME_MS
  ) {
    return res.json(CONTACT_SUCCESS_RESPONSE);
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json(CONTACT_SUCCESS_RESPONSE);
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
