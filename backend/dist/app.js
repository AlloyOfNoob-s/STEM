"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv").config();
const express_1 = __importDefault(require("express"));
const db = __importStar(require("./db"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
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
function getTop(data, num = 3) {
    return data
        .sort((a, b) => {
        return (new Date(b.updated_at).getTime() -
            new Date(a.updated_at).getTime());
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
    }
    catch (err) {
        console.error("❌ Failed to fetch items:", err);
        res.status(500).json({ error: "Failed to fetch items" });
    }
});
app.get("/events/top", async (req, res) => {
    try {
        const itemList = await db.getAllEvents();
        const top = getTop(itemList);
        res.json(top);
    }
    catch (err) {
        console.error("❌ Failed to fetch items:", err);
        res.status(500).json({ error: "Failed to fetch items" });
    }
});
app.get("/software/top", async (req, res) => {
    try {
        const itemList = await db.getAllSoftware();
        const top = getTop(itemList);
        res.json(top);
    }
    catch (err) {
        console.error("❌ Failed to fetch items:", err);
        res.status(500).json({ error: "Failed to fetch items" });
    }
});
app.get("/item", async (req, res) => {
    try {
        const item = await db.getAllItems();
        res.json(item);
    }
    catch (err) {
        console.error("❌ Failed to fetch item:", err);
    }
});
app.get("/event", async (req, res) => {
    try {
        const event = await db.getAllEvents();
        res.json(event);
    }
    catch (err) {
        console.error("❌ Failed to fetch event:", err);
        res.status(500).json({ error: "Failed to fetch event" });
    }
});
app.get("/software", async (req, res) => {
    try {
        const software = await db.getAllSoftware();
        res.json(software);
    }
    catch (err) {
        console.error("❌ Failed to fetch software:", err);
        res.status(500).json({ error: "Failed to fetch software" });
    }
});
//# sourceMappingURL=app.js.map