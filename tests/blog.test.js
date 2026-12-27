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
//  File:         tests/blog.test.js
//  Description:  Focused tests for the static blog content pipeline.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

import test from 'node:test';
import assert from 'node:assert/strict';
import { blogPageUrl, createBlogPaths, formatBlogDate, loadBlogEntries, parseLineRanges, renderArticle, splitArticlePages, youtubeVideoId } from '../src/lib/blog.js';

test('page breaks inside fenced code remain content', () => {
	const pages = splitArticlePages('# First\n```\n--PAGE BREAK--\n```\n--PAGE BREAK--\n# Second');
	assert.equal(pages.length, 2);
	assert.match(pages[0], /```\n--PAGE BREAK--\n```/);
	assert.equal(pages[1], '# Second');
	assert.equal(splitArticlePages('```js\n```not-a-closing-fence\n--PAGE BREAK--\n```').length, 1);
});

test('headings, galleries and line highlights are rendered across pages', () => {
	const article = renderArticle([
		'# Intro',
		':::gallery',
		'![Example](images/example.png)',
		':::',
		'```JS {2-3}',
		'const a = 1;',
		'const b = 2;',
		'const c = 3;',
		'```',
		'--PAGE BREAK--',
		'# Intro',
		'## Details',
	].join('\n'), 'example');

	assert.equal(article.pages.length, 2);
	assert.deepEqual(article.headings.map(({ id, level, pageIndex }) => ({ id, level, pageIndex })), [
		{ id: 'intro', level: 2, pageIndex: 0 },
		{ id: 'intro-1', level: 2, pageIndex: 1 },
		{ id: 'details', level: 3, pageIndex: 1 },
	]);
	assert.deepEqual(article.pages[0][1], {
		type: 'gallery',
		images: [{ src: '/content/blog/example/images/example.png', alt: 'Example' }],
	});
	assert.equal((article.pages[0][2].html.match(/blog-code__line--highlighted/g) ?? []).length, 2);
	assert.match(article.pages[0][2].html, /hljs-keyword/);
});

test('gallery markers inside fenced code are not interpreted as galleries', () => {
	const article = renderArticle('```md\n:::gallery\n![x](image.png)\n:::\n```', 'example');
	assert.equal(article.pages[0].length, 1);
	assert.equal(article.pages[0][0].type, 'markdown');
	assert.match(article.pages[0][0].html, /:::gallery/);
});

test('code blocks have independent line numbers, including blank lines', () => {
	const longBlock = Array.from({ length: 12 }, (_, index) => `line ${index + 1}`).join('\n');
	const source = [
		'```text',
		'first',
		'',
		'third',
		'```',
		'',
		'    indented',
		'    second',
		'',
		'```',
		'```',
		'',
		'```',
		longBlock,
		'```',
	].join('\n');
	const html = renderArticle(source, 'example').pages[0][0].html;
	const gutters = [...html.matchAll(/<div class="blog-code__numbers" aria-hidden="true">(.*?)<\/div>/g)]
		.map((match) => [...match[1].matchAll(/<span class="blog-code__number">(\d+)<\/span>/g)]
			.map((number) => Number(number[1])));
	assert.deepEqual(gutters, [[1, 2, 3], [1, 2], [1], Array.from({ length: 12 }, (_, index) => index + 1)]);
	assert.match(html, /<pre><code class="hljs language-text">first\n\nthird\n<\/code><\/pre>/);
	assert.match(html, /<pre><code class="hljs">indented\nsecond\n<\/code><\/pre>/);
});

test('YouTube embeds accept only valid supported hosts and video IDs', () => {
	assert.equal(youtubeVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
	assert.equal(youtubeVideoId('https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ'), null);
	assert.equal(youtubeVideoId('javascript:alert(1)'), null);
	assert.match(renderArticle('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'example').pages[0][0].html,
		/youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);
});

test('line ranges reject invalid order and dates do not depend on local timezone', () => {
	assert.deepEqual(parseLineRanges('js {1, 3-5}'), [[1, 1], [3, 5]]);
	assert.throws(() => parseLineRanges('js {5-3}'), /Invalid highlighted line range/);
	assert.throws(() => parseLineRanges('js {1-a}'), /Invalid highlighted line range/);
	assert.equal(formatBlogDate('2025-06-19'), 'June 19, 2025');
});

test('published content renders the complete tutorial and pixel art gallery', async () => {
	const posts = await loadBlogEntries();
	const tutorial = posts.find((post) => post.slug === 'lets-make-snake-with-javascript');
	const pixelArt = posts.find((post) => post.slug === 'random-pixel-art-1');
	assert.ok(tutorial);
	assert.ok(pixelArt);

	const article = renderArticle(tutorial.markdown, tutorial.slug);
	assert.equal(article.pages.length, 5);
	assert.ok(article.headings.some((heading) => heading.text === 'Final product' && heading.pageIndex === 4));
	assert.ok(article.pages.flat().some((block) =>
		block.type === 'markdown' && block.html.includes('blog-code__line--highlighted')));

	const gallery = renderArticle(pixelArt.markdown, pixelArt.slug).pages[0]
		.find((block) => block.type === 'gallery');
	assert.ok(gallery);
	assert.equal(gallery.images.length, 13);
	assert.equal(gallery.images[0].src, '/content/blog/random-pixel-art-1/images/beep_beep.png');

	const routes = createBlogPaths(posts);
	assert.ok(routes.some((route) => route.params.path === 'lets-make-snake-with-javascript'));
	assert.ok(routes.some((route) => route.params.path === 'lets-make-snake-with-javascript/5'));
	assert.equal(blogPageUrl(tutorial.slug, 0), '/blog/lets-make-snake-with-javascript');
	assert.equal(blogPageUrl(tutorial.slug, 4), '/blog/lets-make-snake-with-javascript/5');
});
