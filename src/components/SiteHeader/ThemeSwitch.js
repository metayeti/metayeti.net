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
//  File:         src/components/SiteHeader/ThemeSwitch.js
//  Description:  Theme switch behavior and persistence.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

import isMobile from 'is-mobile';
import switchOn from '../../assets/sfx/switch1.mp3';
import switchOff from '../../assets/sfx/switch2.mp3';

const switchButton = document.querySelector('.theme-switch');
const isMobileDevice = isMobile({ tablet: true, featureDetect: true });

if (!switchButton) {
	console.error('Theme switch could not be found.');
} else {
	const updateSwitch = () => {
		const isLightMode = document.documentElement.classList.contains('lightmode');
		switchButton.setAttribute('aria-checked', String(isLightMode));
	};

	updateSwitch();
	switchButton.disabled = false;

	switchButton.addEventListener('click', () => {
		const isLightMode = document.documentElement.classList.toggle('lightmode');
		updateSwitch();

		try {
			localStorage.setItem('site-theme', isLightMode ? 'lightmode' : 'default');
		} catch (error) {
			console.warn('Unable to save the site theme:', error);
		}

		if (!isMobileDevice) {
			const sound = new Audio(isLightMode ? switchOn : switchOff);
			sound.play().catch((error) => console.warn('Unable to play the theme switch sound:', error));
		}
	});

	window.addEventListener('storage', (event) => {
		if (event.key === 'site-theme') {
			document.documentElement.classList.toggle('lightmode', event.newValue === 'lightmode');
			updateSwitch();
		}
	});
}
