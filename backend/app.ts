require("dotenv").config();
import express, { Request, Response } from "express";
import * as db from "./db";
import cors from "cors";

const app = express();
app.use(cors());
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
		console.error("❌ Failed to start server:", err.message);
		process.exit(1);
	});

function getTop(data: db.ContentRow[], num: number = 3): db.ContentRow[] {
	return data
		.sort((a, b) => {
			return (
				new Date(b.updated_at).getTime() -
				new Date(a.updated_at).getTime()
			);
		})
		.slice(0, num);
}

// ==========================================
// GÆ
// ==========================================
app.get("/items/top", async (req, res) => {
	try {
		const itemList = await db.getAllItems();
		const top = getTop(itemList);
		res.json(top);
	} catch (err) {
		console.error("❌ Failed to fetch items:", err);
		res.status(500).json({ error: "Failed to fetch items" });
	}
});
app.get("/events/top", async (req, res) => {
	try {
		const itemList = await db.getAllEvents();
		const top = getTop(itemList);
		res.json(top);
	} catch (err) {
		console.error("❌ Failed to fetch items:", err);
		res.status(500).json({ error: "Failed to fetch items" });
	}
});
app.get("/software/top", async (req, res) => {
	try {
		const itemList = await db.getAllSoftware();
		const top = getTop(itemList);
		res.json(top);
	} catch (err) {
		console.error("❌ Failed to fetch items:", err);
		res.status(500).json({ error: "Failed to fetch items" });
	}
});
app.get("/item", async (req, res) => {
	try {
		const item = await db.getAllItems();
		res.json(item);
	} catch (err) {
		console.error("❌ Failed to fetch item:", err);
  }
});
app.get("/event", async (req, res) => {
	try {
		const event = await db.getAllEvents();
		res.json(event);
	} catch (err) {
		console.error("❌ Failed to fetch event:", err);
		res.status(500).json({ error: "Failed to fetch event" });
  }
});
app.get("/software", async (req, res) => {
	try {
		const software = await db.getAllSoftware();
		res.json(software);
	} catch (err) {
		console.error("❌ Failed to fetch software:", err);
		res.status(500).json({ error: "Failed to fetch software" });
  }
});