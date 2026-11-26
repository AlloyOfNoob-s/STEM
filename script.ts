const home_btn = document.getElementById("home-btn") as HTMLButtonElement;
const event_btn = document.getElementById("event-btn") as HTMLButtonElement;
const item_btn = document.getElementById("item-btn") as HTMLButtonElement;

let current_page = "home";

function change_view(target: string, behavior: ScrollBehavior = "smooth") {
	const container_obj = document.getElementById("main");
	const target_obj = document.getElementById(target);

	if (!container_obj || !target_obj) return;

	const containerRect = container_obj.getBoundingClientRect();
	const targetRect = target_obj.getBoundingClientRect();
	const targetLeftInContainer =
		targetRect.left - containerRect.left + container_obj.scrollLeft;
	const desiredScrollLeft =
		targetLeftInContainer -
		container_obj.clientWidth / 2 +
		targetRect.width / 2;

	container_obj.scrollTo({
		left: Math.max(0, desiredScrollLeft),
		behavior,
	});
}

function change_page(start_page: string, end_page: string) {
	document.getElementById(start_page + "-btn")?.classList.remove("pressed");
	document.getElementById(end_page + "-btn")?.classList.add("pressed");
	change_view(end_page);
	console.log(start_page + "-btn");
	current_page = end_page;
}

home_btn.onmousedown = () => change_page(current_page, "home");
event_btn.onmousedown = () => change_page(current_page, "event");
item_btn.onmousedown = () => change_page(current_page, "item");

const contentEl = document.querySelector<HTMLElement>(".content-container");
const spacerEl = document.querySelector<HTMLElement>(".layout-spacer");

const minSpacerVh = 10;
const maxSpacerVh = 50;

const glideEase = 0.28; // higher = quicker response (try 0.25–0.4)
const maxSpacerStepPx = 22; // higher cap so fast scrolls don't feel sluggish

let currentSpacerPx: number | null = null;

function clamp01(value: number): number {
	return Math.max(0, Math.min(1, value));
}

function lerp(start: number, end: number, t: number): number {
	return start + (end - start) * t;
}

function getTargetSpacerPx(): number {
	if (!contentEl) return (minSpacerVh / 100) * window.innerHeight;

	const maxScroll = Math.max(contentEl.scrollHeight - contentEl.clientHeight, 1);
	const rawProgress = clamp01(contentEl.scrollTop / maxScroll);

	// 0..20% hold, 20..90% smooth ease-out, 90..100% hold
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
	return (targetVh / 100) * window.innerHeight;
}

function stepSpacerGlide() {
	if (spacerEl) {
		const targetPx = getTargetSpacerPx();

		if (currentSpacerPx === null) {
			currentSpacerPx = targetPx;
			spacerEl.style.height = `${currentSpacerPx.toFixed(1)}px`;
		} else {
			const diff = targetPx - currentSpacerPx;
			if (Math.abs(diff) >= 0.1) {
				// Ease-in/out feel: fast when far, gently tapering as diff -> 0
				const proximityRatio = Math.min(Math.abs(diff) / 80, 1);
				const dynamicEase = glideEase * (0.45 + 0.55 * proximityRatio);

				const desiredStep = diff * dynamicEase;
				const cappedStep = Math.max(
					-maxSpacerStepPx,
					Math.min(maxSpacerStepPx, desiredStep),
				);

				currentSpacerPx += cappedStep;
				spacerEl.style.height = `${currentSpacerPx.toFixed(1)}px`;
			}
		}
	}

	requestAnimationFrame(stepSpacerGlide);
}

requestAnimationFrame(stepSpacerGlide);

const morphEl = document.getElementById("login-morph");
const toggleBtn = document.getElementById("login-toggle-btn");
const closeBtn = document.getElementById("login-close-btn");
const loginForm = document.getElementById("login-form") as HTMLFormElement | null;
const signupBtn = document.getElementById("signup-btn");
const feedbackEl = document.getElementById("login-feedback");

function setLoginOpen(open: boolean) {
	if (!morphEl) return;
	morphEl.classList.toggle("is-open", open);
	if (open) {
		const firstInput = morphEl.querySelector<HTMLInputElement>("input");
		firstInput?.focus();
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

loginForm?.addEventListener("submit", async (e) => {
	e.preventDefault();
	const formData = new FormData(loginForm);
	const email = String(formData.get("email") || "").trim();
	const password = String(formData.get("password") || "");

	if (feedbackEl) feedbackEl.textContent = "> Authenticating...";

	// Replace this block with: await supabase.auth.signInWithPassword({ email, password })
	console.log("Login attempt:", { email, passwordLength: password.length });
	if (feedbackEl) feedbackEl.textContent = `> Ready to connect Supabase for ${email}`;
});

signupBtn?.addEventListener("click", async () => {
	if (!loginForm) return;
	const formData = new FormData(loginForm);
	const email = String(formData.get("email") || "").trim();
	const password = String(formData.get("password") || "");

	if (!email || !password) {
		if (feedbackEl) feedbackEl.textContent = "> Nhập email và mật khẩu trước.";
		return;
	}

	// Replace this block with: await supabase.auth.signUp({ email, password })
	if (feedbackEl) feedbackEl.textContent = `> Ready to register ${email}`;
});

const authModeTitle = document.getElementById("auth-mode-title");
const authSubmitBtn = document.getElementById("auth-submit-btn") as HTMLButtonElement | null;
const usernameInput = loginForm?.querySelector<HTMLInputElement>('input[name="username"]');

let isRegisterMode = false;

function setAuthMode(register: boolean) {
	isRegisterMode = register;
	loginForm?.classList.toggle("is-register", register);

	if (authModeTitle) {
		authModeTitle.textContent = register
			? "AUTH://MEMBER_REGISTER"
			: "AUTH://MEMBER_LOGIN";
	}
	if (authSubmitBtn) {
		authSubmitBtn.textContent = register ? "Tạo tài khoản" : "Đăng nhập";
	}
	if (signupBtn) {
		signupBtn.textContent = register ? "Đăng nhập" : "Đăng ký";
	}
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
}

signupBtn?.addEventListener("click", () => {
	setAuthMode(!isRegisterMode);
});

loginForm?.addEventListener("submit", async (e) => {
	e.preventDefault();
	const formData = new FormData(loginForm);
	const email = String(formData.get("email") || "").trim();
	const username = String(formData.get("username") || "").trim();
	const password = String(formData.get("password") || "");

	if (isRegisterMode) {
		if (!email || !username || !password) {
			if (feedbackEl) {
				feedbackEl.textContent = "> Nhập đủ email, username và mật khẩu.";
			}
			return;
		}
		if (feedbackEl) {
			feedbackEl.textContent = `> Ready to register @${username} (${email})`;
		}
		// Supabase hook:
		// await supabase.auth.signUp({ email, password, options: { data: { username } } })
		return;
	}

	if (feedbackEl) feedbackEl.textContent = "> Authenticating...";
	// Supabase hook:
	// await supabase.auth.signInWithPassword({ email, password })
	if (feedbackEl) feedbackEl.textContent = `> Ready to login ${email}`;
});