/**
 * Uploads a file into a specific Google Drive folder.
 * @param {Object} opts
 * @param {string} opts.folderId
 * @param {string} opts.fileName
 * @param {string} opts.content - Plain text/Markdown or base64 string when isBase64 is true
 * @param {string} [opts.mimeType="text/markdown"]
 * @param {boolean} [opts.isBase64=false]
 */
function uploadFileToDrive(opts) {
	const folder = DriveApp.getFolderById(opts.folderId);
	const mimeType = opts.mimeType || "text/markdown";

	let blob;
	if (opts.isBase64) {
		const bytes = Utilities.base64Decode(opts.content);
		blob = Utilities.newBlob(bytes, mimeType, opts.fileName);
	} else {
		blob = Utilities.newBlob(
			String(opts.content ?? ""),
			mimeType,
			opts.fileName,
		);
	}

	const file = folder.createFile(blob);
	return {
		id: file.getId(),
		name: file.getName(),
		url: file.getUrl(),
	};
}

function doPost(e) {
	try {
		const body = JSON.parse(
			(e && e.postData && e.postData.contents) || "{}",
		);

		if (body.action === "uploadFile") {
			const folderId =
				PropertiesService.getScriptProperties().getProperty(
					"DRIVE_FOLDER_ID",
				) || body.folderId;

			if (!folderId) {
				return jsonResponse({
					ok: false,
					error: "Missing DRIVE_FOLDER_ID",
				});
			}

			const result = uploadFileToDrive({
				folderId,
				fileName: body.fileName || "post.md",
				content: body.content || "",
				mimeType: body.mimeType || "text/markdown",
				isBase64: Boolean(body.isBase64),
			});

			return jsonResponse({ ok: true, file: result });
		}

		return jsonResponse({ ok: false, error: "Unknown action" });
	} catch (err) {
		return jsonResponse({
			ok: false,
			error: err instanceof Error ? err.message : String(err),
		});
	}
}

function jsonResponse(payload) {
	return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
		ContentService.MimeType.JSON,
	);
}
