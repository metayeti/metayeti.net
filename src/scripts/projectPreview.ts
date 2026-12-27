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
//  File:         src/scripts/projectPreview.ts
//  Description:  Animated project screenshot previews.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

export function initializeProjectPreviews(root: ParentNode): void {
	for (const card of root.querySelectorAll<HTMLAnchorElement>('[data-project-card]')) {
		const image = card.querySelector<HTMLImageElement>('img[data-preview]');
		if (!image || !image.dataset.preview) continue;
		const original = image.getAttribute('src');
		const preview = image.dataset.preview;
		if (!original) throw new Error('Project preview is missing its original image.');
		let timer: ReturnType<typeof setTimeout> | undefined;
		let hovered = false;
		let focused = false;
		let previewing = false;
		let failed = false;
		const update = () => {
			clearTimeout(timer);
			if ((hovered || focused) && !failed) {
				timer = setTimeout(() => {
					previewing = true;
					image.src = preview;
				}, 500);
			} else if (previewing) {
				previewing = false;
				image.src = original;
			}
		};
		card.addEventListener('pointerenter', (event) => {
			if (event.pointerType === 'touch') return;
			hovered = true;
			update();
		});
		card.addEventListener('pointerleave', () => { hovered = false; update(); });
		card.addEventListener('focus', () => { focused = true; update(); });
		card.addEventListener('blur', () => { focused = false; update(); });
		image.addEventListener('error', () => {
			if (previewing) {
				console.warn(`Unable to load project preview: ${preview}`);
				failed = true;
				update();
			} else {
				console.error(`Unable to load project screenshot: ${original}`);
			}
		});
	}
}
