require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const docsRoutes = require('./routes/docs');
const searchRoutes = require('./routes/search');
const qaRoutes = require('./routes/qa');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(cors());

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/docs', docsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/qa', qaRoutes);
app.use("/api/documents", docsRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
