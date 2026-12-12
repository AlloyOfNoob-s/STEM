export function initAuthMenu(): () => void {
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
	const cleanups: Array<() => void> = [];

	function setLoginOpen(open: boolean): void {
		if (!morphEl) return;
		morphEl.classList.toggle("is-open", open);
		if (open) {
			morphEl.querySelector<HTMLInputElement>("input")?.focus();
		}
	}

	function triggerModeSurge(): void {
		if (!loginForm) return;
		loginForm.classList.remove("is-mode-surge");
		void loginForm.offsetWidth;
		loginForm.classList.add("is-mode-surge");
		window.clearTimeout(surgeTimer);
		surgeTimer = window.setTimeout(() => {
			loginForm.classList.remove("is-mode-surge");
		}, 750);
	}

	function setAuthMode(register: boolean, animate = true): void {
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

	const onToggleClick = () => {
		const isOpen = morphEl?.classList.contains("is-open") ?? false;
		setLoginOpen(!isOpen);
	};
	toggleBtn?.addEventListener("click", onToggleClick);
	cleanups.push(() => toggleBtn?.removeEventListener("click", onToggleClick));

	const onCloseClick = () => setLoginOpen(false);
	closeBtn?.addEventListener("click", onCloseClick);
	cleanups.push(() => closeBtn?.removeEventListener("click", onCloseClick));

	const onKeyDown = (e: KeyboardEvent) => {
		if (e.key === "Escape") setLoginOpen(false);
	};
	document.addEventListener("keydown", onKeyDown);
	cleanups.push(() => document.removeEventListener("keydown", onKeyDown));

	const onDocClick = (e: MouseEvent) => {
		if (!morphEl?.classList.contains("is-open")) return;
		if (!morphEl.contains(e.target as Node)) {
			setLoginOpen(false);
		}
	};
	document.addEventListener("click", onDocClick);
	cleanups.push(() => document.removeEventListener("click", onDocClick));

	const onModeChange = () => {
		setAuthMode(Boolean(modeSwitch?.checked), true);
	};
	modeSwitch?.addEventListener("change", onModeChange);
	cleanups.push(() => modeSwitch?.removeEventListener("change", onModeChange));

	const onSubmit = async (e: SubmitEvent) => {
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
	};
	loginForm?.addEventListener("submit", onSubmit);
	cleanups.push(() => loginForm?.removeEventListener("submit", onSubmit));

	setAuthMode(Boolean(modeSwitch?.checked), false);

	return () => {
		cleanups.forEach((fn) => fn());
		window.clearTimeout(surgeTimer);
	};
}