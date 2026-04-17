const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
// We need access to current prices. We will export a getter from our index.js or store them globally.
const { getCurrentPrices } = require('../priceStore'); 

// @route   POST /api/trade
// @desc    Execute a trade (BUY / SELL)
// @access  Private
router.post('/', auth, async (req, res) => {
  const { ticker, type, quantity } = req.body;

  if (!ticker || !type || !quantity || quantity <= 0) {
    return res.status(400).json({ message: 'Invalid trade parameters' });
  }

  try {
    const prices = getCurrentPrices();
    const currentPrice = prices[ticker];

    if (!currentPrice) {
      return res.status(400).json({ message: 'Stock not found' });
    }

    const user = await User.findById(req.user.id);
    const totalCost = currentPrice * quantity;

    if (type.toUpperCase() === 'BUY') {
      if (user.balance < totalCost) {
        return res.status(400).json({ message: 'Insufficient funds' });
      }

      // Deduct balance
      user.balance -= totalCost;

      // Update holdings
      const holdingIndex = user.holdings.findIndex((h) => h.ticker === ticker);
      if (holdingIndex > -1) {
        const holding = user.holdings[holdingIndex];
        const newAvg = ((holding.quantity * holding.averagePrice) + totalCost) / (holding.quantity + quantity);
        holding.quantity += quantity;
        holding.averagePrice = newAvg;
      } else {
        user.holdings.push({ ticker, quantity, averagePrice: currentPrice });
      }

    } else if (type.toUpperCase() === 'SELL') {
      const holdingIndex = user.holdings.findIndex((h) => h.ticker === ticker);
      if (holdingIndex === -1 || user.holdings[holdingIndex].quantity < quantity) {
        return res.status(400).json({ message: 'Insufficient holdings' });
      }

      // Add balance
      user.balance += totalCost;

      // Update holdings
      const holding = user.holdings[holdingIndex];
      holding.quantity -= quantity;
      
      // If quantity is 0, remove holding
      if (holding.quantity === 0) {
        user.holdings.splice(holdingIndex, 1);
      }
    } else {
      return res.status(400).json({ message: 'Invalid trade type' });
    }

    // Save transaction
    const transaction = new Transaction({
      user: req.user.id,
      ticker,
      type: type.toUpperCase(),
      quantity,
      price: currentPrice
    });

    await transaction.save();
    await user.save();

    // Emit event to update frontend instantly
    const io = req.app.get('io');
    io.emit('trade-executed', { userId: req.user.id, ticker, type, quantity });

    res.json({ message: 'Trade successful', user });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
