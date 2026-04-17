const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ticker: { type: String, required: false },
  type: {
    type: String,
    enum: ['BUY', 'SELL', 'deposit', 'withdraw'],
    required: true,
  },
  quantity: { type: Number, required: false },
  price: { type: Number, required: false },
  amount: { type: Number, required: false }, // For wallet transactions
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Transaction', transactionSchema);
