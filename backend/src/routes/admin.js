const express = require('express');
const License = require('../models/License');
const ActivityLog = require('../models/ActivityLog');

const router = express.Router();

// List licenses with basic stats
router.get('/licenses', async (req, res, next) => {
  try {
    const licenses = await License.find().sort({ createdAt: -1 }).lean();
    res.json({ licenses });
  } catch (e) {
    next(e);
  }
});

// Update license (enable/disable, change limits, revoke)
router.patch('/licenses/:plainId', async (req, res, next) => {
  try {
    const { plainId } = req.params;
    const updates = req.body;
    const license = await License.findOneAndUpdate({ plainId }, updates, { new: true });
    if (!license) return res.status(404).json({ error: 'License not found' });
    res.json({ license });
  } catch (e) {
    next(e);
  }
});

// Force deactivate license
router.post('/licenses/:plainId/deactivate', async (req, res, next) => {
  try {
    const { plainId } = req.params;
    const license = await License.findOneAndUpdate(
      { plainId },
      { isActive: false },
      { new: true }
    );
    if (!license) return res.status(404).json({ error: 'License not found' });
    await ActivityLog.create({
      licensePlainId: plainId,
      action: 'admin_deactivate_license',
      metadata: { by: req.user.email }
    });
    res.json({ license });
  } catch (e) {
    next(e);
  }
});

// Dashboard stats
router.get('/dashboard', async (req, res, next) => {
  try {
    const now = new Date();
    const all = await License.find().lean();
    const active = all.filter((l) => l.isActive);
    const expired = all.filter((l) => l.expiresAt && l.expiresAt < now);

    const platformUsage = {};
    for (const l of all) {
      (l.enabledPlatforms || []).forEach((p) => {
        platformUsage[p] = (platformUsage[p] || 0) + 1;
      });
    }

    res.json({
      totalLicenses: all.length,
      activeLicenses: active.length,
      expiredLicenses: expired.length,
      platformUsage
    });
  } catch (e) {
    next(e);
  }
});

// View activity logs (basic)
router.get('/logs', async (req, res, next) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(200).lean();
    res.json({ logs });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

