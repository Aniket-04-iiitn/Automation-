const express = require('express');
const ActivityLog = require('../models/ActivityLog');

// In a full implementation, these would call per-platform automation engines (Playwright/Selenium/etc.)
const router = express.Router();

// Get current client license context
router.get('/me', async (req, res, next) => {
  try {
    const { sub, email, enabledPlatforms } = req.user;
    res.json({ licenseId: sub, email, enabledPlatforms });
  } catch (e) {
    next(e);
  }
});

// Generic campaign creation endpoint (stub)
router.post('/campaigns', async (req, res, next) => {
  try {
    const { platform, name, payload } = req.body;
    if (!req.user.enabledPlatforms.includes(platform)) {
      return res.status(403).json({ error: 'Platform not enabled for this license' });
    }

    await ActivityLog.create({
      licensePlainId: req.user.sub,
      userEmail: req.user.email,
      action: 'create_campaign',
      metadata: { platform, name }
    });

    // TODO: persist campaigns into a Campaign model
    res.json({ status: 'queued', id: Date.now().toString() });
  } catch (e) {
    next(e);
  }
});

// Placeholder for WhatsApp bulk send (stub endpoint)
router.post('/whatsapp/bulk-send', async (req, res, next) => {
  try {
    if (!req.user.enabledPlatforms.includes('whatsapp')) {
      return res.status(403).json({ error: 'WhatsApp not enabled' });
    }
    const { contacts, message, mediaUrl, options } = req.body;

    await ActivityLog.create({
      licensePlainId: req.user.sub,
      userEmail: req.user.email,
      action: 'whatsapp_bulk_send',
      metadata: { count: contacts?.length || 0 }
    });

    // TODO: invoke Playwright automation engine on desktop node to perform sending
    res.json({ status: 'queued', total: contacts?.length || 0 });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

