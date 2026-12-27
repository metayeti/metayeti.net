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
//  File:         src/lib/projects.js
//  Description:  Static project listing and devlog loading.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         Project devlogs are trusted author content.
//  TODO:         -
//

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { renderArticle } from './blog.js';

const projectsDirectory = path.resolve('content', 'projects');
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const filenamePattern = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;

export function projectPath(project) {
	return project.path ? `${project.path}/${project.slug}` : project.slug;
}

export function projectAssetUrl(project, filename) {
	return `/content/projects/${projectPath(project)}/screenshots/${encodeURIComponent(filename)}`;
}

function isExternalUrl(value) {
	try {
		const url = new URL(value);
		return url.protocol === 'https:' || url.protocol === 'http:';
	} catch {
		return false;
	}
}

async function loadProjectListing() {
	const listing = JSON.parse(await readFile(path.join(projectsDirectory, 'listing.json'), 'utf8'));
	if (!Array.isArray(listing.categories)) throw new Error('Project listing must contain a categories array.');
	const categoryIds = new Set();
	const projectPaths = new Set();

	for (const category of listing.categories) {
		if (!category || typeof category.id !== 'string' || !slugPattern.test(category.id) || typeof category.title !== 'string' ||
			!Array.isArray(category.sections) || categoryIds.has(category.id)) {
			throw new Error(`Invalid or duplicate project category: ${JSON.stringify(category)}`);
		}
		categoryIds.add(category.id);
		const sectionIds = new Set();
		for (const section of category.sections) {
			if (!section || typeof section.id !== 'string' || !slugPattern.test(section.id) || sectionIds.has(section.id) ||
				(section.title !== undefined && typeof section.title !== 'string') ||
				(section.description !== undefined && typeof section.description !== 'string') ||
				!['full', 'vertical-stack'].includes(section.display) || !Array.isArray(section.projects)) {
				throw new Error(`Invalid or duplicate project section: ${JSON.stringify(section)}`);
			}
			sectionIds.add(section.id);
			for (const project of section.projects) {
				if (!project || typeof project.slug !== 'string' || !slugPattern.test(project.slug) ||
					typeof project.title !== 'string' || typeof project.description !== 'string' ||
					(project.path !== undefined && (typeof project.path !== 'string' ||
						!project.path.split('/').every((part) => slugPattern.test(part)))) ||
					(project.screenshots !== undefined && (!Array.isArray(project.screenshots) ||
						!project.screenshots.every((filename) => typeof filename === 'string' && filenamePattern.test(filename)))) ||
					(project.animated !== undefined && (typeof project.animated !== 'string' || !filenamePattern.test(project.animated))) ||
					['githubUrl', 'playUrl'].some((key) => project[key] != null &&
						(typeof project[key] !== 'string' || !isExternalUrl(project[key]))) ||
					(project.downloadUrl != null && (typeof project.downloadUrl !== 'string' ||
						(!isExternalUrl(project.downloadUrl) && !/^\/(?!\/)/.test(project.downloadUrl)))) ||
					(project.progress !== undefined && !Number.isFinite(project.progress)) ||
					(project.platforms !== undefined && (!Array.isArray(project.platforms) ||
						!project.platforms.every((platform) => typeof platform === 'string'))) ||
					['devlog', 'comments'].some((key) => project[key] !== undefined && typeof project[key] !== 'boolean') ||
					['status', 'engine', 'date-updated'].some((key) => project[key] !== undefined && typeof project[key] !== 'string') ||
					(project['date-updated'] !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(project['date-updated'])) ||
					['version', 'releaseWindow'].some((key) => project[key] != null && typeof project[key] !== 'string')) {
					throw new Error(`Invalid project entry: ${JSON.stringify(project)}`);
				}
				const key = projectPath(project);
				if (projectPaths.has(key)) throw new Error(`Duplicate project path: ${key}`);
				projectPaths.add(key);
			}
		}
	}
	return listing;
}

export async function loadProjectCategories() {
	return (await loadProjectListing()).categories;
}

export function selectFeaturedProjects(listing) {
	if (!Array.isArray(listing.featured)) throw new Error('Project listing must contain a featured array.');
	const projects = listing.categories.flatMap((category) => category.sections.flatMap((section) => section.projects));
	const selected = new Set();
	const featured = listing.featured.map((reference) => {
		if (!reference || typeof reference.slug !== 'string' || !slugPattern.test(reference.slug) ||
			(reference.path !== undefined && (typeof reference.path !== 'string' ||
				!reference.path.split('/').every((part) => slugPattern.test(part))))) {
			throw new Error(`Invalid featured project: ${JSON.stringify(reference)}`);
		}
		const key = projectPath(reference);
		if (selected.has(key)) throw new Error(`Duplicate featured project: ${key}`);
		selected.add(key);
		const project = projects.find((item) => projectPath(item) === key);
		if (!project) throw new Error(`Featured project not found: ${key}`);
		return project;
	});
	return featured.filter((project) => project.screenshots?.[0]).slice(0, 6);
}

export async function loadFeaturedProjects() {
	return selectFeaturedProjects(await loadProjectListing());
}

export async function loadProjectDevlogs(project) {
	if (!project.devlog) return [];
	const projectDirectory = path.join(projectsDirectory, ...projectPath(project).split('/'));
	const directory = path.join(projectDirectory, 'devlog');
	const listing = JSON.parse(await readFile(path.join(directory, 'listing.json'), 'utf8'));
	if (!Array.isArray(listing.posts)) throw new Error(`Invalid devlog listing for ${projectPath(project)}.`);
	const slugs = new Set();
	const posts = await Promise.all(listing.posts.map(async (post) => {
		if (!post || typeof post.slug !== 'string' || !slugPattern.test(post.slug) ||
			slugs.has(post.slug) || typeof post.title !== 'string' ||
			typeof post['date-published'] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(post['date-published'])) {
			throw new Error(`Invalid devlog entry for ${projectPath(project)}: ${JSON.stringify(post)}`);
		}
		slugs.add(post.slug);
		const markdown = await readFile(path.join(directory, `${post.slug}.md`), 'utf8');
		const contentBase = `/content/projects/${projectPath(project)}/devlog/`;
		const article = renderArticle(markdown, post.slug, contentBase);
		return { ...post, blocks: article.pages.flat() };
	}));
	return posts.sort((a, b) => b['date-published'].localeCompare(a['date-published']));
}

export async function createProjectPaths(categories) {
	const projects = categories.flatMap((category) => category.sections.flatMap((section) =>
		section.projects.map((project) => ({ categoryId: category.id, project }))));
	return Promise.all(projects.map(async ({ categoryId, project }) => ({
		params: { path: projectPath(project) },
		props: { project, categoryId, devlogs: await loadProjectDevlogs(project) },
	})));
}
