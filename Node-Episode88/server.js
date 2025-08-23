// server.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './config.env' }); // Updated to match your filename: .env

// Import MongoDB connection
const app = require('./App'); // Import the configured express app

// Connect to MongoDB
mongoose.connect(process.env.CONN_STR, {})
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Schema and Model imports

const PORT = process.env.PORT || 8000;
const HOST = '0.0.0.0'; // allow access from any device in the network

app.listen(PORT, HOST, () => {
  console.log(`✅ Server running at http://${HOST}:${PORT}`);
  console.log(`🌐 Try accessing it on your LAN: http://YOUR_LOCAL_IP:${PORT}`);
});
