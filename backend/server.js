const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Database is optional - app can run without it using blockchain directly
let dbInitialized = false;
try {
  const { sequelize, testConnection, syncDatabase } = require('./src/config/database');
  dbInitialized = true;
} catch (error) {
  console.log('⚠️  Database not configured - running in blockchain-only mode');
  console.log('   (Database is optional for caching, not required for core functionality)');
}

const vaultRoutes = require('./src/routes/vaultRoutes');
const transactionRoutes = require('./src/routes/transactionRoutes');
const balanceRoutes = require('./src/routes/balanceRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    mode: dbInitialized ? 'database+blockchain' : 'blockchain-only'
  });
});

// API Routes
app.use('/api/vaults', vaultRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/balances', balanceRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: err.message || 'Internal server error' 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const PORT = process.env.PORT || 3001;

// Initialize database (if available) and start server
async function startServer() {
  if (dbInitialized) {
    try {
      // Test database connection
      await testConnection();
      
      // Sync database models
      await syncDatabase(false); // Set to true to force reset
      
      console.log('✅ Database initialized');
    } catch (dbError) {
      console.warn('⚠️  Database sync failed, continuing without database:', dbError.message);
    }
  }
  
  try {
    // Start event listener in background (optional)
    console.log('🔍 Starting blockchain event listeners...');
    require('./src/indexer/eventListener');
    
    // Start Express server
    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();