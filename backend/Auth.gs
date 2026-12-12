function buildAccountToken(params) {
	const pepper =
		PropertiesService.getScriptProperties().getProperty("TOKEN_PEPPER") ||
		"";

	const payload = [
		params.clientLocalTime ?? "",
		params.utcCreatedAt ?? new Date().toISOString(),
		params.serverUptime ?? "",
		params.username ?? "",
		params.email ?? "",
		params.password ?? "",
		pepper,
	].join("1/4π€0");

	return sha256Hex(payload);
}
