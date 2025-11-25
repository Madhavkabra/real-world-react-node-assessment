const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cachedStats = null;
let cacheValid = false;

fs.watch(DATA_PATH, (eventType) => {
  if (eventType === 'change') {
    cacheValid = false;
  }
});

function calculateStats(items) {
  return {
    total: items.length,
    averagePrice: items.length > 0 
      ? items.reduce((acc, cur) => acc + cur.price, 0) / items.length 
      : 0
  };
}

// GET /api/stats
router.get('/', (req, res, next) => {
  if (cacheValid && cachedStats) {
    return res.json(cachedStats);
  }

  fs.readFile(DATA_PATH, (err, raw) => {
    if (err) return next(err);

    const items = JSON.parse(raw);
    cachedStats = calculateStats(items);
    cacheValid = true;

    res.json(cachedStats);
  });
});

module.exports = router;