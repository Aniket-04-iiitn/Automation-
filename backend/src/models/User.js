const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: { type: String, unique: true, required: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'client'], required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

