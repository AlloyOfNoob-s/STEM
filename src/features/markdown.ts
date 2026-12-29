// src/features/markdown.ts
// Minimal, safe Markdown -> HTML renderer (no dependencies).
// Supports: headings, bold, italic, strikethrough, inline code, fenced code,
// links, images, ul/ol lists, blockquotes, hr, paragraphs.

const ESCAPE_MAP: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
};

function escapeHtml(text: string): string {
	return text.replace(/[&<>"]/g, (ch) => ESCAPE_MAP[ch] ?? ch);
}

function safeUrl(url: string): string {
	const trimmed = url.trim();
	if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) return trimmed;
	return "#";
}

function renderInline(text: string): string {
	const codeSpans: string[] = [];

	// Protect inline code from other transforms
	let out = text.replace(/`([^`]+)`/g, (_m, code: string) => {
		codeSpans.push(`<code>${code}</code>`);
		return `\u0000${codeSpans.length - 1}\u0000`;
	});

	// Images ![alt](url) — before links
	out = out.replace(
		/!\[([^\]]*)\]\(([^)\s]+)\)/g,
		(_m, alt: string, url: string) =>
			`<img src="${safeUrl(url)}" alt="${alt}" loading="lazy" />`,
	);

	// Links [text](url)
	out = out.replace(
		/\[([^\]]+)\]\(([^)\s]+)\)/g,
		(_m, label: string, url: string) =>
			`<a href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`,
	);

	// Bold, then italic, then strikethrough
	out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
	out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
	out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
	out = out.replace(/(^|[\s(])_([^_]+)_(?=[\s).,!?]|$)/g, "$1<em>$2</em>");
	out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");

	// Restore inline code
	out = out.replace(
		/\u0000(\d+)\u0000/g,
		(_m, i: string) => codeSpans[Number(i)] ?? "",
	);
	return out;
}

export function renderMarkdown(markdown: string): string {
	const source = escapeHtml(markdown.replace(/\r\n?/g, "\n"));
	const lines = source.split("\n");
	const html: string[] = [];

	let inCode = false;
	let codeLang = "";
	let codeBuffer: string[] = [];
	let listType: "ul" | "ol" | null = null;
	let paragraph: string[] = [];
	let quote: string[] = [];

	const flushParagraph = () => {
		if (paragraph.length) {
			html.push(`<p>${renderInline(paragraph.join(" "))}</p>`);
			paragraph = [];
		}
	};
	const flushList = () => {
		if (listType) {
			html.push(`</${listType}>`);
			listType = null;
		}
	};
	const flushQuote = () => {
		if (quote.length) {
			html.push(`<blockquote>${renderInline(quote.join(" "))}</blockquote>`);
			quote = [];
		}
	};
	const flushAll = () => {
		flushParagraph();
		flushList();
		flushQuote();
	};

	for (const line of lines) {
		// Fenced code blocks ```lang
		const fence = line.match(/^```([\w+-]*)\s*$/);
		if (fence) {
			if (!inCode) {
				flushAll();
				inCode = true;
				codeLang = fence[1] ?? "";
				codeBuffer = [];
			} else {
				const cls = codeLang ? ` class="lang-${codeLang}"` : "";
				html.push(`<pre><code${cls}>${codeBuffer.join("\n")}</code></pre>`);
				inCode = false;
			}
			continue;
		}
		if (inCode) {
			codeBuffer.push(line);
			continue;
		}

		// Blank line = flush everything
		if (/^\s*$/.test(line)) {
			flushAll();
			continue;
		}

		// Headings
		const heading = line.match(/^(#{1,6})\s+(.+)$/);
		if (heading) {
			flushAll();
			const level = (heading[1] ?? "#").length;
			html.push(`<h${level}>${renderInline(heading[2] ?? "")}</h${level}>`);
			continue;
		}

		// Horizontal rule
		if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
			flushAll();
			html.push("<hr />");
			continue;
		}

		// Blockquote (">" was escaped to "&gt;")
		const quoteMatch = line.match(/^&gt;\s?(.*)$/);
		if (quoteMatch) {
			flushParagraph();
			flushList();
			quote.push(quoteMatch[1] ?? "");
			continue;
		}
		flushQuote();

		// Lists
		const ul = line.match(/^\s*[-*+]\s+(.+)$/);
		const ol = line.match(/^\s*\d+[.)]\s+(.+)$/);
		if (ul || ol) {
			flushParagraph();
			const type = ul ? "ul" : "ol";
			if (listType !== type) {
				flushList();
				html.push(`<${type}>`);
				listType = type;
			}
			html.push(`<li>${renderInline((ul ?? ol)?.[1] ?? "")}</li>`);
			continue;
		}
		flushList();

		// Paragraph text
		paragraph.push(line.trim());
	}

	if (inCode) {
		html.push(`<pre><code>${codeBuffer.join("\n")}</code></pre>`);
	}
	flushAll();
	return html.join("\n");
}