// ============================================================================
// FANCY AHH LOGOOOOOO
// ============================================================================

function initLogoStatic(overlayEl: HTMLElement | null) {
	if (!overlayEl) return;

	const width = 160;
	const height = 96;
	const frameCount = 4;
	const frames: string[] = [];

	for (let f = 0; f < frameCount; f++) {
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const imgData = ctx.createImageData(width, height);
		const data = imgData.data;

		for (let y = 0; y < height; y++) {
			const isScanGap = y % 3 === 0;
			const lineBoost = Math.random() > 0.92 ? 65 : 0;

			for (let x = 0; x < width; x++) {
				const idx = (y * width + x) * 4;
				const r = Math.random();
				const base = isScanGap
					? 25
					: r > 0.74
						? 225
						: r > 0.42
							? 125
							: 30;
				const val = Math.min(255, base + lineBoost);

				data[idx] = val;
				data[idx + 1] = Math.min(255, val + 12);
				data[idx + 2] = Math.min(255, val + 24);
				data[idx + 3] = isScanGap ? 140 : r > 0.48 ? 135 : 30;
			}
		}

		ctx.putImageData(imgData, 0, 0);
		frames.push(`url("${canvas.toDataURL("image/png")}")`);
	}

	let idx = 0;
	overlayEl.style.backgroundImage = frames[0] ?? "";
	overlayEl.style.backgroundRepeat = "repeat";
	overlayEl.style.backgroundSize = `${width}px ${height}px`;

	window.setInterval(() => {
		idx = (idx + 1) % frames.length;
		overlayEl.style.backgroundImage = frames[idx] ?? "";
		const bgX = (idx * 37) % width;
		const bgY = (idx * 6) % height;
		overlayEl.style.backgroundPosition = `${bgX}px ${bgY}px`;
	}, 90);
}

initLogoStatic(document.getElementById("logo-static-overlay"));

// ============================================================================
// SECTION CHANGING BUTTON 🧈
// ============================================================================

const validPages = [
	"home",
	"event",
	"item",
	"software",
	"contact",
	"customize",
] as const;

type PageId = (typeof validPages)[number];

const pageGridCoords: Record<PageId, { row: number; col: number }> = {
	home: { row: 0, col: 0 },
	event: { row: 0, col: 1 },
	item: { row: 0, col: 2 },
	software: { row: 1, col: 0 },
	contact: { row: 1, col: 1 },
	customize: { row: 1, col: 2 },
};

const mapNodeBtns = Array.from(
	document.querySelectorAll<HTMLButtonElement>(".map-node[data-target]"),
);

let current_page: PageId = "home";
let navAnimationId = 0;

function getExactScrollTarget(
	container: HTMLElement,
	target: HTMLElement,
	axis: "top" | "left",
): number {
	const cRect = container.getBoundingClientRect();
	const tRect = target.getBoundingClientRect();
	if (axis === "top") {
		return Math.round(tRect.top - cRect.top + container.scrollTop);
	}
	return Math.round(tRect.left - cRect.left + container.scrollLeft);
}

function getDistanceDurationMs(
	distancePx: number,
	pxPerMs = 1.8,
	minMs = 280,
	maxMs = 1200,
): number {
	const rawMs = Math.abs(distancePx) / pxPerMs;
	return Math.max(minMs, Math.min(maxMs, rawMs));
}

function easeOutQuint(t: number): number {
	return 1 - Math.pow(1 - t, 5);
}

function animateScrollAxis(
	container: HTMLElement,
	axis: "top" | "left",
	getTarget: () => number,
	runId: number,
	pxPerMs = 1.8,
): Promise<void> {
	return new Promise((resolve) => {
		const prop = axis === "top" ? "scrollTop" : "scrollLeft";
		const startValue = container[prop];
		const targetValue = getTarget();
		const delta = targetValue - startValue;

		if (Math.abs(delta) < 1) {
			container[prop] = targetValue;
			container.style.setProperty("--motion-blur", "0px");
			resolve();
			return;
		}

		const durationMs = getDistanceDurationMs(delta, pxPerMs);
		const startTime = performance.now();
		let prevPos = startValue;
		let prevTime = startTime;

		function step(now: number) {
			if (runId !== navAnimationId) {
				container.style.setProperty("--motion-blur", "0px");
				resolve();
				return;
			}

			const elapsed = now - startTime;
			const t = Math.min(1, elapsed / durationMs);
			const nextPos = startValue + delta * easeOutQuint(t);
			container[prop] = nextPos;

			const dt = Math.max(now - prevTime, 8);
			const pxPerMsActual = Math.abs(nextPos - prevPos) / dt;
			const blurPx = Math.min(1.6, pxPerMsActual * 1.0);
			container.style.setProperty(
				"--motion-blur",
				`${blurPx.toFixed(2)}px`,
			);

			prevPos = nextPos;
			prevTime = now;

			if (t < 1) {
				requestAnimationFrame(step);
			} else {
				container[prop] = Math.round(getTarget());
				container.style.setProperty("--motion-blur", "0px");
				resolve();
			}
		}

		requestAnimationFrame(step);
	});
}

async function change_view(
	target: PageId,
	behavior: ScrollBehavior = "smooth",
) {
	const container_obj = document.getElementById("main");
	const section_obj = document.getElementById(target);
	if (!container_obj || !section_obj) return;

	const runId = ++navAnimationId;

	if (behavior === "instant" || behavior === "auto") {
		container_obj.scrollTop = getExactScrollTarget(
			container_obj,
			section_obj,
			"top",
		);
		container_obj.scrollLeft = getExactScrollTarget(
			container_obj,
			section_obj,
			"left",
		);
		return;
	}

	await animateScrollAxis(
		container_obj,
		"top",
		() => getExactScrollTarget(container_obj, section_obj, "top"),
		runId,
		1.8,
	);
	if (runId !== navAnimationId) return;

	await animateScrollAxis(
		container_obj,
		"left",
		() => getExactScrollTarget(container_obj, section_obj, "left"),
		runId,
		1.8,
	);
}

function change_page(start_page: string, end_page: string) {
	if (!validPages.includes(end_page as PageId)) return;
	const next = end_page as PageId;

	document.getElementById(start_page + "-btn")?.classList.remove("pressed");
	document.getElementById(next + "-btn")?.classList.add("pressed");
	void change_view(next, "smooth");
	current_page = next;
}

mapNodeBtns.forEach((btn) => {
	btn.addEventListener("mousedown", () => {
		const target = btn.dataset.target;
		if (target) {
			change_page(current_page, target);
		}
	});
});

window.addEventListener(
	"resize",
	() => {
		void change_view(current_page, "instant");
	},
	{ passive: true },
);

// ============================================================================
// RENDA RETRACTING ⤴️
// ============================================================================

const contentEl = document.querySelector<HTMLElement>(".content-container");
const spacerEl = document.querySelector<HTMLElement>(".layout-spacer");

const minSpacerVh = 20;
const maxSpacerVh = 50;

const glideEase = 0.28;
const maxSpacerStepPx = 22;

let currentSpacerPx: number | null = null;
let lastAppliedHeightStr = "";
let cachedViewportHeight = window.innerHeight;
let spacerRafId: number | null = null;

function clamp01(value: number): number {
	return Math.max(0, Math.min(1, value));
}

function lerp(start: number, end: number, t: number): number {
	return start + (end - start) * t;
}

function getTargetSpacerPx(): number {
	if (!contentEl) return (minSpacerVh / 100) * cachedViewportHeight;

	const maxScroll = Math.max(
		contentEl.scrollHeight - contentEl.clientHeight,
		1,
	);
	const rawProgress = clamp01(contentEl.scrollTop / maxScroll);

	let easedProgress = 0;
	if (rawProgress <= 0.2) {
		easedProgress = 0;
	} else if (rawProgress >= 0.9) {
		easedProgress = 1;
	} else {
		const t = (rawProgress - 0.2) / (0.9 - 0.2);
		easedProgress = 1 - Math.pow(1 - t, 2.2);
	}

	const targetVh = lerp(minSpacerVh, maxSpacerVh, easedProgress);
	return (targetVh / 100) * cachedViewportHeight;
}

function applySpacerHeight(px: number) {
	if (!spacerEl) return;
	const nextStr = `${px.toFixed(1)}px`;
	if (nextStr !== lastAppliedHeightStr) {
		spacerEl.style.height = nextStr;
		lastAppliedHeightStr = nextStr;
	}
}

function runSpacerStep() {
	spacerRafId = null;
	if (!spacerEl) return;

	const targetPx = getTargetSpacerPx();

	if (currentSpacerPx === null) {
		currentSpacerPx = targetPx;
		applySpacerHeight(currentSpacerPx);
		return;
	}

	const diff = targetPx - currentSpacerPx;
	if (Math.abs(diff) < 0.1) {
		currentSpacerPx = targetPx;
		applySpacerHeight(currentSpacerPx);
		return;
	}

	const proximityRatio = Math.min(Math.abs(diff) / 80, 1);
	const dynamicEase = glideEase * (0.45 + 0.55 * proximityRatio);
	const desiredStep = diff * dynamicEase;
	const cappedStep = Math.max(
		-maxSpacerStepPx,
		Math.min(maxSpacerStepPx, desiredStep),
	);

	currentSpacerPx += cappedStep;
	applySpacerHeight(currentSpacerPx);

	scheduleSpacerGlide();
}

function scheduleSpacerGlide() {
	if (spacerRafId === null) {
		spacerRafId = requestAnimationFrame(runSpacerStep);
	}
}

contentEl?.addEventListener("scroll", scheduleSpacerGlide, { passive: true });
window.addEventListener(
	"resize",
	() => {
		cachedViewportHeight = window.innerHeight;
		scheduleSpacerGlide();
	},
	{ passive: true },
);

scheduleSpacerGlide();

// ============================================================================
// FANCY AHH LOGIN MENU FUNCTIONALITY 🧈
// ============================================================================

const morphEl = document.getElementById("login-morph");
const toggleBtn = document.getElementById("login-toggle-btn");
const closeBtn = document.getElementById("login-close-btn");
const loginForm = document.getElementById(
	"login-form",
) as HTMLFormElement | null;
const feedbackEl = document.getElementById("login-feedback");
const modeSwitch = document.getElementById(
	"auth-mode-switch",
) as HTMLInputElement | null;
const modeTitle = document.getElementById("auth-mode-title");
const submitBtn = document.getElementById(
	"auth-submit-btn",
) as HTMLButtonElement | null;
const rememberBtn = document.getElementById("remember-me");
const usernameInput = loginForm?.querySelector<HTMLInputElement>(
	'input[name="username"]',
);

let isRegisterMode = false;
let surgeTimer: number | undefined;

function setLoginOpen(open: boolean) {
	if (!morphEl) return;
	morphEl.classList.toggle("is-open", open);
	if (open) {
		morphEl.querySelector<HTMLInputElement>("input")?.focus();
	}
}

function triggerModeSurge() {
	if (!loginForm) return;
	loginForm.classList.remove("is-mode-surge");
	void loginForm.offsetWidth;
	loginForm.classList.add("is-mode-surge");
	window.clearTimeout(surgeTimer);
	surgeTimer = window.setTimeout(() => {
		loginForm.classList.remove("is-mode-surge");
	}, 750);
}

function setAuthMode(register: boolean, animate = true) {
	isRegisterMode = register;
	loginForm?.classList.toggle("is-register", register);

	if (modeSwitch && modeSwitch.checked !== register) {
		modeSwitch.checked = register;
	}
	if (modeTitle) {
		modeTitle.textContent = register
			? "AUTH://MEMBER_REGISTER"
			: "AUTH://MEMBER_LOGIN";
	}
	if (submitBtn) {
		submitBtn.textContent = register ? "Tạo tài khoản" : "Đăng nhập";
	}

	rememberBtn?.classList.toggle("is-hidden", register);
	usernameInput?.classList.toggle("is-hidden", !register);

	if (usernameInput) {
		usernameInput.required = register;
		if (register) {
			usernameInput.focus();
		} else {
			usernameInput.value = "";
		}
	}

	if (feedbackEl) {
		feedbackEl.textContent = register
			? "> Chế độ đăng ký: nhập email, username và mật khẩu."
			: "";
	}

	if (animate) {
		triggerModeSurge();
	}
}

toggleBtn?.addEventListener("click", () => {
	const isOpen = morphEl?.classList.contains("is-open") ?? false;
	setLoginOpen(!isOpen);
});

closeBtn?.addEventListener("click", () => setLoginOpen(false));

document.addEventListener("keydown", (e) => {
	if (e.key === "Escape") setLoginOpen(false);
});

document.addEventListener("click", (e) => {
	if (!morphEl?.classList.contains("is-open")) return;
	if (!morphEl.contains(e.target as Node)) {
		setLoginOpen(false);
	}
});

modeSwitch?.addEventListener("change", () => {
	setAuthMode(Boolean(modeSwitch.checked), true);
});

loginForm?.addEventListener("submit", async (e) => {
	e.preventDefault();
	if (!loginForm) return;

	const formData = new FormData(loginForm);
	const email = String(formData.get("email") || "").trim();
	const username = String(formData.get("username") || "").trim();
	const password = String(formData.get("password") || "");

	if (isRegisterMode) {
		if (!email || !username || !password) {
			if (feedbackEl) {
				feedbackEl.textContent =
					"> Nhập đủ email, username và mật khẩu.";
			}
			return;
		}
		if (feedbackEl) {
			feedbackEl.textContent = `> Ready to register @${username} (${email})`;
		}
		return;
	}

	if (feedbackEl) {
		feedbackEl.textContent = `> Ready to login ${email}`;
	}
});

setAuthMode(Boolean(modeSwitch?.checked), false);

// ============================================================================
// LAYOUT TAB NAVIGATION 🗂️
// ============================================================================

const layoutNavEl = document.querySelector<HTMLElement>(".layout-nav");
const layoutItems = Array.from(
	layoutNavEl?.querySelectorAll<HTMLElement>(".layout-item") ?? [],
);

const contentTargets: HTMLElement[] = (() => {
	if (!contentEl) return [];

	const explicitTargets = layoutItems
		.map((item) => {
			const targetId = item.dataset.target;
			return targetId ? document.getElementById(targetId) : null;
		})
		.filter((el): el is HTMLElement => el instanceof HTMLElement);

	if (
		explicitTargets.length === layoutItems.length &&
		explicitTargets.length > 0
	) {
		return explicitTargets;
	}

	const fallbackSections = Array.from(
		contentEl.querySelectorAll<HTMLElement>(
			".banner-container, .recent-events-box",
		),
	);
	return layoutItems
		.map(
			(_, idx) =>
				fallbackSections[idx] ??
				fallbackSections[fallbackSections.length - 1],
		)
		.filter((el): el is HTMLElement => Boolean(el));
})();

let activeLayoutIndex = Math.max(
	0,
	layoutItems.findIndex((item) => item.classList.contains("is-active")),
);
let isManualTabScroll = false;
let manualScrollTimer: number | undefined;
let syncLayoutRafId: number | null = null;

function setActiveLayoutTab(index: number) {
	if (index < 0 || index >= layoutItems.length) return;
	if (
		index === activeLayoutIndex &&
		layoutItems[index]?.classList.contains("is-active")
	) {
		return;
	}

	activeLayoutIndex = index;
	layoutItems.forEach((item, idx) => {
		const isSelected = idx === index;
		item.classList.toggle("is-active", isSelected);
		item.setAttribute("aria-current", isSelected ? "true" : "false");
	});
}

function getScrollTopForTarget(targetEl: HTMLElement): number {
	if (!contentEl) return 0;
	const containerRect = contentEl.getBoundingClientRect();
	const targetRect = targetEl.getBoundingClientRect();
	return targetRect.top - containerRect.top + contentEl.scrollTop;
}

function scrollToLayoutTab(index: number, behavior: ScrollBehavior = "smooth") {
	const targetEl = contentTargets[index];
	if (!contentEl || !targetEl) return;

	setActiveLayoutTab(index);
	isManualTabScroll = true;
	window.clearTimeout(manualScrollTimer);

	const maxScroll = Math.max(
		0,
		contentEl.scrollHeight - contentEl.clientHeight,
	);
	const desiredTop = Math.max(
		0,
		Math.min(maxScroll, getScrollTopForTarget(targetEl)),
	);

	contentEl.scrollTo({
		top: desiredTop,
		behavior,
	});

	manualScrollTimer = window.setTimeout(() => {
		isManualTabScroll = false;
		scheduleLayoutSync();
	}, 450);
}

function syncActiveTabFromScroll() {
	syncLayoutRafId = null;
	if (!contentEl || isManualTabScroll || contentTargets.length === 0) return;

	const maxScroll = Math.max(
		0,
		contentEl.scrollHeight - contentEl.clientHeight,
	);
	if (maxScroll > 0 && contentEl.scrollTop >= maxScroll - 8) {
		setActiveLayoutTab(contentTargets.length - 1);
		return;
	}

	const anchorTop = contentEl.getBoundingClientRect().top + 48;
	let bestIndex = 0;

	contentTargets.forEach((el, idx) => {
		if (el.getBoundingClientRect().top <= anchorTop) {
			bestIndex = idx;
		}
	});

	setActiveLayoutTab(bestIndex);
}

function scheduleLayoutSync() {
	if (syncLayoutRafId === null) {
		syncLayoutRafId = requestAnimationFrame(syncActiveTabFromScroll);
	}
}

layoutItems.forEach((item, idx) => {
	item.addEventListener("click", () => {
		scrollToLayoutTab(idx, "smooth");
	});
});

contentEl?.addEventListener("scroll", scheduleLayoutSync, { passive: true });
setActiveLayoutTab(activeLayoutIndex);

// ============================================================================
// ACTIVITY CLI
// ============================================================================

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

const cliCommandList = [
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
];

function appendCliLine(
	prefix: string,
	message: string,
	variant: "system" | "cmd" | "error" = "system",
) {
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

function updateCountChip(count: number) {
	if (eventCountChipEl) {
		eventCountChipEl.textContent = `● ${String(count).padStart(2, "0")} ACTIVITIES`;
	}
}

function selectLogEntry(code: string, logCommand = false) {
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

function stepSelection(delta: number) {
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

function applyLogFilter(keyword: string, announce = false) {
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

function sortLogEntries(mode: string) {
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

function runCliCommand(rawCmd: string) {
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
			if (!validPages.includes(target as PageId)) {
				appendCliLine(
					"[ERR]",
					`Usage: goto <${validPages.join("|")}>`,
					"error",
				);
				return;
			}
			change_page(current_page, target);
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
			appendCliLine("[SYS]", "STEM-OS 6.12.0-thth x86_64 TypeScript/CLI");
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
				cliHistory.map((item, idx) => `${idx + 1}: ${item}`).join("  "),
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
		const match = cliCommandList.find((c) => c.startsWith(head));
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
		const hit = validPages.find((t) => t.startsWith(tail));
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

let cliFilterTimer: number | undefined;

function getLiveFilterQuery(rawValue: string): string {
	const trimmed = rawValue.trimStart();
	if (!trimmed) return "";

	const match = trimmed.match(/^(?:filter|grep)\s+(.*)$/i);
	if (match) {
		return (match[1] ?? "").trim();
	}

	const firstToken = trimmed.split(/\s+/)[0]?.toLowerCase() ?? "";
	const standaloneCmds = [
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
	];
	if (standaloneCmds.includes(firstToken)) {
		return "";
	}

	return trimmed;
}

cliInputEl?.addEventListener("keydown", (e) => {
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
});

cliInputEl?.addEventListener("input", () => {
	if (!cliInputEl) return;
	window.clearTimeout(cliFilterTimer);
	const value = cliInputEl.value;
	cliFilterTimer = window.setTimeout(() => {
		applyLogFilter(getLiveFilterQuery(value), false);
	}, 60);
});

cliFormEl?.addEventListener("submit", (e) => {
	e.preventDefault();
	if (!cliInputEl) return;
	window.clearTimeout(cliFilterTimer);
	const submitted = cliInputEl.value;
	runCliCommand(submitted);
	cliInputEl.value = "";
	if (!/^(?:filter|grep)\b/i.test(submitted.trim())) {
		applyLogFilter("", false);
	}
});

cliChipBtns.forEach((btn) => {
	btn.addEventListener("click", () => {
		runCliCommand(btn.dataset.cmd ?? "");
		cliInputEl?.focus();
	});
});

eventLogEntries.forEach((entry) => {
	entry.addEventListener("click", (e) => {
		const target = e.target as HTMLElement | null;
		const codeBtn = target?.closest<HTMLElement>("[data-open-code]");
		const code =
			codeBtn?.dataset.openCode ?? entry.dataset.code ?? "ACT-01";
		selectLogEntry(code, true);
	});
});

selectLogEntry("ACT-01", false);

// ============================================================================
// CRT BARREL WARP + ARROW-ONLY DIAL + RUSTIC POWER BUTTON (#item)
// ============================================================================

interface TvItem {
	code: string;
	ver: string;
	cat: string;
	title: string;
	desc: string;
	specs: string[];
	img: string;
}

const tvItems: TvItem[] = [
	{
		code: "HW-01",
		ver: "v2.1",
		cat: "ROBOTICS",
		title: "Robot Dò Line PID V2.1",
		desc: "Khung cắt laser gọn nhẹ, điều khiển PID ổn định cho đường chạy tốc độ cao.",
		specs: ["MCU: STM32", "SENS: 8x IR Array", "CHASSIS: Acrylic 3mm"],
		img: "https://placehold.co/640x360/081548/a4c8ff?text=LINE+FOLLOWER+V2.1",
	},
	{
		code: "HW-02",
		ver: "v1.4",
		cat: "IOT",
		title: "Trạm Cảm Biến Nhiệt - Ẩm - Ánh Sáng",
		desc: "Đo môi trường lớp học và vườn thực nghiệm, gửi dữ liệu trực quan theo thời gian thực.",
		specs: ["MCU: ESP32", "SENS: DHT22 + BH1750", "LINK: Wi-Fi / MQTT"],
		img: "https://placehold.co/640x360/081548/a4c8ff?text=SMART+ENV+NODE",
	},
	{
		code: "HW-03",
		ver: "v1.2",
		cat: "ENERGY",
		title: "Đèn Bàn Tích Hợp Pin & Sạc Solar",
		desc: "Sạc năng lượng mặt trời kết hợp mạch bảo vệ pin và điều chỉnh độ sáng PWM nhiều mức.",
		specs: ["PWR: 5V Solar + Li-ion", "CTRL: PWM Dimmer", "SAFE: BMS Cut-off"],
		img: "https://placehold.co/640x360/081548/a4c8ff?text=SOLAR+DESK+LAMP",
	},
];

const tvScreenEl = document.getElementById("item-tv-screen");
const tvLedEl = document.getElementById("item-tv-led");
const tvOsdCh = document.getElementById("tv-osd-ch");
const tvOsdCat = document.getElementById("tv-osd-cat");
const tvImgEl = document.getElementById(
	"tv-featured-img",
) as HTMLImageElement | null;
const tvTitleEl = document.getElementById("tv-featured-title");
const tvDescEl = document.getElementById("tv-featured-desc");
const tvSpecsEl = document.getElementById("tv-featured-specs");
const tvCatalogEl = document.getElementById("tv-catalog-list");
const tvQuickIndexEl = document.getElementById("tv-quick-index");
const tvCountChip = document.getElementById("item-count-chip");

const tuningDialEl = document.getElementById(
	"item-tuning-dial",
) as HTMLButtonElement | null;
// Rotate only the inner arrow/cap so the knob title stays still
const dialArrowEl =
	tuningDialEl?.querySelector<HTMLElement>(
		".tv-dial-cap, .tv-dial-notch, .dial-arrow, [data-dial-arrow]",
	) ?? tuningDialEl;
const dialReadoutEl = document.getElementById("item-dial-readout");

const DIAL_START_DEG = -110;
const DIAL_SWEEP_DEG = 220;

// Barrel curvature strength (0.08..0.22 gives that bowed CRT glass look)
const CRT_BARREL_K = 0.14;
const CRT_WARP_SCALE = 26;

let visibleTvItems: TvItem[] = [...tvItems];
let activeTvCode = tvItems[0]?.code ?? "HW-01";
let dialCurrentDeg = DIAL_START_DEG;
let lastPointerAngle: number | null = null;
let isDialDragging = false;
let crtWarpPulseTimer: number | undefined;

function ensureCrtBarrelFilter(): {
	filterId: string;
	dispEl: SVGFEDisplacementMapElement | null;
} {
	const filterId = "crt-barrel-warp-filter";
	let svg = document.getElementById(
		"crt-barrel-warp-svg",
	) as SVGSVGElement | null;

	if (!svg) {
		svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.id = "crt-barrel-warp-svg";
		svg.setAttribute("aria-hidden", "true");
		svg.style.position = "fixed";
		svg.style.width = "0";
		svg.style.height = "0";
		svg.style.pointerEvents = "none";
		svg.style.overflow = "hidden";

		const defs = document.createElementNS(
			"http://www.w3.org/2000/svg",
			"defs",
		);
		const filter = document.createElementNS(
			"http://www.w3.org/2000/svg",
			"filter",
		);
		filter.id = filterId;
		filter.setAttribute("x", "-10%");
		filter.setAttribute("y", "-10%");
		filter.setAttribute("width", "120%");
		filter.setAttribute("height", "120%");
		filter.setAttribute("color-interpolation-filters", "sRGB");

		const feImage = document.createElementNS(
			"http://www.w3.org/2000/svg",
			"feImage",
		);
		feImage.id = "crt-barrel-map-img";
		feImage.setAttribute("result", "warpMap");
		feImage.setAttribute("preserveAspectRatio", "none");

		const feDisplacement = document.createElementNS(
			"http://www.w3.org/2000/svg",
			"feDisplacementMap",
		);
		feDisplacement.id = "crt-barrel-disp";
		feDisplacement.setAttribute("in", "SourceGraphic");
		feDisplacement.setAttribute("in2", "warpMap");
		feDisplacement.setAttribute("xChannelSelector", "R");
		feDisplacement.setAttribute("yChannelSelector", "G");
		feDisplacement.setAttribute("scale", String(CRT_WARP_SCALE));

		filter.append(feImage, feDisplacement);
		defs.appendChild(filter);
		svg.appendChild(defs);
		document.body.appendChild(svg);
	}

	const feImage = document.getElementById(
		"crt-barrel-map-img",
	) as SVGFEImageElement | null;
	const dispEl = document.getElementById(
		"crt-barrel-disp",
	) as SVGFEDisplacementMapElement | null;

	if (feImage && !feImage.getAttribute("href")) {
		const size = 128;
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext("2d");
		if (ctx) {
			const imgData = ctx.createImageData(size, size);
			const data = imgData.data;

			for (let y = 0; y < size; y++) {
				const ny = (y / (size - 1)) * 2 - 1;
				for (let x = 0; x < size; x++) {
					const nx = (x / (size - 1)) * 2 - 1;
					const r2 = nx * nx + ny * ny;
					const dx = -nx * r2 * CRT_BARREL_K;
					const dy = -ny * r2 * CRT_BARREL_K;

					const r = Math.max(
						0,
						Math.min(255, Math.round(128 + dx * 127)),
					);
					const g = Math.max(
						0,
						Math.min(255, Math.round(128 + dy * 127)),
					);
					const idx = (y * size + x) * 4;
					data[idx] = r;
					data[idx + 1] = g;
					data[idx + 2] = 128;
					data[idx + 3] = 255;
				}
			}
			ctx.putImageData(imgData, 0, 0);
			feImage.setAttribute("href", canvas.toDataURL("image/png"));
		}
	}

	return { filterId, dispEl };
}

function applyCrtWarp(pulse = false) {
	if (!tvScreenEl) return;
	const { filterId, dispEl } = ensureCrtBarrelFilter();
	tvScreenEl.classList.add("is-crt-warped");
	tvScreenEl.style.filter = `url(#${filterId})`;

	if (pulse && dispEl) {
		dispEl.setAttribute("scale", String(CRT_WARP_SCALE + 10));
		window.clearTimeout(crtWarpPulseTimer);
		crtWarpPulseTimer = window.setTimeout(() => {
			dispEl.setAttribute("scale", String(CRT_WARP_SCALE));
		}, 180);
	}
}

function getDialStepDeg(total: number): number {
	if (total <= 1) return 0;
	return DIAL_SWEEP_DEG / (total - 1);
}

function setDialAngle(deg: number, smoothSnap: boolean) {
	if (!dialArrowEl) return;
	dialCurrentDeg = deg;
	dialArrowEl.classList.toggle("is-snapping", smoothSnap);
	dialArrowEl.style.setProperty("--dial-angle", `${deg.toFixed(1)}deg`);
	tuningDialEl?.classList.remove("is-snapping");
}

function getPointerDeg(clientX: number, clientY: number): number {
	if (!tuningDialEl) return 0;
	const rect = tuningDialEl.getBoundingClientRect();
	const cx = rect.left + rect.width / 2;
	const cy = rect.top + rect.height / 2;
	return (Math.atan2(clientX - cx, -(clientY - cy)) * 180) / Math.PI;
}

function getNearestDetentFromAngle(
	deg: number,
	total: number,
): { index: number; snappedDeg: number } {
	if (total <= 1) {
		return { index: 0, snappedDeg: dialCurrentDeg };
	}
	const step = getDialStepDeg(total);
	const rawSteps = Math.round((deg - DIAL_START_DEG) / step);
	const snappedDeg = DIAL_START_DEG + rawSteps * step;
	const index = ((rawSteps % total) + total) % total;
	return { index, snappedDeg };
}

function syncDialReadout(code: string) {
	const total = visibleTvItems.length;
	if (!tuningDialEl || total === 0) return;
	const idx = Math.max(
		0,
		visibleTvItems.findIndex((it) => it.code === code),
	);
	tuningDialEl.setAttribute("aria-valuemax", String(total));
	tuningDialEl.setAttribute("aria-valuenow", String(idx + 1));
	if (dialReadoutEl) {
		dialReadoutEl.textContent = `CH-${String(idx + 1).padStart(2, "0")}`;
	}
}

function renderTvCatalog(list: TvItem[]) {
	if (tvCountChip) {
		tvCountChip.textContent = `● ${String(list.length).padStart(2, "0")} / ${String(tvItems.length).padStart(2, "0")} ITEMS`;
	}
	if (tvCatalogEl) {
		tvCatalogEl.innerHTML = list
			.map(
				(it) => `
				<button type="button" class="tv-catalog-row ${it.code === activeTvCode ? "is-active" : ""}" data-code="${it.code}">
					<span>${it.code} • ${it.title}</span>
					<span>${it.ver}</span>
				</button>
			`,
			)
			.join("");
	}
	if (tvQuickIndexEl) {
		tvQuickIndexEl.innerHTML = list
			.slice(0, 8)
			.map(
				(it) => `
				<button type="button" class="tv-ch-btn ${it.code === activeTvCode ? "is-active" : ""}" data-code="${it.code}">
					${it.code}
				</button>
			`,
			)
			.join("");
	}
}

function tuneTvToCode(code: string, pulseWarp = false) {
	const target =
		tvItems.find(
			(it) => it.code.toUpperCase() === code.trim().toUpperCase(),
		) ?? tvItems[0];
	if (!target) return;

	if (!visibleTvItems.some((it) => it.code === target.code)) {
		visibleTvItems = [...tvItems];
	}

	activeTvCode = target.code;
	const globalIdx = tvItems.findIndex((it) => it.code === target.code);
	const chNum = String(Math.max(1, globalIdx + 1)).padStart(2, "0");

	if (tvOsdCh) tvOsdCh.textContent = `▶ CH-${chNum} • ${target.code} [${target.ver}]`;
	if (tvOsdCat) tvOsdCat.textContent = target.cat;
	if (tvImgEl) {
		tvImgEl.src = target.img;
		tvImgEl.alt = target.title;
	}
	if (tvTitleEl) tvTitleEl.textContent = target.title;
	if (tvDescEl) tvDescEl.textContent = target.desc;
	if (tvSpecsEl) {
		tvSpecsEl.innerHTML = target.specs.map((s) => `<span>${s}</span>`).join("");
	}

	renderTvCatalog(visibleTvItems);
	syncDialReadout(target.code);
	applyCrtWarp(pulseWarp);
}

function stepTvChannel(delta: number) {
	const total = visibleTvItems.length;
	if (total === 0) return;
	const currentIdx = visibleTvItems.findIndex((it) => it.code === activeTvCode);
	const base = currentIdx === -1 ? 0 : currentIdx;
	const nextIdx = (base + delta + total) % total;
	const chosen = visibleTvItems[nextIdx];
	if (!chosen) return;

	const step = getDialStepDeg(total);
	const dir = delta >= 0 ? 1 : -1;
	setDialAngle(dialCurrentDeg + dir * step * Math.abs(delta), true);
	tuneTvToCode(chosen.code, true);
}

document.getElementById("item")?.addEventListener("click", (e) => {
	const codeBtn = (e.target as HTMLElement | null)?.closest<HTMLElement>(
		"[data-code]",
	);
	if (codeBtn?.dataset.code) {
		tuneTvToCode(codeBtn.dataset.code, true);
	}
});

document
	.getElementById("item-ch-prev")
	?.addEventListener("click", () => stepTvChannel(-1));
document
	.getElementById("item-ch-next")
	?.addEventListener("click", () => stepTvChannel(1));

tuningDialEl?.addEventListener("pointerdown", (e) => {
	if (visibleTvItems.length === 0) return;
	e.preventDefault();
	isDialDragging = true;
	lastPointerAngle = getPointerDeg(e.clientX, e.clientY);
	tuningDialEl.setPointerCapture(e.pointerId);
	tuningDialEl.classList.add("is-dragging");
	dialArrowEl?.classList.remove("is-snapping");
});

tuningDialEl?.addEventListener("pointermove", (e) => {
	if (
		!isDialDragging ||
		lastPointerAngle === null ||
		visibleTvItems.length === 0
	) {
		return;
	}
	const currentPointer = getPointerDeg(e.clientX, e.clientY);
	let deltaDeg = currentPointer - lastPointerAngle;
	if (deltaDeg > 180) deltaDeg -= 360;
	if (deltaDeg < -180) deltaDeg += 360;
	lastPointerAngle = currentPointer;

	// Free smooth movement while dragging; only snap on release
	setDialAngle(dialCurrentDeg + deltaDeg, false);

	const { index } = getNearestDetentFromAngle(
		dialCurrentDeg,
		visibleTvItems.length,
	);
	const chosen = visibleTvItems[index];
	if (chosen && chosen.code !== activeTvCode) {
		tuneTvToCode(chosen.code, false);
	}
});

function finishDialDrag(e: PointerEvent) {
	if (!isDialDragging) return;
	isDialDragging = false;
	lastPointerAngle = null;
	tuningDialEl?.classList.remove("is-dragging");
	if (tuningDialEl?.hasPointerCapture(e.pointerId)) {
		tuningDialEl.releasePointerCapture(e.pointerId);
	}

	if (visibleTvItems.length > 0) {
		const { index, snappedDeg } = getNearestDetentFromAngle(
			dialCurrentDeg,
			visibleTvItems.length,
		);
		setDialAngle(snappedDeg, true);
		const chosen = visibleTvItems[index];
		if (chosen) {
			tuneTvToCode(chosen.code, true);
		}
	}
}

tuningDialEl?.addEventListener("pointerup", finishDialDrag);
tuningDialEl?.addEventListener("pointercancel", finishDialDrag);

tuningDialEl?.addEventListener(
	"wheel",
	(e) => {
		e.preventDefault();
		stepTvChannel(e.deltaY > 0 ? 1 : -1);
	},
	{ passive: false },
);

tuningDialEl?.addEventListener("keydown", (e) => {
	if (e.key === "ArrowRight" || e.key === "ArrowUp") {
		e.preventDefault();
		stepTvChannel(1);
	} else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
		e.preventDefault();
		stepTvChannel(-1);
	}
});

document.getElementById("item-pwr-btn")?.addEventListener("click", (e) => {
	const btn = e.currentTarget as HTMLButtonElement;
	const off = tvScreenEl?.classList.toggle("is-powered-off") ?? false;
	const isOn = !off;
	btn.classList.toggle("is-on", isOn);
	btn.classList.toggle("is-pushed", off);
	btn.setAttribute("aria-pressed", String(isOn));
	tvLedEl?.classList.toggle("is-off", off);
});

renderTvCatalog(visibleTvItems);
tuneTvToCode(activeTvCode, false);