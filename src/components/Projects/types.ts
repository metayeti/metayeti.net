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
//  File:         src/components/Projects/types.ts
//  Description:  Project listing and devlog types.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

export interface Project {
	title: string;
	slug: string;
	path?: string;
	description: string;
	status?: string;
	progress?: number;
	version?: string | null;
	platforms?: string[];
	engine?: string;
	releaseWindow?: string | null;
	downloadUrl?: string | null;
	githubUrl?: string;
	playUrl?: string;
	screenshots?: string[];
	animated?: string;
	devlog?: boolean;
	comments?: boolean;
	'date-updated'?: string;
}

export interface ProjectSection {
	id: string;
	title?: string;
	description?: string;
	display: 'full' | 'vertical-stack';
	projects: Project[];
}

export interface ProjectCategory {
	id: string;
	title: string;
	sections: ProjectSection[];
}

export interface ProjectDevlog {
	title: string;
	slug: string;
	'date-published': string;
	blocks: ({ type: 'markdown'; html: string } | { type: 'gallery'; images: { src: string; alt: string }[] })[];
}
