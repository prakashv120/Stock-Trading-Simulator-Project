const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema({
  ticker: { type: String, required: true },
  quantity: { type: Number, required: true },
  averagePrice: { type: Number, required: true },
});

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },
  phone: { type: String, default: '' },
  kycStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  kycDocument: { type: String, default: '' },
  balance: {
    type: Number,
    default: 10000,
  },
  holdings: [holdingSchema],
});

module.exports = mongoose.model('User', userSchema);
