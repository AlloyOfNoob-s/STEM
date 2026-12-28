import type { ApiContentRow, HomeCardKind } from "../types/content";

export const RECENT_EVENTS: ApiContentRow[] = [
	{
		id: 1,
		title: "Workshop Robotics & Cảm Biến Siêu Âm",
		content: null,
		metadata: {
			id: "1",
			name: "robotics-workshop",
			date: "2026-11-20",
			author: ["CLB STEM"],
			version: "1.0.0",
			description:
				"Thực hành lắp ráp khung xe, đọc khoảng cách cảm biến và điều khiển động cơ trực tiếp tại phòng lab CLB.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=ROBOTICS+WORKSHOP",
			},
		},
		created_at: "2026-11-20",
		updated_at: "2026-11-20",
	},
	{
		id: 2,
		title: "STEM Build Sprint: Smart Campus",
		content: null,
		metadata: {
			id: "2",
			name: "stem-hackathon",
			date: "2026-11-08",
			author: ["CLB STEM"],
			version: "1.0.0",
			description:
				"Các nhóm lên ý tưởng và làm prototype giải pháp kỹ thuật hỗ trợ học tập và đời sống trường học.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=STEM+HACKATHON",
			},
		},
		created_at: "2026-11-08",
		updated_at: "2026-11-08",
	},
	{
		id: 3,
		title: "Kỹ Thuật Hàn Linh Kiện & Kiểm Tra Mạch",
		content: null,
		metadata: {
			id: "3",
			name: "pcb-soldering-lab",
			date: "2026-10-25",
			author: ["CLB STEM"],
			version: "1.0.0",
			description:
				"Hướng dẫn an toàn phòng lab, hàn mạch gọn sạch và đo kiểm tín hiệu bằng đồng hồ vạn năng.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=PCB+SOLDERING+LAB",
			},
		},
		created_at: "2026-10-25",
		updated_at: "2026-10-25",
	},
];

export const RECENT_ITEMS: ApiContentRow[] = [
	{
		id: 1,
		title: "Robot Dò Line PID V2",
		content: null,
		metadata: {
			id: "1",
			name: "line-follower-v2",
			date: "2026-11-18",
			author: ["CLB STEM"],
			version: "2.1.0",
			description:
				"Xe dò đường sử dụng mảng cảm biến hồng ngoại, điều khiển PID mượt và khung cắt laser gọn nhẹ.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=LINE+FOLLOWER+V2",
			},
		},
		created_at: "2026-11-18",
		updated_at: "2026-11-18",
	},
	{
		id: 2,
		title: "Trạm Cảm Biến Nhiệt - Ẩm - Ánh Sáng",
		content: null,
		metadata: {
			id: "2",
			name: "smart-weather-node",
			date: "2026-11-12",
			author: ["CLB STEM"],
			version: "1.0.0",
			description:
				"Bộ thu thập dữ liệu môi trường cho lớp học và vườn thực nghiệm, hiển thị thông số trực quan theo thời gian thực.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=SMART+WEATHER+NODE",
			},
		},
		created_at: "2026-11-12",
		updated_at: "2026-11-12",
	},
	{
		id: 3,
		title: "Đèn Bàn Tích Hợp Pin & Sạc Solar",
		content: null,
		metadata: {
			id: "3",
			name: "solar-desk-lamp",
			date: "2026-10-29",
			author: ["CLB STEM"],
			version: "1.0.0",
			description:
				"Thiết kế mạch sạc bảo vệ pin an toàn kết hợp điều chỉnh độ sáng nhiều mức cho góc học tập.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=SOLAR+DESK+LAMP",
			},
		},
		created_at: "2026-10-29",
		updated_at: "2026-10-29",
	},
];

export const RECENT_SOFTWARE: ApiContentRow[] = [
	{
		id: 1,
		title: "STEM Lab Serial Monitor",
		content: null,
		metadata: {
			id: "1",
			name: "stem-serial-monitor",
			date: "2026-11-22",
			author: ["CLB STEM"],
			version: "1.2.0",
			description:
				"Công cụ đọc và vẽ đồ thị dữ liệu cổng Serial theo thời gian thực cho các bài lab vi điều khiển.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=SERIAL+MONITOR",
			},
		},
		created_at: "2026-11-22",
		updated_at: "2026-11-22",
	},
	{
		id: 2,
		title: "Line-PID Tuner CLI",
		content: null,
		metadata: {
			id: "2",
			name: "pid-tuner-cli",
			date: "2026-11-10",
			author: ["CLB STEM"],
			version: "1.0.0",
			description:
				"Tiện ích dòng lệnh hỗ trợ tinh chỉnh hệ số P, I, D và lưu nhanh cấu hình cho robot dò line.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=PID+TUNER+CLI",
			},
		},
		created_at: "2026-11-10",
		updated_at: "2026-11-10",
	},
	{
		id: 3,
		title: "Weather Node Dashboard",
		content: null,
		metadata: {
			id: "3",
			name: "weather-dashboard",
			date: "2026-10-30",
			author: ["CLB STEM"],
			version: "0.9.5",
			description:
				"Giao diện theo dõi nhiệt độ, độ ẩm và ánh sáng từ trạm cảm biến IoT nội bộ của CLB.",
			img: {
				thumbnail:
					"https://placehold.co/640x320/081548/a4c8ff?text=WEATHER+DASHBOARD",
			},
		},
		created_at: "2026-10-30",
		updated_at: "2026-10-30",
	},
];

const CTA_LABELS: Record<HomeCardKind, string> = {
	event: "Đọc chi tiết",
	item: "Xem sản phẩm",
	software: "Xem phần mềm",
};

function createCardElement(row: ApiContentRow, kind: HomeCardKind): HTMLElement {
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

	const onClick = (e: Event) => {
		if (!options.onSelect) return;
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
			".recent-event-btn[data-id]",
		);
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
