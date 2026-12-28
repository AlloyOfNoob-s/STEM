export type HomeCardKind = "event" | "item" | "software";

/** Mirrors src/assets/cred.json stored inside ContentRow.metadata */
export interface ContentMetadata {
	id: string;
	name: string;
	date: string;
	author: string[];
	version: string;
	description: string;
	img: {
		thumbnail: string;
		[key: string]: string;
	};
}

/** Mirrors backend ContentRow (backend/db.ts) */
export interface ApiContentRow {
	id: number;
	title: string;
	content: string | null;
	metadata: ContentMetadata;
	created_at: string | Date;
	updated_at: string | Date;
}
