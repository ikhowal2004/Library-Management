import express from 'express';
import connectDB from './db.js';
import cors from 'cors';
import dotenv from 'dotenv';

import booksRoutes from './routes/booksRoutes.js';
import rentRoutes from './routes/rentRouters.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();
const PORT = 4000;

// DB connect
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/books', booksRoutes);
app.use('/api/rent', rentRoutes);
// app.use('/api/return', rentRoutes);
app.use('/api/user', userRoutes);

// Test route (optional but recommended)
app.get('/api/health', (req, res) => {
  res.json({ status: "API running fine 🚀" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
    path: req.originalUrl
  });
});
