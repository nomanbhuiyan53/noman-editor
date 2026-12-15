import { forwardRef as e, useCallback as t, useEffect as n, useImperativeHandle as r, useMemo as i, useRef as a, useState as o } from "react";
import { EditorContent as s, NodeViewContent as c, NodeViewWrapper as l, ReactNodeViewRenderer as u, useEditor as d } from "@tiptap/react";
import f from "@tiptap/starter-kit";
import p from "@tiptap/extension-underline";
import m from "@tiptap/extension-text-align";
import { Color as h, FontFamily as g, FontSize as _, LineHeight as v, TextStyle as y } from "@tiptap/extension-text-style";
import b from "@tiptap/extension-highlight";
import x from "@tiptap/extension-link";
import { Table as S, TableCell as C, TableHeader as w, TableRow as T } from "@tiptap/extension-table";
import E from "@tiptap/extension-task-list";
import D from "@tiptap/extension-task-item";
import ee from "@tiptap/extension-subscript";
import te from "@tiptap/extension-superscript";
import ne from "@tiptap/extension-placeholder";
import re from "@tiptap/extension-character-count";
import ie from "@tiptap/extension-typography";
import ae from "@tiptap/extension-code-block-lowlight";
import { common as O, createLowlight as k } from "lowlight";
import { AlertTriangle as oe, AlignCenter as se, AlignJustify as A, AlignLeft as ce, AlignRight as j, ArrowDown as M, ArrowUp as le, Bold as ue, Calendar as de, CaseSensitive as fe, Check as pe, CheckSquare as N, ChevronDown as P, ChevronRight as me, ChevronRightSquare as F, ChevronUp as he, Code as I, Code2 as ge, Columns2 as _e, Copy as ve, Crop as ye, Eye as L, FlipHorizontal2 as be, FlipVertical2 as xe, Frame as Se, GripVertical as Ce, Heading1 as we, Heading2 as Te, Heading3 as Ee, Highlighter as De, ImageOff as Oe, ImagePlus as ke, Images as Ae, IndentDecrease as R, IndentIncrease as je, Info as Me, Italic as Ne, Lightbulb as Pe, Link2 as Fe, List as Ie, ListOrdered as Le, Maximize2 as Re, Merge as ze, Minimize2 as Be, Minus as Ve, Omega as He, PaintBucket as Ue, Palette as We, Plus as Ge, Quote as Ke, Redo2 as qe, RefreshCw as Je, RemoveFormatting as Ye, Replace as Xe, RotateCcw as Ze, RotateCw as Qe, Rows2 as $e, Search as et, SeparatorHorizontal as tt, Smile as nt, Split as rt, Square as it, StickyNote as at, Strikethrough as ot, Subscript as st, Superscript as ct, Table as lt, Trash2 as ut, Underline as dt, Undo2 as ft, Unlink as pt, Upload as mt, Video as ht, X as gt } from "lucide-react";
import { Extension as _t, Node as vt, mergeAttributes as yt } from "@tiptap/core";
import bt from "dompurify";
import xt from "turndown";
import { createPortal as St } from "react-dom";
import { NodeSelection as Ct, Plugin as wt, PluginKey as Tt } from "@tiptap/pm/state";
import { Fragment as z, jsxDEV as B } from "react/jsx-dev-runtime";
import { Decoration as Et, DecorationSet as Dt } from "@tiptap/pm/view";
// src/components/editor/types.ts
var Ot = {
	history: !0,
	typography: !0,
	formatting: !0,
	colors: !0,
	alignment: !0,
	lists: !0,
	links: !0,
	images: !0,
	tables: !0,
	codeBlocks: !0,
	blocks: !0,
	embeds: !0,
	symbolsAndEmoji: !0,
	findAndReplace: !0,
	fullscreen: !0
}, kt = /* @__PURE__ */ new Set([
	"http:",
	"https:",
	"mailto:",
	"tel:"
]), At = /* @__PURE__ */ new Set([
	"http:",
	"https:",
	"blob:"
]);
function V(e) {
	let t = e.trim();
	if (!t) return null;
	if (t.startsWith("#") || t.startsWith("/")) return t;
	let n = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(t) ? t : `https://${t}`;
	try {
		let e = new URL(n);
		return kt.has(e.protocol) ? e.href : null;
	} catch {
		return null;
	}
}
function H(e) {
	let t = e.trim();
	if (!t || /^(javascript|vbscript|file):/i.test(t)) return null;
	if (/^data:image\/(png|jpeg|jpg|gif|webp|avif|bmp|x-icon|vnd\.microsoft\.icon)(?:;[^,]*)?;base64,/i.test(t)) return t.replace(/\s+/g, "");
	if (t.startsWith("/") || t.startsWith("./") || t.startsWith("../")) return t;
	try {
		let e = new URL(t);
		return At.has(e.protocol) ? e.href : null;
	} catch {
		return null;
	}
}
function jt(e) {
	let t = e.trim();
	if (!t) return null;
	let n;
	try {
		n = new URL(t.startsWith("http") ? t : `https://${t}`);
	} catch {
		return null;
	}
	let r = n.hostname.replace(/^www\./, "").toLowerCase();
	if (r === "youtube.com" || r === "m.youtube.com" || r === "youtube-nocookie.com") {
		let e = n.searchParams.get("v");
		if (e && /^[A-Za-z0-9_-]{6,15}$/.test(e)) return `https://www.youtube-nocookie.com/embed/${e}`;
		let t = n.pathname.match(/^\/(embed|shorts)\/([A-Za-z0-9_-]{6,15})/);
		return t ? `https://www.youtube-nocookie.com/embed/${t[2]}` : null;
	}
	if (r === "youtu.be") {
		let e = n.pathname.replace(/^\//, "").split("/")[0];
		return e && /^[A-Za-z0-9_-]{6,15}$/.test(e) ? `https://www.youtube-nocookie.com/embed/${e}` : null;
	}
	if (r === "vimeo.com" || r === "player.vimeo.com") {
		let e = n.pathname.match(/\/(?:video\/)?(\d{5,15})/);
		return e ? `https://player.vimeo.com/video/${e[1]}` : null;
	}
	return null;
}
var Mt = ["https://www.youtube-nocookie.com/embed/", "https://player.vimeo.com/video/"], Nt = !1;
function Pt() {
	Nt || (Nt = !0, bt.addHook("afterSanitizeAttributes", (e) => {
		if (e.nodeName === "IFRAME") {
			let t = e.getAttribute("src") || "";
			Mt.some((e) => t.startsWith(e)) ? e.setAttribute("referrerpolicy", "strict-origin-when-cross-origin") : e.parentNode?.removeChild(e);
		}
		e.nodeName === "A" && e.getAttribute("target") === "_blank" && e.setAttribute("rel", "noopener noreferrer");
	}));
}
function Ft(e) {
	return Pt(), bt.sanitize(e, {
		USE_PROFILES: { html: !0 },
		ADD_TAGS: [
			"figure",
			"figcaption",
			"details",
			"summary",
			"iframe",
			"mark",
			"sub",
			"sup"
		],
		ADD_ATTR: [
			"target",
			"rel",
			"style",
			"class",
			"colspan",
			"rowspan",
			"colwidth",
			"data-type",
			"data-variant",
			"data-align",
			"data-radius",
			"data-border",
			"data-width",
			"data-checked",
			"data-indent",
			"data-title",
			"open",
			"allow",
			"allowfullscreen",
			"frameborder",
			"referrerpolicy",
			"title",
			"loading"
		],
		ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel|blob):|\/|#|data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,)/i,
		FORBID_TAGS: [
			"script",
			"object",
			"embed",
			"form",
			"style"
		],
		FORBID_ATTR: [
			"onerror",
			"onload",
			"onclick",
			"onmouseover",
			"onfocus"
		]
	});
}
function It(e) {
	let t = Ft(e).trim();
	if (!t) return "";
	let n = t.replace(/>\s+</g, "><").replace(/(<[^/][^>]*>)/g, "\n$1").replace(/(<\/[^>]+>)/g, "\n$1\n").split("\n").map((e) => e.trim()).filter(Boolean), r = /* @__PURE__ */ new Set([
		"img",
		"br",
		"hr",
		"input",
		"col",
		"meta",
		"link"
	]), i = /* @__PURE__ */ new Set([
		"strong",
		"em",
		"u",
		"s",
		"code",
		"span",
		"a",
		"mark",
		"sub",
		"sup"
	]), a = 0, o = [];
	for (let e of n) {
		let t = e.match(/^<\/([a-zA-Z0-9-]+)/), n = e.match(/^<([a-zA-Z0-9-]+)([^>]*)>/);
		if (t) {
			let n = t[1].toLowerCase();
			i.has(n) || (a = Math.max(0, a - 1)), o.push(`${"  ".repeat(a)}${e}`);
		} else if (n) {
			let t = n[1].toLowerCase(), s = e.endsWith("/>") || r.has(t);
			o.push(`${"  ".repeat(a)}${e}`), !s && !i.has(t) && (a += 1);
		} else o.push(`${"  ".repeat(a)}${e}`);
	}
	return o.join("\n");
}
function Lt(e) {
	let t = new xt({
		headingStyle: "atx",
		hr: "---",
		bulletListMarker: "-",
		codeBlockStyle: "fenced",
		emDelimiter: "*",
		strongDelimiter: "**"
	});
	return t.addRule("strikethrough", {
		filter: ["del", "s"],
		replacement: (e) => `~~${e}~~`
	}), t.addRule("highlight", {
		filter: "mark",
		replacement: (e) => `==${e}==`
	}), t.addRule("taskListItem", {
		filter: (e) => e.nodeName === "LI" && e.getAttribute("data-type") === "taskItem",
		replacement: (e, t) => {
			let n = t.getAttribute("data-checked") === "true", r = e.replace(/^\n+|\n+$/g, "").replace(/\n+/g, "\n  ");
			return `- [${n ? "x" : " "}] ${r}\n`;
		}
	}), t.addRule("dynamicFigure", {
		filter: (e) => e.nodeName === "FIGURE" && e.getAttribute("data-type") === "dynamic-image",
		replacement: (e, t) => {
			let n = t, r = n.querySelector("img"), i = n.querySelector("figcaption")?.textContent?.trim() || "", a = r?.getAttribute("src") || "", o = `![${r?.getAttribute("alt") || i || "Image"}](${a})`;
			return i ? `\n\n${o}\n*${i}*\n\n` : `\n\n${o}\n\n`;
		}
	}), t.addRule("fencedCodeBlockWithLang", {
		filter: (e) => e.nodeName === "PRE" && !!(e.firstChild && e.firstChild.nodeName === "CODE"),
		replacement: (e, t) => {
			let n = t.firstChild, r = (n.getAttribute("class") || "").match(/language-([a-zA-Z0-9_-]+)/);
			return `\n\n\`\`\`${r ? r[1] : ""}\n${(n.textContent || "").replace(/\n$/, "")}\n\`\`\`\n\n`;
		}
	}), t.addRule("gfmTable", {
		filter: "table",
		replacement: (e, t) => {
			let n = t, r = Array.from(n.querySelectorAll("tr"));
			if (r.length === 0) return "";
			let i = r.map((e) => Array.from(e.querySelectorAll("th, td")).map((e) => (e.textContent || "").trim().replace(/\|/g, "\\|").replace(/\n+/g, " "))), a = Math.max(...i.map((e) => e.length), 1), o = i.map((e) => {
				let t = [...e];
				for (; t.length < a;) t.push("");
				return t;
			}), s = `| ${o[0].join(" | ")} |`, c = `| ${o[0].map(() => "---").join(" | ")} |`, l = o.slice(1).map((e) => `| ${e.join(" | ")} |`).join("\n");
			return `\n\n${s}\n${c}${l ? `\n${l}` : ""}\n\n`;
		}
	}), t.addRule("callout", {
		filter: (e) => e.nodeName === "DIV" && e.getAttribute("data-type") === "callout",
		replacement: (e, t) => `\n\n> [!${(t.getAttribute("data-variant") || "note").toUpperCase()}]\n${e.trim().split("\n").map((e) => `> ${e}`).join("\n")}\n\n`
	}), t.addRule("pageBreak", {
		filter: (e) => e.nodeName === "DIV" && e.getAttribute("data-type") === "page-break",
		replacement: () => "\n\n<!-- pagebreak -->\n\n"
	}), t.turndown(Ft(e)).trim();
}
// src/components/editor/components/ImageCropModal.tsx
var U = "/app/applet/src/components/editor/components/ImageCropModal.tsx", Rt = [
	{
		label: "Free",
		ratio: null
	},
	{
		label: "16:9",
		ratio: 16 / 9
	},
	{
		label: "4:3",
		ratio: 4 / 3
	},
	{
		label: "1:1",
		ratio: 1
	},
	{
		label: "3:4",
		ratio: .75
	}
], zt = ({ src: e, onClose: t, onApply: r }) => {
	let i = a(null), s = a(null), [c, l] = o(null), [u, d] = o(null), [f, p] = o(0), [m, h] = o(!1), [g, _] = o(!1), [v, y] = o(null), [b, x] = o("image/jpeg"), [S, C] = o(!1), [w, T] = o({
		x: .08,
		y: .08,
		w: .84,
		h: .84
	}), [E, D] = o({
		width: 0,
		height: 0
	}), ee = a(null);
	n(() => {
		d(null);
		let t = new Image();
		e.startsWith("data:") || e.startsWith("blob:") || e.startsWith("/") || (t.crossOrigin = "anonymous"), t.onload = () => {
			l(t);
		}, t.onerror = () => {
			d("This external image host restricts cross-origin pixel access for cropping. Upload a local file or use an image with CORS enabled.");
		}, t.src = e;
	}, [e]), n(() => {
		if (!c || !i.current) return;
		let e = i.current, t = e.getContext("2d");
		if (!t) return;
		let n = f % 180 != 0, r = n ? c.naturalHeight : c.naturalWidth, a = n ? c.naturalWidth : c.naturalHeight;
		D({
			width: r,
			height: a
		});
		let o = Math.min(1, 780 / Math.max(r, a));
		e.width = Math.max(1, Math.round(r * o)), e.height = Math.max(1, Math.round(a * o)), t.clearRect(0, 0, e.width, e.height), t.save(), t.translate(e.width / 2, e.height / 2), t.rotate(f * Math.PI / 180), t.scale(m ? -1 : 1, g ? -1 : 1);
		let s = c.naturalWidth * o, l = c.naturalHeight * o;
		t.drawImage(c, -s / 2, -l / 2, s, l), t.restore();
	}, [
		c,
		f,
		m,
		g
	]);
	let te = (e) => {
		if (y(e), !e || !E.width || !E.height) return;
		let t = E.width / E.height, n = .8, r = n * t / e;
		r > .85 && (r = .85, n = r * e / t), n = Math.min(.95, Math.max(.15, n)), r = Math.min(.95, Math.max(.15, r)), T({
			x: (1 - n) / 2,
			y: (1 - r) / 2,
			w: n,
			h: r
		});
	};
	n(() => {
		let e = (e) => {
			let t = ee.current, n = s.current;
			if (!t || !n) return;
			let r = n.getBoundingClientRect();
			if (r.width <= 0 || r.height <= 0) return;
			let i = (e.clientX - t.startX) / r.width, a = (e.clientY - t.startY) / r.height, o = t.startCrop, c = .08, l = E.width && E.height ? E.width / E.height : 1;
			if (t.type === "move") {
				let e = Math.max(0, Math.min(1 - o.w, o.x + i)), t = Math.max(0, Math.min(1 - o.h, o.y + a));
				T({
					...o,
					x: e,
					y: t
				});
				return;
			}
			let u = o.x, d = o.y, f = o.w, p = o.h;
			if (t.type === "se") f = Math.max(c, Math.min(1 - o.x, o.w + i)), p = v ? f * l / v : Math.max(c, Math.min(1 - o.y, o.h + a)), o.y + p > 1 && (p = 1 - o.y, v && (f = p * v / l));
			else if (t.type === "sw") {
				let e = o.x + o.w - c;
				u = Math.max(0, Math.min(e, o.x + i)), f = o.x + o.w - u, p = v ? f * l / v : Math.max(c, Math.min(1 - o.y, o.h + a)), o.y + p > 1 && (p = 1 - o.y, v && (f = p * v / l, u = o.x + o.w - f));
			} else if (t.type === "ne") {
				if (f = Math.max(c, Math.min(1 - o.x, o.w + i)), v) p = f * l / v, d = o.y + o.h - p, d < 0 && (d = 0, p = o.y + o.h, f = p * v / l);
				else {
					let e = o.y + o.h - c;
					d = Math.max(0, Math.min(e, o.y + a)), p = o.y + o.h - d;
				}
			} else if (t.type === "nw") {
				let e = o.x + o.w - c;
				if (u = Math.max(0, Math.min(e, o.x + i)), f = o.x + o.w - u, v) p = f * l / v, d = o.y + o.h - p, d < 0 && (d = 0, p = o.y + o.h, f = p * v / l, u = o.x + o.w - f);
				else {
					let e = o.y + o.h - c;
					d = Math.max(0, Math.min(e, o.y + a)), p = o.y + o.h - d;
				}
			}
			T({
				x: Math.max(0, u),
				y: Math.max(0, d),
				w: Math.max(c, Math.min(1 - Math.max(0, u), f)),
				h: Math.max(c, Math.min(1 - Math.max(0, d), p))
			});
		}, t = () => {
			ee.current = null;
		};
		return window.addEventListener("pointermove", e), window.addEventListener("pointerup", t), () => {
			window.removeEventListener("pointermove", e), window.removeEventListener("pointerup", t);
		};
	}, [v, E]);
	let ne = (e, t) => {
		t.preventDefault(), t.stopPropagation(), ee.current = {
			type: e,
			startX: t.clientX,
			startY: t.clientY,
			startCrop: { ...w }
		};
	}, re = () => {
		p(0), h(!1), _(!1), y(null), T({
			x: .05,
			y: .05,
			w: .9,
			h: .9
		});
	}, ie = Math.max(1, Math.round(E.width * w.w)), ae = Math.max(1, Math.round(E.height * w.h)), O = /* @__PURE__ */ B("div", {
		className: "noman-editor-portal fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Crop and transform image",
		onClick: t,
		children: /* @__PURE__ */ B("div", {
			className: "flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-2xl dark:border-[#232B3D] dark:bg-[#121723]",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ B("div", {
					className: "flex items-center justify-between border-b border-[#E4E7EC] px-5 py-3.5 dark:border-[#232B3D]",
					children: [/* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("h3", {
						className: "text-base font-semibold text-slate-900 dark:text-slate-100",
						children: "Crop & Transform Image"
					}, void 0, !1, {
						fileName: U,
						lineNumber: 342,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ B("p", {
						className: "text-xs text-slate-500 dark:text-slate-400",
						children: "Drag corners to crop, lock an aspect ratio, or rotate and flip before saving."
					}, void 0, !1, {
						fileName: U,
						lineNumber: 345,
						columnNumber: 13
					}, void 0)] }, void 0, !0, {
						fileName: U,
						lineNumber: 341,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ B("button", {
						type: "button",
						onClick: t,
						className: "flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
						"aria-label": "Close crop studio",
						children: /* @__PURE__ */ B(gt, { className: "h-4 w-4" }, void 0, !1, {
							fileName: U,
							lineNumber: 355,
							columnNumber: 13
						}, void 0)
					}, void 0, !1, {
						fileName: U,
						lineNumber: 349,
						columnNumber: 11
					}, void 0)]
				}, void 0, !0, {
					fileName: U,
					lineNumber: 340,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "flex flex-1 items-center justify-center overflow-auto bg-[#0F131C] p-6",
					children: u ? /* @__PURE__ */ B("div", {
						className: "max-w-md rounded-xl border border-amber-500/30 bg-amber-950/40 p-5 text-center text-sm text-amber-200",
						children: u
					}, void 0, !1, {
						fileName: U,
						lineNumber: 362,
						columnNumber: 13
					}, void 0) : /* @__PURE__ */ B("div", {
						ref: s,
						className: "relative inline-block select-none touch-none leading-none",
						children: [
							/* @__PURE__ */ B("canvas", {
								ref: i,
								className: "block max-h-[54vh] max-w-full rounded"
							}, void 0, !1, {
								fileName: U,
								lineNumber: 370,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "pointer-events-none absolute inset-x-0 top-0 bg-black/55",
								style: { height: `${w.y * 100}%` }
							}, void 0, !1, {
								fileName: U,
								lineNumber: 376,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "pointer-events-none absolute inset-x-0 bottom-0 bg-black/55",
								style: { height: `${(1 - w.y - w.h) * 100}%` }
							}, void 0, !1, {
								fileName: U,
								lineNumber: 380,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "pointer-events-none absolute left-0 bg-black/55",
								style: {
									top: `${w.y * 100}%`,
									height: `${w.h * 100}%`,
									width: `${w.x * 100}%`
								}
							}, void 0, !1, {
								fileName: U,
								lineNumber: 384,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "pointer-events-none absolute right-0 bg-black/55",
								style: {
									top: `${w.y * 100}%`,
									height: `${w.h * 100}%`,
									width: `${(1 - w.x - w.w) * 100}%`
								}
							}, void 0, !1, {
								fileName: U,
								lineNumber: 392,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								onPointerDown: (e) => ne("move", e),
								className: "absolute cursor-move border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]",
								style: {
									left: `${w.x * 100}%`,
									top: `${w.y * 100}%`,
									width: `${w.w * 100}%`,
									height: `${w.h * 100}%`
								},
								children: [/* @__PURE__ */ B("div", {
									className: "pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3",
									children: [
										/* @__PURE__ */ B("div", { className: "border-r border-b border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 414,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", { className: "border-r border-b border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 415,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", { className: "border-b border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 416,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", { className: "border-r border-b border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 417,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", { className: "border-r border-b border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 418,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", { className: "border-b border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 419,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", { className: "border-r border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 420,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", { className: "border-r border-white/30" }, void 0, !1, {
											fileName: U,
											lineNumber: 421,
											columnNumber: 19
										}, void 0),
										/* @__PURE__ */ B("div", {}, void 0, !1, {
											fileName: U,
											lineNumber: 422,
											columnNumber: 19
										}, void 0)
									]
								}, void 0, !0, {
									fileName: U,
									lineNumber: 413,
									columnNumber: 17
								}, void 0), [
									"nw",
									"ne",
									"sw",
									"se"
								].map((e) => /* @__PURE__ */ B("div", {
									onPointerDown: (t) => ne(e, t),
									className: `absolute h-4 w-4 rounded-sm border border-slate-900 bg-white shadow ${e === "nw" ? "-top-2 -left-2 cursor-nwse-resize" : e === "ne" ? "-top-2 -right-2 cursor-nesw-resize" : e === "sw" ? "-bottom-2 -left-2 cursor-nesw-resize" : "-bottom-2 -right-2 cursor-nwse-resize"}`
								}, e, !1, {
									fileName: U,
									lineNumber: 436,
									columnNumber: 21
								}, void 0))]
							}, void 0, !0, {
								fileName: U,
								lineNumber: 402,
								columnNumber: 15
							}, void 0)
						]
					}, void 0, !0, {
						fileName: U,
						lineNumber: 366,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: U,
					lineNumber: 360,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E7EC] bg-white px-5 py-3.5 dark:border-[#232B3D] dark:bg-[#121723]",
					children: [/* @__PURE__ */ B("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ B("div", {
							className: "flex items-center gap-1 rounded-lg bg-[#F1F3F7] p-1 dark:bg-[#171E2E]",
							children: Rt.map((e) => {
								let t = v === e.ratio;
								return /* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => te(e.ratio),
									className: `rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${t ? "bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`,
									children: e.label
								}, e.label, !1, {
									fileName: U,
									lineNumber: 456,
									columnNumber: 19
								}, void 0);
							})
						}, void 0, !1, {
							fileName: U,
							lineNumber: 452,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ B("div", {
							className: "flex items-center gap-1",
							children: [
								/* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => p((e) => (e + 270) % 360),
									title: "Rotate 90° left",
									className: "flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800",
									children: /* @__PURE__ */ B(Ze, { className: "h-4 w-4" }, void 0, !1, {
										fileName: U,
										lineNumber: 480,
										columnNumber: 17
									}, void 0)
								}, void 0, !1, {
									fileName: U,
									lineNumber: 474,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => p((e) => (e + 90) % 360),
									title: "Rotate 90° right",
									className: "flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800",
									children: /* @__PURE__ */ B(Qe, { className: "h-4 w-4" }, void 0, !1, {
										fileName: U,
										lineNumber: 488,
										columnNumber: 17
									}, void 0)
								}, void 0, !1, {
									fileName: U,
									lineNumber: 482,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => h((e) => !e),
									title: "Flip horizontal",
									className: `flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${m ? "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" : "border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800"}`,
									children: /* @__PURE__ */ B(be, { className: "h-4 w-4" }, void 0, !1, {
										fileName: U,
										lineNumber: 500,
										columnNumber: 17
									}, void 0)
								}, void 0, !1, {
									fileName: U,
									lineNumber: 490,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => _((e) => !e),
									title: "Flip vertical",
									className: `flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${g ? "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" : "border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800"}`,
									children: /* @__PURE__ */ B(xe, { className: "h-4 w-4" }, void 0, !1, {
										fileName: U,
										lineNumber: 512,
										columnNumber: 17
									}, void 0)
								}, void 0, !1, {
									fileName: U,
									lineNumber: 502,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ B("button", {
									type: "button",
									onClick: re,
									title: "Reset crop",
									className: "flex h-8 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-300 dark:hover:bg-slate-800",
									children: [/* @__PURE__ */ B(Je, { className: "h-3.5 w-3.5" }, void 0, !1, {
										fileName: U,
										lineNumber: 520,
										columnNumber: 17
									}, void 0), "Reset"]
								}, void 0, !0, {
									fileName: U,
									lineNumber: 514,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, !0, {
							fileName: U,
							lineNumber: 473,
							columnNumber: 13
						}, void 0)]
					}, void 0, !0, {
						fileName: U,
						lineNumber: 450,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ B("div", {
						className: "flex items-center gap-3",
						children: [
							E.width > 0 && /* @__PURE__ */ B("span", {
								className: "font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400",
								children: [
									ie,
									" × ",
									ae,
									" px"
								]
							}, void 0, !0, {
								fileName: U,
								lineNumber: 528,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "flex items-center gap-0.5 rounded-lg border border-[#E4E7EC] bg-[#F1F3F7] p-0.5 dark:border-[#232B3D] dark:bg-[#171E2E]",
								role: "group",
								"aria-label": "Output format",
								children: [{
									label: "JPEG",
									value: "image/jpeg"
								}, {
									label: "PNG",
									value: "image/png"
								}].map((e) => {
									let t = b === e.value;
									return /* @__PURE__ */ B("button", {
										type: "button",
										onClick: () => x(e.value),
										className: `rounded-md px-2 py-1 text-xs font-medium transition-colors ${t ? "bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`,
										children: e.label
									}, e.value, !1, {
										fileName: U,
										lineNumber: 545,
										columnNumber: 19
									}, void 0);
								})
							}, void 0, !1, {
								fileName: U,
								lineNumber: 532,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ B("button", {
								type: "button",
								onClick: t,
								className: "h-9 rounded-lg border border-[#E4E7EC] px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800",
								children: "Cancel"
							}, void 0, !1, {
								fileName: U,
								lineNumber: 560,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ B("button", {
								type: "button",
								disabled: !!u || S || !c,
								onClick: async () => {
									if (c) {
										C(!0);
										try {
											let e = f % 180 != 0, n = e ? c.naturalHeight : c.naturalWidth, i = e ? c.naturalWidth : c.naturalHeight, a = document.createElement("canvas");
											a.width = n, a.height = i;
											let o = a.getContext("2d");
											if (!o) throw Error("Canvas unavailable");
											o.save(), o.translate(n / 2, i / 2), o.rotate(f * Math.PI / 180), o.scale(m ? -1 : 1, g ? -1 : 1), o.drawImage(c, -c.naturalWidth / 2, -c.naturalHeight / 2), o.restore();
											let s = Math.round(w.x * n), l = Math.round(w.y * i), u = Math.max(1, Math.round(w.w * n)), d = Math.max(1, Math.round(w.h * i)), p = document.createElement("canvas");
											p.width = u, p.height = d;
											let h = p.getContext("2d");
											if (!h) throw Error("Canvas unavailable");
											h.drawImage(a, s, l, u, d, 0, 0, u, d);
											let _ = await new Promise((e, t) => {
												p.toBlob((n) => n ? e(n) : t(/* @__PURE__ */ Error("Failed to export cropped image")), b, .92);
											}), v = b === "image/png" ? "png" : "jpg";
											await r(new File([_], `cropped-image-${Date.now()}.${v}`, { type: b })), t();
										} catch (e) {
											d(e instanceof Error ? e.message : "Unable to export cropped pixels from this image.");
										} finally {
											C(!1);
										}
									}
								},
								className: "flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap",
								children: [/* @__PURE__ */ B(pe, { className: "h-3.5 w-3.5" }, void 0, !1, {
									fileName: U,
									lineNumber: 573,
									columnNumber: 15
								}, void 0), S ? "Applying..." : "Apply Crop"]
							}, void 0, !0, {
								fileName: U,
								lineNumber: 567,
								columnNumber: 13
							}, void 0)
						]
					}, void 0, !0, {
						fileName: U,
						lineNumber: 526,
						columnNumber: 11
					}, void 0)]
				}, void 0, !0, {
					fileName: U,
					lineNumber: 449,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 335,
			columnNumber: 7
		}, void 0)
	}, void 0, !1, {
		fileName: U,
		lineNumber: 328,
		columnNumber: 5
	}, void 0);
	return typeof document < "u" ? St(O, document.body) : O;
}, W = "/app/applet/src/components/editor/components/DynamicImageView.tsx", Bt = {
	none: "rounded-none",
	sm: "rounded-md",
	md: "rounded-xl",
	lg: "rounded-2xl"
}, Vt = [
	"25%",
	"50%",
	"75%",
	"100%"
];
async function Ht(e) {
	return new Promise((t, n) => {
		let r = new FileReader();
		r.onload = () => t(String(r.result || "")), r.onerror = () => n(/* @__PURE__ */ Error("Failed to read image file")), r.readAsDataURL(e);
	});
}
var Ut = ({ node: e, updateAttributes: t, selected: n, editor: r, deleteNode: i, extension: s, getPos: c }) => {
	let u = e.attrs, d = a(null), f = a(null), [p, m] = o(!1), [h, g] = o(!1), [_, v] = o(null), [y, b] = o(null), [x, S] = o(!1), [C, w] = o(!1), [T, E] = o(!1), [D, ee] = o(u.alt || ""), [te, ne] = o(u.href || ""), [re, ie] = o(null), [ae, O] = o(!1), [k, oe] = o(!1), A = r.isEditable, ue = u.align === "full" ? "100%" : _ || u.width || "85%", de = (t) => {
		if (!A || typeof c != "function") return;
		let n = c();
		if (typeof n != "number") return;
		let { state: i, view: a } = r, o = i.doc.resolve(n), s = o.parent, l = o.index();
		if (t === "up") {
			if (l === 0) return;
			let t = n - s.child(l - 1).nodeSize, r = i.tr.delete(n, n + e.nodeSize).insert(t, e);
			r.setSelection(Ct.create(r.doc, t)), a.dispatch(r.scrollIntoView()), a.focus();
		} else {
			if (l >= s.childCount - 1) return;
			let t = n + s.child(l + 1).nodeSize, r = i.tr.delete(n, n + e.nodeSize).insert(t, e);
			r.setSelection(Ct.create(r.doc, t)), a.dispatch(r.scrollIntoView()), a.focus();
		}
	}, fe = async (e) => {
		O(!0);
		try {
			let n = s.options?.onImageUpload, r = n ? await n(e) : await Ht(e);
			oe(!1), t({ src: r }), s.options?.onNotify?.("Image updated successfully", "success");
		} catch (e) {
			s.options?.onNotify?.(e instanceof Error ? e.message : "Image upload failed", "error");
		} finally {
			O(!1);
		}
	}, N = (e, n) => {
		if (!A) return;
		n.preventDefault(), n.stopPropagation();
		let i = d.current, a = r.view.dom;
		if (!i || !a) return;
		let o = n.clientX, s = i.getBoundingClientRect().width, c = Math.max(240, a.clientWidth - 48);
		m(!0), b(Math.round(s));
		let l = (t) => {
			let n = e === "right" ? t.clientX - o : o - t.clientX, r = Math.max(120, Math.min(c, s + n)), i = Math.max(15, Math.min(100, Math.round(r / c * 100)));
			b(Math.round(r)), v(`${i}%`);
		}, f = (n) => {
			window.removeEventListener("pointermove", l), window.removeEventListener("pointerup", f);
			let r = e === "right" ? n.clientX - o : o - n.clientX, i = Math.max(120, Math.min(c, s + r)), a = Math.max(15, Math.min(100, Math.round(i / c * 100)));
			m(!1), v(null), b(null), t({
				width: `${a}%`,
				align: u.align === "full" ? "center" : u.align
			});
		};
		window.addEventListener("pointermove", l), window.addEventListener("pointerup", f);
	}, P = (e) => {
		t({
			align: e,
			width: e === "full" ? "100%" : u.width === "100%" && e !== "center" ? "60%" : u.width
		});
	}, me = () => {
		let e = [
			"none",
			"sm",
			"md",
			"lg"
		];
		t({ radius: e[(e.indexOf(u.radius || "md") + 1) % e.length] });
	}, F = () => {
		if (ie(null), te.trim()) {
			let e = V(te);
			if (!e) {
				ie("Enter a valid http:// or https:// URL");
				return;
			}
			t({
				alt: D.trim(),
				href: e
			});
		} else t({
			alt: D.trim(),
			href: ""
		});
		E(!1);
	}, he = u.align === "left" ? {
		width: ue,
		maxWidth: "100%",
		marginLeft: 0,
		marginRight: "auto"
	} : u.align === "right" ? {
		width: ue,
		maxWidth: "100%",
		marginLeft: "auto",
		marginRight: 0
	} : u.align === "full" ? {
		width: "100%",
		maxWidth: "100%",
		marginLeft: 0,
		marginRight: 0
	} : {
		width: ue,
		maxWidth: "100%",
		marginLeft: "auto",
		marginRight: "auto"
	};
	return /* @__PURE__ */ B(z, { children: [
		/* @__PURE__ */ B(l, {
			as: "figure",
			"data-type": "dynamic-image",
			"data-align": u.align,
			className: `group relative my-5 block w-full select-none transition-opacity ${h ? "opacity-45" : ""}`,
			style: {
				width: "100%",
				maxWidth: "100%"
			},
			children: [n && A && /* @__PURE__ */ B("div", {
				contentEditable: !1,
				className: "no-print mb-2 flex w-full justify-center",
				onMouseDown: (e) => e.stopPropagation(),
				children: /* @__PURE__ */ B("div", {
					className: "flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-xl border border-[#E4E7EC] bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-[#232B3D] dark:bg-[#171E2E]/95",
					children: [
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Move image up",
							onClick: () => de("up"),
							className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
							children: /* @__PURE__ */ B(le, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 235,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 229,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Move image down",
							onClick: () => de("down"),
							className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
							children: /* @__PURE__ */ B(M, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 243,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 237,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("div", { className: "mx-1 h-4 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" }, void 0, !1, {
							fileName: W,
							lineNumber: 246,
							columnNumber: 15
						}, void 0),
						[
							{
								id: "left",
								icon: ce,
								label: "Align left"
							},
							{
								id: "center",
								icon: se,
								label: "Align center"
							},
							{
								id: "right",
								icon: j,
								label: "Align right"
							},
							{
								id: "full",
								icon: Re,
								label: "Full width"
							}
						].map((e) => {
							let t = e.icon, n = u.align === e.id;
							return /* @__PURE__ */ B("button", {
								type: "button",
								title: e.label,
								onClick: () => P(e.id),
								className: `flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${n ? "bg-[#2563EB] text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"}`,
								children: /* @__PURE__ */ B(t, { className: "h-3.5 w-3.5" }, void 0, !1, {
									fileName: W,
									lineNumber: 271,
									columnNumber: 21
								}, void 0)
							}, e.id, !1, {
								fileName: W,
								lineNumber: 260,
								columnNumber: 19
							}, void 0);
						}),
						/* @__PURE__ */ B("div", { className: "mx-1 h-4 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" }, void 0, !1, {
							fileName: W,
							lineNumber: 276,
							columnNumber: 15
						}, void 0),
						Vt.map((e) => {
							let n = u.width === e && u.align !== "full";
							return /* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => t({
									width: e,
									align: u.align === "full" ? "center" : u.align
								}),
								className: `h-7 shrink-0 whitespace-nowrap rounded-lg px-2 font-mono text-[11px] font-medium tabular-nums transition-colors ${n ? "bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`,
								children: e
							}, e, !1, {
								fileName: W,
								lineNumber: 282,
								columnNumber: 19
							}, void 0);
						}),
						/* @__PURE__ */ B("div", { className: "mx-1 h-4 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" }, void 0, !1, {
							fileName: W,
							lineNumber: 302,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Crop, rotate & flip",
							onClick: () => S(!0),
							className: "flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
							children: [/* @__PURE__ */ B(ye, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 311,
								columnNumber: 17
							}, void 0), "Crop"]
						}, void 0, !0, {
							fileName: W,
							lineNumber: 305,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: `Corner radius: ${u.radius || "md"}`,
							onClick: me,
							className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
							children: /* @__PURE__ */ B(it, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 322,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 316,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Toggle subtle frame border",
							onClick: () => t({ border: !u.border }),
							className: `flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${u.border ? "bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`,
							children: /* @__PURE__ */ B(Se, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 336,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 326,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Edit alt text & image link",
							onClick: () => {
								ee(u.alt || ""), ne(u.href || ""), ie(null), E((e) => !e);
							},
							className: `flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${T || u.href ? "bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`,
							children: /* @__PURE__ */ B(Fe, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 355,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 340,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Inspect fullscreen",
							onClick: () => w(!0),
							className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
							children: /* @__PURE__ */ B(L, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 365,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 359,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Replace image file",
							onClick: () => f.current?.click(),
							className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
							children: /* @__PURE__ */ B(mt, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 375,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 369,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Delete image",
							onClick: i,
							className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/20 dark:hover:text-red-400",
							children: /* @__PURE__ */ B(ut, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: W,
								lineNumber: 385,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: W,
							lineNumber: 379,
							columnNumber: 15
						}, void 0)
					]
				}, void 0, !0, {
					fileName: W,
					lineNumber: 227,
					columnNumber: 13
				}, void 0)
			}, void 0, !1, {
				fileName: W,
				lineNumber: 222,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ B("div", {
				style: he,
				children: [/* @__PURE__ */ B("div", {
					ref: d,
					className: `relative transition-shadow ${n && A ? "ring-2 ring-[#2563EB] ring-offset-2 ring-offset-white dark:ring-offset-[#121723]" : ""} ${Bt[u.radius || "md"]}`,
					children: [
						T && n && A && /* @__PURE__ */ B("div", {
							contentEditable: !1,
							onMouseDown: (e) => e.stopPropagation(),
							onKeyDown: (e) => {
								e.key === "Enter" ? (e.preventDefault(), F()) : e.key === "Escape" && E(!1);
							},
							className: "no-print absolute top-2 left-1/2 z-30 w-72 -translate-x-1/2 rounded-xl border border-[#E4E7EC] bg-white p-3.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
							children: [/* @__PURE__ */ B("div", {
								className: "mb-2.5 flex items-center justify-between",
								children: [/* @__PURE__ */ B("span", {
									className: "text-xs font-semibold text-slate-900 dark:text-slate-100",
									children: "Image Metadata & Link"
								}, void 0, !1, {
									fileName: W,
									lineNumber: 418,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => E(!1),
									className: "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200",
									children: /* @__PURE__ */ B(gt, { className: "h-3.5 w-3.5" }, void 0, !1, {
										fileName: W,
										lineNumber: 426,
										columnNumber: 19
									}, void 0)
								}, void 0, !1, {
									fileName: W,
									lineNumber: 421,
									columnNumber: 17
								}, void 0)]
							}, void 0, !0, {
								fileName: W,
								lineNumber: 417,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ B("div", {
								className: "space-y-2.5",
								children: [
									/* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("label", {
										className: "mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400",
										children: "Alt text (accessibility & SEO)"
									}, void 0, !1, {
										fileName: W,
										lineNumber: 431,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ B("input", {
										type: "text",
										value: D,
										onChange: (e) => ee(e.target.value),
										placeholder: "Describe this image...",
										className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
									}, void 0, !1, {
										fileName: W,
										lineNumber: 434,
										columnNumber: 19
									}, void 0)] }, void 0, !0, {
										fileName: W,
										lineNumber: 430,
										columnNumber: 17
									}, void 0),
									/* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("label", {
										className: "mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400",
										children: "Click-through URL (optional)"
									}, void 0, !1, {
										fileName: W,
										lineNumber: 443,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ B("input", {
										type: "text",
										value: te,
										onChange: (e) => ne(e.target.value),
										placeholder: "https://example.com",
										className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
									}, void 0, !1, {
										fileName: W,
										lineNumber: 446,
										columnNumber: 19
									}, void 0)] }, void 0, !0, {
										fileName: W,
										lineNumber: 442,
										columnNumber: 17
									}, void 0),
									re && /* @__PURE__ */ B("p", {
										className: "text-[11px] text-red-500",
										children: re
									}, void 0, !1, {
										fileName: W,
										lineNumber: 454,
										columnNumber: 31
									}, void 0),
									/* @__PURE__ */ B("div", {
										className: "flex justify-end gap-2 pt-1",
										children: [/* @__PURE__ */ B("button", {
											type: "button",
											onClick: () => E(!1),
											className: "rounded-lg px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
											children: "Cancel"
										}, void 0, !1, {
											fileName: W,
											lineNumber: 456,
											columnNumber: 19
										}, void 0), /* @__PURE__ */ B("button", {
											type: "button",
											onClick: F,
											className: "flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-medium text-white hover:bg-blue-700",
											children: [/* @__PURE__ */ B(pe, { className: "h-3 w-3" }, void 0, !1, {
												fileName: W,
												lineNumber: 468,
												columnNumber: 21
											}, void 0), "Save"]
										}, void 0, !0, {
											fileName: W,
											lineNumber: 463,
											columnNumber: 19
										}, void 0)]
									}, void 0, !0, {
										fileName: W,
										lineNumber: 455,
										columnNumber: 17
									}, void 0)
								]
							}, void 0, !0, {
								fileName: W,
								lineNumber: 429,
								columnNumber: 15
							}, void 0)]
						}, void 0, !0, {
							fileName: W,
							lineNumber: 404,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ B("input", {
							ref: f,
							type: "file",
							accept: "image/*",
							style: { display: "none" },
							onChange: (e) => {
								let t = e.target.files?.[0];
								t && fe(t), e.target.value = "";
							}
						}, void 0, !1, {
							fileName: W,
							lineNumber: 477,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ B("div", {
							"data-drag-handle": A && !p ? "" : void 0,
							draggable: A && !p,
							onDragStart: () => g(!0),
							onDragEnd: () => g(!1),
							onDoubleClick: () => {
								!k && u.src && w(!0);
							},
							className: `relative overflow-hidden ${Bt[u.radius || "md"]} ${A && !p ? "cursor-grab active:cursor-grabbing" : ""} ${u.border ? "border border-[#CBD2DF] bg-white p-1.5 dark:border-[#33415C] dark:bg-[#171E2E]" : ""}`,
							children: [
								A && !k && u.src && /* @__PURE__ */ B("div", {
									"data-drag-handle": "",
									draggable: !0,
									contentEditable: !1,
									title: "Drag to move image",
									className: `no-print absolute top-2 left-5 z-20 flex h-7 items-center gap-1 rounded-lg border border-white/20 bg-slate-900/75 px-2 text-[11px] font-medium text-white shadow-sm backdrop-blur-xs transition-opacity cursor-grab active:cursor-grabbing ${n || h ? "opacity-100" : "opacity-0 group-hover:opacity-95"}`,
									children: [/* @__PURE__ */ B(Ce, { className: "h-3.5 w-3.5" }, void 0, !1, {
										fileName: W,
										lineNumber: 519,
										columnNumber: 17
									}, void 0), /* @__PURE__ */ B("span", { children: "Move" }, void 0, !1, {
										fileName: W,
										lineNumber: 520,
										columnNumber: 17
									}, void 0)]
								}, void 0, !0, {
									fileName: W,
									lineNumber: 508,
									columnNumber: 15
								}, void 0),
								k || !u.src ? /* @__PURE__ */ B("div", {
									className: "flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-lg bg-[#F1F3F7] p-6 text-center dark:bg-[#171E2E]",
									children: [
										/* @__PURE__ */ B(Oe, { className: "h-7 w-7 text-slate-400" }, void 0, !1, {
											fileName: W,
											lineNumber: 526,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ B("p", {
											className: "text-sm font-medium text-slate-700 dark:text-slate-200",
											children: u.alt || "Image unavailable"
										}, void 0, !1, {
											fileName: W,
											lineNumber: 527,
											columnNumber: 17
										}, void 0),
										A && /* @__PURE__ */ B("button", {
											type: "button",
											onMouseDown: (e) => e.stopPropagation(),
											onClick: () => f.current?.click(),
											className: "mt-1 rounded-lg border border-[#E4E7EC] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-200",
											children: "Replace Image"
										}, void 0, !1, {
											fileName: W,
											lineNumber: 531,
											columnNumber: 19
										}, void 0)
									]
								}, void 0, !0, {
									fileName: W,
									lineNumber: 525,
									columnNumber: 15
								}, void 0) : /* @__PURE__ */ B("img", {
									src: u.src,
									alt: u.alt || u.caption || "Inserted document image",
									title: u.title || void 0,
									referrerPolicy: "no-referrer",
									onError: () => oe(!0),
									className: `pointer-events-none block h-auto w-full select-none object-cover ${Bt[u.radius || "md"]}`,
									draggable: !1
								}, void 0, !1, {
									fileName: W,
									lineNumber: 542,
									columnNumber: 15
								}, void 0),
								ae && /* @__PURE__ */ B("div", {
									className: "absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[1px]",
									children: /* @__PURE__ */ B("div", {
										className: "rounded-lg bg-slate-900/90 px-3.5 py-2 text-xs font-medium text-white shadow",
										children: "Uploading image..."
									}, void 0, !1, {
										fileName: W,
										lineNumber: 556,
										columnNumber: 17
									}, void 0)
								}, void 0, !1, {
									fileName: W,
									lineNumber: 555,
									columnNumber: 15
								}, void 0),
								p && /* @__PURE__ */ B("div", {
									className: "pointer-events-none absolute right-2.5 bottom-2.5 rounded-md bg-slate-900/85 px-2 py-1 font-mono text-[11px] font-medium tabular-nums text-white shadow",
									children: [
										_ || u.width,
										" · ",
										y,
										"px"
									]
								}, void 0, !0, {
									fileName: W,
									lineNumber: 564,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, !0, {
							fileName: W,
							lineNumber: 490,
							columnNumber: 11
						}, void 0),
						A && /* @__PURE__ */ B(z, { children: [
							/* @__PURE__ */ B("div", {
								contentEditable: !1,
								draggable: !1,
								onMouseDown: (e) => e.stopPropagation(),
								onPointerDown: (e) => N("left", e),
								title: "Drag to resize",
								className: `no-print absolute top-1/2 left-1.5 z-20 h-10 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full bg-[#2563EB] shadow transition-opacity ${n || p ? "opacity-100" : "opacity-0 group-hover:opacity-80"}`
							}, void 0, !1, {
								fileName: W,
								lineNumber: 573,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								contentEditable: !1,
								draggable: !1,
								onMouseDown: (e) => e.stopPropagation(),
								onPointerDown: (e) => N("right", e),
								title: "Drag to resize",
								className: `no-print absolute top-1/2 right-1.5 z-20 h-10 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full bg-[#2563EB] shadow transition-opacity ${n || p ? "opacity-100" : "opacity-0 group-hover:opacity-80"}`
							}, void 0, !1, {
								fileName: W,
								lineNumber: 583,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ B("div", {
								contentEditable: !1,
								draggable: !1,
								onMouseDown: (e) => e.stopPropagation(),
								onPointerDown: (e) => N("right", e),
								title: "Drag corner to resize",
								className: `no-print absolute right-1.5 bottom-1.5 z-20 h-3.5 w-3.5 cursor-nwse-resize rounded-sm border-2 border-white bg-[#2563EB] shadow transition-opacity ${n || p ? "opacity-100" : "opacity-0 group-hover:opacity-90"}`
							}, void 0, !1, {
								fileName: W,
								lineNumber: 593,
								columnNumber: 15
							}, void 0)
						] }, void 0, !0, {
							fileName: W,
							lineNumber: 572,
							columnNumber: 13
						}, void 0)
					]
				}, void 0, !0, {
					fileName: W,
					lineNumber: 393,
					columnNumber: 11
				}, void 0), (A || u.caption) && /* @__PURE__ */ B("figcaption", {
					contentEditable: !1,
					onMouseDown: (e) => e.stopPropagation(),
					className: "mt-2",
					children: A ? /* @__PURE__ */ B("input", {
						type: "text",
						value: u.caption || "",
						onChange: (e) => t({ caption: e.target.value }),
						placeholder: "Add a caption...",
						style: {
							border: "none",
							boxShadow: "none",
							background: "transparent",
							padding: "2px 4px"
						},
						className: "w-full border-0 bg-transparent text-center text-xs text-slate-500 shadow-none outline-none placeholder:text-slate-400/70 focus:text-slate-800 dark:text-slate-400 dark:focus:text-slate-200"
					}, void 0, !1, {
						fileName: W,
						lineNumber: 615,
						columnNumber: 17
					}, void 0) : /* @__PURE__ */ B("span", {
						className: "block text-center text-xs text-slate-500 dark:text-slate-400",
						children: u.caption
					}, void 0, !1, {
						fileName: W,
						lineNumber: 624,
						columnNumber: 17
					}, void 0)
				}, void 0, !1, {
					fileName: W,
					lineNumber: 609,
					columnNumber: 13
				}, void 0)]
			}, void 0, !0, {
				fileName: W,
				lineNumber: 392,
				columnNumber: 9
			}, void 0)]
		}, void 0, !0, {
			fileName: W,
			lineNumber: 211,
			columnNumber: 7
		}, void 0),
		x && u.src && /* @__PURE__ */ B(zt, {
			src: u.src,
			onClose: () => S(!1),
			onApply: fe
		}, void 0, !1, {
			fileName: W,
			lineNumber: 635,
			columnNumber: 9
		}, void 0),
		C && u.src && (typeof document < "u" ? St(/* @__PURE__ */ B("div", {
			className: "noman-editor-portal fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/88 p-6 backdrop-blur-xs",
			onClick: () => w(!1),
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Image preview",
			children: [
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => w(!1),
					className: "absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20",
					"aria-label": "Close preview",
					children: /* @__PURE__ */ B(gt, { className: "h-5 w-5" }, void 0, !1, {
						fileName: W,
						lineNumber: 660,
						columnNumber: 19
					}, void 0)
				}, void 0, !1, {
					fileName: W,
					lineNumber: 654,
					columnNumber: 17
				}, void 0),
				/* @__PURE__ */ B("img", {
					src: u.src,
					alt: u.alt || u.caption || "Preview",
					referrerPolicy: "no-referrer",
					className: "max-h-[82vh] max-w-[90vw] rounded-xl object-contain shadow-2xl",
					onClick: (e) => e.stopPropagation()
				}, void 0, !1, {
					fileName: W,
					lineNumber: 662,
					columnNumber: 17
				}, void 0),
				u.caption && /* @__PURE__ */ B("p", {
					className: "mt-4 max-w-2xl text-center text-sm text-slate-200",
					children: u.caption
				}, void 0, !1, {
					fileName: W,
					lineNumber: 670,
					columnNumber: 19
				}, void 0)
			]
		}, void 0, !0, {
			fileName: W,
			lineNumber: 647,
			columnNumber: 15
		}, void 0), document.body) : null)
	] }, void 0, !0, {
		fileName: W,
		lineNumber: 210,
		columnNumber: 5
	}, void 0);
}, Wt = vt.create({
	name: "dynamicImage",
	group: "block",
	atom: !0,
	draggable: !0,
	selectable: !0,
	addOptions() {
		return {
			onImageUpload: void 0,
			onNotify: void 0
		};
	},
	addAttributes() {
		return {
			src: {
				default: "",
				parseHTML: (e) => H((e.tagName === "IMG" ? e : e.querySelector("img"))?.getAttribute("src") || "") || ""
			},
			alt: {
				default: "",
				parseHTML: (e) => (e.tagName === "IMG" ? e : e.querySelector("img"))?.getAttribute("alt") || ""
			},
			title: {
				default: "",
				parseHTML: (e) => (e.tagName === "IMG" ? e : e.querySelector("img"))?.getAttribute("title") || ""
			},
			caption: {
				default: "",
				parseHTML: (e) => e.tagName === "FIGURE" ? e.querySelector("figcaption")?.textContent?.trim() || e.getAttribute("data-caption") || "" : e.getAttribute("data-caption") || ""
			},
			width: {
				default: "100%",
				parseHTML: (e) => {
					let t = e.querySelector("img");
					return e.getAttribute("data-width") || t?.style?.width || e.style?.width || "100%";
				}
			},
			align: {
				default: "center",
				parseHTML: (e) => e.getAttribute("data-align") || e.style?.textAlign || "center"
			},
			radius: {
				default: "md",
				parseHTML: (e) => e.getAttribute("data-radius") || "md"
			},
			border: {
				default: !1,
				parseHTML: (e) => e.getAttribute("data-border") === "true"
			},
			href: {
				default: "",
				parseHTML: (e) => V(e.querySelector("a")?.getAttribute("href") || "") || ""
			}
		};
	},
	parseHTML() {
		return [{ tag: "figure[data-type=\"dynamic-image\"]" }, {
			tag: "img[src]",
			getAttrs: (e) => {
				let t = e;
				if (t.closest("figure[data-type=\"dynamic-image\"]")) return !1;
				let n = H(t.getAttribute("src") || "");
				return n ? {
					src: n,
					alt: t.getAttribute("alt") || "",
					title: t.getAttribute("title") || ""
				} : !1;
			}
		}];
	},
	renderHTML({ node: e }) {
		let t = e.attrs, n = H(t.src) || "", r = t.href ? V(t.href) : null, i = t.align || "center", a = i === "full" ? "100%" : t.width || "100%", o = i === "left" ? "left" : i === "right" ? "right" : "center", s = [
			"display: inline-block",
			`width: ${a}`,
			"max-width: 100%",
			"height: auto",
			"box-sizing: border-box",
			`border-radius: ${{
				none: "0px",
				sm: "6px",
				md: "12px",
				lg: "20px"
			}[t.radius] || "12px"}`,
			t.border ? "border: 1px solid #CBD2DF; padding: 4px; background: #FFFFFF" : ""
		].filter(Boolean).join("; "), c = ["img", {
			src: n,
			alt: t.alt || t.caption || "Document image",
			title: t.title || void 0,
			referrerpolicy: "no-referrer",
			style: s
		}], l = [r ? [
			"a",
			{
				href: r,
				target: "_blank",
				rel: "noopener noreferrer",
				style: "display: inline-block; max-width: 100%;"
			},
			c
		] : c];
		t.caption && t.caption.trim() && l.push([
			"figcaption",
			{ style: `display: block; margin-top: 6px; font-size: 13px; color: #64748b; text-align: ${o};` },
			t.caption.trim()
		]);
		let u = [
			"display: block",
			"width: 100%",
			"max-width: 100%",
			"margin: 16px 0",
			`text-align: ${o}`
		].join("; ");
		return [
			"figure",
			yt({
				"data-type": "dynamic-image",
				"data-align": i,
				"data-width": a,
				"data-radius": t.radius || "md",
				"data-border": String(!!t.border),
				"data-caption": t.caption || "",
				style: u
			}),
			...l
		];
	},
	addNodeView() {
		return u(Ut);
	},
	addCommands() {
		return { insertDynamicImage: (e) => ({ commands: t }) => {
			let n = H(e.src);
			return n ? t.insertContent([{
				type: this.name,
				attrs: {
					src: n,
					alt: e.alt || "",
					title: e.title || "",
					caption: e.caption || "",
					width: e.width || "85%",
					align: e.align || "center",
					radius: e.radius || "md",
					border: e.border ?? !1,
					href: e.href && V(e.href) || ""
				}
			}, { type: "paragraph" }]) : !1;
		} };
	}
}), G = "/app/applet/src/components/editor/extensions/CustomBlocks.tsx", Gt = {
	info: {
		label: "Info",
		icon: Me,
		color: "text-blue-600 dark:text-blue-400"
	},
	tip: {
		label: "Tip",
		icon: Pe,
		color: "text-emerald-600 dark:text-emerald-400"
	},
	warning: {
		label: "Warning",
		icon: oe,
		color: "text-amber-600 dark:text-amber-400"
	},
	note: {
		label: "Note",
		icon: at,
		color: "text-slate-600 dark:text-slate-300"
	}
}, Kt = ({ node: e, updateAttributes: t, editor: n, deleteNode: r }) => {
	let i = e.attrs.variant || "info", a = Gt[i] || Gt.info, o = a.icon, s = [
		"info",
		"tip",
		"warning",
		"note"
	];
	return /* @__PURE__ */ B(l, {
		as: "div",
		"data-type": "callout",
		"data-variant": i,
		className: "group relative my-4 rounded-xl border px-4 py-3.5 transition-colors",
		children: /* @__PURE__ */ B("div", {
			className: "flex items-start gap-3",
			children: [
				/* @__PURE__ */ B("button", {
					type: "button",
					contentEditable: !1,
					disabled: !n.isEditable,
					onClick: () => {
						t({ variant: s[(s.indexOf(i) + 1) % s.length] });
					},
					title: n.isEditable ? `Callout: ${a.label} (click to switch style)` : a.label,
					className: `mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/5 bg-white/80 dark:border-white/10 dark:bg-slate-900/70 ${a.color} ${n.isEditable ? "cursor-pointer hover:scale-105 transition-transform" : "cursor-default"}`,
					children: /* @__PURE__ */ B(o, { className: "h-4 w-4" }, void 0, !1, {
						fileName: G,
						lineNumber: 99,
						columnNumber: 11
					}, void 0)
				}, void 0, !1, {
					fileName: G,
					lineNumber: 89,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "min-w-0 flex-1",
					children: /* @__PURE__ */ B(c, { className: "outline-none [&>p:first-child]:mt-0 [&>p:last-child]:mb-0" }, void 0, !1, {
						fileName: G,
						lineNumber: 102,
						columnNumber: 11
					}, void 0)
				}, void 0, !1, {
					fileName: G,
					lineNumber: 101,
					columnNumber: 9
				}, void 0),
				n.isEditable && /* @__PURE__ */ B("button", {
					type: "button",
					contentEditable: !1,
					onClick: r,
					title: "Remove callout",
					className: "opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-slate-400 hover:text-red-500",
					children: /* @__PURE__ */ B(ut, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: G,
						lineNumber: 112,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: G,
					lineNumber: 105,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: G,
			lineNumber: 88,
			columnNumber: 7
		}, void 0)
	}, void 0, !1, {
		fileName: G,
		lineNumber: 82,
		columnNumber: 5
	}, void 0);
}, qt = vt.create({
	name: "callout",
	group: "block",
	content: "block+",
	defining: !0,
	addAttributes() {
		return { variant: {
			default: "info",
			parseHTML: (e) => e.getAttribute("data-variant") || "info",
			renderHTML: (e) => ({ "data-variant": e.variant })
		} };
	},
	parseHTML() {
		return [{ tag: "div[data-type=\"callout\"]" }];
	},
	renderHTML({ HTMLAttributes: e }) {
		return [
			"div",
			yt({ "data-type": "callout" }, e),
			0
		];
	},
	addNodeView() {
		return u(Kt);
	},
	addCommands() {
		return {
			setCallout: (e = "info") => ({ commands: t }) => t.wrapIn(this.name, { variant: e }),
			toggleCallout: (e = "info") => ({ commands: t }) => t.toggleWrap(this.name, { variant: e })
		};
	}
}), Jt = ({ node: e, updateAttributes: t, editor: n, deleteNode: r }) => {
	let [i, a] = o(!0), s = e.attrs.title || "Toggle section";
	return /* @__PURE__ */ B(l, {
		as: "div",
		"data-type": "toggle-block",
		className: "group my-4 rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]",
		children: [/* @__PURE__ */ B("div", {
			contentEditable: !1,
			className: "flex items-center gap-2 px-3.5 py-2.5 border-b border-transparent data-[open=true]:border-[#E4E7EC] dark:data-[open=true]:border-[#232B3D]",
			"data-open": i,
			children: [
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => a((e) => !e),
					className: "flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
					"aria-label": i ? "Collapse section" : "Expand section",
					children: i ? /* @__PURE__ */ B(P, { className: "h-4 w-4" }, void 0, !1, {
						fileName: G,
						lineNumber: 187,
						columnNumber: 21
					}, void 0) : /* @__PURE__ */ B(me, { className: "h-4 w-4" }, void 0, !1, {
						fileName: G,
						lineNumber: 187,
						columnNumber: 59
					}, void 0)
				}, void 0, !1, {
					fileName: G,
					lineNumber: 181,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("input", {
					type: "text",
					value: s,
					readOnly: !n.isEditable,
					onChange: (e) => t({ title: e.target.value }),
					placeholder: "Section title...",
					className: "w-full bg-transparent text-sm font-semibold text-slate-900 outline-none dark:text-slate-100"
				}, void 0, !1, {
					fileName: G,
					lineNumber: 189,
					columnNumber: 9
				}, void 0),
				n.isEditable && /* @__PURE__ */ B("button", {
					type: "button",
					onClick: r,
					title: "Delete toggle block",
					className: "opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-slate-400 hover:text-red-500",
					children: /* @__PURE__ */ B(ut, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: G,
						lineNumber: 204,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: G,
					lineNumber: 198,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: G,
			lineNumber: 176,
			columnNumber: 7
		}, void 0), /* @__PURE__ */ B("div", {
			className: i ? "px-4 py-3" : "hidden",
			children: /* @__PURE__ */ B(c, { className: "outline-none [&>p:first-child]:mt-0 [&>p:last-child]:mb-0" }, void 0, !1, {
				fileName: G,
				lineNumber: 209,
				columnNumber: 9
			}, void 0)
		}, void 0, !1, {
			fileName: G,
			lineNumber: 208,
			columnNumber: 7
		}, void 0)]
	}, void 0, !0, {
		fileName: G,
		lineNumber: 171,
		columnNumber: 5
	}, void 0);
}, Yt = vt.create({
	name: "toggleBlock",
	group: "block",
	content: "block+",
	defining: !0,
	addAttributes() {
		return { title: {
			default: "Toggle section",
			parseHTML: (e) => e.getAttribute("data-title") || e.querySelector("summary")?.textContent?.trim() || "Toggle section",
			renderHTML: (e) => ({ "data-title": e.title })
		} };
	},
	parseHTML() {
		return [{ tag: "details[data-type=\"toggle-block\"]" }];
	},
	renderHTML({ node: e, HTMLAttributes: t }) {
		return [
			"details",
			yt({
				"data-type": "toggle-block",
				open: "open"
			}, t),
			[
				"summary",
				{},
				e.attrs.title || "Toggle section"
			],
			[
				"div",
				{},
				0
			]
		];
	},
	addNodeView() {
		return u(Jt);
	},
	addCommands() {
		return { insertToggleBlock: (e = "Collapsible details") => ({ commands: t }) => t.insertContent({
			type: this.name,
			attrs: { title: e },
			content: [{
				type: "paragraph",
				content: [{
					type: "text",
					text: "Write hidden or expandable notes here..."
				}]
			}]
		}) };
	}
}), Xt = vt.create({
	name: "videoEmbed",
	group: "block",
	atom: !0,
	draggable: !0,
	addAttributes() {
		return { src: {
			default: null,
			parseHTML: (e) => jt(e.querySelector("iframe")?.getAttribute("src") || e.getAttribute("data-src") || "")
		} };
	},
	parseHTML() {
		return [{ tag: "div[data-type=\"video-embed\"]" }];
	},
	renderHTML({ node: e }) {
		let t = jt(e.attrs.src || "");
		return t ? [
			"div",
			{
				"data-type": "video-embed",
				"data-src": t
			},
			["iframe", {
				src: t,
				title: "Embedded video",
				frameborder: "0",
				loading: "lazy",
				referrerpolicy: "strict-origin-when-cross-origin",
				allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
				allowfullscreen: "true"
			}]
		] : [
			"div",
			{ "data-type": "video-embed" },
			"Invalid video embed URL"
		];
	},
	addCommands() {
		return { insertVideoEmbed: (e) => ({ commands: t }) => {
			let n = jt(e);
			return n ? t.insertContent({
				type: this.name,
				attrs: { src: n }
			}) : !1;
		} };
	}
}), Zt = vt.create({
	name: "pageBreak",
	group: "block",
	atom: !0,
	parseHTML() {
		return [{ tag: "div[data-type=\"page-break\"]" }];
	},
	renderHTML() {
		return ["div", {
			"data-type": "page-break",
			role: "separator"
		}];
	},
	addCommands() {
		return { insertPageBreak: () => ({ commands: e }) => e.insertContent([{ type: this.name }, { type: "paragraph" }]) };
	}
}), Qt = _t.create({
	name: "indent",
	addGlobalAttributes() {
		return [{
			types: [
				"paragraph",
				"heading",
				"blockquote"
			],
			attributes: { indent: {
				default: 0,
				parseHTML: (e) => {
					let t = e.getAttribute("data-indent"), n = t ? parseInt(t, 10) : 0;
					return Number.isFinite(n) ? Math.max(0, Math.min(6, n)) : 0;
				},
				renderHTML: (e) => {
					let t = Number(e.indent || 0);
					return t ? {
						"data-indent": String(t),
						style: `margin-left: ${t * 2}rem`
					} : {};
				}
			} }
		}];
	},
	addCommands() {
		let e = (e) => ({ tr: t, state: n, dispatch: r }) => {
			let { from: i, to: a } = n.selection, o = !1;
			return n.doc.nodesBetween(i, a, (n, r) => {
				if ([
					"paragraph",
					"heading",
					"blockquote"
				].includes(n.type.name)) {
					let i = Number(n.attrs.indent || 0), a = Math.max(0, Math.min(6, i + e));
					a !== i && (t.setNodeMarkup(r, void 0, {
						...n.attrs,
						indent: a
					}), o = !0);
				}
			}), o && r && r(t), o;
		};
		return {
			indent: () => e(1),
			outdent: () => e(-1)
		};
	}
}), $t = C.extend({ addAttributes() {
	return {
		...this.parent?.(),
		backgroundColor: {
			default: null,
			parseHTML: (e) => e.style.backgroundColor || null,
			renderHTML: (e) => e.backgroundColor ? { style: `background-color: ${e.backgroundColor}` } : {}
		}
	};
} }), en = w.extend({ addAttributes() {
	return {
		...this.parent?.(),
		backgroundColor: {
			default: null,
			parseHTML: (e) => e.style.backgroundColor || null,
			renderHTML: (e) => e.backgroundColor ? { style: `background-color: ${e.backgroundColor}` } : {}
		}
	};
} }), K = new Tt("scribeKitSearch");
function tn(e, t, n) {
	if (!t) return [];
	let r = [], i = n ? t : t.toLowerCase();
	return e.descendants((e, a) => {
		if (!e.isText || !e.text) return;
		let o = n ? e.text : e.text.toLowerCase(), s = o.indexOf(i);
		for (; s !== -1;) r.push({
			from: a + s,
			to: a + s + t.length
		}), s = o.indexOf(i, s + Math.max(1, t.length));
	}), r;
}
var nn = _t.create({
	name: "searchAndReplace",
	addStorage() {
		return {
			searchTerm: "",
			replaceTerm: "",
			caseSensitive: !1,
			results: [],
			currentIndex: 0
		};
	},
	addCommands() {
		return {
			setSearchTerm: (e) => ({ editor: t, dispatch: n }) => (this.storage.searchTerm = e, this.storage.currentIndex = 0, n && t.view.dispatch(t.state.tr.setMeta(K, { updated: !0 })), !0),
			setReplaceTerm: (e) => () => (this.storage.replaceTerm = e, !0),
			setCaseSensitive: (e) => ({ editor: t, dispatch: n }) => (this.storage.caseSensitive = e, this.storage.currentIndex = 0, n && t.view.dispatch(t.state.tr.setMeta(K, { updated: !0 })), !0),
			nextSearchResult: () => ({ editor: e, dispatch: t }) => {
				let n = this.storage.results.length;
				if (n === 0) return !1;
				this.storage.currentIndex = (this.storage.currentIndex + 1) % n;
				let r = this.storage.results[this.storage.currentIndex];
				if (t && r) {
					let t = e.state.tr.setMeta(K, { updated: !0 });
					e.view.dispatch(t), e.commands.setTextSelection(r);
					let n = e.view.domAtPos(r.from).node;
					n instanceof Element ? n.scrollIntoView({
						behavior: "smooth",
						block: "center"
					}) : n.parentElement && n.parentElement.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
				}
				return !0;
			},
			prevSearchResult: () => ({ editor: e, dispatch: t }) => {
				let n = this.storage.results.length;
				if (n === 0) return !1;
				this.storage.currentIndex = (this.storage.currentIndex - 1 + n) % n;
				let r = this.storage.results[this.storage.currentIndex];
				if (t && r) {
					let t = e.state.tr.setMeta(K, { updated: !0 });
					e.view.dispatch(t), e.commands.setTextSelection(r);
					let n = e.view.domAtPos(r.from).node;
					n instanceof Element ? n.scrollIntoView({
						behavior: "smooth",
						block: "center"
					}) : n.parentElement && n.parentElement.scrollIntoView({
						behavior: "smooth",
						block: "center"
					});
				}
				return !0;
			},
			replaceCurrent: () => ({ tr: e, dispatch: t }) => {
				let n = this.storage.results[this.storage.currentIndex];
				return n ? (t && (e.insertText(this.storage.replaceTerm, n.from, n.to), e.setMeta(K, { updated: !0 }), t(e)), !0) : !1;
			},
			replaceAll: () => ({ tr: e, dispatch: t }) => {
				if (this.storage.results.length === 0) return !1;
				if (t) {
					for (let t = this.storage.results.length - 1; t >= 0; t--) {
						let n = this.storage.results[t];
						e.insertText(this.storage.replaceTerm, n.from, n.to);
					}
					e.setMeta(K, { updated: !0 }), t(e);
				}
				return !0;
			},
			clearSearch: () => ({ editor: e, dispatch: t }) => (this.storage.searchTerm = "", this.storage.results = [], this.storage.currentIndex = 0, t && e.view.dispatch(e.state.tr.setMeta(K, { updated: !0 })), !0)
		};
	},
	addProseMirrorPlugins() {
		let e = this.storage;
		return [new wt({
			key: K,
			state: {
				init: () => Dt.empty,
				apply: (t, n, r, i) => {
					if (!e.searchTerm) return e.results = [], e.currentIndex = 0, Dt.empty;
					if (t.docChanged || t.getMeta(K)) {
						let t = tn(i.doc, e.searchTerm, e.caseSensitive);
						e.results = t, e.currentIndex >= t.length && (e.currentIndex = Math.max(0, t.length - 1));
						let n = t.map((t, n) => Et.inline(t.from, t.to, { class: n === e.currentIndex ? "sk-search-match-active" : "sk-search-match" }));
						return Dt.create(i.doc, n);
					}
					return n.map(t.mapping, t.doc);
				}
			},
			props: { decorations(e) {
				return this.getState(e);
			} }
		})];
	}
}), q = "/app/applet/src/components/editor/components/CodeBlockView.tsx", rn = [
	{
		value: "",
		label: "Plain Text"
	},
	{
		value: "typescript",
		label: "TypeScript"
	},
	{
		value: "javascript",
		label: "JavaScript"
	},
	{
		value: "xml",
		label: "HTML / XML"
	},
	{
		value: "css",
		label: "CSS"
	},
	{
		value: "json",
		label: "JSON"
	},
	{
		value: "python",
		label: "Python"
	},
	{
		value: "bash",
		label: "Bash / Shell"
	},
	{
		value: "sql",
		label: "SQL"
	},
	{
		value: "go",
		label: "Go"
	},
	{
		value: "rust",
		label: "Rust"
	},
	{
		value: "markdown",
		label: "Markdown"
	}
], an = ({ node: e, updateAttributes: t, editor: n }) => {
	let [r, i] = o(!1), a = e.attrs.language || "";
	return /* @__PURE__ */ B(l, {
		className: "my-4 overflow-hidden rounded-xl border border-[#232B3D] bg-[#0F141F]",
		children: [/* @__PURE__ */ B("div", {
			contentEditable: !1,
			className: "flex items-center justify-between border-b border-white/10 bg-[#151C2B] px-3.5 py-2",
			children: [/* @__PURE__ */ B("select", {
				value: a,
				disabled: !n.isEditable,
				onChange: (e) => t({ language: e.target.value }),
				"aria-label": "Code language",
				className: "rounded-md bg-transparent text-xs font-medium text-slate-300 outline-none focus:text-white disabled:opacity-80",
				children: rn.map((e) => /* @__PURE__ */ B("option", {
					value: e.value,
					className: "bg-[#151C2B] text-slate-100",
					children: e.label
				}, e.value, !1, {
					fileName: q,
					lineNumber: 52,
					columnNumber: 13
				}, void 0))
			}, void 0, !1, {
				fileName: q,
				lineNumber: 44,
				columnNumber: 9
			}, void 0), /* @__PURE__ */ B("button", {
				type: "button",
				onClick: async () => {
					try {
						await navigator.clipboard.writeText(e.textContent), i(!0), setTimeout(() => i(!1), 1600);
					} catch {}
				},
				className: "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors",
				children: r ? /* @__PURE__ */ B(z, { children: [/* @__PURE__ */ B(pe, { className: "h-3.5 w-3.5 text-emerald-400" }, void 0, !1, {
					fileName: q,
					lineNumber: 65,
					columnNumber: 15
				}, void 0), "Copied"] }, void 0, !0, {
					fileName: q,
					lineNumber: 64,
					columnNumber: 13
				}, void 0) : /* @__PURE__ */ B(z, { children: [/* @__PURE__ */ B(ve, { className: "h-3.5 w-3.5" }, void 0, !1, {
					fileName: q,
					lineNumber: 70,
					columnNumber: 15
				}, void 0), "Copy"] }, void 0, !0, {
					fileName: q,
					lineNumber: 69,
					columnNumber: 13
				}, void 0)
			}, void 0, !1, {
				fileName: q,
				lineNumber: 58,
				columnNumber: 9
			}, void 0)]
		}, void 0, !0, {
			fileName: q,
			lineNumber: 40,
			columnNumber: 7
		}, void 0), /* @__PURE__ */ B("pre", {
			className: "!my-0 !rounded-none !border-0 !bg-transparent !p-4",
			children: /* @__PURE__ */ B("code", {
				className: "block",
				children: /* @__PURE__ */ B(c, {}, void 0, !1, {
					fileName: q,
					lineNumber: 78,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: q,
				lineNumber: 77,
				columnNumber: 9
			}, void 0)
		}, void 0, !1, {
			fileName: q,
			lineNumber: 76,
			columnNumber: 7
		}, void 0)]
	}, void 0, !0, {
		fileName: q,
		lineNumber: 39,
		columnNumber: 5
	}, void 0);
}, J = "/app/applet/src/components/editor/components/Toolbar.tsx", on = [
	{
		label: "Default Sans",
		value: ""
	},
	{
		label: "Source Serif",
		value: "\"Source Serif 4\", Georgia, serif"
	},
	{
		label: "Georgia Serif",
		value: "Georgia, serif"
	},
	{
		label: "JetBrains Mono",
		value: "\"JetBrains Mono\", monospace"
	},
	{
		label: "System UI",
		value: "system-ui, sans-serif"
	}
], sn = [
	"12px",
	"14px",
	"15px",
	"16px",
	"18px",
	"20px",
	"24px",
	"30px",
	"36px",
	"48px"
], cn = [
	{
		label: "Tight (1.25)",
		value: "1.25"
	},
	{
		label: "Snug (1.5)",
		value: "1.5"
	},
	{
		label: "Editorial (1.7)",
		value: "1.7"
	},
	{
		label: "Relaxed (2.0)",
		value: "2.0"
	}
], ln = [
	"#111827",
	"#4B5563",
	"#DC2626",
	"#EA580C",
	"#D97706",
	"#16A34A",
	"#0D9488",
	"#2563EB",
	"#4F46E5",
	"#9333EA",
	"#DB2777",
	"#FFFFFF"
], un = [
	"#FEF08A",
	"#FDE68A",
	"#BBF7D0",
	"#BAE6FD",
	"#DDD6FE",
	"#FBCFE8",
	"#FED7AA",
	"#E2E8F0"
], dn = /* @__PURE__ */ "©.®.™.§.¶.†.‡.•.….—.–.«.».±.×.÷.≠.≤.≥.≈.∞.√.∑.∏.∫.∂.°.µ.π.Ω.α.β.γ.δ.λ.θ.←.→.↑.↓.↔.⇒.⇔.✓.✕.★.€.£.¥.৳".split("."), fn = /* @__PURE__ */ "😀.😊.🙌.👏.🔥.✨.💡.🚀.🎯.✅.⚠️.📌.📝.📚.📊.📈.🎨.📸.💻.⚙️.🔒.🌐.📦.🎉.👍.👎.❤️.💬.📅.⏱️.🧭.🛠️".split("."), Y = ({ title: e, active: t, disabled: n, onClick: r, children: i }) => /* @__PURE__ */ B("button", {
	type: "button",
	title: e,
	disabled: n,
	onMouseDown: (e) => e.preventDefault(),
	onClick: r,
	className: `flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-xs font-medium transition-colors disabled:opacity-35 ${t ? "bg-[#2563EB] text-white" : "text-slate-700 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"}`,
	children: i
}, void 0, !1, {
	fileName: J,
	lineNumber: 141,
	columnNumber: 3
}, void 0), pn = () => /* @__PURE__ */ B("div", { className: "mx-1 h-5 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" }, void 0, !1, {
	fileName: J,
	lineNumber: 158,
	columnNumber: 3
}, void 0), mn = ({ editor: e, mode: t, tools: r, isFullscreen: i, showFindReplace: s, stickyToolbar: c = !1, stickyTopOffset: l = "0px", onToggleFullscreen: u, onToggleFindReplace: d, onOpenImageModal: f, onNotify: p }) => {
	let m = a(null), [h, g] = o(null), [_, v] = o("#2563EB"), [y, b] = o(""), [x, S] = o(!0), [C, w] = o(""), [T, E] = o({
		rows: 3,
		cols: 3
	});
	if (n(() => {
		let e = (e) => {
			m.current && !m.current.contains(e.target) && g(null);
		};
		return document.addEventListener("mousedown", e), () => document.removeEventListener("mousedown", e);
	}, []), !e.isEditable) return null;
	let D = (e) => {
		g((t) => t === e ? null : e);
	}, ee = () => {
		for (let t = 1; t <= 6; t++) if (e.isActive("heading", { level: t })) return `Heading ${t}`;
		return e.isActive("blockquote") ? "Quote" : e.isActive("callout") ? "Callout" : e.isActive("codeBlock") ? "Code Block" : "Paragraph";
	}, te = e.getAttributes("textStyle").fontFamily || "", ne = on.find((e) => e.value === te)?.label || "Default Sans", re = e.getAttributes("textStyle").fontSize || "16px", ie = e.getAttributes("textStyle").color || "", ae = (t) => {
		let n = Math.max(10, Math.min(72, (parseInt(re, 10) || 16) + t));
		e.chain().focus().setFontSize(`${n}px`).run();
	}, O = () => {
		if (!y.trim()) {
			e.chain().focus().unsetLink().run(), g(null);
			return;
		}
		let t = V(y);
		t ? (e.chain().focus().extendMarkRange("link").setLink({
			href: t,
			target: x ? "_blank" : null,
			rel: x ? "noopener noreferrer" : null
		}).run(), g(null)) : p?.("Enter a valid http://, https://, or mailto: URL", "error");
	}, k = () => {
		let t = jt(C);
		t ? (e.chain().focus().insertVideoEmbed(t).run(), w(""), g(null), p?.("Video embedded", "success")) : p?.("Only valid YouTube or Vimeo URLs are supported", "error");
	}, M = t === "minimal", le = t === "compact";
	return /* @__PURE__ */ B("div", {
		ref: m,
		style: c || i ? { top: i ? "0px" : l } : void 0,
		className: `no-print flex flex-wrap items-center gap-1 border-b border-[#E4E7EC] bg-[#F7F8FA]/95 px-3 py-2 backdrop-blur-xs dark:border-[#232B3D] dark:bg-[#171E2E]/95 ${c || i ? "sticky z-20" : "relative z-10"}`,
		children: [
			r.history && /* @__PURE__ */ B(z, { children: [
				/* @__PURE__ */ B(Y, {
					title: "Undo (Ctrl/Cmd+Z)",
					disabled: !e.can().undo(),
					onClick: () => e.chain().focus().undo().run(),
					children: /* @__PURE__ */ B(ft, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 275,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 270,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Redo (Ctrl/Cmd+Shift+Z)",
					disabled: !e.can().redo(),
					onClick: () => e.chain().focus().redo().run(),
					children: /* @__PURE__ */ B(qe, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 282,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 277,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(pn, {}, void 0, !1, {
					fileName: J,
					lineNumber: 284,
					columnNumber: 11
				}, void 0)
			] }, void 0, !0, {
				fileName: J,
				lineNumber: 269,
				columnNumber: 9
			}, void 0),
			r.typography && /* @__PURE__ */ B("div", {
				className: "relative",
				children: [/* @__PURE__ */ B("button", {
					type: "button",
					onMouseDown: (e) => e.preventDefault(),
					onClick: () => D("blocks"),
					className: "flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap",
					children: [/* @__PURE__ */ B("span", { children: ee() }, void 0, !1, {
						fileName: J,
						lineNumber: 297,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ B(P, { className: "h-3.5 w-3.5 opacity-60" }, void 0, !1, {
						fileName: J,
						lineNumber: 298,
						columnNumber: 13
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 291,
					columnNumber: 11
				}, void 0), h === "blocks" && /* @__PURE__ */ B("div", {
					className: "absolute top-9 left-0 z-40 w-52 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
					children: [
						/* @__PURE__ */ B("button", {
							type: "button",
							onClick: () => {
								e.chain().focus().setParagraph().run(), g(null);
							},
							className: `flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs ${e.isActive("paragraph") ? "bg-blue-50 font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"}`,
							children: [/* @__PURE__ */ B("span", { children: "Paragraph" }, void 0, !1, {
								fileName: J,
								lineNumber: 315,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ B("span", {
								className: "font-mono text-[10px] text-slate-400",
								children: "P"
							}, void 0, !1, {
								fileName: J,
								lineNumber: 316,
								columnNumber: 17
							}, void 0)]
						}, void 0, !0, {
							fileName: J,
							lineNumber: 303,
							columnNumber: 15
						}, void 0),
						[
							1,
							2,
							3,
							4,
							5,
							6
						].map((t) => /* @__PURE__ */ B("button", {
							type: "button",
							onClick: () => {
								e.chain().focus().toggleHeading({ level: t }).run(), g(null);
							},
							className: `flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left ${e.isActive("heading", { level: t }) ? "bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300" : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"}`,
							children: [/* @__PURE__ */ B("span", {
								className: t === 1 ? "text-base font-bold" : t === 2 ? "text-sm font-bold" : t === 3 ? "text-xs font-semibold" : "text-xs font-medium",
								children: ["Heading ", t]
							}, void 0, !0, {
								fileName: J,
								lineNumber: 332,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ B("span", {
								className: "font-mono text-[10px] text-slate-400",
								children: ["H", t]
							}, void 0, !0, {
								fileName: J,
								lineNumber: 345,
								columnNumber: 19
							}, void 0)]
						}, t, !0, {
							fileName: J,
							lineNumber: 319,
							columnNumber: 17
						}, void 0)),
						r.blocks && /* @__PURE__ */ B(z, { children: [
							/* @__PURE__ */ B("div", { className: "my-1 border-t border-[#E4E7EC] dark:border-[#232B3D]" }, void 0, !1, {
								fileName: J,
								lineNumber: 351,
								columnNumber: 19
							}, void 0),
							[
								{
									id: "info",
									label: "Info Callout",
									icon: Me
								},
								{
									id: "tip",
									label: "Tip Callout",
									icon: Pe
								},
								{
									id: "warning",
									label: "Warning Callout",
									icon: oe
								},
								{
									id: "note",
									label: "Note Callout",
									icon: at
								}
							].map((t) => {
								let n = t.icon;
								return /* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => {
										e.chain().focus().setCallout(t.id).run(), g(null);
									},
									className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
									children: [/* @__PURE__ */ B(n, { className: "h-3.5 w-3.5 opacity-75" }, void 0, !1, {
										fileName: J,
										lineNumber: 371,
										columnNumber: 25
									}, void 0), /* @__PURE__ */ B("span", { children: t.label }, void 0, !1, {
										fileName: J,
										lineNumber: 372,
										columnNumber: 25
									}, void 0)]
								}, t.id, !0, {
									fileName: J,
									lineNumber: 362,
									columnNumber: 23
								}, void 0);
							}),
							/* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									e.chain().focus().insertToggleBlock().run(), g(null);
								},
								className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
								children: [/* @__PURE__ */ B(F, { className: "h-3.5 w-3.5 opacity-75" }, void 0, !1, {
									fileName: J,
									lineNumber: 384,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ B("span", { children: "Collapsible Toggle" }, void 0, !1, {
									fileName: J,
									lineNumber: 385,
									columnNumber: 21
								}, void 0)]
							}, void 0, !0, {
								fileName: J,
								lineNumber: 376,
								columnNumber: 19
							}, void 0)
						] }, void 0, !0, {
							fileName: J,
							lineNumber: 350,
							columnNumber: 17
						}, void 0)
					]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 302,
					columnNumber: 13
				}, void 0)]
			}, void 0, !0, {
				fileName: J,
				lineNumber: 290,
				columnNumber: 9
			}, void 0),
			r.typography && t === "full" && /* @__PURE__ */ B(z, { children: [
				/* @__PURE__ */ B("div", {
					className: "relative",
					children: [/* @__PURE__ */ B("button", {
						type: "button",
						title: "Font family",
						onMouseDown: (e) => e.preventDefault(),
						onClick: () => D("fontFamily"),
						className: "flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap",
						children: [/* @__PURE__ */ B("span", {
							className: "max-w-[96px] truncate",
							children: ne
						}, void 0, !1, {
							fileName: J,
							lineNumber: 405,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ B(P, { className: "h-3.5 w-3.5 shrink-0 opacity-60" }, void 0, !1, {
							fileName: J,
							lineNumber: 406,
							columnNumber: 15
						}, void 0)]
					}, void 0, !0, {
						fileName: J,
						lineNumber: 398,
						columnNumber: 13
					}, void 0), h === "fontFamily" && /* @__PURE__ */ B("div", {
						className: "absolute top-9 left-0 z-40 w-44 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
						children: on.map((t) => {
							let n = te === t.value;
							return /* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									t.value ? e.chain().focus().setFontFamily(t.value).run() : e.chain().focus().unsetFontFamily().run(), g(null);
								},
								style: t.value ? { fontFamily: t.value } : void 0,
								className: `block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${n ? "bg-blue-50 font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"}`,
								children: t.label
							}, t.label, !1, {
								fileName: J,
								lineNumber: 413,
								columnNumber: 21
							}, void 0);
						})
					}, void 0, !1, {
						fileName: J,
						lineNumber: 409,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 397,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "relative flex items-center rounded-lg border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]",
					children: [
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Decrease font size",
							onMouseDown: (e) => e.preventDefault(),
							onClick: () => ae(-2),
							className: "flex h-8 w-6 items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
							children: /* @__PURE__ */ B(Ve, { className: "h-3 w-3" }, void 0, !1, {
								fileName: J,
								lineNumber: 447,
								columnNumber: 15
							}, void 0)
						}, void 0, !1, {
							fileName: J,
							lineNumber: 440,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Select font size",
							onMouseDown: (e) => e.preventDefault(),
							onClick: () => D("fontSize"),
							className: "flex h-8 items-center gap-1 border-x border-[#E4E7EC] px-2 font-mono text-xs tabular-nums text-slate-800 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap",
							children: [/* @__PURE__ */ B("span", { children: re }, void 0, !1, {
								fileName: J,
								lineNumber: 456,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ B(P, { className: "h-3 w-3 opacity-60" }, void 0, !1, {
								fileName: J,
								lineNumber: 457,
								columnNumber: 15
							}, void 0)]
						}, void 0, !0, {
							fileName: J,
							lineNumber: 449,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ B("button", {
							type: "button",
							title: "Increase font size",
							onMouseDown: (e) => e.preventDefault(),
							onClick: () => ae(2),
							className: "flex h-8 w-6 items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
							children: /* @__PURE__ */ B(Ge, { className: "h-3 w-3" }, void 0, !1, {
								fileName: J,
								lineNumber: 466,
								columnNumber: 15
							}, void 0)
						}, void 0, !1, {
							fileName: J,
							lineNumber: 459,
							columnNumber: 13
						}, void 0),
						h === "fontSize" && /* @__PURE__ */ B("div", {
							className: "absolute top-9 left-0 z-40 max-h-56 w-28 overflow-y-auto rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
							children: sn.map((t) => /* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									e.chain().focus().setFontSize(t).run(), g(null);
								},
								className: `block w-full rounded-lg px-2.5 py-1 text-left font-mono text-xs tabular-nums transition-colors ${re === t ? "bg-blue-50 font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"}`,
								children: t
							}, t, !1, {
								fileName: J,
								lineNumber: 474,
								columnNumber: 21
							}, void 0))
						}, void 0, !1, {
							fileName: J,
							lineNumber: 470,
							columnNumber: 15
						}, void 0)
					]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 439,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "relative",
					children: [/* @__PURE__ */ B(Y, {
						title: "Line height",
						active: h === "lineHeight",
						onClick: () => D("lineHeight"),
						children: /* @__PURE__ */ B("span", {
							className: "font-mono text-[11px]",
							children: "LH"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 501,
							columnNumber: 15
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 496,
						columnNumber: 13
					}, void 0), h === "lineHeight" && /* @__PURE__ */ B("div", {
						className: "absolute top-9 left-0 z-40 w-40 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
						children: [cn.map((t) => /* @__PURE__ */ B("button", {
							type: "button",
							onClick: () => {
								e.chain().focus().setLineHeight(t.value).run(), g(null);
							},
							className: "block w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
							children: t.label
						}, t.value, !1, {
							fileName: J,
							lineNumber: 506,
							columnNumber: 19
						}, void 0)), /* @__PURE__ */ B("button", {
							type: "button",
							onClick: () => {
								e.chain().focus().unsetLineHeight().run(), g(null);
							},
							className: "mt-1 block w-full border-t border-[#E4E7EC] px-2.5 pt-1.5 pb-1 text-left text-xs text-slate-500 hover:text-slate-900 dark:border-[#232B3D] dark:hover:text-white",
							children: "Reset default"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 518,
							columnNumber: 17
						}, void 0)]
					}, void 0, !0, {
						fileName: J,
						lineNumber: 504,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 495,
					columnNumber: 11
				}, void 0)
			] }, void 0, !0, {
				fileName: J,
				lineNumber: 396,
				columnNumber: 9
			}, void 0),
			r.typography && /* @__PURE__ */ B(pn, {}, void 0, !1, {
				fileName: J,
				lineNumber: 534,
				columnNumber: 28
			}, void 0),
			r.formatting && /* @__PURE__ */ B(z, { children: [
				/* @__PURE__ */ B(Y, {
					title: "Bold (Ctrl/Cmd+B)",
					active: e.isActive("bold"),
					onClick: () => e.chain().focus().toggleBold().run(),
					children: /* @__PURE__ */ B(ue, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 544,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 539,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Italic (Ctrl/Cmd+I)",
					active: e.isActive("italic"),
					onClick: () => e.chain().focus().toggleItalic().run(),
					children: /* @__PURE__ */ B(Ne, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 551,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 546,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Underline (Ctrl/Cmd+U)",
					active: e.isActive("underline"),
					onClick: () => e.chain().focus().toggleUnderline().run(),
					children: /* @__PURE__ */ B(dt, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 558,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 553,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Strikethrough",
					active: e.isActive("strike"),
					onClick: () => e.chain().focus().toggleStrike().run(),
					children: /* @__PURE__ */ B(ot, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 565,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 560,
					columnNumber: 11
				}, void 0),
				!M && /* @__PURE__ */ B(z, { children: [
					/* @__PURE__ */ B(Y, {
						title: "Inline Code (Ctrl/Cmd+E)",
						active: e.isActive("code"),
						onClick: () => e.chain().focus().toggleCode().run(),
						children: /* @__PURE__ */ B(I, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 574,
							columnNumber: 17
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 569,
						columnNumber: 15
					}, void 0),
					/* @__PURE__ */ B(Y, {
						title: "Subscript",
						active: e.isActive("subscript"),
						onClick: () => e.chain().focus().toggleSubscript().run(),
						children: /* @__PURE__ */ B(st, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 581,
							columnNumber: 17
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 576,
						columnNumber: 15
					}, void 0),
					/* @__PURE__ */ B(Y, {
						title: "Superscript",
						active: e.isActive("superscript"),
						onClick: () => e.chain().focus().toggleSuperscript().run(),
						children: /* @__PURE__ */ B(ct, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 588,
							columnNumber: 17
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 583,
						columnNumber: 15
					}, void 0),
					/* @__PURE__ */ B(Y, {
						title: "Clear formatting",
						onClick: () => e.chain().focus().clearNodes().unsetAllMarks().run(),
						children: /* @__PURE__ */ B(Ye, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 594,
							columnNumber: 17
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 590,
						columnNumber: 15
					}, void 0)
				] }, void 0, !0, {
					fileName: J,
					lineNumber: 568,
					columnNumber: 13
				}, void 0),
				/* @__PURE__ */ B(pn, {}, void 0, !1, {
					fileName: J,
					lineNumber: 598,
					columnNumber: 11
				}, void 0)
			] }, void 0, !0, {
				fileName: J,
				lineNumber: 538,
				columnNumber: 9
			}, void 0),
			r.colors && !M && /* @__PURE__ */ B(z, { children: [
				/* @__PURE__ */ B("div", {
					className: "relative",
					children: [/* @__PURE__ */ B(Y, {
						title: "Text color",
						active: h === "textColor",
						onClick: () => D("textColor"),
						children: /* @__PURE__ */ B("div", {
							className: "flex flex-col items-center",
							children: [/* @__PURE__ */ B(We, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: J,
								lineNumber: 612,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ B("span", {
								className: "mt-0.5 h-0.5 w-4 rounded-full",
								style: { backgroundColor: ie || "#2563EB" }
							}, void 0, !1, {
								fileName: J,
								lineNumber: 613,
								columnNumber: 17
							}, void 0)]
						}, void 0, !0, {
							fileName: J,
							lineNumber: 611,
							columnNumber: 15
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 606,
						columnNumber: 13
					}, void 0), h === "textColor" && /* @__PURE__ */ B("div", {
						className: "absolute top-9 left-0 z-40 w-52 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
						children: [
							/* @__PURE__ */ B("p", {
								className: "mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400",
								children: "Text Color"
							}, void 0, !1, {
								fileName: J,
								lineNumber: 621,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "grid grid-cols-6 gap-1.5",
								children: ln.map((t) => /* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => {
										e.chain().focus().setColor(t).run(), g(null);
									},
									className: "h-6 w-6 rounded-md border border-black/15 transition-transform hover:scale-110 dark:border-white/15",
									style: { backgroundColor: t },
									title: t
								}, t, !1, {
									fileName: J,
									lineNumber: 626,
									columnNumber: 21
								}, void 0))
							}, void 0, !1, {
								fileName: J,
								lineNumber: 624,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "mt-2.5 flex items-center gap-1.5 border-t border-[#E4E7EC] pt-2.5 dark:border-[#232B3D]",
								children: [/* @__PURE__ */ B("input", {
									type: "color",
									value: _,
									onChange: (t) => {
										v(t.target.value), e.chain().focus().setColor(t.target.value).run();
									},
									className: "h-6 w-7 cursor-pointer rounded border-0 bg-transparent"
								}, void 0, !1, {
									fileName: J,
									lineNumber: 640,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => {
										e.chain().focus().unsetColor().run(), g(null);
									},
									className: "ml-auto text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white",
									children: "Reset"
								}, void 0, !1, {
									fileName: J,
									lineNumber: 649,
									columnNumber: 19
								}, void 0)]
							}, void 0, !0, {
								fileName: J,
								lineNumber: 639,
								columnNumber: 17
							}, void 0)
						]
					}, void 0, !0, {
						fileName: J,
						lineNumber: 620,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 605,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "relative",
					children: [/* @__PURE__ */ B(Y, {
						title: "Highlight color",
						active: e.isActive("highlight") || h === "highlight",
						onClick: () => D("highlight"),
						children: /* @__PURE__ */ B(De, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 670,
							columnNumber: 15
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 665,
						columnNumber: 13
					}, void 0), h === "highlight" && /* @__PURE__ */ B("div", {
						className: "absolute top-9 left-0 z-40 w-48 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
						children: [
							/* @__PURE__ */ B("p", {
								className: "mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400",
								children: "Highlight"
							}, void 0, !1, {
								fileName: J,
								lineNumber: 674,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ B("div", {
								className: "grid grid-cols-4 gap-1.5",
								children: un.map((t) => /* @__PURE__ */ B("button", {
									type: "button",
									onClick: () => {
										e.chain().focus().setHighlight({ color: t }).run(), g(null);
									},
									className: "h-6 w-full rounded-md border border-black/10 transition-transform hover:scale-105",
									style: { backgroundColor: t }
								}, t, !1, {
									fileName: J,
									lineNumber: 679,
									columnNumber: 21
								}, void 0))
							}, void 0, !1, {
								fileName: J,
								lineNumber: 677,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									e.chain().focus().unsetHighlight().run(), g(null);
								},
								className: "mt-2.5 w-full rounded-md border border-[#E4E7EC] py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-300 dark:hover:bg-slate-800",
								children: "Remove highlight"
							}, void 0, !1, {
								fileName: J,
								lineNumber: 691,
								columnNumber: 17
							}, void 0)
						]
					}, void 0, !0, {
						fileName: J,
						lineNumber: 673,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 664,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(pn, {}, void 0, !1, {
					fileName: J,
					lineNumber: 704,
					columnNumber: 11
				}, void 0)
			] }, void 0, !0, {
				fileName: J,
				lineNumber: 604,
				columnNumber: 9
			}, void 0),
			r.alignment && !M && /* @__PURE__ */ B(z, { children: [
				/* @__PURE__ */ B(Y, {
					title: "Align left",
					active: e.isActive("dynamicImage") ? e.getAttributes("dynamicImage").align === "left" : e.isActive({ textAlign: "left" }),
					onClick: () => {
						if (e.isActive("dynamicImage")) {
							let t = e.getAttributes("dynamicImage").width;
							e.chain().focus().updateAttributes("dynamicImage", {
								align: "left",
								width: t === "100%" ? "60%" : t
							}).run();
						} else e.chain().focus().setTextAlign("left").run();
					},
					children: /* @__PURE__ */ B(ce, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 734,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 711,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Align center",
					active: e.isActive("dynamicImage") ? (e.getAttributes("dynamicImage").align || "center") === "center" : e.isActive({ textAlign: "center" }),
					onClick: () => {
						e.isActive("dynamicImage") ? e.chain().focus().updateAttributes("dynamicImage", { align: "center" }).run() : e.chain().focus().setTextAlign("center").run();
					},
					children: /* @__PURE__ */ B(se, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 755,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 736,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Align right",
					active: e.isActive("dynamicImage") ? e.getAttributes("dynamicImage").align === "right" : e.isActive({ textAlign: "right" }),
					onClick: () => {
						if (e.isActive("dynamicImage")) {
							let t = e.getAttributes("dynamicImage").width;
							e.chain().focus().updateAttributes("dynamicImage", {
								align: "right",
								width: t === "100%" ? "60%" : t
							}).run();
						} else e.chain().focus().setTextAlign("right").run();
					},
					children: /* @__PURE__ */ B(j, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 780,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 757,
					columnNumber: 11
				}, void 0),
				!le && /* @__PURE__ */ B(z, { children: [
					/* @__PURE__ */ B(Y, {
						title: "Justify / Full width",
						active: e.isActive("dynamicImage") ? e.getAttributes("dynamicImage").align === "full" : e.isActive({ textAlign: "justify" }),
						onClick: () => {
							e.isActive("dynamicImage") ? e.chain().focus().updateAttributes("dynamicImage", {
								align: "full",
								width: "100%"
							}).run() : e.chain().focus().setTextAlign("justify").run();
						},
						children: /* @__PURE__ */ B(A, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 803,
							columnNumber: 17
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 784,
						columnNumber: 15
					}, void 0),
					/* @__PURE__ */ B(Y, {
						title: "Decrease indent",
						onClick: () => e.chain().focus().outdent().run(),
						children: /* @__PURE__ */ B(R, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 809,
							columnNumber: 17
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 805,
						columnNumber: 15
					}, void 0),
					/* @__PURE__ */ B(Y, {
						title: "Increase indent",
						onClick: () => e.chain().focus().indent().run(),
						children: /* @__PURE__ */ B(je, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 815,
							columnNumber: 17
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 811,
						columnNumber: 15
					}, void 0)
				] }, void 0, !0, {
					fileName: J,
					lineNumber: 783,
					columnNumber: 13
				}, void 0),
				/* @__PURE__ */ B(pn, {}, void 0, !1, {
					fileName: J,
					lineNumber: 819,
					columnNumber: 11
				}, void 0)
			] }, void 0, !0, {
				fileName: J,
				lineNumber: 710,
				columnNumber: 9
			}, void 0),
			r.lists && /* @__PURE__ */ B(z, { children: [
				/* @__PURE__ */ B(Y, {
					title: "Bullet list",
					active: e.isActive("bulletList"),
					onClick: () => e.chain().focus().toggleBulletList().run(),
					children: /* @__PURE__ */ B(Ie, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 831,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 826,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Numbered list",
					active: e.isActive("orderedList"),
					onClick: () => e.chain().focus().toggleOrderedList().run(),
					children: /* @__PURE__ */ B(Le, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 838,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 833,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Task checklist",
					active: e.isActive("taskList"),
					onClick: () => e.chain().focus().toggleTaskList().run(),
					children: /* @__PURE__ */ B(N, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 845,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 840,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(pn, {}, void 0, !1, {
					fileName: J,
					lineNumber: 847,
					columnNumber: 11
				}, void 0)
			] }, void 0, !0, {
				fileName: J,
				lineNumber: 825,
				columnNumber: 9
			}, void 0),
			r.links && /* @__PURE__ */ B("div", {
				className: "relative",
				children: [/* @__PURE__ */ B(Y, {
					title: "Insert or edit link",
					active: e.isActive("link") || h === "link",
					onClick: () => {
						b(e.getAttributes("link").href || ""), D("link");
					},
					children: /* @__PURE__ */ B(Fe, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 862,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 854,
					columnNumber: 11
				}, void 0), h === "link" && /* @__PURE__ */ B("div", {
					className: "absolute top-9 right-0 z-40 w-72 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl sm:left-0 sm:right-auto dark:border-[#232B3D] dark:bg-[#171E2E]",
					children: [
						/* @__PURE__ */ B("label", {
							className: "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: "Link URL"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 866,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("input", {
							type: "text",
							autoFocus: !0,
							value: y,
							onChange: (e) => b(e.target.value),
							onKeyDown: (e) => {
								e.key === "Enter" && (e.preventDefault(), O());
							},
							placeholder: "https://example.com",
							className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 869,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("label", {
							className: "mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400",
							children: [/* @__PURE__ */ B("input", {
								type: "checkbox",
								checked: x,
								onChange: (e) => S(e.target.checked),
								className: "accent-[#2563EB]"
							}, void 0, !1, {
								fileName: J,
								lineNumber: 884,
								columnNumber: 17
							}, void 0), "Open in new tab"]
						}, void 0, !0, {
							fileName: J,
							lineNumber: 883,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("div", {
							className: "mt-2.5 flex items-center justify-between",
							children: [e.isActive("link") ? /* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									e.chain().focus().unsetLink().run(), g(null);
								},
								className: "flex items-center gap-1 text-xs text-red-600 hover:underline dark:text-red-400",
								children: [/* @__PURE__ */ B(pt, { className: "h-3.5 w-3.5" }, void 0, !1, {
									fileName: J,
									lineNumber: 902,
									columnNumber: 21
								}, void 0), " Remove"]
							}, void 0, !0, {
								fileName: J,
								lineNumber: 894,
								columnNumber: 19
							}, void 0) : /* @__PURE__ */ B("span", {}, void 0, !1, {
								fileName: J,
								lineNumber: 905,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ B("button", {
								type: "button",
								onClick: O,
								className: "rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-medium text-white hover:bg-blue-700",
								children: "Apply"
							}, void 0, !1, {
								fileName: J,
								lineNumber: 907,
								columnNumber: 17
							}, void 0)]
						}, void 0, !0, {
							fileName: J,
							lineNumber: 892,
							columnNumber: 15
						}, void 0)
					]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 865,
					columnNumber: 13
				}, void 0)]
			}, void 0, !0, {
				fileName: J,
				lineNumber: 853,
				columnNumber: 9
			}, void 0),
			r.images && /* @__PURE__ */ B(Y, {
				title: "Insert dynamic image (upload, URL, gallery)",
				onClick: f,
				children: /* @__PURE__ */ B(ke, { className: "h-4 w-4" }, void 0, !1, {
					fileName: J,
					lineNumber: 922,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: J,
				lineNumber: 921,
				columnNumber: 9
			}, void 0),
			r.tables && !M && /* @__PURE__ */ B("div", {
				className: "relative",
				children: [/* @__PURE__ */ B(Y, {
					title: "Insert table",
					active: e.isActive("table") || h === "table",
					onClick: () => D("table"),
					children: /* @__PURE__ */ B(lt, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 933,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 928,
					columnNumber: 11
				}, void 0), h === "table" && /* @__PURE__ */ B("div", {
					className: "absolute top-9 right-0 z-40 w-52 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl sm:left-0 sm:right-auto dark:border-[#232B3D] dark:bg-[#171E2E]",
					children: [/* @__PURE__ */ B("div", {
						className: "mb-2 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ B("span", {
							className: "font-medium text-slate-700 dark:text-slate-200",
							children: "Insert Table"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 938,
							columnNumber: 17
						}, void 0), /* @__PURE__ */ B("span", {
							className: "font-mono text-[11px] tabular-nums text-slate-500",
							children: [
								T.rows,
								" × ",
								T.cols
							]
						}, void 0, !0, {
							fileName: J,
							lineNumber: 939,
							columnNumber: 17
						}, void 0)]
					}, void 0, !0, {
						fileName: J,
						lineNumber: 937,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ B("div", {
						className: "grid grid-cols-8 gap-1",
						children: Array.from({ length: 64 }).map((t, n) => {
							let r = Math.floor(n / 8) + 1, i = n % 8 + 1, a = r <= T.rows && i <= T.cols;
							return /* @__PURE__ */ B("button", {
								type: "button",
								onMouseEnter: () => E({
									rows: r,
									cols: i
								}),
								onClick: () => {
									e.chain().focus().insertTable({
										rows: r,
										cols: i,
										withHeaderRow: !0
									}).run(), g(null);
								},
								className: `h-4 w-4 rounded-[3px] border transition-colors ${a ? "border-[#2563EB] bg-blue-500/30" : "border-[#E4E7EC] bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723]"}`,
								"aria-label": `Insert ${r} by ${i} table`
							}, n, !1, {
								fileName: J,
								lineNumber: 949,
								columnNumber: 21
							}, void 0);
						})
					}, void 0, !1, {
						fileName: J,
						lineNumber: 943,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 936,
					columnNumber: 13
				}, void 0)]
			}, void 0, !0, {
				fileName: J,
				lineNumber: 927,
				columnNumber: 9
			}, void 0),
			r.blocks && !M && /* @__PURE__ */ B(Y, {
				title: "Blockquote",
				active: e.isActive("blockquote"),
				onClick: () => e.chain().focus().toggleBlockquote().run(),
				children: /* @__PURE__ */ B(Ke, { className: "h-4 w-4" }, void 0, !1, {
					fileName: J,
					lineNumber: 982,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: J,
				lineNumber: 977,
				columnNumber: 9
			}, void 0),
			r.codeBlocks && /* @__PURE__ */ B(Y, {
				title: "Code block",
				active: e.isActive("codeBlock"),
				onClick: () => e.chain().focus().toggleCodeBlock().run(),
				children: /* @__PURE__ */ B(ge, { className: "h-4 w-4" }, void 0, !1, {
					fileName: J,
					lineNumber: 992,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: J,
				lineNumber: 987,
				columnNumber: 9
			}, void 0),
			r.embeds && t === "full" && /* @__PURE__ */ B("div", {
				className: "relative",
				children: [/* @__PURE__ */ B(Y, {
					title: "Embed YouTube or Vimeo video",
					active: h === "video",
					onClick: () => D("video"),
					children: /* @__PURE__ */ B(ht, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 1003,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 998,
					columnNumber: 11
				}, void 0), h === "video" && /* @__PURE__ */ B("div", {
					className: "absolute top-9 right-0 z-40 w-72 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
					children: [
						/* @__PURE__ */ B("label", {
							className: "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300",
							children: "YouTube or Vimeo URL"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 1007,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("input", {
							type: "url",
							autoFocus: !0,
							value: C,
							onChange: (e) => w(e.target.value),
							onKeyDown: (e) => {
								e.key === "Enter" && (e.preventDefault(), k());
							},
							placeholder: "https://www.youtube.com/watch?v=...",
							className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 1010,
							columnNumber: 15
						}, void 0),
						/* @__PURE__ */ B("div", {
							className: "mt-2.5 flex justify-end",
							children: /* @__PURE__ */ B("button", {
								type: "button",
								onClick: k,
								className: "rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-medium text-white hover:bg-blue-700",
								children: "Embed Video"
							}, void 0, !1, {
								fileName: J,
								lineNumber: 1025,
								columnNumber: 17
							}, void 0)
						}, void 0, !1, {
							fileName: J,
							lineNumber: 1024,
							columnNumber: 15
						}, void 0)
					]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 1006,
					columnNumber: 13
				}, void 0)]
			}, void 0, !0, {
				fileName: J,
				lineNumber: 997,
				columnNumber: 9
			}, void 0),
			r.blocks && t === "full" && /* @__PURE__ */ B(z, { children: [/* @__PURE__ */ B(Y, {
				title: "Horizontal divider",
				onClick: () => e.chain().focus().setHorizontalRule().run(),
				children: /* @__PURE__ */ B(Ve, { className: "h-4 w-4" }, void 0, !1, {
					fileName: J,
					lineNumber: 1044,
					columnNumber: 13
				}, void 0)
			}, void 0, !1, {
				fileName: J,
				lineNumber: 1040,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ B(Y, {
				title: "Print page break",
				onClick: () => e.chain().focus().insertPageBreak().run(),
				children: /* @__PURE__ */ B(tt, { className: "h-4 w-4" }, void 0, !1, {
					fileName: J,
					lineNumber: 1050,
					columnNumber: 13
				}, void 0)
			}, void 0, !1, {
				fileName: J,
				lineNumber: 1046,
				columnNumber: 11
			}, void 0)] }, void 0, !0, {
				fileName: J,
				lineNumber: 1039,
				columnNumber: 9
			}, void 0),
			r.symbolsAndEmoji && t === "full" && /* @__PURE__ */ B(z, { children: [
				/* @__PURE__ */ B(pn, {}, void 0, !1, {
					fileName: J,
					lineNumber: 1058,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "relative",
					children: [/* @__PURE__ */ B(Y, {
						title: "Insert special character",
						active: h === "symbols",
						onClick: () => D("symbols"),
						children: /* @__PURE__ */ B(He, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 1065,
							columnNumber: 15
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 1060,
						columnNumber: 13
					}, void 0), h === "symbols" && /* @__PURE__ */ B("div", {
						className: "absolute top-9 right-0 z-40 w-64 rounded-xl border border-[#E4E7EC] bg-white p-2.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
						children: [/* @__PURE__ */ B("p", {
							className: "mb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400",
							children: "Special Symbols"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 1069,
							columnNumber: 17
						}, void 0), /* @__PURE__ */ B("div", {
							className: "grid grid-cols-8 gap-1",
							children: dn.map((t) => /* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									e.chain().focus().insertContent(t).run(), g(null);
								},
								className: "flex h-7 w-7 items-center justify-center rounded-md text-sm text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
								children: t
							}, t, !1, {
								fileName: J,
								lineNumber: 1074,
								columnNumber: 21
							}, void 0))
						}, void 0, !1, {
							fileName: J,
							lineNumber: 1072,
							columnNumber: 17
						}, void 0)]
					}, void 0, !0, {
						fileName: J,
						lineNumber: 1068,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 1059,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "relative",
					children: [/* @__PURE__ */ B(Y, {
						title: "Insert emoji",
						active: h === "emoji",
						onClick: () => D("emoji"),
						children: /* @__PURE__ */ B(nt, { className: "h-4 w-4" }, void 0, !1, {
							fileName: J,
							lineNumber: 1097,
							columnNumber: 15
						}, void 0)
					}, void 0, !1, {
						fileName: J,
						lineNumber: 1092,
						columnNumber: 13
					}, void 0), h === "emoji" && /* @__PURE__ */ B("div", {
						className: "absolute top-9 right-0 z-40 w-60 rounded-xl border border-[#E4E7EC] bg-white p-2.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]",
						children: [/* @__PURE__ */ B("p", {
							className: "mb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400",
							children: "Emoji"
						}, void 0, !1, {
							fileName: J,
							lineNumber: 1101,
							columnNumber: 17
						}, void 0), /* @__PURE__ */ B("div", {
							className: "grid grid-cols-8 gap-1",
							children: fn.map((t) => /* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									e.chain().focus().insertContent(t).run(), g(null);
								},
								className: "flex h-7 w-7 items-center justify-center rounded-md text-base hover:bg-slate-100 dark:hover:bg-slate-800",
								children: t
							}, t, !1, {
								fileName: J,
								lineNumber: 1106,
								columnNumber: 21
							}, void 0))
						}, void 0, !1, {
							fileName: J,
							lineNumber: 1104,
							columnNumber: 17
						}, void 0)]
					}, void 0, !0, {
						fileName: J,
						lineNumber: 1100,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: J,
					lineNumber: 1091,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B(Y, {
					title: "Insert current date",
					onClick: () => e.chain().focus().insertContent((/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
						year: "numeric",
						month: "long",
						day: "numeric"
					})).run(),
					children: /* @__PURE__ */ B(de, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 1139,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 1123,
					columnNumber: 11
				}, void 0)
			] }, void 0, !0, {
				fileName: J,
				lineNumber: 1057,
				columnNumber: 9
			}, void 0),
			(r.findAndReplace || r.fullscreen) && /* @__PURE__ */ B("div", {
				className: "ml-auto flex items-center gap-0.5 pl-2",
				children: [r.findAndReplace && !M && /* @__PURE__ */ B(Y, {
					title: "Find & Replace (Ctrl/Cmd+F)",
					active: s,
					onClick: d,
					children: /* @__PURE__ */ B(et, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 1153,
						columnNumber: 15
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 1148,
					columnNumber: 13
				}, void 0), r.fullscreen && /* @__PURE__ */ B(Y, {
					title: i ? "Exit fullscreen (Esc)" : "Fullscreen focus mode",
					active: i,
					onClick: u,
					children: i ? /* @__PURE__ */ B(Be, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 1163,
						columnNumber: 17
					}, void 0) : /* @__PURE__ */ B(Re, { className: "h-4 w-4" }, void 0, !1, {
						fileName: J,
						lineNumber: 1165,
						columnNumber: 17
					}, void 0)
				}, void 0, !1, {
					fileName: J,
					lineNumber: 1157,
					columnNumber: 13
				}, void 0)]
			}, void 0, !0, {
				fileName: J,
				lineNumber: 1146,
				columnNumber: 9
			}, void 0)
		]
	}, void 0, !0, {
		fileName: J,
		lineNumber: 260,
		columnNumber: 5
	}, void 0);
}, X = "/app/applet/src/components/editor/components/FindReplaceBar.tsx", hn = ({ editor: e, onClose: t }) => {
	let r = a(null), [i, s] = o(""), [c, l] = o(""), [u, d] = o(!1), [, f] = o(0);
	n(() => {
		r.current?.focus();
		let t = () => f((e) => e + 1);
		return e.on("transaction", t), () => {
			e.off("transaction", t), e.commands.clearSearch();
		};
	}, [e]);
	let p = e.storage.searchAndReplace, m = p?.results.length ?? 0, h = m > 0 ? (p?.currentIndex ?? 0) + 1 : 0, g = (t) => {
		s(t), e.commands.setSearchTerm(t);
	}, _ = (t) => {
		l(t), e.commands.setReplaceTerm(t);
	};
	return /* @__PURE__ */ B("div", {
		className: "no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E7EC] bg-[#F7F8FA] px-4 py-2 dark:border-[#232B3D] dark:bg-[#171E2E]",
		onKeyDown: (e) => {
			e.key === "Escape" && (e.preventDefault(), t());
		},
		children: [/* @__PURE__ */ B("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ B("div", {
					className: "flex items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1 dark:border-[#232B3D] dark:bg-[#121723]",
					children: [
						/* @__PURE__ */ B(et, { className: "h-3.5 w-3.5 text-slate-400" }, void 0, !1, {
							fileName: X,
							lineNumber: 69,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ B("input", {
							ref: r,
							type: "text",
							value: i,
							onChange: (e) => g(e.target.value),
							onKeyDown: (t) => {
								t.key === "Enter" && (t.preventDefault(), t.shiftKey ? e.commands.prevSearchResult() : e.commands.nextSearchResult());
							},
							placeholder: "Find in document...",
							className: "w-40 bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
						}, void 0, !1, {
							fileName: X,
							lineNumber: 70,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ B("span", {
							className: "font-mono text-[11px] tabular-nums text-slate-400",
							children: [
								h,
								"/",
								m
							]
						}, void 0, !0, {
							fileName: X,
							lineNumber: 88,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, !0, {
					fileName: X,
					lineNumber: 68,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => {
						let t = !u;
						d(t), e.commands.setCaseSensitive(t);
					},
					title: "Match case",
					className: `flex h-7 w-7 items-center justify-center rounded-lg border text-xs transition-colors ${u ? "border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400" : "border-[#E4E7EC] bg-white text-slate-600 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-300"}`,
					children: /* @__PURE__ */ B(fe, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: X,
						lineNumber: 104,
						columnNumber: 11
					}, void 0)
				}, void 0, !1, {
					fileName: X,
					lineNumber: 94,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "flex items-center rounded-lg border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]",
					children: [/* @__PURE__ */ B("button", {
						type: "button",
						disabled: m === 0,
						onClick: () => e.commands.prevSearchResult(),
						title: "Previous match (Shift+Enter)",
						className: "flex h-7 w-7 items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:text-slate-300 dark:hover:text-white",
						children: /* @__PURE__ */ B(he, { className: "h-3.5 w-3.5" }, void 0, !1, {
							fileName: X,
							lineNumber: 115,
							columnNumber: 13
						}, void 0)
					}, void 0, !1, {
						fileName: X,
						lineNumber: 108,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ B("button", {
						type: "button",
						disabled: m === 0,
						onClick: () => e.commands.nextSearchResult(),
						title: "Next match (Enter)",
						className: "flex h-7 w-7 items-center justify-center border-l border-[#E4E7EC] text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:border-[#232B3D] dark:text-slate-300 dark:hover:text-white",
						children: /* @__PURE__ */ B(P, { className: "h-3.5 w-3.5" }, void 0, !1, {
							fileName: X,
							lineNumber: 124,
							columnNumber: 13
						}, void 0)
					}, void 0, !1, {
						fileName: X,
						lineNumber: 117,
						columnNumber: 11
					}, void 0)]
				}, void 0, !0, {
					fileName: X,
					lineNumber: 107,
					columnNumber: 9
				}, void 0),
				e.isEditable && /* @__PURE__ */ B(z, { children: [
					/* @__PURE__ */ B("div", {
						className: "flex items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1 dark:border-[#232B3D] dark:bg-[#121723]",
						children: [/* @__PURE__ */ B(Xe, { className: "h-3.5 w-3.5 text-slate-400" }, void 0, !1, {
							fileName: X,
							lineNumber: 132,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ B("input", {
							type: "text",
							value: c,
							onChange: (e) => _(e.target.value),
							placeholder: "Replace with...",
							className: "w-36 bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
						}, void 0, !1, {
							fileName: X,
							lineNumber: 133,
							columnNumber: 15
						}, void 0)]
					}, void 0, !0, {
						fileName: X,
						lineNumber: 131,
						columnNumber: 13
					}, void 0),
					/* @__PURE__ */ B("button", {
						type: "button",
						disabled: m === 0,
						onClick: () => e.commands.replaceCurrent(),
						className: "h-7 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
						children: "Replace"
					}, void 0, !1, {
						fileName: X,
						lineNumber: 142,
						columnNumber: 13
					}, void 0),
					/* @__PURE__ */ B("button", {
						type: "button",
						disabled: m === 0,
						onClick: () => e.commands.replaceAll(),
						className: "h-7 rounded-lg bg-[#2563EB] px-2.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40 whitespace-nowrap",
						children: "Replace All"
					}, void 0, !1, {
						fileName: X,
						lineNumber: 150,
						columnNumber: 13
					}, void 0)
				] }, void 0, !0, {
					fileName: X,
					lineNumber: 130,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: X,
			lineNumber: 66,
			columnNumber: 7
		}, void 0), /* @__PURE__ */ B("button", {
			type: "button",
			onClick: t,
			"aria-label": "Close find and replace",
			className: "flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white",
			children: /* @__PURE__ */ B(gt, { className: "h-3.5 w-3.5" }, void 0, !1, {
				fileName: X,
				lineNumber: 168,
				columnNumber: 9
			}, void 0)
		}, void 0, !1, {
			fileName: X,
			lineNumber: 162,
			columnNumber: 7
		}, void 0)]
	}, void 0, !0, {
		fileName: X,
		lineNumber: 57,
		columnNumber: 5
	}, void 0);
}, Z = "/app/applet/src/components/editor/components/FloatingMenus.tsx", gn = ({ editor: e, containerRef: t }) => {
	let [r, i] = o(null), [a, s] = o(!1), [c, l] = o(""), [u, d] = o(null);
	if (n(() => {
		let n = () => {
			if (!e.isEditable || !e.isFocused) {
				a || i(null);
				return;
			}
			let { selection: n } = e.state;
			if (n.empty || e.isActive("codeBlock") || e.isActive("dynamicImage")) {
				a || i(null);
				return;
			}
			let r = t.current;
			if (r) try {
				let t = e.view.coordsAtPos(n.from), a = e.view.coordsAtPos(n.to), o = r.getBoundingClientRect(), s = (t.left + a.left) / 2 - o.left, c = t.top - o.top - 48, l = Math.max(150, Math.min(o.width - 150, s));
				i({
					top: Math.max(8, c),
					left: l
				});
			} catch {
				i(null);
			}
		};
		return e.on("selectionUpdate", n), e.on("transaction", n), e.on("blur", () => {
			setTimeout(() => {
				a || i(null);
			}, 140);
		}), () => {
			e.off("selectionUpdate", n), e.off("transaction", n);
		};
	}, [
		e,
		t,
		a
	]), !r) return null;
	let f = () => {
		if (d(null), !c.trim()) {
			e.chain().focus().unsetLink().run(), s(!1);
			return;
		}
		let t = V(c);
		t ? (e.chain().focus().extendMarkRange("link").setLink({ href: t }).run(), s(!1)) : d("Invalid URL");
	};
	return /* @__PURE__ */ B("div", {
		style: {
			top: r.top,
			left: r.left
		},
		onMouseDown: (e) => {
			e.target.tagName !== "INPUT" && e.preventDefault();
		},
		className: "no-print absolute z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-[#E4E7EC] bg-white/95 p-1 shadow-xl backdrop-blur-xs dark:border-[#232B3D] dark:bg-[#171E2E]/95",
		children: a ? /* @__PURE__ */ B("div", {
			className: "flex items-center gap-1 px-1",
			children: [
				/* @__PURE__ */ B("input", {
					type: "text",
					autoFocus: !0,
					value: c,
					onChange: (e) => {
						l(e.target.value), d(null);
					},
					onKeyDown: (e) => {
						e.key === "Enter" ? (e.preventDefault(), f()) : e.key === "Escape" && s(!1);
					},
					placeholder: "https://...",
					className: "h-7 w-44 rounded-md border border-[#E4E7EC] bg-white px-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 135,
					columnNumber: 11
				}, void 0),
				u && /* @__PURE__ */ B("span", {
					className: "text-[11px] text-red-500",
					children: u
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 154,
					columnNumber: 25
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: f,
					className: "flex h-7 w-7 items-center justify-center rounded-md bg-[#2563EB] text-white hover:bg-blue-700",
					title: "Apply link",
					children: /* @__PURE__ */ B(pe, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 161,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 155,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => s(!1),
					className: "flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800",
					children: /* @__PURE__ */ B(gt, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 168,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 163,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: Z,
			lineNumber: 134,
			columnNumber: 9
		}, void 0) : /* @__PURE__ */ B(z, { children: [
			[
				{
					label: "Bold",
					icon: ue,
					active: e.isActive("bold"),
					action: () => e.chain().focus().toggleBold().run()
				},
				{
					label: "Italic",
					icon: Ne,
					active: e.isActive("italic"),
					action: () => e.chain().focus().toggleItalic().run()
				},
				{
					label: "Underline",
					icon: dt,
					active: e.isActive("underline"),
					action: () => e.chain().focus().toggleUnderline().run()
				},
				{
					label: "Strikethrough",
					icon: ot,
					active: e.isActive("strike"),
					action: () => e.chain().focus().toggleStrike().run()
				},
				{
					label: "Inline code",
					icon: I,
					active: e.isActive("code"),
					action: () => e.chain().focus().toggleCode().run()
				},
				{
					label: "Highlight",
					icon: De,
					active: e.isActive("highlight"),
					action: () => e.chain().focus().toggleHighlight({ color: "#FEF08A" }).run()
				}
			].map((e) => {
				let t = e.icon;
				return /* @__PURE__ */ B("button", {
					type: "button",
					title: e.label,
					onClick: e.action,
					className: `flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${e.active ? "bg-[#2563EB] text-white" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"}`,
					children: /* @__PURE__ */ B(t, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 225,
						columnNumber: 17
					}, void 0)
				}, e.label, !1, {
					fileName: Z,
					lineNumber: 214,
					columnNumber: 15
				}, void 0);
			}),
			/* @__PURE__ */ B("div", { className: "mx-0.5 h-4 w-px bg-[#E4E7EC] dark:bg-[#232B3D]" }, void 0, !1, {
				fileName: Z,
				lineNumber: 230,
				columnNumber: 11
			}, void 0),
			/* @__PURE__ */ B("button", {
				type: "button",
				title: "Add or edit link",
				onClick: () => {
					let t = e.getAttributes("link").href || "";
					l(t), d(null), s(!0);
				},
				className: `flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${e.isActive("link") ? "bg-[#2563EB] text-white" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"}`,
				children: /* @__PURE__ */ B(Fe, { className: "h-3.5 w-3.5" }, void 0, !1, {
					fileName: Z,
					lineNumber: 247,
					columnNumber: 13
				}, void 0)
			}, void 0, !1, {
				fileName: Z,
				lineNumber: 232,
				columnNumber: 11
			}, void 0),
			/* @__PURE__ */ B("button", {
				type: "button",
				title: "Heading 2",
				onClick: () => e.chain().focus().toggleHeading({ level: 2 }).run(),
				className: `flex h-7 items-center justify-center rounded-lg px-1.5 text-xs font-semibold transition-colors ${e.isActive("heading", { level: 2 }) ? "bg-[#2563EB] text-white" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"}`,
				children: "H2"
			}, void 0, !1, {
				fileName: Z,
				lineNumber: 250,
				columnNumber: 11
			}, void 0)
		] }, void 0, !0, {
			fileName: Z,
			lineNumber: 172,
			columnNumber: 9
		}, void 0)
	}, void 0, !1, {
		fileName: Z,
		lineNumber: 124,
		columnNumber: 5
	}, void 0);
}, _n = [
	{
		label: "Clear",
		value: ""
	},
	{
		label: "Slate",
		value: "rgba(148, 163, 184, 0.16)"
	},
	{
		label: "Blue",
		value: "rgba(37, 99, 235, 0.12)"
	},
	{
		label: "Emerald",
		value: "rgba(22, 163, 74, 0.12)"
	},
	{
		label: "Amber",
		value: "rgba(217, 119, 6, 0.14)"
	},
	{
		label: "Rose",
		value: "rgba(225, 29, 72, 0.12)"
	}
], vn = ({ editor: e }) => {
	let [t, n] = o(!1);
	return !e.isEditable || !e.isActive("table") ? null : /* @__PURE__ */ B("div", {
		className: "no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E7EC] bg-blue-50/70 px-4 py-1.5 dark:border-[#232B3D] dark:bg-blue-950/30",
		children: [/* @__PURE__ */ B("div", {
			className: "flex flex-wrap items-center gap-1",
			children: [
				/* @__PURE__ */ B("span", {
					className: "mr-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400",
					children: "Table"
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 289,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().addRowBefore().run(),
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: [/* @__PURE__ */ B($e, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 298,
						columnNumber: 11
					}, void 0), " +Row Above"]
				}, void 0, !0, {
					fileName: Z,
					lineNumber: 293,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().addRowAfter().run(),
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: "+Row Below"
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 300,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().deleteRow().run(),
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: "−Row"
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 307,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", { className: "mx-1 h-4 w-px bg-blue-200 dark:bg-slate-700" }, void 0, !1, {
					fileName: Z,
					lineNumber: 315,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().addColumnBefore().run(),
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: [/* @__PURE__ */ B(_e, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 322,
						columnNumber: 11
					}, void 0), " +Col Left"]
				}, void 0, !0, {
					fileName: Z,
					lineNumber: 317,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().addColumnAfter().run(),
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: "+Col Right"
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 324,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().deleteColumn().run(),
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: "−Col"
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 331,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", { className: "mx-1 h-4 w-px bg-blue-200 dark:bg-slate-700" }, void 0, !1, {
					fileName: Z,
					lineNumber: 339,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().mergeCells().run(),
					disabled: !e.can().mergeCells(),
					title: "Merge selected cells",
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: [/* @__PURE__ */ B(ze, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 348,
						columnNumber: 11
					}, void 0), " Merge"]
				}, void 0, !0, {
					fileName: Z,
					lineNumber: 341,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().splitCell().run(),
					disabled: !e.can().splitCell(),
					title: "Split merged cell",
					className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: [/* @__PURE__ */ B(rt, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 357,
						columnNumber: 11
					}, void 0), " Split"]
				}, void 0, !0, {
					fileName: Z,
					lineNumber: 350,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("button", {
					type: "button",
					onClick: () => e.chain().focus().toggleHeaderRow().run(),
					className: "h-7 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
					children: "Header Row"
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 359,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "relative",
					children: [/* @__PURE__ */ B("button", {
						type: "button",
						onClick: () => n((e) => !e),
						className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap",
						children: [/* @__PURE__ */ B(Ue, { className: "h-3.5 w-3.5" }, void 0, !1, {
							fileName: Z,
							lineNumber: 374,
							columnNumber: 13
						}, void 0), " Cell Fill"]
					}, void 0, !0, {
						fileName: Z,
						lineNumber: 369,
						columnNumber: 11
					}, void 0), t && /* @__PURE__ */ B("div", {
						className: "absolute top-8 left-0 z-30 flex items-center gap-1 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-lg dark:border-[#232B3D] dark:bg-[#171E2E]",
						children: _n.map((t) => /* @__PURE__ */ B("button", {
							type: "button",
							title: t.label,
							onClick: () => {
								e.chain().focus().setCellAttribute("backgroundColor", t.value || null).run(), n(!1);
							},
							className: "h-6 w-6 rounded-md border border-[#CBD2DF] dark:border-[#33415C]",
							style: { backgroundColor: t.value || "transparent" }
						}, t.label, !1, {
							fileName: Z,
							lineNumber: 379,
							columnNumber: 17
						}, void 0))
					}, void 0, !1, {
						fileName: Z,
						lineNumber: 377,
						columnNumber: 13
					}, void 0)]
				}, void 0, !0, {
					fileName: Z,
					lineNumber: 368,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, !0, {
			fileName: Z,
			lineNumber: 288,
			columnNumber: 7
		}, void 0), /* @__PURE__ */ B("button", {
			type: "button",
			onClick: () => e.chain().focus().deleteTable().run(),
			className: "flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/15 whitespace-nowrap",
			children: [/* @__PURE__ */ B(ut, { className: "h-3.5 w-3.5" }, void 0, !1, {
				fileName: Z,
				lineNumber: 405,
				columnNumber: 9
			}, void 0), " Delete Table"]
		}, void 0, !0, {
			fileName: Z,
			lineNumber: 400,
			columnNumber: 7
		}, void 0)]
	}, void 0, !0, {
		fileName: Z,
		lineNumber: 287,
		columnNumber: 5
	}, void 0);
}, yn = [
	{
		id: "h1",
		label: "Heading 1",
		description: "Primary document title",
		keywords: "title heading h1",
		icon: we,
		action: (e) => e.chain().focus().setHeading({ level: 1 }).run()
	},
	{
		id: "h2",
		label: "Heading 2",
		description: "Major section heading",
		keywords: "section heading h2",
		icon: Te,
		action: (e) => e.chain().focus().setHeading({ level: 2 }).run()
	},
	{
		id: "h3",
		label: "Heading 3",
		description: "Subsection heading",
		keywords: "sub heading h3",
		icon: Ee,
		action: (e) => e.chain().focus().setHeading({ level: 3 }).run()
	},
	{
		id: "image",
		label: "Dynamic Image",
		description: "Upload, URL, or sample gallery with crop & resize",
		keywords: "image photo picture media figure",
		icon: ke,
		action: (e, t) => t()
	},
	{
		id: "table",
		label: "Table (3 × 3)",
		description: "Structured data table with header row",
		keywords: "table grid spreadsheet",
		icon: lt,
		action: (e) => e.chain().focus().insertTable({
			rows: 3,
			cols: 3,
			withHeaderRow: !0
		}).run()
	},
	{
		id: "bullet",
		label: "Bullet List",
		description: "Unordered list of items",
		keywords: "list bullet ul",
		icon: Ie,
		action: (e) => e.chain().focus().toggleBulletList().run()
	},
	{
		id: "ordered",
		label: "Numbered List",
		description: "Sequential numbered list",
		keywords: "list ordered number ol",
		icon: Le,
		action: (e) => e.chain().focus().toggleOrderedList().run()
	},
	{
		id: "checklist",
		label: "Task Checklist",
		description: "Interactive to-do checkboxes",
		keywords: "task todo checklist checkbox",
		icon: N,
		action: (e) => e.chain().focus().toggleTaskList().run()
	},
	{
		id: "code",
		label: "Code Block",
		description: "Syntax-highlighted fenced code block",
		keywords: "code snippet pre syntax",
		icon: ge,
		action: (e) => e.chain().focus().toggleCodeBlock().run()
	},
	{
		id: "quote",
		label: "Blockquote",
		description: "Editorial pull quote",
		keywords: "quote citation blockquote",
		icon: Ke,
		action: (e) => e.chain().focus().toggleBlockquote().run()
	},
	{
		id: "callout-info",
		label: "Info Callout",
		description: "Highlighted informational note",
		keywords: "callout info notice box",
		icon: Me,
		action: (e) => e.chain().focus().setCallout("info").run()
	},
	{
		id: "callout-tip",
		label: "Tip Callout",
		description: "Helpful best-practice tip",
		keywords: "callout tip advice",
		icon: Pe,
		action: (e) => e.chain().focus().setCallout("tip").run()
	},
	{
		id: "callout-warning",
		label: "Warning Callout",
		description: "Important caution or alert",
		keywords: "callout warning alert caution",
		icon: oe,
		action: (e) => e.chain().focus().setCallout("warning").run()
	},
	{
		id: "toggle",
		label: "Collapsible Toggle",
		description: "Expandable details block",
		keywords: "toggle details accordion collapse",
		icon: F,
		action: (e) => e.chain().focus().insertToggleBlock().run()
	},
	{
		id: "divider",
		label: "Divider",
		description: "Horizontal hairline rule",
		keywords: "hr divider line separator",
		icon: Ve,
		action: (e) => e.chain().focus().setHorizontalRule().run()
	},
	{
		id: "pagebreak",
		label: "Page Break",
		description: "Force a new page when printing to PDF",
		keywords: "page break print pdf",
		icon: tt,
		action: (e) => e.chain().focus().insertPageBreak().run()
	},
	{
		id: "date",
		label: "Today’s Date",
		description: "Insert formatted current date",
		keywords: "date today timestamp time",
		icon: de,
		action: (e) => e.chain().focus().insertContent((/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric"
		})).run()
	}
], bn = ({ editor: e, containerRef: t, enabled: r, onOpenImageModal: s }) => {
	let [c, l] = o(null), [u, d] = o(0), f = a(c);
	f.current = c;
	let p = i(() => {
		if (!c) return [];
		let e = c.query.toLowerCase();
		return e ? yn.filter((t) => t.label.toLowerCase().includes(e) || t.keywords.toLowerCase().includes(e)) : yn;
	}, [c]), m = a(p);
	m.current = p;
	let h = a(u);
	h.current = u;
	let g = (t) => {
		let n = f.current;
		n && (e.chain().focus().deleteRange(n.range).run(), t.action(e, s), l(null));
	};
	return n(() => {
		if (!r) {
			l(null);
			return;
		}
		let n = () => {
			if (!e.isEditable || !e.isFocused) {
				l(null);
				return;
			}
			let { selection: n } = e.state;
			if (!n.empty || e.isActive("codeBlock")) {
				l(null);
				return;
			}
			let { $from: r } = n, i = r.parent.textBetween(0, r.parentOffset, void 0, "￼").match(/(?:^|\s)\/([a-zA-Z0-9-]*)$/);
			if (!i) {
				l(null);
				return;
			}
			let a = i[1] || "", o = r.pos - a.length - 1, s = t.current;
			if (s) try {
				let t = e.view.coordsAtPos(r.pos), n = s.getBoundingClientRect(), i = Math.max(12, Math.min(n.width - 280, t.left - n.left)), c = t.bottom - n.top + 8;
				l({
					query: a,
					range: {
						from: o,
						to: r.pos
					},
					top: c,
					left: i
				}), d(0);
			} catch {
				l(null);
			}
		}, i = e.view.dom, a = (e) => {
			if (f.current && m.current.length !== 0) {
				if (e.key === "ArrowDown") e.preventDefault(), d((e) => (e + 1) % m.current.length);
				else if (e.key === "ArrowUp") e.preventDefault(), d((e) => (e - 1 + m.current.length) % m.current.length);
				else if (e.key === "Enter") {
					e.preventDefault();
					let t = m.current[h.current];
					t && g(t);
				} else e.key === "Escape" && (e.preventDefault(), l(null));
			}
		};
		return e.on("selectionUpdate", n), e.on("update", n), i.addEventListener("keydown", a, !0), () => {
			e.off("selectionUpdate", n), e.off("update", n), i.removeEventListener("keydown", a, !0);
		};
	}, [
		e,
		t,
		r
	]), !c || p.length === 0 ? null : /* @__PURE__ */ B("div", {
		style: {
			top: c.top,
			left: c.left
		},
		onMouseDown: (e) => e.preventDefault(),
		className: "no-print absolute z-40 max-h-72 w-68 overflow-y-auto rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-2xl dark:border-[#232B3D] dark:bg-[#171E2E]",
		children: [/* @__PURE__ */ B("div", {
			className: "px-2 py-1 text-[11px] font-medium text-slate-400",
			children: "Insert block"
		}, void 0, !1, {
			fileName: Z,
			lineNumber: 709,
			columnNumber: 7
		}, void 0), p.map((e, t) => {
			let n = e.icon;
			return /* @__PURE__ */ B("button", {
				type: "button",
				onMouseEnter: () => d(t),
				onClick: () => g(e),
				className: `flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors ${t === u ? "bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300" : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70"}`,
				children: [/* @__PURE__ */ B("span", {
					className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E4E7EC] bg-white text-slate-600 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-300",
					children: /* @__PURE__ */ B(n, { className: "h-3.5 w-3.5" }, void 0, !1, {
						fileName: Z,
						lineNumber: 728,
						columnNumber: 15
					}, void 0)
				}, void 0, !1, {
					fileName: Z,
					lineNumber: 727,
					columnNumber: 13
				}, void 0), /* @__PURE__ */ B("span", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ B("span", {
						className: "block truncate text-xs font-semibold",
						children: e.label
					}, void 0, !1, {
						fileName: Z,
						lineNumber: 731,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ B("span", {
						className: "block truncate text-[11px] text-slate-500 dark:text-slate-400",
						children: e.description
					}, void 0, !1, {
						fileName: Z,
						lineNumber: 732,
						columnNumber: 15
					}, void 0)]
				}, void 0, !0, {
					fileName: Z,
					lineNumber: 730,
					columnNumber: 13
				}, void 0)]
			}, e.id, !0, {
				fileName: Z,
				lineNumber: 716,
				columnNumber: 11
			}, void 0);
		})]
	}, void 0, !0, {
		fileName: Z,
		lineNumber: 704,
		columnNumber: 5
	}, void 0);
}, Q = "/app/applet/src/components/editor/components/ImageInsertModal.tsx", xn = ({ sampleGallery: e = [], onClose: t, onUploadFile: n, onInsert: r }) => {
	let [i, s] = o("upload"), [c, l] = o(""), [u, d] = o(""), [f, p] = o(""), [m, h] = o(null), [g, _] = o(!1), [v, y] = o(!1), b = a(null), x = async (e) => {
		let i = e?.[0];
		if (i) {
			if (!i.type.startsWith("image/")) h("Please select a valid image file (PNG, JPG, WebP, GIF).");
			else {
				y(!0), h(null);
				try {
					let e = H(await n(i));
					if (!e) {
						h("Upload returned an unsupported image URL format. Expected an http(s) URL, relative path, or image data URL.");
						return;
					}
					if (r({
						src: e,
						alt: u.trim() || i.name.replace(/\.[^.]+$/, ""),
						caption: f.trim(),
						width: "85%",
						align: "center"
					}) === !1) {
						h("Could not insert image into the document.");
						return;
					}
					t();
				} catch (e) {
					h(e instanceof Error ? e.message : "Image upload failed");
				} finally {
					y(!1);
				}
			}
		}
	}, S = () => {
		let e = H(c);
		e ? r({
			src: e,
			alt: u.trim() || "Embedded image",
			caption: f.trim(),
			width: "85%",
			align: "center"
		}) === !1 ? h("Could not insert image into the document.") : t() : h("Please enter a valid http:// or https:// image URL.");
	}, C = /* @__PURE__ */ B("div", {
		className: "noman-editor-portal fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Insert dynamic image",
		onClick: t,
		children: /* @__PURE__ */ B("div", {
			className: "w-full max-w-xl overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-2xl dark:border-[#232B3D] dark:bg-[#121723]",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ B("div", {
					className: "flex items-center justify-between border-b border-[#E4E7EC] px-5 py-3.5 dark:border-[#232B3D]",
					children: [/* @__PURE__ */ B("h3", {
						className: "text-base font-semibold text-slate-900 dark:text-slate-100",
						children: "Insert Dynamic Image"
					}, void 0, !1, {
						fileName: Q,
						lineNumber: 101,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ B("button", {
						type: "button",
						onClick: t,
						className: "flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
						"aria-label": "Close modal",
						children: /* @__PURE__ */ B(gt, { className: "h-4 w-4" }, void 0, !1, {
							fileName: Q,
							lineNumber: 110,
							columnNumber: 13
						}, void 0)
					}, void 0, !1, {
						fileName: Q,
						lineNumber: 104,
						columnNumber: 11
					}, void 0)]
				}, void 0, !0, {
					fileName: Q,
					lineNumber: 100,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "flex items-center gap-1 border-b border-[#E4E7EC] bg-[#F7F8FA] px-5 py-2 dark:border-[#232B3D] dark:bg-[#171E2E]",
					children: [
						{
							id: "upload",
							label: "Upload File",
							icon: mt
						},
						{
							id: "url",
							label: "Image URL",
							icon: Fe
						},
						...e.length > 0 ? [{
							id: "gallery",
							label: "Sample Gallery",
							icon: Ae
						}] : []
					].map((e) => {
						let t = e.icon, n = i === e.id;
						return /* @__PURE__ */ B("button", {
							type: "button",
							onClick: () => {
								s(e.id), h(null);
							},
							className: `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${n ? "bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`,
							children: [/* @__PURE__ */ B(t, { className: "h-3.5 w-3.5" }, void 0, !1, {
								fileName: Q,
								lineNumber: 141,
								columnNumber: 17
							}, void 0), e.label]
						}, e.id, !0, {
							fileName: Q,
							lineNumber: 128,
							columnNumber: 15
						}, void 0);
					})
				}, void 0, !1, {
					fileName: Q,
					lineNumber: 115,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ B("div", {
					className: "p-5",
					children: [
						i === "upload" && /* @__PURE__ */ B("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ B("input", {
									ref: b,
									type: "file",
									accept: "image/*",
									style: { display: "none" },
									onChange: (e) => {
										x(e.target.files), e.target.value = "";
									}
								}, void 0, !1, {
									fileName: Q,
									lineNumber: 152,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ B("div", {
									onDragOver: (e) => {
										e.preventDefault(), _(!0);
									},
									onDragLeave: () => _(!1),
									onDrop: (e) => {
										e.preventDefault(), _(!1), x(e.dataTransfer.files);
									},
									onClick: () => {
										v || b.current?.click();
									},
									className: `flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors ${g ? "border-[#2563EB] bg-blue-50/60 dark:bg-blue-500/10" : "border-[#CBD2DF] bg-[#F7F8FA] hover:border-[#2563EB] dark:border-[#33415C] dark:bg-[#171E2E]"}`,
									children: [
										/* @__PURE__ */ B(mt, { className: "mb-3 h-7 w-7 text-[#2563EB]" }, void 0, !1, {
											fileName: Q,
											lineNumber: 183,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ B("p", {
											className: "text-sm font-medium text-slate-900 dark:text-slate-100",
											children: v ? "Processing upload..." : "Drop an image here, or click to browse"
										}, void 0, !1, {
											fileName: Q,
											lineNumber: 184,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ B("p", {
											className: "mt-1 text-xs text-slate-500 dark:text-slate-400",
											children: "PNG, JPG, WebP, or GIF · Supports custom onImageUpload hook"
										}, void 0, !1, {
											fileName: Q,
											lineNumber: 187,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ B("button", {
											type: "button",
											disabled: v,
											onClick: (e) => {
												e.stopPropagation(), b.current?.click();
											},
											className: "mt-4 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50",
											children: v ? "Uploading..." : "Choose Image File"
										}, void 0, !1, {
											fileName: Q,
											lineNumber: 190,
											columnNumber: 17
										}, void 0)
									]
								}, void 0, !0, {
									fileName: Q,
									lineNumber: 163,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ B("div", {
									className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("label", {
										className: "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400",
										children: "Caption (optional)"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 205,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ B("input", {
										type: "text",
										value: f,
										onChange: (e) => p(e.target.value),
										placeholder: "Figure caption...",
										className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 208,
										columnNumber: 19
									}, void 0)] }, void 0, !0, {
										fileName: Q,
										lineNumber: 204,
										columnNumber: 17
									}, void 0), /* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("label", {
										className: "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400",
										children: "Alt text (optional)"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 217,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ B("input", {
										type: "text",
										value: u,
										onChange: (e) => d(e.target.value),
										placeholder: "Accessible description...",
										className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 220,
										columnNumber: 19
									}, void 0)] }, void 0, !0, {
										fileName: Q,
										lineNumber: 216,
										columnNumber: 17
									}, void 0)]
								}, void 0, !0, {
									fileName: Q,
									lineNumber: 203,
									columnNumber: 15
								}, void 0),
								m && /* @__PURE__ */ B("p", {
									className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300",
									children: m
								}, void 0, !1, {
									fileName: Q,
									lineNumber: 230,
									columnNumber: 17
								}, void 0)
							]
						}, void 0, !0, {
							fileName: Q,
							lineNumber: 150,
							columnNumber: 13
						}, void 0),
						i === "url" && /* @__PURE__ */ B("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("label", {
									className: "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300",
									children: "Image URL"
								}, void 0, !1, {
									fileName: Q,
									lineNumber: 240,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ B("input", {
									type: "url",
									value: c,
									onChange: (e) => {
										l(e.target.value), h(null);
									},
									onKeyDown: (e) => {
										e.key === "Enter" && (e.preventDefault(), S());
									},
									placeholder: "https://example.com/photo.jpg",
									className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
								}, void 0, !1, {
									fileName: Q,
									lineNumber: 243,
									columnNumber: 17
								}, void 0)] }, void 0, !0, {
									fileName: Q,
									lineNumber: 239,
									columnNumber: 15
								}, void 0),
								H(c) && /* @__PURE__ */ B("div", {
									className: "overflow-hidden rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-2 dark:border-[#232B3D] dark:bg-[#171E2E]",
									children: /* @__PURE__ */ B("img", {
										src: H(c) || "",
										alt: "URL preview",
										referrerPolicy: "no-referrer",
										className: "max-h-44 w-full rounded-lg object-contain"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 263,
										columnNumber: 19
									}, void 0)
								}, void 0, !1, {
									fileName: Q,
									lineNumber: 262,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ B("div", {
									className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("label", {
										className: "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400",
										children: "Caption (optional)"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 274,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ B("input", {
										type: "text",
										value: f,
										onChange: (e) => p(e.target.value),
										placeholder: "Figure caption...",
										className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 277,
										columnNumber: 19
									}, void 0)] }, void 0, !0, {
										fileName: Q,
										lineNumber: 273,
										columnNumber: 17
									}, void 0), /* @__PURE__ */ B("div", { children: [/* @__PURE__ */ B("label", {
										className: "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400",
										children: "Alt text"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 286,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ B("input", {
										type: "text",
										value: u,
										onChange: (e) => d(e.target.value),
										placeholder: "Describe the image...",
										className: "w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 289,
										columnNumber: 19
									}, void 0)] }, void 0, !0, {
										fileName: Q,
										lineNumber: 285,
										columnNumber: 17
									}, void 0)]
								}, void 0, !0, {
									fileName: Q,
									lineNumber: 272,
									columnNumber: 15
								}, void 0),
								m && /* @__PURE__ */ B("p", {
									className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300",
									children: m
								}, void 0, !1, {
									fileName: Q,
									lineNumber: 300,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ B("div", {
									className: "flex justify-end gap-2 pt-1",
									children: [/* @__PURE__ */ B("button", {
										type: "button",
										onClick: t,
										className: "h-9 rounded-lg border border-[#E4E7EC] px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800",
										children: "Cancel"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 306,
										columnNumber: 17
									}, void 0), /* @__PURE__ */ B("button", {
										type: "button",
										onClick: S,
										className: "flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-blue-700",
										children: [/* @__PURE__ */ B(pe, { className: "h-3.5 w-3.5" }, void 0, !1, {
											fileName: Q,
											lineNumber: 318,
											columnNumber: 19
										}, void 0), "Insert Image"]
									}, void 0, !0, {
										fileName: Q,
										lineNumber: 313,
										columnNumber: 17
									}, void 0)]
								}, void 0, !0, {
									fileName: Q,
									lineNumber: 305,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, !0, {
							fileName: Q,
							lineNumber: 238,
							columnNumber: 13
						}, void 0),
						i === "gallery" && /* @__PURE__ */ B("div", {
							className: "grid grid-cols-1 gap-3 sm:grid-cols-3",
							children: e.map((e) => /* @__PURE__ */ B("button", {
								type: "button",
								onClick: () => {
									r({
										src: e.src,
										alt: e.alt,
										title: e.title,
										caption: e.caption,
										width: "85%",
										align: "center"
									}), t();
								},
								className: "group flex flex-col overflow-hidden rounded-xl border border-[#E4E7EC] bg-white text-left transition-colors hover:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E]",
								children: [/* @__PURE__ */ B("div", {
									className: "aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900",
									children: /* @__PURE__ */ B("img", {
										src: e.src,
										alt: e.alt,
										referrerPolicy: "no-referrer",
										className: "h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 345,
										columnNumber: 21
									}, void 0)
								}, void 0, !1, {
									fileName: Q,
									lineNumber: 344,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ B("div", {
									className: "p-2.5",
									children: [/* @__PURE__ */ B("p", {
										className: "text-xs font-semibold text-slate-900 dark:text-slate-100 truncate",
										children: e.title
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 353,
										columnNumber: 21
									}, void 0), /* @__PURE__ */ B("p", {
										className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400",
										children: e.category
									}, void 0, !1, {
										fileName: Q,
										lineNumber: 356,
										columnNumber: 21
									}, void 0)]
								}, void 0, !0, {
									fileName: Q,
									lineNumber: 352,
									columnNumber: 19
								}, void 0)]
							}, e.id, !0, {
								fileName: Q,
								lineNumber: 328,
								columnNumber: 17
							}, void 0))
						}, void 0, !1, {
							fileName: Q,
							lineNumber: 326,
							columnNumber: 13
						}, void 0)
					]
				}, void 0, !0, {
					fileName: Q,
					lineNumber: 148,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, !0, {
			fileName: Q,
			lineNumber: 96,
			columnNumber: 7
		}, void 0)
	}, void 0, !1, {
		fileName: Q,
		lineNumber: 89,
		columnNumber: 5
	}, void 0);
	return typeof document < "u" ? St(C, document.body) : C;
}, $ = "/app/applet/src/components/editor/ProRichTextEditor.tsx", Sn = k(O);
async function Cn(e) {
	return new Promise((t, n) => {
		let r = new FileReader();
		r.onload = () => t(String(r.result || "")), r.onerror = () => n(/* @__PURE__ */ Error("Failed to read local image")), r.readAsDataURL(e);
	});
}
var wn = e(function({ initialContent: e = "", onChange: c, onChangeJSON: l, onChangeMarkdown: C, onStatsChange: w, onOutlineChange: O, onImageUpload: k, sampleGallery: oe, toolbarMode: se = "full", readOnly: A = !1, placeholder: ce = "Write something extraordinary, or type \"/\" for commands...", maxCharacters: j = 0, enableSlashCommands: M = !0, enableBubbleMenu: le = !0, enabledTools: ue, minHeight: de = "540px", stickyToolbar: fe = !1, stickyTopOffset: pe = "0px", onNotify: N, className: P = "" }, me) {
	let F = a(null), he = a(k);
	he.current = k;
	let I = a(N);
	I.current = N;
	let [ge, _e] = o(!1), [ve, ye] = o(!1), [L, be] = o(!1), [xe, Se] = o(!1), [Ce, we] = o(0), [Te, Ee] = o({
		words: 0,
		characters: 0,
		readingTimeMinutes: 1,
		images: 0,
		headings: 0
	}), De = i(() => ({
		...Ot,
		...ue
	}), [ue]), Oe = t(async (e) => {
		we((e) => e + 1);
		try {
			return await (he.current || Cn)(e);
		} finally {
			we((e) => Math.max(0, e - 1));
		}
	}, []), ke = i(() => [
		f.configure({
			codeBlock: !1,
			link: !1,
			underline: !1,
			dropcursor: {
				color: "#2563EB",
				width: 3
			}
		}),
		p,
		y,
		h,
		g,
		_,
		v,
		b.configure({ multicolor: !0 }),
		m.configure({ types: [
			"heading",
			"paragraph",
			"blockquote"
		] }),
		x.configure({
			openOnClick: !1,
			autolink: !0,
			validate: (e) => !!V(e),
			HTMLAttributes: { rel: "noopener noreferrer" }
		}),
		S.configure({
			resizable: !0,
			HTMLAttributes: { class: "sk-table" }
		}),
		T,
		en,
		$t,
		E,
		D.configure({ nested: !0 }),
		ee,
		te,
		ie,
		ne.configure({ placeholder: ({ node: e }) => e.type.name === "heading" ? `Heading ${e.attrs.level}` : ce }),
		re.configure({ limit: j > 0 ? j : void 0 }),
		ae.extend({ addNodeView() {
			return u(an);
		} }).configure({ lowlight: Sn }),
		Wt.configure({
			onImageUpload: (e) => Oe(e),
			onNotify: (e, t) => I.current?.(e, t)
		}),
		qt,
		Yt,
		Xt,
		Zt,
		Qt,
		nn
	], [
		j,
		ce,
		Oe
	]), Ae = t((e) => {
		let t = e.storage.characterCount?.words?.() ?? 0, n = e.storage.characterCount?.characters?.() ?? 0, r = [], i = 0;
		e.state.doc.descendants((e, t) => {
			if (e.type.name === "dynamicImage") i += 1;
			else if (e.type.name === "heading") {
				let n = e.textContent.trim();
				n && r.push({
					id: `heading-${t}`,
					level: Number(e.attrs.level || 1),
					text: n,
					pos: t
				});
			}
		});
		let a = {
			words: t,
			characters: n,
			readingTimeMinutes: Math.max(1, Math.ceil(t / 220)),
			images: i,
			headings: r.length
		};
		Ee(a), w?.(a), O?.(r);
	}, [w, O]), R = d({
		extensions: ke,
		content: e,
		editable: !A,
		editorProps: {
			attributes: { class: "sk-prose focus:outline-none" },
			handlePaste: (e, t) => {
				if (A) return !1;
				let n = Array.from(t.clipboardData?.files || []).filter((e) => e.type.startsWith("image/"));
				return n.length !== 0 && (t.preventDefault(), n.forEach(async (e) => {
					try {
						let t = await Oe(e);
						R?.chain().focus().insertDynamicImage({
							src: t,
							alt: e.name.replace(/\.[^.]+$/, "") || "Pasted image",
							width: "80%",
							align: "center"
						}).run(), I.current?.("Pasted image uploaded and inserted", "success");
					} catch (e) {
						I.current?.(e instanceof Error ? e.message : "Failed to upload pasted image", "error");
					}
				}), !0);
			},
			handleDrop: (e, t, n, r) => {
				if (A || r) return !1;
				let i = Array.from(t.dataTransfer?.files || []).filter((e) => e.type.startsWith("image/"));
				return i.length !== 0 && (t.preventDefault(), Se(!1), i.forEach(async (e) => {
					try {
						let t = await Oe(e);
						R?.chain().focus().insertDynamicImage({
							src: t,
							alt: e.name.replace(/\.[^.]+$/, "") || "Dropped image",
							width: "80%",
							align: "center"
						}).run(), I.current?.("Dropped image uploaded and inserted", "success");
					} catch (e) {
						I.current?.(e instanceof Error ? e.message : "Failed to upload dropped image", "error");
					}
				}), !0);
			}
		},
		onCreate: ({ editor: e }) => {
			Ae(e);
			let t = e.getHTML();
			c?.(t), l?.(e.getJSON()), C?.(Lt(t));
		},
		onUpdate: ({ editor: e }) => {
			Ae(e);
			let t = e.getHTML();
			c?.(t), l?.(e.getJSON()), C?.(Lt(t));
		}
	});
	if (n(() => {
		R && R.isEditable === A && R.setEditable(!A);
	}, [R, A]), n(() => {
		let e = (e) => {
			(e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f" && De.findAndReplace ? R?.isFocused && (e.preventDefault(), ye(!0)) : e.key === "Escape" && L && be(!1);
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [
		R,
		L,
		De.findAndReplace
	]), r(me, () => ({
		getHTML: () => R?.getHTML() || "",
		getSanitizedHTML: () => Ft(R?.getHTML() || ""),
		getJSON: () => R?.getJSON() || {
			type: "doc",
			content: []
		},
		getMarkdown: () => Lt(R?.getHTML() || ""),
		setContent: (e) => {
			R && (R.commands.setContent(e, { emitUpdate: !0 }), Ae(R));
		},
		clear: () => {
			R?.chain().focus().clearContent(!0).run();
		},
		focus: () => {
			R?.commands.focus();
		},
		insertImage: (e) => {
			R?.chain().focus().insertDynamicImage(e).run();
		},
		scrollToPos: (e) => {
			if (R) try {
				R.commands.setTextSelection(e + 1);
				let t = R.view.domAtPos(e + 1).node;
				(t instanceof Element ? t : t.parentElement)?.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
			} catch {}
		}
	}), [R, Ae]), !R) return /* @__PURE__ */ B("div", { className: "h-[540px] w-full animate-pulse rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]" }, void 0, !1, {
		fileName: $,
		lineNumber: 394,
		columnNumber: 7
	}, this);
	let je = j > 0 ? Math.min(100, Te.characters / j * 100) : 0;
	return /* @__PURE__ */ B("div", {
		className: `noman-editor-root flex flex-col overflow-hidden rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723] ${L ? "fixed inset-0 z-[9990] rounded-none border-0" : ""} ${P}`,
		onDragEnter: (e) => {
			!A && Array.from(e.dataTransfer.types).includes("Files") && Se(!0);
		},
		onDragOver: (e) => {
			!A && Array.from(e.dataTransfer.types).includes("Files") && e.preventDefault();
		},
		onDragLeave: (e) => {
			e.currentTarget === e.target && Se(!1);
		},
		onDrop: () => Se(!1),
		children: [
			/* @__PURE__ */ B(mn, {
				editor: R,
				mode: se,
				tools: De,
				isFullscreen: L,
				showFindReplace: ve,
				stickyToolbar: fe,
				stickyTopOffset: pe,
				onToggleFullscreen: () => be((e) => !e),
				onToggleFindReplace: () => ye((e) => !e),
				onOpenImageModal: () => _e(!0),
				onNotify: N
			}, void 0, !1, {
				fileName: $,
				lineNumber: 423,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ B(vn, { editor: R }, void 0, !1, {
				fileName: $,
				lineNumber: 438,
				columnNumber: 7
			}, this),
			ve && /* @__PURE__ */ B(hn, {
				editor: R,
				onClose: () => ye(!1)
			}, void 0, !1, {
				fileName: $,
				lineNumber: 442,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ B("div", {
				ref: F,
				className: `relative flex-1 overflow-y-auto px-6 py-7 sm:px-10 sm:py-9 ${L ? "mx-auto w-full max-w-4xl" : ""}`,
				style: { minHeight: L ? void 0 : de },
				onClick: (e) => {
					e.target === e.currentTarget && !A && R.commands.focus("end");
				},
				children: [
					le && !A && /* @__PURE__ */ B(gn, {
						editor: R,
						containerRef: F
					}, void 0, !1, {
						fileName: $,
						lineNumber: 463,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ B(bn, {
						editor: R,
						containerRef: F,
						enabled: M && !A,
						onOpenImageModal: () => _e(!0)
					}, void 0, !1, {
						fileName: $,
						lineNumber: 467,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ B(s, { editor: R }, void 0, !1, {
						fileName: $,
						lineNumber: 474,
						columnNumber: 9
					}, this),
					xe && !A && /* @__PURE__ */ B("div", {
						className: "pointer-events-none absolute inset-3 z-40 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#2563EB] bg-blue-50/85 backdrop-blur-[1px] dark:bg-blue-950/75",
						children: [
							/* @__PURE__ */ B(mt, { className: "mb-2 h-8 w-8 text-[#2563EB]" }, void 0, !1, {
								fileName: $,
								lineNumber: 479,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ B("p", {
								className: "text-sm font-semibold text-slate-900 dark:text-white",
								children: "Drop image anywhere to upload & insert"
							}, void 0, !1, {
								fileName: $,
								lineNumber: 480,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ B("p", {
								className: "mt-0.5 text-xs text-slate-600 dark:text-slate-300",
								children: "Supports resize, crop, alignment, and editable captions"
							}, void 0, !1, {
								fileName: $,
								lineNumber: 483,
								columnNumber: 13
							}, this)
						]
					}, void 0, !0, {
						fileName: $,
						lineNumber: 478,
						columnNumber: 11
					}, this)
				]
			}, void 0, !0, {
				fileName: $,
				lineNumber: 449,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ B("div", {
				className: "no-print flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7EC] bg-[#F7F8FA] px-4 py-2 text-xs text-slate-500 dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-400",
				children: [/* @__PURE__ */ B("div", {
					className: "flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums",
					children: [
						/* @__PURE__ */ B("span", { children: [Te.words.toLocaleString(), " words"] }, void 0, !0, {
							fileName: $,
							lineNumber: 493,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ B("span", {
							"aria-hidden": "true",
							children: "·"
						}, void 0, !1, {
							fileName: $,
							lineNumber: 494,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ B("span", { children: [
							Te.characters.toLocaleString(),
							j > 0 ? ` / ${j.toLocaleString()}` : "",
							" chars"
						] }, void 0, !0, {
							fileName: $,
							lineNumber: 495,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ B("span", {
							"aria-hidden": "true",
							children: "·"
						}, void 0, !1, {
							fileName: $,
							lineNumber: 499,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ B("span", { children: [Te.readingTimeMinutes, " min read"] }, void 0, !0, {
							fileName: $,
							lineNumber: 500,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ B("span", {
							"aria-hidden": "true",
							children: "·"
						}, void 0, !1, {
							fileName: $,
							lineNumber: 501,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ B("span", { children: [
							Te.images,
							" ",
							Te.images === 1 ? "image" : "images"
						] }, void 0, !0, {
							fileName: $,
							lineNumber: 502,
							columnNumber: 11
						}, this),
						Ce > 0 && /* @__PURE__ */ B(z, { children: [/* @__PURE__ */ B("span", {
							"aria-hidden": "true",
							children: "·"
						}, void 0, !1, {
							fileName: $,
							lineNumber: 507,
							columnNumber: 15
						}, this), /* @__PURE__ */ B("span", {
							className: "font-sans font-medium text-[#2563EB] dark:text-blue-400",
							children: [
								"Uploading ",
								Ce,
								" ",
								Ce === 1 ? "file" : "files",
								"..."
							]
						}, void 0, !0, {
							fileName: $,
							lineNumber: 508,
							columnNumber: 15
						}, this)] }, void 0, !0, {
							fileName: $,
							lineNumber: 506,
							columnNumber: 13
						}, this)
					]
				}, void 0, !0, {
					fileName: $,
					lineNumber: 492,
					columnNumber: 9
				}, this), /* @__PURE__ */ B("div", {
					className: "flex items-center gap-3 text-[11px]",
					children: [j > 0 && /* @__PURE__ */ B("div", {
						className: "flex items-center gap-2",
						children: /* @__PURE__ */ B("div", {
							className: "h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800",
							children: /* @__PURE__ */ B("div", {
								className: `h-full transition-all ${je >= 95 ? "bg-red-500" : je >= 80 ? "bg-amber-500" : "bg-[#2563EB]"}`,
								style: { width: `${je}%` }
							}, void 0, !1, {
								fileName: $,
								lineNumber: 519,
								columnNumber: 17
							}, this)
						}, void 0, !1, {
							fileName: $,
							lineNumber: 518,
							columnNumber: 15
						}, this)
					}, void 0, !1, {
						fileName: $,
						lineNumber: 517,
						columnNumber: 13
					}, this), /* @__PURE__ */ B("span", { children: A ? "Read-only preview" : M ? "Type / for commands · Drag or paste images" : "Drag or paste images" }, void 0, !1, {
						fileName: $,
						lineNumber: 532,
						columnNumber: 11
					}, this)]
				}, void 0, !0, {
					fileName: $,
					lineNumber: 515,
					columnNumber: 9
				}, this)]
			}, void 0, !0, {
				fileName: $,
				lineNumber: 491,
				columnNumber: 7
			}, this),
			ge && /* @__PURE__ */ B(xn, {
				sampleGallery: oe,
				onClose: () => _e(!1),
				onUploadFile: Oe,
				onInsert: (e) => {
					let t = R.chain().focus().insertDynamicImage(e).run();
					return t && I.current?.("Dynamic image inserted", "success"), t;
				}
			}, void 0, !1, {
				fileName: $,
				lineNumber: 544,
				columnNumber: 9
			}, this)
		]
	}, void 0, !0, {
		fileName: $,
		lineNumber: 401,
		columnNumber: 5
	}, this);
});
export { Ot as DEFAULT_ENABLED_TOOLS, wn as ProRichTextEditor, It as formatHtml, Lt as htmlToMarkdown, jt as parseSafeVideoEmbedUrl, Ft as sanitizeHtml, H as sanitizeImageUrl, V as sanitizeLinkUrl };

//# sourceMappingURL=index.js.map