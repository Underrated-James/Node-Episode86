const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config({ path: './config.env' });

// Import Express app
const app = require('./App');

// Ensure required env variables
if (!process.env.CONN_STR) {
  throw new Error('❌ MongoDB connection string (CONN_STR) is missing in config.env');
}

// MongoDB Connection
mongoose.connect(process.env.CONN_STR, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1); // exit if initial connection fails
  });

// Extra error handling
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection lost:', err.message);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('🔌 MongoDB connection closed due to app termination');
  process.exit(0);
});

// Server
const PORT = process.env.PORT || 8000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`✅ Server running at http://${HOST}:${PORT}`);
  console.log(`🌐 Access on LAN: http://YOUR_LOCAL_IP:${PORT}`);
});
