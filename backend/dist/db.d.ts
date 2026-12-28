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
export type Item = ContentRow;
export type Event = ContentRow;
export type Software = ContentRow;
/**
 * Initializes the database by creating the required tables if they do not already exist.
 * Should be called once when the application starts.
 *
 * @returns Resolves when all tables are successfully created/verified.
 */
declare const initDatabase: () => Promise<void>;
/**
 * Creates a new user in the database.
 *
 * @param username - The unique username for the user.
 * @param email - The unique email address for the user.
 * @param passwordHash - The hashed password (never store plain text).
 * @param config - Optional JSON object for user configuration/settings.
 * @returns The newly created user object.
 */
declare const createUser: (username: string, email: string, passwordHash: string, config?: Record<string, any>) => Promise<User>;
/**
 * Fetches a single user by their unique ID.
 *
 * @param id - The ID of the user to fetch.
 * @returns The user object if found, otherwise null.
 */
declare const getUserById: (id: number | string) => Promise<User | null>;
/**
 * Updates the JSONB configuration settings for a specific user.
 *
 * @param userId - The ID of the user to update.
 * @param newConfig - The new configuration object to save.
 * @returns The updated configuration object.
 */
declare const updateUserConfig: (userId: number | string, newConfig: Record<string, any>) => Promise<Record<string, any>>;
/**
 * Creates a new global item in the database.
 *
 * @param title - The title of the item.
 * @param content - The main text/markdown content of the item.
 * @param metadata - Optional JSON object for extra data (tags, categories, etc.).
 * @returns The newly created item object.
 */
declare const createItem: (title: string, content: string, metadata?: Record<string, any>) => Promise<Item>;
/**
 * Fetches all global items from the database, ordered by newest first.
 *
 * @returns An array of all item objects.
 */
declare const getAllItems: () => Promise<Item[]>;
/**
 * Fetches a single global item by its unique ID.
 *
 * @param id - The ID of the item to fetch.
 * @returns The item object if found, otherwise null.
 */
declare const getItemById: (id: number | string) => Promise<Item | null>;
/**
 * Updates an existing global item and refreshes the 'updated_at' timestamp.
 *
 * @param id - The ID of the item to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated item object, or null if not found.
 */
declare const updateItem: (id: number | string, title: string, content: string, metadata: Record<string, any>) => Promise<Item | null>;
/**
 * Permanently deletes a global item from the database.
 *
 * @param id - The ID of the item to delete.
 */
declare const deleteItem: (id: number | string) => Promise<void>;
/**
 * Creates a new global event in the database.
 *
 * @param title - The title of the event.
 * @param content - The main text/markdown content of the event.
 * @param metadata - Optional JSON object for extra data (dates, locations, etc.).
 * @returns The newly created event object.
 */
declare const createEvent: (title: string, content: string, metadata?: Record<string, any>) => Promise<Event>;
/**
 * Fetches all global events from the database, ordered by newest first.
 *
 * @returns An array of all event objects.
 */
declare const getAllEvents: () => Promise<Event[]>;
/**
 * Fetches a single global event by its unique ID.
 *
 * @param id - The ID of the event to fetch.
 * @returns The event object if found, otherwise null.
 */
declare const getEventById: (id: number | string) => Promise<Event | null>;
/**
 * Updates an existing global event and refreshes the 'updated_at' timestamp.
 *
 * @param id - The ID of the event to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated event object, or null if not found.
 */
declare const updateEvent: (id: number | string, title: string, content: string, metadata: Record<string, any>) => Promise<Event | null>;
/**
 * Permanently deletes a global event from the database.
 *
 * @param id - The ID of the event to delete.
 */
declare const deleteEvent: (id: number | string) => Promise<void>;
/**
 * Creates a new global software entry in the database.
 *
 * @param title - The title/name of the software.
 * @param content - The main text/markdown content (e.g., source code, description).
 * @param metadata - Optional JSON object for extra data (versions, languages, etc.).
 * @returns The newly created software object.
 */
declare const createSoftware: (title: string, content: string, metadata?: Record<string, any>) => Promise<Software>;
/**
 * Fetches all global software entries from the database, ordered by newest first.
 *
 * @returns An array of all software objects.
 */
declare const getAllSoftware: () => Promise<Software[]>;
/**
 * Fetches a single global software entry by its unique ID.
 *
 * @param id - The ID of the software to fetch.
 * @returns The software object if found, otherwise null.
 */
declare const getSoftwareById: (id: number | string) => Promise<Software | null>;
/**
 * Updates an existing global software entry and refreshes the 'updated_at' timestamp.
 *
 * @param id - The ID of the software to update.
 * @param title - The new title.
 * @param content - The new content.
 * @param metadata - The new metadata object.
 * @returns The updated software object, or null if not found.
 */
declare const updateSoftware: (id: number | string, title: string, content: string, metadata: Record<string, any>) => Promise<Software | null>;
/**
 * Permanently deletes a global software entry from the database.
 *
 * @param id - The ID of the software to delete.
 */
declare const deleteSoftware: (id: number | string) => Promise<void>;
export { initDatabase, createUser, getUserById, updateUserConfig, createItem, getAllItems, getItemById, updateItem, deleteItem, createEvent, getAllEvents, getEventById, updateEvent, deleteEvent, createSoftware, getAllSoftware, getSoftwareById, updateSoftware, deleteSoftware };
//# sourceMappingURL=db.d.ts.map