require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const analysisRoutes = require('./routes/analysis');
const flagRoutes = require('./routes/flags');
const conversationRoutes = require('./routes/conversations');

const app = express();

connectDB();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use('/api/analysis', analysisRoutes);
app.use('/api/flags', flagRoutes);
app.use('/api/conversations', conversationRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Helio Flag Analyzer API is running' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));