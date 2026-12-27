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
//  File:         tests/generateIcons.test.js
//  Description:  Tests for SVG icon normalization.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeIcon } from '../util/generateIcons.js';

test('normalizes fill and stroke while retaining attribution and outline geometry', () => {
	const source = `<!-- source: example icon -->
<svg width="24" height="24" class="icon" style="fill:#123456;width:1em;height:1em;vertical-align:middle">
	<path fill="none" stroke="#ff0000" stroke-width="2" d="M1 1L20 20" />
</svg>`;
	const result = normalizeIcon(source, 'IconExample.svg');

	assert.match(result, /source: example icon/);
	assert.match(result, /data-generated-by="util\/generateIcons\.js"/);
	assert.doesNotMatch(result, /Copyright \(c\) 2027-present metayeti\.net/);
	assert.match(result, /viewBox="0 0 24 24"/);
	assert.match(result, /fill="currentColor"/);
	assert.match(result, /fill="none"/);
	assert.match(result, /stroke="currentColor"/);
	assert.doesNotMatch(result, /class="icon"|width="24"|height="24"/);
});

test('preserves transparency specified separately from the paint', () => {
	const source = '<svg viewBox="0 0 24 24"><path fill="#123" fill-opacity="0.5" d="M0 0h24v24H0z"/></svg>';
	const result = normalizeIcon(source, 'IconOpacity.svg');

	assert.match(result, /fill-opacity="0?\.5"/);
});

test('rejects complex effects and colors with embedded alpha', () => {
	const gradient = '<svg viewBox="0 0 24 24"><defs><linearGradient id="g"/></defs></svg>';
	const alpha = '<svg viewBox="0 0 24 24"><path fill="#1234" d="M0 0h24v24H0z"/></svg>';

	assert.throws(() => normalizeIcon(gradient, 'IconGradient.svg'), /Unsupported SVG element/);
	assert.throws(() => normalizeIcon(alpha, 'IconAlpha.svg'), /Unsupported paint value/);
});
