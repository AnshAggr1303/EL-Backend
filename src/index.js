import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import quotesRouter from './routes/quotes.js';
import { scheduleExportJob } from './jobs/scheduledExport.js';
import { testEmailConfig } from './services/emailService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.com'] 
    : ['http://localhost:3000']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Eshaan Logistics API',
    version: '1.0.0',
    status: 'running'
  });
});

app.use('/api/quotes', quotesRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start server
app.listen(PORT, async () => {
  console.log('\n🚀 ====================================');
  console.log(`   Eshaan Logistics Backend Server`);
  console.log('   ====================================');
  console.log(`   🌐 Server: http://localhost:${PORT}`);
  console.log(`   🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   ⏰ Timezone: ${process.env.TZ || 'Asia/Kolkata'}`);
  console.log('   ====================================\n');

  // Test email configuration
  console.log('📧 Testing email configuration...');
  const emailReady = await testEmailConfig();
  if (!emailReady) {
    console.warn('⚠️  Email not configured properly. Please check .env file');
  }

  // Start scheduled export job
  console.log('\n📅 Initializing scheduled export job...');
  scheduleExportJob();
  
  console.log('\n✅ Server is ready to accept requests!\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});