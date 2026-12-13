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

function readTextFileInFolder(folderId, fileName) {
  const folder = DriveApp.getFolderById(folderId);
  const files = folder.getFilesByName(fileName);

  if (!files.hasNext()) {
    throw new Error(`File not found: ${fileName}`);
  }

  const file = files.next();
  return file.getBlob().getDataAsString("UTF-8");
}

function fileInFolder(folderId, fileName, mode, content, mimeType) {
  const m = String(mode || "r").toLowerCase();
  const folder = DriveApp.getFolderById(folderId);
  const files = folder.getFilesByName(fileName);
  const resolvedMime = mimeType || guessMimeType(fileName);

  if (m === "r") {
    if (!files.hasNext()) {
      throw new Error(`File not found: ${fileName}`);
    }
    return files.next().getBlob().getDataAsString("UTF-8");
  }

  if (m === "w") {
    const nextContent = content ?? "";
    if (files.hasNext()) {
      const file = files.next();
      file.setContent(nextContent);
      // Optional: remove duplicate files with the same name
      while (files.hasNext()) {
        files.next().setTrashed(true);
      }
      return file;
    }
    return folder.createFile(fileName, nextContent, resolvedMime);
  }

  if (m === "a") {
    const addition = content ?? "";
    if (files.hasNext()) {
      const file = files.next();
      const current = file.getBlob().getDataAsString("UTF-8");
      file.setContent(current + addition);
      return file;
    }
    return folder.createFile(fileName, addition, resolvedMime);
  }

  throw new Error(`Unsupported mode: ${mode}`);
}

function guessMimeType(fileName) {
  const lower = String(fileName || "").toLowerCase();
  if (lower.endsWith(".json")) return MimeType.PLAIN_TEXT;
  if (lower.endsWith(".csv")) return MimeType.CSV;
  if (lower.endsWith(".html")) return MimeType.HTML;
  return MimeType.PLAIN_TEXT;
}

function jsonResponse(payload) {
	return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
		ContentService.MimeType.JSON,
	);
}
