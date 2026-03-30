const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Store last 100 readings in memory (use a DB like MongoDB for production)
let sensorHistory = [];
let latestData = null;

// POST /data  — ESP32 sends sensor readings here
app.post('/data', (req, res) => {
  const payload = {
    timestamp: Date.now(),
    ...req.body
  };

  latestData = payload;
  sensorHistory.push(payload);

  // Keep only last 100 readings
  if (sensorHistory.length > 100) {
    sensorHistory = sensorHistory.slice(-100);
  }

  console.log('Received:', payload);
  res.json({ ok: true });
});

// GET /latest  — dashboard polls this
app.get('/latest', (req, res) => {
  res.json(latestData || {});
});

// GET /history  — dashboard fetches chart data
app.get('/history', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  res.json(sensorHistory.slice(-limit));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
