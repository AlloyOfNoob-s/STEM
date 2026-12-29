import { VALID_PAGES, isPageId } from "../types/navigation";
import type { ApiContentRow } from "../types/content";
import { renderMarkdown } from "./markdown";

export interface ActivityCliOptions {
	onNavigate?: (page: string) => void;
	/** Optional pre-fetched rows. If omitted, fetches from the endpoint. */
	events?: ApiContentRow[];
	/** API endpoint returning ApiContentRow[] */
	endpoint?: string;
}

const DEFAULT_ENDPOINT = "http://localhost:3000/event";

const CLI_COMMANDS = [
	"help",
	"ls",
	"open",
	"next",
	"prev",
	"filter",
	"sort",
	"goto",
	"theme",
	"whoami",
	"uname",
	"date",
	"uptime",
	"history",
	"reload",
	"clear",
] as const;

const STANDALONE_CMDS = new Set([
	"help",
	"?",
	"ls",
	"dir",
	"open",
	"cat",
	"next",
	"n",
	"prev",
	"p",
	"sort",
	"goto",
	"cd",
	"theme",
	"whoami",
	"uname",
	"date",
	"uptime",
	"history",
	"reload",
	"refresh",
	"clear",
	"cls",
]);

function getLiveFilterQuery(rawValue: string): string {
	const trimmed = rawValue.trimStart();
	if (!trimmed) return "";
	const match = trimmed.match(/^(?:filter|grep)\s+(.*)$/i);
	if (match) {
		return (match[1] ?? "").trim();
	}
	const firstToken = trimmed.split(/\s+/)[0]?.toLowerCase() ?? "";
	if (STANDALONE_CMDS.has(firstToken)) {
		return "";
	}
	return trimmed;
}

export function initActivityCli(options: ActivityCliOptions = {}): () => void {
	const endpoint = options.endpoint ?? DEFAULT_ENDPOINT;

	const cliOutputEl = document.getElementById("event-cli-output");
	const cliFormEl = document.getElementById(
		"event-cli-form",
	) as HTMLFormElement | null;
	const cliInputEl = document.getElementById(
		"event-cli-input",
	) as HTMLInputElement | null;
	const cliInspectorCodeEl = document.getElementById("cli-inspector-code");
	const cliInspectorImgEl = document.getElementById(
		"cli-inspector-img",
	) as HTMLImageElement | null;
	const cliInspectorDumpEl = document.getElementById("cli-inspector-dump");
	const cliLogStreamEl = document.getElementById("event-log-stream");
	const eventCountChipEl = document.getElementById("event-count-chip");
	const cliQuickCmdsEl =
		document.querySelector<HTMLElement>(".cli-quick-cmds");

	// Markdown body container: reuse if present, otherwise create it
	// right after the <pre> dump so no HTML edit is required.
	let cliInspectorMdEl = document.getElementById("cli-inspector-content");
	if (!cliInspectorMdEl && cliInspectorDumpEl) {
		cliInspectorMdEl = document.createElement("div");
		cliInspectorMdEl.id = "cli-inspector-content";
		cliInspectorMdEl.className = "cli-inspector-md";
		cliInspectorDumpEl.insertAdjacentElement("afterend", cliInspectorMdEl);
	}

	// Mutable: rebuilt every time we render new data
	let eventLogEntries: HTMLElement[] = [];

	const cliBootTime = Date.now();
	const cliHistory: string[] = [];
	let cliHistoryIndex = -1;
	let cliFilterTimer: number | undefined;
	const cleanups: Array<() => void> = [];

	// ==========================================
	// CLI OUTPUT
	// ==========================================
	function appendCliLine(
		prefix: string,
		message: string,
		variant: "system" | "cmd" | "error" = "system",
	): void {
		if (!cliOutputEl) return;
		const row = document.createElement("div");
		row.className = `cli-line is-${variant}`;
		const prefixSpan = document.createElement("span");
		prefixSpan.className = "cli-prefix";
		prefixSpan.textContent = prefix;
		const msgSpan = document.createElement("span");
		msgSpan.textContent = message;
		row.append(prefixSpan, msgSpan);
		cliOutputEl.appendChild(row);
		cliOutputEl.scrollTop = cliOutputEl.scrollHeight;
	}

	// ==========================================
	// RENDERING (API data -> DOM)
	// ==========================================
	function createLogEntryElement(row: ApiContentRow): HTMLElement {
		const meta = row.metadata;
		const code = String(meta.id ?? row.id);
		const date = meta.date ?? "";
		const author = Array.isArray(meta.author)
			? meta.author.join(" / ")
			: String(meta.author ?? "");
		const version = meta.version ?? "";
		const title = row.title ?? meta.name ?? "";
		const desc = meta.description ?? "";
		const content = row.content ?? "";
		const img = meta.img?.thumbnail ?? "";

		const article = document.createElement("article");
		article.className = "log-entry";
		article.dataset.code = code;
		article.dataset.date = date;
		article.dataset.author = author;
		article.dataset.version = version;
		article.dataset.title = title;
		article.dataset.desc = desc;
		article.dataset.content = content; // raw markdown travels with the entry
		article.dataset.img = img;

		// Left: date + code stamp
		const stamp = document.createElement("div");
		stamp.className = "log-stamp";
		const dateSpan = document.createElement("span");
		dateSpan.className = "log-date";
		dateSpan.textContent = date;
		const codeSpan = document.createElement("span");
		codeSpan.className = "log-code";
		codeSpan.textContent = `[${code}]`;
		stamp.append(dateSpan, codeSpan);

		// Middle: content
		const contentEl = document.createElement("div");
		contentEl.className = "log-content";
		const category = document.createElement("span");
		category.className = "log-category";
		category.textContent = `> ${author || "CLB // STEM"}`;
		const h3 = document.createElement("h3");
		h3.textContent = title;
		const p = document.createElement("p");
		p.textContent = desc;

		const footer = document.createElement("div");
		footer.className = "log-footer";
		const metaSpan = document.createElement("span");
		metaSpan.className = "log-meta";
		metaSpan.textContent = `⚙ v${version || "1.0.0"}`;
		const openBtn = document.createElement("button");
		openBtn.type = "button";
		openBtn.className = "log-link-btn unselectable";
		openBtn.dataset.openCode = code;
		openBtn.textContent = `$ open ${code} →`;
		footer.append(metaSpan, openBtn);

		contentEl.append(category, h3, p, footer);

		// Right: thumbnail
		const media = document.createElement("div");
		media.className = "log-media";
		const imgEl = document.createElement("img");
		imgEl.src = img;
		imgEl.alt = title;
		imgEl.loading = "lazy";
		media.appendChild(imgEl);

		article.append(stamp, contentEl, media);
		return article;
	}

	function rebuildQuickChips(): void {
		if (!cliQuickCmdsEl) return;
		const fragment = document.createDocumentFragment();

		const makeChip = (cmd: string, label: string): HTMLButtonElement => {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "cli-chip-btn unselectable";
			btn.dataset.cmd = cmd;
			btn.textContent = label;
			return btn;
		};

		fragment.appendChild(makeChip("help", "help"));
		fragment.appendChild(makeChip("ls", "ls -la"));
		for (const el of eventLogEntries) {
			const code = el.dataset.code ?? "";
			if (code)
				fragment.appendChild(makeChip(`open ${code}`, `open ${code}`));
		}
		fragment.appendChild(makeChip("clear", "clear"));

		cliQuickCmdsEl.replaceChildren(fragment);
	}

	function renderLogEntries(rows: ApiContentRow[]): void {
		if (!cliLogStreamEl) return;
		const fragment = document.createDocumentFragment();
		for (const row of rows) {
			fragment.appendChild(createLogEntryElement(row));
		}
		cliLogStreamEl.replaceChildren(fragment);

		eventLogEntries = Array.from(
			cliLogStreamEl.querySelectorAll<HTMLElement>(".log-entry"),
		);

		rebuildQuickChips();
		updateCountChip(eventLogEntries.length);

		const first = eventLogEntries[0];
		if (first) selectLogEntry(first.dataset.code ?? "", false);
	}

	async function fetchEvents(url: string): Promise<ApiContentRow[]> {
		try {
			const res = await fetch(url);
			if (!res.ok) {
				appendCliLine(
					"[ERR]",
					`Fetch failed: HTTP ${res.status} (${url})`,
					"error",
				);
				return [];
			}
			const data = await res.json();
			if (!Array.isArray(data)) {
				appendCliLine("[ERR]", "API did not return an array.", "error");
				return [];
			}
			return data as ApiContentRow[];
		} catch (error) {
			appendCliLine("[ERR]", `Fetch failed: ${String(error)}`, "error");
			return [];
		}
	}

	function loadAndRender(announce: boolean): void {
		void fetchEvents(endpoint).then((rows) => {
			if (rows.length > 0) {
				renderLogEntries(rows);
				if (announce) {
					appendCliLine(
						"[OK]",
						`Loaded ${rows.length} log${rows.length === 1 ? "" : "s"} from API.`,
					);
				}
			} else {
				updateCountChip(0);
				appendCliLine(
					"[ERR]",
					"No logs loaded. Is the backend running? Try: reload",
					"error",
				);
			}
		});
	}

	// ==========================================
	// SELECTION / FILTER / SORT
	// ==========================================
	function getVisibleEntries(): HTMLElement[] {
		return eventLogEntries.filter(
			(el) => !el.classList.contains("is-hidden"),
		);
	}

	function updateCountChip(count: number): void {
		if (eventCountChipEl) {
			eventCountChipEl.textContent = `● ${String(count).padStart(2, "0")} ACTIVITIES`;
		}
	}

	function selectLogEntry(code: string, logCommand = false): void {
		const normalized = code.trim().toUpperCase();
		const match = eventLogEntries.find(
			(el) => (el.dataset.code ?? "").toUpperCase() === normalized,
		);
		if (!match) {
			const codes = eventLogEntries
				.map((el) => el.dataset.code)
				.join(", ");
			appendCliLine(
				"[ERR]",
				`Log "${code}" not found. Available: ${codes || "(none)"}`,
				"error",
			);
			return;
		}
		match.classList.remove("is-hidden");
		updateCountChip(getVisibleEntries().length);
		eventLogEntries.forEach((el) => {
			el.classList.toggle("is-selected", el === match);
		});

		const entryCode = match.dataset.code ?? "";
		const entryDate = match.dataset.date ?? "";
		const entryAuthor = match.dataset.author ?? "";
		const entryVersion = match.dataset.version ?? "";
		const entryTitle = match.dataset.title ?? "";
		const entryDesc = match.dataset.desc ?? "";
		const entryContent = match.dataset.content ?? "";
		const entryImg = match.dataset.img ?? "";

		if (cliInspectorCodeEl) cliInspectorCodeEl.textContent = entryCode;
		if (cliInspectorImgEl && entryImg) {
			cliInspectorImgEl.src = entryImg;
			cliInspectorImgEl.alt = entryTitle;
		}
		// Meta block stays as the terminal-style <pre>
		if (cliInspectorDumpEl) {
			cliInspectorDumpEl.textContent = [
				`ID       : ${entryCode}`,
				`DATE     : ${entryDate}`,
				`AUTHOR   : ${entryAuthor}`,
				`VERSION  : ${entryVersion}`,
				`TITLE    : ${entryTitle}`,
			].join("\n");
		}
		// Markdown body: full content, fallback to description
		if (cliInspectorMdEl) {
			const md = entryContent || entryDesc || "_No content._";
			cliInspectorMdEl.innerHTML = renderMarkdown(md);
			cliInspectorMdEl.scrollTop = 0;
		}
		if (logCommand) {
			appendCliLine(
				"[LOG]",
				`${entryCode} (${entryDate}) :: ${entryTitle} — v${entryVersion}`,
			);
		}
	}

	function stepSelection(delta: number): void {
		const pool = getVisibleEntries();
		if (pool.length === 0) {
			appendCliLine("[ERR]", "No visible logs to cycle.", "error");
			return;
		}
		const currentIdx = pool.findIndex((el) =>
			el.classList.contains("is-selected"),
		);
		const baseIdx = currentIdx === -1 ? 0 : currentIdx;
		const nextIdx = (baseIdx + delta + pool.length) % pool.length;
		const code = pool[nextIdx]?.dataset.code ?? "";
		if (code) selectLogEntry(code, true);
	}

	function applyLogFilter(keyword: string, announce = false): void {
		const q = keyword.trim().toLowerCase();
		let count = 0;
		eventLogEntries.forEach((el) => {
			const haystack = [
				el.dataset.code,
				el.dataset.author,
				el.dataset.version,
				el.dataset.title,
				el.dataset.desc,
				el.dataset.content,
			]
				.join(" ")
				.toLowerCase();
			const visible = !q || q === "all" || haystack.includes(q);
			el.classList.toggle("is-hidden", !visible);
			if (visible) count += 1;
		});
		updateCountChip(count);
		const firstVisible = eventLogEntries.find(
			(el) => !el.classList.contains("is-hidden"),
		);
		if (firstVisible && !firstVisible.classList.contains("is-selected")) {
			selectLogEntry(firstVisible.dataset.code ?? "", false);
		}
		if (announce) {
			appendCliLine(
				"[OK]",
				`Matched ${count} log${count === 1 ? "" : "s"}${q && q !== "all" ? ` for "${keyword}"` : ""}.`,
			);
		}
	}

	function sortLogEntries(mode: string): void {
		if (!cliLogStreamEl) return;
		const key = mode.trim().toLowerCase();
		const sorted = [...eventLogEntries].sort((a, b) => {
			if (key === "date" || key === "time") {
				return (a.dataset.date ?? "").localeCompare(
					b.dataset.date ?? "",
				);
			}
			return (a.dataset.code ?? "").localeCompare(b.dataset.code ?? "");
		});
		sorted.forEach((el) => cliLogStreamEl.appendChild(el));
		appendCliLine(
			"[SORT]",
			`Sorted logs by ${key === "date" || key === "time" ? "date" : "code"}.`,
		);
	}

	function formatUptime(): string {
		const sec = Math.max(1, Math.floor((Date.now() - cliBootTime) / 1000));
		const mins = Math.floor(sec / 60);
		const rem = sec % 60;
		return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
	}

	// ==========================================
	// COMMAND RUNNER
	// ==========================================
	function runCliCommand(rawCmd: string): void {
		const trimmed = rawCmd.trim();
		if (!trimmed) return;
		cliHistory.push(trimmed);
		cliHistoryIndex = cliHistory.length;
		appendCliLine("$", trimmed, "cmd");

		const [cmdRaw, ...rest] = trimmed.split(/\s+/);
		const cmd = (cmdRaw ?? "").toLowerCase();
		const arg = rest.join(" ");

		switch (cmd) {
			case "help":
			case "?":
				appendCliLine(
					"[HELP]",
					"help | ls | open <code> | next | prev | filter <q|all> | sort <code|date> | goto <home|event|item> | theme [dark|light] | whoami | uname | date | uptime | history | reload | clear",
				);
				return;
			case "ls":
			case "dir": {
				const visible = getVisibleEntries();
				const summary = visible
					.map(
						(el) =>
							`${el.dataset.code} [${el.dataset.date}] ${el.dataset.title}`,
					)
					.join(" | ");
				appendCliLine("[LS]", summary || "(no matching logs)");
				return;
			}
			case "open":
			case "cat":
				if (!arg) {
					appendCliLine(
						"[ERR]",
						"Usage: open <code> (try ls)",
						"error",
					);
					return;
				}
				selectLogEntry(arg, true);
				return;
			case "next":
			case "n":
				stepSelection(1);
				return;
			case "prev":
			case "p":
				stepSelection(-1);
				return;
			case "filter":
			case "grep":
				applyLogFilter(arg || "all", true);
				return;
			case "sort":
				sortLogEntries(arg || "code");
				return;
			case "goto":
			case "cd": {
				const target = (arg || "event").toLowerCase();
				if (!isPageId(target)) {
					appendCliLine(
						"[ERR]",
						`Usage: goto <${VALID_PAGES.join("|")}>`,
						"error",
					);
					return;
				}
				options.onNavigate?.(target);
				appendCliLine("[NAV]", `Switched view -> ${target}`);
				return;
			}
			case "theme": {
				const mode = arg.toLowerCase();
				if (mode === "dark") {
					document.body.classList.add("dark-theme");
				} else if (mode === "light") {
					document.body.classList.remove("dark-theme");
				} else {
					document.body.classList.toggle("dark-theme");
				}
				const isDark = document.body.classList.contains("dark-theme");
				appendCliLine(
					"[THEME]",
					`Active theme: ${isDark ? "dark" : "light"}`,
				);
				return;
			}
			case "whoami":
				appendCliLine("[USER]", "guest@clb-stem-thth (ring:3)");
				return;
			case "uname":
				appendCliLine(
					"[SYS]",
					"STEM-OS 6.12.0-thth x86_64 TypeScript/CLI",
				);
				return;
			case "date":
				appendCliLine("[DATE]", new Date().toLocaleString("vi-VN"));
				return;
			case "uptime":
				appendCliLine(
					"[UPTIME]",
					`up ${formatUptime()} | logs=${eventLogEntries.length}`,
				);
				return;
			case "history":
				appendCliLine(
					"[HIST]",
					cliHistory
						.map((item, idx) => `${idx + 1}: ${item}`)
						.join("  "),
				);
				return;
			case "reload":
			case "refresh":
				appendCliLine("[BOOT]", `Reloading from ${endpoint} ...`);
				loadAndRender(true);
				return;
			case "clear":
			case "cls":
				if (cliOutputEl) cliOutputEl.innerHTML = "";
				return;
			default:
				appendCliLine(
					"[ERR]",
					`Unknown command "${trimmed}". Type "help".`,
					"error",
				);
		}
	}

	function autocompleteCliInput(current: string): string | null {
		const parts = current.split(/\s+/);
		if (parts.length === 1) {
			const head = (parts[0] ?? "").toLowerCase();
			const match = CLI_COMMANDS.find((c) => c.startsWith(head));
			if (!match) return null;
			const needsArg = ["open", "filter", "sort", "goto", "theme"].includes(
				match,
			);
			return needsArg ? `${match} ` : match;
		}
		const head = (parts[0] ?? "").toLowerCase();
		const tail = parts.slice(1).join(" ").toLowerCase();
		if (head === "open" || head === "cat") {
			const codes = eventLogEntries.map((el) =>
				(el.dataset.code ?? "").toLowerCase(),
			);
			const hit = codes.find((c) => c.startsWith(tail));
			return hit ? `${parts[0]} ${hit.toUpperCase()}` : null;
		}
		if (head === "goto" || head === "cd") {
			const hit = VALID_PAGES.find((t) => t.startsWith(tail));
			return hit ? `${parts[0]} ${hit}` : null;
		}
		if (head === "sort") {
			const hit = ["code", "date"].find((t) => t.startsWith(tail));
			return hit ? `${parts[0]} ${hit}` : null;
		}
		if (head === "theme") {
			const hit = ["dark", "light"].find((t) => t.startsWith(tail));
			return hit ? `${parts[0]} ${hit}` : null;
		}
		return null;
	}

	// ==========================================
	// EVENT WIRING (delegation = works with dynamic DOM)
	// ==========================================
	const onKeyDown = (e: KeyboardEvent) => {
		if (!cliInputEl) return;
		if (e.key === "ArrowUp") {
			if (cliHistory.length === 0) return;
			e.preventDefault();
			cliHistoryIndex = Math.max(0, cliHistoryIndex - 1);
			cliInputEl.value = cliHistory[cliHistoryIndex] ?? "";
		} else if (e.key === "ArrowDown") {
			if (cliHistory.length === 0) return;
			e.preventDefault();
			cliHistoryIndex = Math.min(cliHistory.length, cliHistoryIndex + 1);
			cliInputEl.value = cliHistory[cliHistoryIndex] ?? "";
		} else if (e.key === "Tab") {
			const completed = autocompleteCliInput(cliInputEl.value);
			if (completed) {
				e.preventDefault();
				cliInputEl.value = completed;
			}
		}
	};
	cliInputEl?.addEventListener("keydown", onKeyDown);
	cleanups.push(() => cliInputEl?.removeEventListener("keydown", onKeyDown));

	const onInput = () => {
		if (!cliInputEl) return;
		window.clearTimeout(cliFilterTimer);
		const value = cliInputEl.value;
		cliFilterTimer = window.setTimeout(() => {
			applyLogFilter(getLiveFilterQuery(value), false);
		}, 60);
	};
	cliInputEl?.addEventListener("input", onInput);
	cleanups.push(() => cliInputEl?.removeEventListener("input", onInput));

	const onSubmit = (e: SubmitEvent) => {
		e.preventDefault();
		if (!cliInputEl) return;
		window.clearTimeout(cliFilterTimer);
		const submitted = cliInputEl.value;
		runCliCommand(submitted);
		cliInputEl.value = "";
		if (!/^(?:filter|grep)\b/i.test(submitted.trim())) {
			applyLogFilter("", false);
		}
	};
	cliFormEl?.addEventListener("submit", onSubmit);
	cleanups.push(() => cliFormEl?.removeEventListener("submit", onSubmit));

	// Delegated chips (survives rebuildQuickChips)
	const onChipClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
			".cli-chip-btn[data-cmd]",
		);
		if (!btn) return;
		runCliCommand(btn.dataset.cmd ?? "");
		cliInputEl?.focus();
	};
	cliQuickCmdsEl?.addEventListener("click", onChipClick);
	cleanups.push(() =>
		cliQuickCmdsEl?.removeEventListener("click", onChipClick),
	);

	// Delegated log entries (survives renderLogEntries)
	const onLogClick = (e: MouseEvent) => {
		const target = e.target as HTMLElement | null;
		const entry = target?.closest<HTMLElement>(".log-entry");
		if (!entry) return;
		const codeBtn = target?.closest<HTMLElement>("[data-open-code]");
		const code = codeBtn?.dataset.openCode ?? entry.dataset.code ?? "";
		if (code) selectLogEntry(code, true);
	};
	cliLogStreamEl?.addEventListener("click", onLogClick);
	cleanups.push(() =>
		cliLogStreamEl?.removeEventListener("click", onLogClick),
	);

	// ==========================================
	// BOOT
	// ==========================================
	updateCountChip(0);

	if (options.events?.length) {
		renderLogEntries(options.events);
	} else {
		appendCliLine("[BOOT]", `Loading logs from ${endpoint} ...`);
		loadAndRender(true);
	}

	return () => {
		cleanups.forEach((fn) => fn());
		window.clearTimeout(cliFilterTimer);
	};
}