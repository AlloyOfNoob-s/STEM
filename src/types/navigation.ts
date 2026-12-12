export const VALID_PAGES = [
	"home",
	"event",
	"item",
	"software",
	"contact",
	"customize",
] as const;

export type PageId = (typeof VALID_PAGES)[number];

export const PAGE_GRID_COORDS: Record<PageId, { row: number; col: number }> = {
	home: { row: 0, col: 0 },
	event: { row: 0, col: 1 },
	item: { row: 0, col: 2 },
	software: { row: 1, col: 0 },
	contact: { row: 1, col: 1 },
	customize: { row: 1, col: 2 },
};

export function isPageId(value: string): value is PageId {
	return (VALID_PAGES as readonly string[]).includes(value);
}