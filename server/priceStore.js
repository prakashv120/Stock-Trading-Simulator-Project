const STOCKS = ['AAPL', 'GOOGL', 'AMZN', 'MSFT', 'TSLA'];

let currentPrices = {
  AAPL: 150.0,
  GOOGL: 2800.0,
  AMZN: 3400.0,
  MSFT: 300.0,
  TSLA: 700.0,
};

const getCurrentPrices = () => currentPrices;

const updatePrices = () => {
  STOCKS.forEach(ticker => {
    // Random price change between -1% and +1%
    const changePercent = (Math.random() - 0.5) * 0.02;
    currentPrices[ticker] = parseFloat((currentPrices[ticker] * (1 + changePercent)).toFixed(2));
  });
  return currentPrices;
};

module.exports = { getCurrentPrices, updatePrices };
