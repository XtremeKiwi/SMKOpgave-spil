const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const Database = require('./models/Database');
const sequelize = require('./models/sequelize');
const seedData = require('./services/seedData');

const authRoutes = require('./routes/auth.js');
const artworksRoutes = require('./routes/artworks.js');
const achievementsRoutes = require('./routes/achievements.js');
const progressRoutes = require('./routes/progress.js');
const friendsRoutes = require('./routes/friends.js');
const tournamentsRoutes = require('./routes/tournaments.js');
const eventsRoutes = require('./routes/events.js');
const usersRoutes = require('./routes/users.js');
const adminRoutes = require('./routes/admin.js');
const requireAdmin = require('./middleware/requireAdmin');

const app = express();
const PORT = process.env.PORT || 3001;

async function initializeServer() {
  await Database.initialize();
  await sequelize.authenticate();
  await sequelize.sync();
  await seedData.seedAchievements();
  console.log('✅ MySQL database connected successfully');
  app.listen(PORT, () => {
    console.log(`🚀 Backend API running on http://localhost:${PORT}`);
    console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for frontend (in development)
if (process.env.NODE_ENV === 'development') {
  app.use('/assets', express.static(path.join(__dirname, '../frontend/public')));
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/artworks', artworksRoutes);
app.use('/api/achievements', achievementsRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/tournaments', tournamentsRoutes);
app.use('/api/events', eventsRoutes);

// Seed endpoint for initial data population
app.post('/api/seed/artworks', requireAdmin, async (req, res) => {
  try {
    console.log('🌱 Seeding artworks from seedData.js...');
    const seededCount = await seedData.seedArtworks();
    res.status(201).json({ 
      message: `Successfully seeded ${seededCount} artworks`,
      count: seededCount 
    });
  } catch (error) {
    console.error('❌ Failed to seed artworks:', error);
    res.status(500).json({ 
      error: 'Failed to seed artworks',
      message: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

initializeServer().catch((error) => {
  console.error('❌ Failed to initialize backend:', error.message);
  process.exit(1);
});

module.exports = app;
