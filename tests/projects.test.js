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
//  File:         tests/projects.test.js
//  Description:  Focused tests for the static project content pipeline.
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
import { access } from 'node:fs/promises';
import path from 'node:path';
import { renderArticle } from '../src/lib/blog.js';
import { createProjectPaths, loadProjectCategories, projectAssetUrl, projectPath } from '../src/lib/projects.js';

test('project categories preserve listed content and reference assets', async () => {
	const categories = await loadProjectCategories();
	assert.deepEqual(categories.map((category) => category.id), ['work', 'games', 'more']);
	assert.deepEqual(categories[0].sections, []);
	const projects = categories.flatMap((category) => category.sections.flatMap((section) => section.projects));
	assert.equal(projects.length, 16);
	for (const project of projects) {
		for (const filename of [...(project.screenshots ?? []), ...(project.animated ? [project.animated] : [])]) {
			await access(path.join('content', 'projects', ...projectPath(project).split('/'), 'screenshots', filename));
		}
	}
	const zooz = projects.find((project) => project.slug === 'adventures-of-zooz');
	assert.ok(zooz);
	assert.equal(projectAssetUrl(zooz, '1.png'), '/content/projects/games/adventures-of-zooz/screenshots/1.png');
});

test('project routes contain sorted devlogs and embedded video', async () => {
	const routes = await createProjectPaths(await loadProjectCategories());
	assert.equal(routes.length, 16);
	const zooz = routes.find((route) => route.params.path === 'games/adventures-of-zooz');
	assert.ok(zooz);
	assert.equal(zooz.props.categoryId, 'games');
	assert.deepEqual(zooz.props.devlogs.map((post) => post.slug), ['2', '1']);
	assert.match(zooz.props.devlogs[0].blocks[0].html, /youtube-nocookie\.com\/embed\/Z1n2R9bWgIY/);
	assert.match(zooz.props.devlogs[1].blocks[0].html, /Currently approaching alpha version/);
	assert.ok(routes.some((route) => route.params.path === 'legacy/blobby'));
	assert.ok(routes.some((route) => route.params.path === 'mini'));
});

test('project devlog Markdown resolves its own relative assets', () => {
	const article = renderArticle('![Example](images/example.png)\n\n[Details](notes.html)\n\n:::gallery\n![Gallery](images/gallery.png)\n:::', 'post', '/content/projects/games/demo/devlog/');
	assert.match(article.pages[0][0].html, /src="\/content\/projects\/games\/demo\/devlog\/images\/example\.png"/);
	assert.match(article.pages[0][0].html, /href="\/content\/projects\/games\/demo\/devlog\/notes\.html"/);
	assert.equal(article.pages[0][1].images[0].src, '/content/projects/games/demo/devlog/images/gallery.png');
});
