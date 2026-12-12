export interface SoftwareTape {
	id: string;
	slot: string;
	counter: string;
	tag: string;
	title: string;
	version: string;
	desc: string;
	stack: string;
	size: string;
	cmd: string;
}

const TAPES: Record<string, SoftwareTape> = {
	"pid-sim": {
		id: "pid-sim",
		slot: "TAPE-01 // SIDE-A",
		counter: "CNT 001",
		tag: "> SIM // CONTROL",
		title: "PID Line-Follower Simulator",
		version: "V1.3",
		desc: "Trình mô phỏng đường chạy và căn chỉnh thông số Kp, Ki, Kd trực quan trên trình duyệt trước khi nạp lên robot thật.",
		stack: "HTML5 / Canvas / TS",
		size: "128 KB",
		cmd: "npm run sim:pid -- --kp 1.8 --ki 0.04 --kd 0.35",
	},
	"sensor-ui": {
		id: "sensor-ui",
		slot: "TAPE-02 // SIDE-A",
		counter: "CNT 084",
		tag: "> WEB // TELEMETRY",
		title: "STEM Sensor Monitor UI",
		version: "V0.9",
		desc: "Giao diện hiển thị biểu đồ nhiệt độ, độ ẩm và ánh sáng theo thời gian thực qua WebSocket/MQTT.",
		stack: "WebSocket / MQTT / Chart",
		size: "256 KB",
		cmd: "npm run dev:telemetry -- --topic clb/stem/#",
	},
	"motor-kit": {
		id: "motor-kit",
		slot: "TAPE-03 // SIDE-A",
		counter: "CNT 162",
		tag: "> LIB // EMBEDDED",
		title: "Ultrasonic & Motor Driver Kit",
		version: "V2.0",
		desc: "Thư viện mã nguồn mẫu đọc cảm biến khoảng cách và điều khiển PWM gọn nhẹ cho buổi học mới.",
		stack: "C++ / Arduino / PWM",
		size: "64 KB",
		cmd: "pio run -e starter_kit && pio test -e native",
	},
};

export function initSoftwareCartridges(): () => void {
	const paneEl = document.querySelector<HTMLElement>(".sw-bay-pane");
	const gridEl = document.getElementById("sw-cart-grid");
	const chipEl = document.getElementById("sw-cart-chip");
	const statusTagEl = document.getElementById("sw-slot-status");

	const screenChEl = document.getElementById("sw-screen-ch");
	const screenCatEl = document.getElementById("sw-screen-cat");
	const screenTitleEl = document.getElementById("sw-screen-title");
	const screenVerEl = document.getElementById("sw-screen-ver");
	const screenDescEl = document.getElementById("sw-screen-desc");
	const screenTagsEl = document.getElementById("sw-screen-tags");
	const screenCliEl = document.getElementById("sw-screen-cli");

	const counterEl = document.getElementById("sw-tape-counter");
	const slotNameEl = document.getElementById("sw-player-slot");
	const prevBtn = document.getElementById("sw-prev-btn");
	const nextBtn = document.getElementById("sw-next-btn");
	const playBtn = document.getElementById("sw-play-btn");
	const flipBtn = document.getElementById("sw-flip-btn");

	if (!paneEl || !gridEl) return () => {};

	const units = Array.from(
		gridEl.querySelectorAll<HTMLElement>(".sw-stack-slot"),
	);
	let activeId = "pid-sim";
	let isPlaying = true;
	let pulseTimer: number | undefined;

	function syncPlayerState(): void {
		paneEl?.classList.toggle("is-playing", isPlaying);
		playBtn?.classList.toggle("is-active", isPlaying);
		if (statusTagEl) {
			statusTagEl.textContent = isPlaying ? "TAPE_PLAYING" : "TAPE_PAUSED";
		}
	}

	function pulseDeck(): void {
		paneEl?.classList.remove("is-pulsing");
		void paneEl?.offsetWidth;
		paneEl?.classList.add("is-pulsing");
		window.clearTimeout(pulseTimer);
		pulseTimer = window.setTimeout(() => {
			paneEl?.classList.remove("is-pulsing");
		}, 240);
	}

	function selectTape(id: string, shouldPlay = true): void {
		const tape = TAPES[id];
		if (!tape) return;
		activeId = id;

		units.forEach((unit) => {
			const isUsed = unit.dataset.swId === id;
			unit.classList.toggle("is-face-up", isUsed);
		});

		if (screenChEl) screenChEl.textContent = tape.slot;
		if (screenCatEl) screenCatEl.textContent = tape.tag.replace(/^>\s*/, "");
		if (screenTitleEl) screenTitleEl.textContent = tape.title;
		if (screenVerEl) screenVerEl.textContent = tape.version;
		if (screenDescEl) screenDescEl.textContent = tape.desc;
		if (screenTagsEl) {
			screenTagsEl.innerHTML = `<span>${tape.stack}</span><span>${tape.size}</span>`;
		}
		if (screenCliEl) {
			screenCliEl.textContent = [
				`> mount ${tape.id}`,
				`> cmd: ${tape.cmd}`,
				`> status: face-up on head // ready`,
			].join("\n");
		}

		if (counterEl) counterEl.textContent = tape.counter;
		if (slotNameEl) slotNameEl.textContent = `SLOT: ${tape.slot.split(" // ")[0]}`;

		if (shouldPlay) {
			isPlaying = true;
			syncPlayerState();
			pulseDeck();
		}
	}

	function stepTape(delta: number): void {
		if (units.length === 0) return;

		const currentIdx = units.findIndex(
			(u) => u.dataset.swId === activeId,
		);
		const baseIdx = currentIdx === -1 ? 0 : currentIdx;
		const nextIdx = (baseIdx + delta + units.length) % units.length;
		const nextId = units[nextIdx]?.dataset.swId;
		if (nextId) {
			selectTape(nextId, true);
		}
	}

	const onGridClick = (e: MouseEvent) => {
		const unit = (e.target as HTMLElement | null)?.closest<HTMLElement>(
			".sw-stack-slot",
		);
		if (unit?.dataset.swId) {
			selectTape(unit.dataset.swId, true);
		}
	};

	const onGridKeyDown = (e: KeyboardEvent) => {
		if (e.key !== "Enter" && e.key !== " ") return;
		const unit = (e.target as HTMLElement | null)?.closest<HTMLElement>(
			".sw-stack-slot",
		);
		if (unit?.dataset.swId) {
			e.preventDefault();
			selectTape(unit.dataset.swId, true);
		}
	};

	const onPrevClick = () => stepTape(-1);
	const onNextClick = () => stepTape(1);
	const onPlayClick = () => {
		isPlaying = !isPlaying;
		syncPlayerState();
	};
	const onFlipClick = () => {
		const activeUnit = units.find((u) => u.dataset.swId === activeId);
		if (!activeUnit) return;
		activeUnit.classList.toggle("is-face-up");
		pulseDeck();
	};

	if (chipEl) {
		chipEl.textContent = `● ${String(units.length).padStart(2, "0")} TAPES`;
	}

	gridEl.addEventListener("click", onGridClick);
	gridEl.addEventListener("keydown", onGridKeyDown);
	prevBtn?.addEventListener("click", onPrevClick);
	nextBtn?.addEventListener("click", onNextClick);
	playBtn?.addEventListener("click", onPlayClick);
	flipBtn?.addEventListener("click", onFlipClick);

	syncPlayerState();
	selectTape(activeId, false);

	return () => {
		gridEl.removeEventListener("click", onGridClick);
		gridEl.removeEventListener("keydown", onGridKeyDown);
		prevBtn?.removeEventListener("click", onPrevClick);
		nextBtn?.removeEventListener("click", onNextClick);
		playBtn?.removeEventListener("click", onPlayClick);
		flipBtn?.removeEventListener("click", onFlipClick);
		window.clearTimeout(pulseTimer);
	};
}