const mongoose = require('mongoose');

const licenseSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, required: true }, // encrypted key
    plainId: { type: String, unique: true, required: true }, // internal tracking id
    assignedToEmail: { type: String },
    enabledPlatforms: [
      {
        type: String,
        enum: ['whatsapp', 'telegram', 'facebook', 'linkedin', 'instagram', 'email', 'gmap']
      }
    ],
    expiresAt: { type: Date }, // null = lifetime
    dailyMessageLimit: { type: Number, default: 0 },
    totalMessageLimit: { type: Number, default: 0 },
    deviceFingerprint: { type: String }, // lock to one device
    isActive: { type: Boolean, default: true },
    lastCheckAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('License', licenseSchema);

