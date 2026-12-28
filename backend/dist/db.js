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
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSoftware = exports.updateSoftware = exports.getSoftwareById = exports.getAllSoftware = exports.createSoftware = exports.deleteEvent = exports.updateEvent = exports.getEventById = exports.getAllEvents = exports.createEvent = exports.deleteItem = exports.updateItem = exports.getItemById = exports.getAllItems = exports.createItem = exports.updateUserConfig = exports.getUserById = exports.createUser = exports.initDatabase = void 0;
const dotenv = __importStar(require("dotenv"));
const pg_1 = require("pg");
dotenv.config();
// ==========================================
// 2. DATABASE CONNECTION SETUP
// ==========================================
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});
/**
 * Helper function to safely run SQL queries.
 * Automatically acquires a client from the pool and releases it back when done,
 * preventing connection leaks.
 *
 * @param text - The SQL query string (use $1, $2 for parameters).
 * @param params - An array of values to replace the $1, $2 parameters.
 * @returns An array of row objects returned by the database.
 */
const query = async (text, params) => {
    const client = await pool.connect();
    try {
        const result = await client.query(text, params);
        return result.rows;
    }
    finally {
        client.release();
    }
};
// ==========================================
// 3. DATABASE INITIALIZATION
// ==========================================
/**
 * Initializes the database by creating the required tables if they do not already exist.
 * Should be called once when the application starts.
 *
 * @returns Resolves when all tables are successfully created/verified.
 */
const initDatabase = async () => {
    try {
        // Users table (Only table with user-specific data)
        await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        config JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        // Items table (Global)
        await query(`
      CREATE TABLE IF NOT EXISTS items (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        metadata JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        // Events table (Global)
        await query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        metadata JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        // Software table (Global)
        await query(`
      CREATE TABLE IF NOT EXISTS software (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        metadata JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        console.log('✅ Database tables initialized successfully.');
    }
    catch (error) {
        console.error('❌ Failed to initialize database:', error.message);
        throw error;
    }
};
exports.initDatabase = initDatabase;
// ==========================================
// 4. USER FUNCTIONS
// ==========================================
/**
 * Creates a new user in the database.
 *
 * @param username - The unique username for the user.
 * @param email - The unique email address for the user.
 * @param passwordHash - The hashed password (never store plain text).
 * @param config - Optional JSON object for user configuration/settings.
 * @returns The newly created user object.
 */
const createUser = async (username, email, passwordHash, config = {}) => {
    const result = await query(`INSERT INTO users (username, email, password_hash, config) 
     VALUES ($1, $2, $3, $4) 
     RETURNING id, username, email, config, created_at`, [username, email, passwordHash, JSON.stringify(config)]);
    return result[0];
};
exports.createUser = createUser;
/**
 * Fetches a single user by their unique ID.
 *
 * @param id - The ID of the user to fetch.
 * @returns The user object if found, otherwise null.
 */
const getUserById = async (id) => {
    const result = await query(`SELECT * FROM users WHERE id = $1`, [id]);
    return result[0] ?? null;
};
exports.getUserById = getUserById;
/**
 * Updates the JSONB configuration settings for a specific user.
 *
 * @param userId - The ID of the user to update.
 * @param newConfig - The new configuration object to save.
 * @returns The updated configuration object.
 */
const updateUserConfig = async (userId, newConfig) => {
    const result = await query(`UPDATE users SET config = $1 WHERE id = $2 RETURNING config`, [JSON.stringify(newConfig), userId]);
    return result[0]?.config ?? {};
};
exports.updateUserConfig = updateUserConfig;
// ==========================================
// 5. ITEM FUNCTIONS (Global)
// ==========================================
/**
 * Creates a new global item in the database.
 *
 * @param title - The title of the item.
 * @param content - The main text/markdown content of the item.
 * @param metadata - Optional JSON object for extra data (tags, categories, etc.).
 * @returns The newly created item object.
 */
const createItem = async (title, content, metadata = {}) => {
    const result = await query(`INSERT INTO items (title, content, metadata) 
     VALUES ($1, $2, $3) RETURNING *`, [title, content, JSON.stringify(metadata)]);
    return result[0];
};
exports.createItem = createItem;
/**
 * Fetches all global items from the database, ordered by newest first.
 *
 * @returns An array of all item objects.
 */
const getAllItems = async () => {
    return await query(`SELECT * FROM items ORDER BY created_at DESC`);
};
exports.getAllItems = getAllItems;
/**
 * Fetches a single global item by its unique ID.
 *
 * @param id - The ID of the item to fetch.
 * @returns The item object if found, otherwise null.
 */
const getItemById = async (id) => {
    const result = await query(`SELECT * FROM items WHERE id = $1`, [id]);
    return result[0] ?? null;
};
exports.getItemById = getItemById;
/**
 * Updates an existing global item and refreshes the 'updated_at' timestamp.
 *
 * @param id - The ID of the item to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated item object, or null if not found.
 */
const updateItem = async (id, title, content, metadata) => {
    const result = await query(`UPDATE items SET title = $1, content = $2, metadata = $3, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $4 RETURNING *`, [title, content, JSON.stringify(metadata), id]);
    return result[0] ?? null;
};
exports.updateItem = updateItem;
/**
 * Permanently deletes a global item from the database.
 *
 * @param id - The ID of the item to delete.
 */
const deleteItem = async (id) => {
    await query(`DELETE FROM items WHERE id = $1`, [id]);
};
exports.deleteItem = deleteItem;
// ==========================================
// 6. EVENT FUNCTIONS (Global)
// ==========================================
/**
 * Creates a new global event in the database.
 *
 * @param title - The title of the event.
 * @param content - The main text/markdown content of the event.
 * @param metadata - Optional JSON object for extra data (dates, locations, etc.).
 * @returns The newly created event object.
 */
const createEvent = async (title, content, metadata = {}) => {
    const result = await query(`INSERT INTO events (title, content, metadata) 
     VALUES ($1, $2, $3) RETURNING *`, [title, content, JSON.stringify(metadata)]);
    return result[0];
};
exports.createEvent = createEvent;
/**
 * Fetches all global events from the database, ordered by newest first.
 *
 * @returns An array of all event objects.
 */
const getAllEvents = async () => {
    return await query(`SELECT * FROM events ORDER BY created_at DESC`);
};
exports.getAllEvents = getAllEvents;
/**
 * Fetches a single global event by its unique ID.
 *
 * @param id - The ID of the event to fetch.
 * @returns The event object if found, otherwise null.
 */
const getEventById = async (id) => {
    const result = await query(`SELECT * FROM events WHERE id = $1`, [id]);
    return result[0] ?? null;
};
exports.getEventById = getEventById;
/**
 * Updates an existing global event and refreshes the 'updated_at' timestamp.
 *
 * @param id - The ID of the event to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated event object, or null if not found.
 */
const updateEvent = async (id, title, content, metadata) => {
    const result = await query(`UPDATE events SET title = $1, content = $2, metadata = $3, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $4 RETURNING *`, [title, content, JSON.stringify(metadata), id]);
    return result[0] ?? null;
};
exports.updateEvent = updateEvent;
/**
 * Permanently deletes a global event from the database.
 *
 * @param id - The ID of the event to delete.
 */
const deleteEvent = async (id) => {
    await query(`DELETE FROM events WHERE id = $1`, [id]);
};
exports.deleteEvent = deleteEvent;
// ==========================================
// 7. SOFTWARE FUNCTIONS (Global)
// ==========================================
/**
 * Creates a new global software entry in the database.
 *
 * @param title - The title/name of the software.
 * @param content - The main text/markdown content (e.g., source code, description).
 * @param metadata - Optional JSON object for extra data (versions, languages, etc.).
 * @returns The newly created software object.
 */
const createSoftware = async (title, content, metadata = {}) => {
    const result = await query(`INSERT INTO software (title, content, metadata) 
     VALUES ($1, $2, $3) RETURNING *`, [title, content, JSON.stringify(metadata)]);
    return result[0];
};
exports.createSoftware = createSoftware;
/**
 * Fetches all global software entries from the database, ordered by newest first.
 *
 * @returns An array of all software objects.
 */
const getAllSoftware = async () => {
    return await query(`SELECT * FROM software ORDER BY created_at DESC`);
};
exports.getAllSoftware = getAllSoftware;
/**
 * Fetches a single global software entry by its unique ID.
 *
 * @param id - The ID of the software to fetch.
 * @returns The software object if found, otherwise null.
 */
const getSoftwareById = async (id) => {
    const result = await query(`SELECT * FROM software WHERE id = $1`, [id]);
    return result[0] ?? null;
};
exports.getSoftwareById = getSoftwareById;
/**
 * Updates an existing global software entry and refreshes the 'updated_at' timestamp.
 *
 * @param id - The ID of the software to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated software object, or null if not found.
 */
const updateSoftware = async (id, title, content, metadata) => {
    const result = await query(`UPDATE software SET title = $1, content = $2, metadata = $3, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $4 RETURNING *`, [title, content, JSON.stringify(metadata), id]);
    return result[0] ?? null;
};
exports.updateSoftware = updateSoftware;
/**
 * Permanently deletes a global software entry from the database.
 *
 * @param id - The ID of the software to delete.
 */
const deleteSoftware = async (id) => {
    await query(`DELETE FROM software WHERE id = $1`, [id]);
};
exports.deleteSoftware = deleteSoftware;
//# sourceMappingURL=db.js.map