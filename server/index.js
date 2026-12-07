const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_FORM_COMPLETION_TIME_MS = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const website = req.body.website;
  if (website != null && (typeof website !== 'string' || website.trim() !== '')) {
    return res.status(400).json({ ok: false, error: 'Please complete the form and try again.' });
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
    return res.status(400).json({ ok: false, error: 'Please take a moment to complete the form and try again.' });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
