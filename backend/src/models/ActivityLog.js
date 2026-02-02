const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    licensePlainId: { type: String, index: true },
    userEmail: { type: String },
    action: { type: String, required: true },
    metadata: { type: Object }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema);

