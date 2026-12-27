//
//  metayeti.net
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  Copyright (c) 2027-present metayeti.net
//  All rights reserved.
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  File:         src/lib/blog.js
//  Description:  Static blog content loading and Markdown rendering.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         Blog Markdown is trusted author content and may contain HTML.
//  TODO:         -
//

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import html from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('html', html);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);

const blogDirectory = path.resolve('content', 'blog');
const pageBreak = '--PAGE BREAK--';
const md = new MarkdownIt({ html: true });

function fenceStart(line) {
	const match = line.match(/^\s*(`{3,}|~{3,})/);
	return match ? { character: match[1][0], length: match[1].length } : null;
}

function closesFence(line, fence) {
	const match = line.match(/^\s*(`{3,}|~{3,})[ \t]*$/);
	return match && match[1][0] === fence.character && match[1].length >= fence.length;
}

export function splitArticlePages(markdown) {
	const pages = [];
	let lines = [];
	let fence = null;

	for (const line of markdown.split(/\r?\n/)) {
		if (fence) {
			if (closesFence(line, fence)) fence = null;
		} else {
			fence = fenceStart(line);
			if (!fence && line.trim() === pageBreak) {
				pages.push(lines.join('\n'));
				lines = [];
				continue;
			}
		}
		lines.push(line);
	}

	pages.push(lines.join('\n'));
	return pages;
}

export function parseLineRanges(info) {
	const match = info.match(/\{([^{}]*)\}/);
	if (!match) return [];

	return match[1].split(',').map((part) => {
		const range = part.trim().match(/^(\d+)(?:-(\d+))?$/);
		if (!range) throw new Error(`Invalid highlighted line range: ${part}`);
		const start = Number(range[1]);
		const end = range[2] ? Number(range[2]) : start;
		if (start < 1 || end < start) throw new Error(`Invalid highlighted line range: ${part}`);
		return [start, end];
	});
}

export function youtubeVideoId(value) {
	let url;
	try {
		url = new URL(value);
	} catch {
		return null;
	}

	if (!['http:', 'https:'].includes(url.protocol)) return null;
	const host = url.hostname.toLowerCase();
	let videoId = null;
	if (['youtu.be', 'www.youtu.be'].includes(host)) {
		videoId = url.pathname.split('/').filter(Boolean)[0];
	} else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
		videoId = url.pathname === '/watch'
			? url.searchParams.get('v')
			: url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
	} else if (['youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
		videoId = url.pathname.match(/^\/embed\/([^/]+)/)?.[1];
	}
	return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : null;
}

function resolveContentUrl(url, contentBase) {
	if (/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(url)) return url;
	const resolved = new URL(url, `https://content.invalid${contentBase}`);
	return `${resolved.pathname}${resolved.search}${resolved.hash}`;
}

function standaloneVideoId(inline) {
	const direct = youtubeVideoId(inline.content.trim().replace(/^<(.+)>$/, '$1'));
	if (direct) return direct;
	const children = inline.children ?? [];
	if (children.length === 3 && children[0].type === 'link_open' &&
		children[1].type === 'text' && children[2].type === 'link_close') {
		return youtubeVideoId(children[0].attrGet('href') ?? '');
	}
	return null;
}

md.core.ruler.after('inline', 'blog_extras', (state) => {
	for (let index = 0; index < state.tokens.length; index += 1) {
		const token = state.tokens[index];
		if (token.type === 'heading_open') {
			const inline = state.tokens[index + 1];
			const text = md.renderer.renderInlineAsText(inline.children ?? [], md.options, state.env);
			const base = text.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-') || 'section';
			let id = base;
			let suffix = 1;
			while (state.env.headingIds.has(id)) id = `${base}-${suffix++}`;
			state.env.headingIds.add(id);
			token.attrSet('id', id);
			const level = Math.min(Number(token.tag.slice(1)) + 1, 6);
			token.tag = `h${level}`;
			state.env.headings.push({ id, text, level, pageIndex: state.env.pageIndex });
		} else if (token.type === 'heading_close') {
			token.tag = `h${Math.min(Number(token.tag.slice(1)) + 1, 6)}`;
		} else if (token.type === 'paragraph_open') {
			const inline = state.tokens[index + 1];
			const close = state.tokens[index + 2];
			if (inline?.type !== 'inline' || close?.type !== 'paragraph_close') continue;
			const id = standaloneVideoId(inline);
			if (!id) continue;
			inline.type = 'html_block';
			inline.tag = '';
			inline.nesting = 0;
			inline.content = `<div class="blog-article__video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>\n`;
			inline.children = null;
			state.tokens.splice(index, 3, inline);
		}
	}
});

md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
	const token = tokens[index];
	const href = token.attrGet('href') ?? '';
	token.attrSet('href', resolveContentUrl(href, env.contentBase));
	if (/^https?:\/\//i.test(href)) {
		token.attrSet('target', '_blank');
		token.attrSet('rel', 'noopener noreferrer');
	}
	return renderer.renderToken(tokens, index, options);
};

const renderImage = md.renderer.rules.image;
md.renderer.rules.image = (tokens, index, options, env, renderer) => {
	const token = tokens[index];
	const src = token.attrGet('src');
	if (src) token.attrSet('src', resolveContentUrl(src, env.contentBase));
	return renderImage(tokens, index, options, env, renderer);
};

function renderCodeBlock(token, info) {
	const language = (info.split(/\s+/)[0] || '').toLowerCase();
	const ranges = parseLineRanges(info);
	const code = hljs.getLanguage(language)
		? hljs.highlight(token.content, { language }).value
		: md.utils.escapeHtml(token.content);
	const lines = token.content.replace(/\n$/, '').split('\n');
	const backgrounds = lines.map((_, line) => {
		const highlighted = ranges.some(([start, end]) => line + 1 >= start && line + 1 <= end);
		return `<span class="blog-code__line${highlighted ? ' blog-code__line--highlighted' : ''}"></span>`;
	}).join('');
	const numbers = lines.map((_, line) => `<span class="blog-code__number">${line + 1}</span>`).join('');
	const languageClass = /^[a-z0-9_-]+$/.test(language) ? ` language-${language}` : '';
	return `<div class="blog-code"><div class="blog-code__lines" aria-hidden="true">${backgrounds}</div><div class="blog-code__content"><div class="blog-code__numbers" aria-hidden="true">${numbers}</div><pre><code class="hljs${languageClass}">${code}</code></pre></div></div>\n`;
}

md.renderer.rules.fence = (tokens, index) => {
	const token = tokens[index];
	return renderCodeBlock(token, md.utils.unescapeAll(token.info).trim());
};

md.renderer.rules.code_block = (tokens, index) => renderCodeBlock(tokens[index], '');

function findGalleryEnd(lines, start) {
	let fence = null;
	for (let index = start; index < lines.length; index += 1) {
		if (fence) {
			if (closesFence(lines[index], fence)) fence = null;
		} else {
			fence = fenceStart(lines[index]);
			if (!fence && lines[index].trim() === ':::') return index;
		}
	}
	return -1;
}

function renderPage(markdown, env) {
	const lines = markdown.split('\n');
	const blocks = [];
	let buffer = [];
	let fence = null;
	const flush = () => {
		const source = buffer.join('\n');
		if (source.trim()) blocks.push({ type: 'markdown', html: md.render(source, env) });
		buffer = [];
	};

	for (let index = 0; index < lines.length; index += 1) {
		const line = lines[index];
		if (fence) {
			if (closesFence(line, fence)) fence = null;
		} else {
			fence = fenceStart(line);
			if (!fence && line.trim() === ':::gallery') {
				const end = findGalleryEnd(lines, index + 1);
				if (end !== -1) {
					const galleryEnv = { contentBase: env.contentBase, headings: [], headingIds: new Set(), pageIndex: env.pageIndex };
					const tokens = md.parse(lines.slice(index + 1, end).join('\n'), galleryEnv);
					const images = tokens.flatMap((token) => token.children ?? [])
						.filter((token) => token.type === 'image' && token.attrGet('src'))
						.map((token) => ({ src: resolveContentUrl(token.attrGet('src'), env.contentBase), alt: token.content }));
					if (images.length) {
						flush();
						blocks.push({ type: 'gallery', images });
						index = end;
						continue;
					}
				}
			}
		}
		buffer.push(line);
	}
	flush();
	return blocks;
}

export function renderArticle(markdown, slug, contentBase = `/content/blog/${slug}/`) {
	const env = { contentBase, headings: [], headingIds: new Set(), pageIndex: 0 };
	const pages = splitArticlePages(markdown).map((page, index) => {
		env.pageIndex = index;
		return renderPage(page, env);
	});
	const plainText = markdown.replace(/[#*`~[\]()]/g, '').trim();
	const readingMinutes = Math.max(1, Math.ceil(plainText.split(/\s+/).filter(Boolean).length / 200));
	return { pages, headings: env.headings, readingMinutes };
}

export function formatBlogDate(date, includeYear = true) {
	return new Intl.DateTimeFormat('en-US', {
		timeZone: 'UTC',
		month: 'long',
		day: 'numeric',
		...(includeYear ? { year: 'numeric' } : {}),
	}).format(new Date(`${date}T00:00:00Z`));
}

export function blogPageUrl(slug, pageIndex) {
	return pageIndex === 0 ? `/blog/${slug}` : `/blog/${slug}/${pageIndex + 1}`;
}

export function createBlogPaths(entries) {
	return entries.flatMap((entry) => {
		const { markdown, ...metadata } = entry;
		const article = renderArticle(markdown, entry.slug);
		const post = { ...metadata, ...article };
		return article.pages.map((_, pageIndex) => ({
			params: { path: blogPageUrl(entry.slug, pageIndex).slice('/blog/'.length) },
			props: { post, pageIndex },
		}));
	});
}

export async function loadBlogEntries() {
	const listing = JSON.parse(await readFile(path.join(blogDirectory, 'listing.json'), 'utf8'));
	if (!Array.isArray(listing.posts)) throw new Error('Blog listing must contain a posts array.');
	const slugs = new Set();
	return Promise.all(listing.posts.map(async (post) => {
		if (!post || typeof post.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) ||
			slugs.has(post.slug) || typeof post.title !== 'string' || typeof post.description !== 'string' ||
			!Array.isArray(post.tags) || !post.tags.every((tag) => typeof tag === 'string') ||
			!/^\d{4}-\d{2}-\d{2}$/.test(post['date-published']) ||
			(post['date-updated'] && !/^\d{4}-\d{2}-\d{2}$/.test(post['date-updated']))) {
			throw new Error(`Invalid or duplicate blog listing entry: ${JSON.stringify(post)}`);
		}
		slugs.add(post.slug);
		const markdown = await readFile(path.join(blogDirectory, post.slug, 'article.md'), 'utf8');
		return { ...post, markdown };
	}));
}
