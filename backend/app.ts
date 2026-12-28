require('dotenv').config();
import express, { Request, Response } from 'express';
import * as db from "./db"

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ==========================================
// STARTUP
// ==========================================
// Initialize the database before starting the server
db.initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  });

// ==========================================
// GÆ
// ==========================================
app.get("/item/top", (req, res) => {
    let itemList = db.getAllItems();
    res.json(itemList);
});
