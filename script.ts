// ============================================================================
// SECTION CHANGING BUTTON 🧈
// ============================================================================

const home_btn = document.getElementById("home-btn") as HTMLButtonElement;
const event_btn = document.getElementById("event-btn") as HTMLButtonElement;
const item_btn = document.getElementById("item-btn") as HTMLButtonElement;

let current_page = "home";

function change_view(target: string, behavior: ScrollBehavior = "smooth") {
	const container_obj = document.getElementById("main");
	const target_obj = document.getElementById(target);

	if (!container_obj || !target_obj) return; //safety check

	const containerRect = container_obj.getBoundingClientRect();
	const targetRect = target_obj.getBoundingClientRect();
	const targetLeftInContainer =
		targetRect.left - containerRect.left + container_obj.scrollLeft; //position of target relative to container
	const desiredScrollLeft = //math 🤡
		targetLeftInContainer -
		container_obj.clientWidth / 2 +
		targetRect.width / 2;

	container_obj.scrollTo({
		left: Math.max(0, desiredScrollLeft), //horizontal scroll only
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

//hook event
home_btn.onmousedown = () => change_page(current_page, "home");
event_btn.onmousedown = () => change_page(current_page, "event");
item_btn.onmousedown = () => change_page(current_page, "item");

// ============================================================================
// RENDA RETRACTING ⤴️
// ============================================================================

const contentEl = document.querySelector<HTMLElement>(".content-container"); //the container of the content
const spacerEl = document.querySelector<HTMLElement>(".layout-spacer"); //the spacer element

//configuration 🤘
const minSpacerVh = 10;
const maxSpacerVh = 50;

const glideEase = 0.28;
const maxSpacerStepPx = 22;

let currentSpacerPx: number | null = null;

function clamp01(value: number): number {
	//clamp value between 0 and 1, ex:
	//clamp01(0.5) => 0.5
	//clamp01(2) => 1
	//clamp01(-2) => 0
	return Math.max(0, Math.min(1, value)); //MORE MATH
}

function lerp(start: number, end: number, t: number): number {
	//aka nội suy tuyến tính
	//position from start to end, given a progress t between 0 and 1
	//lerp(0, 100, 0.5) => 50
	//lerp(0, 100, 1) => 100
	return start + (end - start) * t; //EVEN MORE MATH
}

function getTargetSpacerPx(): number {
	if (!contentEl) return (minSpacerVh / 100) * window.innerHeight; //safety check again 🤡

	const maxScroll = Math.max(
		contentEl.scrollHeight - contentEl.clientHeight,
		1,
	);
	const rawProgress = clamp01(contentEl.scrollTop / maxScroll);

	let easedProgress = 0; //smoothing the progress between 0.2 and 0.9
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
				// I hate math, but I'm not sure how to make this work without it.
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

// ============================================================================
// LOGIN FANCY AHH MENU FUNCTIONALITY
// ============================================================================

const morphEl = document.getElementById("login-morph");
const toggleBtn = document.getElementById("login-toggle-btn");
const closeBtn = document.getElementById("login-close-btn");
const loginForm = document.getElementById(
	"login-form",
) as HTMLFormElement | null;
const signupBtn = document.getElementById("signup-btn");
const feedbackEl = document.getElementById("login-feedback");

function setLoginOpen(open: boolean) {
	//open ¯\_(ツ)_/¯
	if (!morphEl) return; //SAFETY YET AGAIN
	morphEl.classList.toggle("is-open", open);
	if (open) {
		const firstInput = morphEl.querySelector<HTMLInputElement>("input");
		firstInput?.focus();
	}
}

//hooking event
toggleBtn?.addEventListener("click", () => { //open ¯\_(ツ)_/¯
	const isOpen = morphEl?.classList.contains("is-open") ?? false;
	setLoginOpen(!isOpen);
});
closeBtn?.addEventListener("click", () => setLoginOpen(false));//close ¯\_(ツ)_/¯

document.addEventListener("keydown", (e) => {
	if (e.key === "Escape") setLoginOpen(false); //escape to close (qol feature)
});

document.addEventListener("click", (e) => { //close on click outside (qol feature)
	if (!morphEl?.classList.contains("is-open")) return;
	if (!morphEl.contains(e.target as Node)) {
		setLoginOpen(false);
	}
});

loginForm?.addEventListener("submit", async (e) => { //button go work
	e.preventDefault();//SAFETY YET AGAIN AGAIN

	//take the data ¯\_(ツ)_/¯
	const formData = new FormData(loginForm);
	const email = String(formData.get("email") || "").trim();
	const password = String(formData.get("password") || "");

	if (feedbackEl) feedbackEl.textContent = "> Authenticating..."; //just for fun 😀

	console.log("Login attempt:", { email, passwordLength: password.length });
	if (feedbackEl)
		feedbackEl.textContent = `> Ready to connect Supabase for ${email}`;
});

signupBtn?.addEventListener("click", async () => { //button go work
	if (!loginForm) return;//SAFETY YET AGAIN AGAIN AGAIN

	//take the data ¯\_(ツ)_/¯
	const formData = new FormData(loginForm);
	const email = String(formData.get("email") || "").trim();
	const password = String(formData.get("password") || "");

	if (!email || !password) { //enter something damm it
		if (feedbackEl)
			feedbackEl.textContent = "> Nhập email và mật khẩu trước.";
		return;
	}

	if (feedbackEl) feedbackEl.textContent = `> Ready to register ${email}`; //it work
});

const authModeTitle = document.getElementById("auth-mode-title");
const authSubmitBtn = document.getElementById(
	"auth-submit-btn",
) as HTMLButtonElement | null;
const usernameInput = loginForm?.querySelector<HTMLInputElement>(
	'input[name="username"]',
);

let isRegisterMode = false;

function setAuthMode(register: boolean) { //toggle the register mode
	//know yourself this is easy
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

signupBtn?.addEventListener("click", () => { //button go work
	setAuthMode(!isRegisterMode);
});

loginForm?.addEventListener("submit", async (e) => {
	//comunicate with stuff (WIP)
	e.preventDefault();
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
		// Supabase hook:
		// await supabase.auth.signUp({ email, password, options: { data: { username } } })
		return;
	}

	if (feedbackEl) feedbackEl.textContent = "> Authenticating...";
	// Supabase hook:
	// await supabase.auth.signInWithPassword({ email, password })
	if (feedbackEl) feedbackEl.textContent = `> Ready to login ${email}`;
});
