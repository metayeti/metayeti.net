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
//  File:         astro.config.mjs
//  Description:  Astro configuration.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
	base: '/',
	build: {
		assets: 'assets',
	},
	server: {
		host: '0.0.0.0',
		port: 4321,
	},
});
