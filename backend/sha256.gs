function sha256Hex(input) {
	const bytes = Utilities.computeDigest(
		Utilities.DigestAlgorithm.SHA_256,
		String(input),
		Utilities.Charset.UTF_8,
	);

	return bytes
		.map((b) => {
			const unsigned = b < 0 ? b + 256 : b;
			return unsigned.toString(16).padStart(2, "0");
		})
		.join("");
}

function testSha256() {
	const sample = sha256Hex("hello world");
	Logger.log(sample);
	// Expected: b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9
}
