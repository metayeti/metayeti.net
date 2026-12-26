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
//  File:         src/pages/content/[...asset].js
//  Description:  Generates public URLs for assets stored alongside content.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const contentDirectory = path.resolve('content');
const sourceExtensions = new Set(['.json', '.md']);
const contentTypes = {
	'.css': 'text/css; charset=utf-8',
	'.gif': 'image/gif',
	'.html': 'text/html; charset=utf-8',
	'.jpeg': 'image/jpeg',
	'.jpg': 'image/jpeg',
	'.js': 'text/javascript; charset=utf-8',
	'.mp3': 'audio/mpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.zip': 'application/zip',
};

async function findAssets(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const assets = [];

	for (const entry of entries) {
		const filePath = path.join(directory, entry.name);

		if (entry.isDirectory()) {
			assets.push(...(await findAssets(filePath)));
		} else if (entry.isFile()) {
			const extension = path.extname(entry.name).toLowerCase();
			if (sourceExtensions.has(extension)) continue;
			if (!contentTypes[extension]) {
				throw new Error(`Unsupported content asset type: ${filePath}`);
			}
			assets.push(filePath);
		} else {
			throw new Error(`Unsupported content entry: ${filePath}`);
		}
	}

	return assets;
}

export async function getStaticPaths() {
	const assets = await findAssets(contentDirectory);

	return assets.map((filePath) => ({
		params: { asset: path.relative(contentDirectory, filePath).split(path.sep).join('/') },
		props: { filePath },
	}));
}

export async function GET({ props }) {
	const extension = path.extname(props.filePath).toLowerCase();
	const data = await readFile(props.filePath);

	return new Response(data, {
		headers: { 'Content-Type': contentTypes[extension] },
	});
}
