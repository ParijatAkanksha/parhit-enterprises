const nodemailer = require('nodemailer');

const MODES = ['Road', 'Air', 'Water'];
const CARGO = ['Textiles', 'Spices', 'Machinery', 'Electronics', 'Agro produce', 'Furniture'];
const CITIES = ['Jaipur', 'Lucknow', 'Ahmedabad', 'Mumbai', 'Hyderabad', 'Bengaluru', 'Chennai', 'Kolkata', 'Guwahati', 'Kochi', 'Visakhapatnam', 'Mundra port'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};

  // Honeypot: real visitors never fill this hidden field, bots usually do.
  if (b.website) return res.status(200).json({ ok: true, id: 'PR-0' });

  const name = String(b.name || '').trim().slice(0, 80);
  const phone = String(b.phone || '').trim();
  const mode = String(b.mode || '');
  const city = String(b.city || '');
  const cargo = Array.isArray(b.cargo) ? b.cargo.filter((c) => CARGO.includes(c)) : [];

  if (!name || !/^[6-9]\d{9}$/.test(phone) || !MODES.includes(mode) || !CITIES.includes(city) || !cargo.length) {
    return res.status(400).json({ ok: false, error: 'Invalid details' });
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const to = process.env.TO_EMAIL || user;
  if (!user || !pass) return res.status(500).json({ ok: false, error: 'Email is not configured' });

  const now = new Date();
  const when = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  const id = 'PR-' + now.toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();

  const rows = [['Reference', id], ['Received (IST)', when], ['Name', name], ['Mobile', '+91 ' + phone], ['Mode', mode], ['Deliver to', city], ['Cargo', cargo.join(', ')]];
  const text = 'New pickup request from the Parhit Enterprises website\n\n' + rows.map((r) => r[0] + ': ' + r[1]).join('\n');
  const html = '<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="color:#0B2B52;margin:0 0 12px">New pickup request</h2>' +
    '<table style="border-collapse:collapse;width:100%">' +
    rows.map((r) => '<tr><td style="padding:8px 10px;border:1px solid #dde3ec;background:#f6f8fb;width:130px"><b>' + esc(r[0]) + '</b></td><td style="padding:8px 10px;border:1px solid #dde3ec">' + esc(r[1]) + '</td></tr>').join('') +
    '</table><p style="margin-top:14px"><a href="tel:+91' + phone + '">Call</a> &nbsp;|&nbsp; <a href="https://wa.me/91' + phone + '">WhatsApp</a></p></div>';

  try {
    const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    await transporter.sendMail({
      from: 'Parhit Website <' + user + '>',
      to,
      subject: 'New pickup request ' + id + ' | ' + name + ' | ' + mode + ' to ' + city,
      text,
      html,
    });
    return res.status(200).json({ ok: true, id });
  } catch (e) {
    console.error('Mail error:', e && e.message);
    return res.status(502).json({ ok: false, error: 'Could not send' });
  }
};
