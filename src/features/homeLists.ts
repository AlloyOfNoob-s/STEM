import { retroPass } from "three/examples/jsm/tsl/display/RetroPassNode.js";
import type { ApiContentRow, HomeCardKind } from "../types/content";

export let RECENT_EVENTS: ApiContentRow[] = [];

export let RECENT_ITEMS: ApiContentRow[] = [];

export let RECENT_SOFTWARE: ApiContentRow[] = [];

const CTA_LABELS: Record<HomeCardKind, string> = {
	event: "Đọc chi tiết",
	item: "Xem sản phẩm",
	software: "Xem phần mềm",
};

function createCardElement(
	row: ApiContentRow,
	kind: HomeCardKind,
): HTMLElement {
	const meta = row.metadata;
	const article = document.createElement("article");
	article.className = "recent-event-item";

	const media = document.createElement("div");
	media.className = "recent-event-media";
	const img = document.createElement("img");
	img.src = meta.img.thumbnail;
	img.alt = row.title;
	img.loading = "lazy";
	media.appendChild(img);

	const top = document.createElement("div");
	top.className = "recent-event-top";
	const timeEl = document.createElement("time");
	timeEl.dateTime = meta.date;
	timeEl.textContent = meta.date;
	top.appendChild(timeEl);

	const heading = document.createElement("h3");
	heading.textContent = row.title;

	const desc = document.createElement("p");
	desc.textContent = meta.description;

	const btn = document.createElement("button");
	btn.type = "button";
	btn.className = "btn btn-outline unselectable recent-event-btn";
	btn.dataset.id = String(row.id);
	btn.dataset.kind = kind;
	btn.textContent = CTA_LABELS[kind];

	article.append(media, top, heading, desc, btn);
	return article;
}

function renderCardList(
	container: HTMLElement | null,
	rows: ApiContentRow[],
	kind: HomeCardKind,
): void {
	if (!container) return;
	const fragment = document.createDocumentFragment();
	for (const row of rows) {
		fragment.appendChild(createCardElement(row, kind));
	}
	container.replaceChildren(fragment);
}

async function getData(): Promise<Record<string, any>> {
	try {
		const [itemRes, eventRes, softwareRes] = await Promise.all([
			fetch("http://localhost:3000/items/top"),    // Make sure these match your backend routes!
			fetch("http://localhost:3000/events/top"),
			fetch("http://localhost:3000/software/top")
		]);

		if (itemRes.ok && eventRes.ok && softwareRes.ok) {
			const [items, events, software] = await Promise.all([
				itemRes.json(),
				eventRes.json(),
				softwareRes.json()
			]);

			return { items, events, software };
		} else {
			console.error("❌ Failed to fetch data. Statuses:", {
				items: itemRes.status,
				events: eventRes.status,
				software: softwareRes.status
			});
			return {};
		}
	} catch (error) {
		console.error("❌ Failed to fetch data:", error);
		return {};
	}
}
export interface HomeListsOptions {
	events?: ApiContentRow[];
	items?: ApiContentRow[];
	software?: ApiContentRow[];
	onSelect?: (id: number, kind: HomeCardKind) => void;
}

export interface HomeListsController {
	setEvents: (events: ApiContentRow[]) => void;
	setItems: (items: ApiContentRow[]) => void;
	setSoftware: (software: ApiContentRow[]) => void;
	destroy: () => void;
}

export function initHomeLists(
	options: HomeListsOptions = {},
): HomeListsController {
	const eventsListEl = document.getElementById("recent-events-list");
	const itemsListEl = document.getElementById("recent-items-list");
	const softwareListEl = document.getElementById("recent-software-list");

	const eventsCountEl = document.getElementById("recent-events-count");
	const itemsCountEl = document.getElementById("recent-items-count");
	const softwareCountEl = document.getElementById("recent-software-count");

	getData();

	const setEvents = (events: ApiContentRow[]) => {
		renderCardList(eventsListEl, events, "event");
		if (eventsCountEl) {
			eventsCountEl.textContent = `● ${events.length} ${events.length === 1 ? "EVENT" : "EVENTS"}`;
		}
	};

	const setItems = (items: ApiContentRow[]) => {
		renderCardList(itemsListEl, items, "item");
		if (itemsCountEl) {
			itemsCountEl.textContent = `● ${items.length} ${items.length === 1 ? "BUILD" : "BUILDS"}`;
		}
	};

	const setSoftware = (software: ApiContentRow[]) => {
		renderCardList(softwareListEl, software, "software");
		if (softwareCountEl) {
			softwareCountEl.textContent = `● ${software.length} ${software.length === 1 ? "APP" : "APPS"}`;
		}
	};

	(async () => {
        const data = await getData();
        if (data) {
            setItems(data.items);
            setEvents(data.events);
            setSoftware(data.software);
        } else {
            setItems([]);
            setEvents([]);
            setSoftware([]);
        }
    })();

	const onClick = (e: Event) => {
		if (!options.onSelect) return;
		const btn = (
			e.target as HTMLElement | null
		)?.closest<HTMLButtonElement>(".recent-event-btn[data-id]");
		if (!btn?.dataset.id) return;
		const id = Number(btn.dataset.id);
		if (!Number.isFinite(id)) return;
		const rawKind = btn.dataset.kind;
		const kind: HomeCardKind =
			rawKind === "item" || rawKind === "software" ? rawKind : "event";
		options.onSelect(id, kind);
	};

	eventsListEl?.addEventListener("click", onClick);
	itemsListEl?.addEventListener("click", onClick);
	softwareListEl?.addEventListener("click", onClick);

	// Make red/yellow/green window dots interactive on all Home windows
	const dotCleanups: Array<() => void> = [];
	const homeSection = document.getElementById("home");
	const dotGroups = homeSection
		? Array.from(homeSection.querySelectorAll<HTMLElement>(".banner-dots"))
		: [];

	const actions: Array<{
		label: string;
		toggle: (win: HTMLElement) => void;
	}> = [
		{
			label: "Đóng hoặc mở lại cửa sổ",
			toggle: (win) => {
				const willClose = !win.classList.contains("is-win-closed");
				win.classList.remove("is-win-minimized", "is-win-expanded");
				win.classList.toggle("is-win-closed", willClose);
			},
		},
		{
			label: "Thu gọn hoặc mở rộng cửa sổ",
			toggle: (win) => {
				const willMin = !win.classList.contains("is-win-minimized");
				win.classList.remove("is-win-closed", "is-win-expanded");
				win.classList.toggle("is-win-minimized", willMin);
			},
		},
		{
			label: "Phóng to hoặc thu về cửa sổ",
			toggle: (win) => {
				const willExpand = !win.classList.contains("is-win-expanded");
				win.classList.remove("is-win-closed", "is-win-minimized");
				win.classList.toggle("is-win-expanded", willExpand);
			},
		},
	];

	for (const group of dotGroups) {
		const win = group.closest<HTMLElement>(
			".banner-container, .recent-events-box",
		);
		if (!win) continue;
		const dots = Array.from(group.querySelectorAll<HTMLElement>("i"));
		dots.forEach((dot, idx) => {
			const action = actions[idx];
			if (!action) return;
			dot.setAttribute("role", "button");
			dot.setAttribute("tabindex", "0");
			dot.setAttribute("aria-label", action.label);
			const trigger = (e: Event) => {
				e.stopPropagation();
				action.toggle(win);
			};
			const onKey = (e: KeyboardEvent) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					action.toggle(win);
				}
			};
			dot.addEventListener("click", trigger);
			dot.addEventListener("keydown", onKey);
			dotCleanups.push(() => {
				dot.removeEventListener("click", trigger);
				dot.removeEventListener("keydown", onKey);
			});
		});
	}

	setEvents(options.events ?? RECENT_EVENTS);
	setItems(options.items ?? RECENT_ITEMS);
	setSoftware(options.software ?? RECENT_SOFTWARE);

	return {
		setEvents,
		setItems,
		setSoftware,
		destroy: () => {
			eventsListEl?.removeEventListener("click", onClick);
			itemsListEl?.removeEventListener("click", onClick);
			softwareListEl?.removeEventListener("click", onClick);
			dotCleanups.forEach((fn) => fn());
		},
	};
}
