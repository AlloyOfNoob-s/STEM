import * as dotenv from 'dotenv';
import { Pool, QueryResult, QueryResultRow } from 'pg';

dotenv.config();

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================

/** Represents a User row in the database */
export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  config: Record<string, any>;
  created_at: Date;
}

/** Represents an Item, Event, or Software row (they share the same structure) */
export interface ContentRow {
  id: number;
  title: string;
  content: string | null;
  metadata: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

// Aliases for clarity when working with specific tables
export type Item = ContentRow;
export type Event = ContentRow;
export type Software = ContentRow;

// ==========================================
// 2. DATABASE CONNECTION SETUP
// ==========================================
const pool = new Pool({
  connectionString: process.env.DATABASE_URL as string,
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
const query = async <T extends QueryResultRow>(text: string, params?: any[]): Promise<T[]> => {
  const client = await pool.connect();
  try {
    const result: QueryResult<T> = await client.query(text, params);
    return result.rows;
  } finally {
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
const initDatabase = async (): Promise<void> => {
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
  } catch (error: any) {
    console.error('❌ Failed to initialize database:', error.message);
    throw error;
  }
};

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
const createUser = async (
  username: string, 
  email: string, 
  passwordHash: string, 
  config: Record<string, any> = {}
): Promise<User> => {
  const result = await query<User>(
    `INSERT INTO users (username, email, password_hash, config) 
     VALUES ($1, $2, $3, $4) 
     RETURNING id, username, email, config, created_at`,
    [username, email, passwordHash, JSON.stringify(config)]
  );
  return result[0];
};

/**
 * Fetches a single user by their unique ID.
 * 
 * @param id - The ID of the user to fetch.
 * @returns The user object if found, otherwise null.
 */
const getUserById = async (id: number | string): Promise<User | null> => {
  const result = await query<User>(`SELECT * FROM users WHERE id = $1`, [id]);
  return result[0] ?? null;
};

/**
 * Updates the JSONB configuration settings for a specific user.
 * 
 * @param userId - The ID of the user to update.
 * @param newConfig - The new configuration object to save.
 * @returns The updated configuration object.
 */
const updateUserConfig = async (
  userId: number | string, 
  newConfig: Record<string, any>
): Promise<Record<string, any>> => {
  const result = await query<{ config: Record<string, any> }>(
    `UPDATE users SET config = $1 WHERE id = $2 RETURNING config`,
    [JSON.stringify(newConfig), userId]
  );
  return result[0]?.config ?? {};
};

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
const createItem = async (
  title: string, 
  content: string, 
  metadata: Record<string, any> = {}
): Promise<Item> => {
  const result = await query<Item>(
    `INSERT INTO items (title, content, metadata) 
     VALUES ($1, $2, $3) RETURNING *`,
    [title, content, JSON.stringify(metadata)]
  );
  return result[0];
};

/**
 * Fetches all global items from the database, ordered by newest first.
 * 
 * @returns An array of all item objects.
 */
const getAllItems = async (): Promise<Item[]> => {
  return await query<Item>(`SELECT * FROM items ORDER BY created_at DESC`);
};

/**
 * Fetches a single global item by its unique ID.
 * 
 * @param id - The ID of the item to fetch.
 * @returns The item object if found, otherwise null.
 */
const getItemById = async (id: number | string): Promise<Item | null> => {
  const result = await query<Item>(`SELECT * FROM items WHERE id = $1`, [id]);
  return result[0] ?? null;
};

/**
 * Updates an existing global item and refreshes the 'updated_at' timestamp.
 * 
 * @param id - The ID of the item to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated item object, or null if not found.
 */
const updateItem = async (
  id: number | string, 
  title: string, 
  content: string, 
  metadata: Record<string, any>
): Promise<Item | null> => {
  const result = await query<Item>(
    `UPDATE items SET title = $1, content = $2, metadata = $3, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $4 RETURNING *`,
    [title, content, JSON.stringify(metadata), id]
  );
  return result[0] ?? null;
};

/**
 * Permanently deletes a global item from the database.
 * 
 * @param id - The ID of the item to delete.
 */
const deleteItem = async (id: number | string): Promise<void> => {
  await query(`DELETE FROM items WHERE id = $1`, [id]);
};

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
const createEvent = async (
  title: string, 
  content: string, 
  metadata: Record<string, any> = {}
): Promise<Event> => {
  const result = await query<Event>(
    `INSERT INTO events (title, content, metadata) 
     VALUES ($1, $2, $3) RETURNING *`,
    [title, content, JSON.stringify(metadata)]
  );
  return result[0];
};

/**
 * Fetches all global events from the database, ordered by newest first.
 * 
 * @returns An array of all event objects.
 */
const getAllEvents = async (): Promise<Event[]> => {
  return await query<Event>(`SELECT * FROM events ORDER BY created_at DESC`);
};

/**
 * Fetches a single global event by its unique ID.
 * 
 * @param id - The ID of the event to fetch.
 * @returns The event object if found, otherwise null.
 */
const getEventById = async (id: number | string): Promise<Event | null> => {
  const result = await query<Event>(`SELECT * FROM events WHERE id = $1`, [id]);
  return result[0] ?? null;
};

/**
 * Updates an existing global event and refreshes the 'updated_at' timestamp.
 * 
 * @param id - The ID of the event to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated event object, or null if not found.
 */
const updateEvent = async (
  id: number | string, 
  title: string, 
  content: string, 
  metadata: Record<string, any>
): Promise<Event | null> => {
  const result = await query<Event>(
    `UPDATE events SET title = $1, content = $2, metadata = $3, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $4 RETURNING *`,
    [title, content, JSON.stringify(metadata), id]
  );
  return result[0] ?? null;
};

/**
 * Permanently deletes a global event from the database.
 * 
 * @param id - The ID of the event to delete.
 */
const deleteEvent = async (id: number | string): Promise<void> => {
  await query(`DELETE FROM events WHERE id = $1`, [id]);
};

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
const createSoftware = async (
  title: string, 
  content: string, 
  metadata: Record<string, any> = {}
): Promise<Software> => {
  const result = await query<Software>(
    `INSERT INTO software (title, content, metadata) 
     VALUES ($1, $2, $3) RETURNING *`,
    [title, content, JSON.stringify(metadata)]
  );
  return result[0];
};

/**
 * Fetches all global software entries from the database, ordered by newest first.
 * 
 * @returns An array of all software objects.
 */
const getAllSoftware = async (): Promise<Software[]> => {
  return await query<Software>(`SELECT * FROM software ORDER BY created_at DESC`);
};

/**
 * Fetches a single global software entry by its unique ID.
 * 
 * @param id - The ID of the software to fetch.
 * @returns The software object if found, otherwise null.
 */
const getSoftwareById = async (id: number | string): Promise<Software | null> => {
  const result = await query<Software>(`SELECT * FROM software WHERE id = $1`, [id]);
  return result[0] ?? null;
};

/**
 * Updates an existing global software entry and refreshes the 'updated_at' timestamp.
 * 
 * @param id - The ID of the software to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated software object, or null if not found.
 */
const updateSoftware = async (
  id: number | string, 
  title: string, 
  content: string, 
  metadata: Record<string, any>
): Promise<Software | null> => {
  const result = await query<Software>(
    `UPDATE software SET title = $1, content = $2, metadata = $3, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $4 RETURNING *`,
    [title, content, JSON.stringify(metadata), id]
  );
  return result[0] ?? null;
};

/**
 * Permanently deletes a global software entry from the database.
 * 
 * @param id - The ID of the software to delete.
 */
const deleteSoftware = async (id: number | string): Promise<void> => {
  await query(`DELETE FROM software WHERE id = $1`, [id]);
};

// ==========================================
// 8. EXPORTS
// ==========================================
export {
  initDatabase,
  // Users
  createUser,
  getUserById,
  updateUserConfig,
  // Items
  createItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
  // Events
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  // Software
  createSoftware,
  getAllSoftware,
  getSoftwareById,
  updateSoftware,
  deleteSoftware
};