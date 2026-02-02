const express = require('express');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const License = require('../models/License');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const { encryptLicensePayload, decryptLicenseKey } = require('../utils/encryption');
const { signToken } = require('../utils/jwt');

const router = express.Router();

/**
 * Admin bootstrap endpoint: create first admin user.
 * Call once, then disable/remove in production.
 */
router.post('/bootstrap-admin', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const existing = await User.findOne({ role: 'admin' });
    if (existing) return res.status(400).json({ error: 'Admin already exists' });
    const hash = await bcrypt.hash(password, 10);
    const admin = await User.create({ email, passwordHash: hash, role: 'admin' });
    res.json({ id: admin._id, email: admin.email });
  } catch (e) {
    next(e);
  }
});

/**
 * Admin login - returns JWT.
 */
router.post('/admin-login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: 'admin' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken({ sub: user._id.toString(), role: 'admin', email: user.email });
    res.json({ token });
  } catch (e) {
    next(e);
  }
});

/**
 * Client login with license key + device fingerprint.
 * Validates key, expiry, device lock, returns JWT + license payload.
 */
router.post('/client-login', async (req, res, next) => {
  try {
    const { licenseKey, deviceFingerprint, clientEmail } = req.body;
    const payload = decryptLicenseKey(licenseKey);
    if (!payload) return res.status(400).json({ error: 'Invalid license key' });

    const license = await License.findOne({ plainId: payload.id, key: licenseKey });
    if (!license || !license.isActive) {
      return res.status(400).json({ error: 'License not found or inactive' });
    }

    const now = new Date();
    if (license.expiresAt && license.expiresAt < now) {
      license.isActive = false;
      await license.save();
      return res.status(400).json({ error: 'License expired' });
    }

    // Device lock
    if (license.deviceFingerprint && license.deviceFingerprint !== deviceFingerprint) {
      return res.status(400).json({ error: 'License already bound to another device' });
    }
    if (!license.deviceFingerprint) {
      license.deviceFingerprint = deviceFingerprint;
    }
    if (clientEmail && !license.assignedToEmail) {
      license.assignedToEmail = clientEmail;
    }
    license.lastCheckAt = now;
    await license.save();

    const token = signToken({
      sub: license.plainId,
      role: 'client',
      email: clientEmail || license.assignedToEmail || null,
      enabledPlatforms: license.enabledPlatforms
    });

    await ActivityLog.create({
      licensePlainId: license.plainId,
      userEmail: clientEmail || license.assignedToEmail,
      action: 'client_login',
      metadata: { deviceFingerprint }
    });

    res.json({
      token,
      license: {
        id: license.plainId,
        enabledPlatforms: license.enabledPlatforms,
        expiresAt: license.expiresAt,
        dailyMessageLimit: license.dailyMessageLimit,
        totalMessageLimit: license.totalMessageLimit
      }
    });
  } catch (e) {
    next(e);
  }
});

/**
 * Admin-only: create license key.
 * This will typically be called from admin panel using admin JWT.
 */
router.post('/generate', async (req, res, next) => {
  try {
    const {
      enabledPlatforms,
      validityDays,
      dailyMessageLimit,
      totalMessageLimit,
      assignedToEmail
    } = req.body;

    const plainId = uuidv4();
    const expiresAt =
      validityDays && validityDays > 0
        ? new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000)
        : null; // lifetime

    const payload = {
      id: plainId,
      enabledPlatforms,
      expiresAt
    };
    const key = encryptLicensePayload(payload);

    const license = await License.create({
      key,
      plainId,
      enabledPlatforms,
      expiresAt,
      dailyMessageLimit: dailyMessageLimit || 0,
      totalMessageLimit: totalMessageLimit || 0,
      assignedToEmail
    });

    res.json({
      licenseKey: license.key,
      plainId: license.plainId,
      expiresAt: license.expiresAt
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

