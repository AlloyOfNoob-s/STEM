import { VALID_PAGES, isPageId } from "../types/navigation";

export interface ActivityCliOptions {
	onNavigate?: (page: string) => void;
}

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
	const eventLogEntries = Array.from(
		document.querySelectorAll<HTMLElement>("#event-log-stream .log-entry"),
	);
	const cliChipBtns = Array.from(
		document.querySelectorAll<HTMLButtonElement>(".cli-chip-btn"),
	);

	const cliBootTime = Date.now();
	const cliHistory: string[] = [];
	let cliHistoryIndex = -1;
	let cliFilterTimer: number | undefined;
	const cleanups: Array<() => void> = [];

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

	function getVisibleEntries(): HTMLElement[] {
		return eventLogEntries.filter((el) => !el.classList.contains("is-hidden"));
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
			const codes = eventLogEntries.map((el) => el.dataset.code).join(", ");
			appendCliLine(
				"[ERR]",
				`Log "${code}" not found. Available: ${codes}`,
				"error",
			);
			return;
		}

		match.classList.remove("is-hidden");
		updateCountChip(getVisibleEntries().length);

		eventLogEntries.forEach((el) => {
			el.classList.toggle("is-selected", el === match);
		});

		const entryCode = match.dataset.code ?? "ACT-01";
		const entryDate = match.dataset.date ?? "";
		const entryCategory = match.dataset.category ?? "";
		const entryTitle = match.dataset.title ?? "";
		const entryLocation = match.dataset.location ?? "";
		const entryDesc = match.dataset.desc ?? "";
		const entryImg = match.dataset.img ?? "";

		if (cliInspectorCodeEl) cliInspectorCodeEl.textContent = entryCode;
		if (cliInspectorImgEl && entryImg) {
			cliInspectorImgEl.src = entryImg;
			cliInspectorImgEl.alt = entryTitle;
		}
		if (cliInspectorDumpEl) {
			cliInspectorDumpEl.textContent = [
				`ID       : ${entryCode}`,
				`DATE     : ${entryDate}`,
				`SCOPE    : ${entryCategory}`,
				`TITLE    : ${entryTitle}`,
				`LOCATION : ${entryLocation}`,
				`SUMMARY  : ${entryDesc}`,
			].join("\n");
		}

		if (logCommand) {
			appendCliLine(
				"[LOG]",
				`${entryCode} (${entryDate}) :: ${entryTitle} @ ${entryLocation}`,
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
		const code = pool[nextIdx]?.dataset.code ?? "ACT-01";
		selectLogEntry(code, true);
	}

	function applyLogFilter(keyword: string, announce = false): void {
		const q = keyword.trim().toLowerCase();
		let count = 0;

		eventLogEntries.forEach((el) => {
			const haystack = [
				el.dataset.code,
				el.dataset.category,
				el.dataset.title,
				el.dataset.location,
				el.dataset.desc,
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
			selectLogEntry(firstVisible.dataset.code ?? "ACT-01", false);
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
				return (a.dataset.date ?? "").localeCompare(b.dataset.date ?? "");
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
					"help | ls | open <code> | next | prev | filter <q|all> | sort <code|date> | goto <home|event|item> | theme [dark|light] | whoami | uname | date | uptime | history | clear",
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
					appendCliLine("[ERR]", "Usage: open ACT-01", "error");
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

	cliChipBtns.forEach((btn) => {
		const onClick = () => {
			runCliCommand(btn.dataset.cmd ?? "");
			cliInputEl?.focus();
		};
		btn.addEventListener("click", onClick);
		cleanups.push(() => btn.removeEventListener("click", onClick));
	});

	eventLogEntries.forEach((entry) => {
		const onClick = (e: MouseEvent) => {
			const target = e.target as HTMLElement | null;
			const codeBtn = target?.closest<HTMLElement>("[data-open-code]");
			const code =
				codeBtn?.dataset.openCode ?? entry.dataset.code ?? "ACT-01";
			selectLogEntry(code, true);
		};
		entry.addEventListener("click", onClick);
		cleanups.push(() => entry.removeEventListener("click", onClick));
	});

	selectLogEntry("ACT-01", false);

	return () => {
		cleanups.forEach((fn) => fn());
		window.clearTimeout(cliFilterTimer);
	};
}