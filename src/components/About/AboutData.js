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
//  File:         src/components/About/AboutData.js
//  Description:  Profile data and favorite music links.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

export function getAge(date = new Date()) {
	const birthdayThisYear = new Date(date.getFullYear(), 0, 5);
	return date.getFullYear() - 1988 - (date < birthdayThisYear ? 1 : 0);
}

export const goodMusic = [
	'https://www.youtube.com/watch?v=ggMqZrm6CSk', // Magnum Innominandum - إمبراطورية مستحضر الأرواح
	'https://www.youtube.com/watch?v=iv8GW1GaoIc', // The Doors - Riders On The Storm
	'https://www.youtube.com/watch?v=PzUI3-lJmEA', // Iron Maiden - Caught Somewhere In Time
	'https://www.youtube.com/watch?v=EqQuihD0hoI', // Rob Zombie - Dragula
	'https://www.youtube.com/watch?v=Q7SedYMP-PA', // Spawn Soundtrack Filter - The Crystal Method - Can't You Trip Like I Do
	'https://www.youtube.com/watch?v=db_TqWcS4FE', // Spawn Soundtrack Korn & The Dust Brothers - Kick The P A
	'https://www.youtube.com/watch?v=THNEolxBmso', // Marilyn Manson - Long Hard Roda Out Of Hell
	'https://www.youtube.com/watch?v=SSbBvKaM6sk', // Blur - Song 2
	'https://www.youtube.com/watch?v=YlUKcNNmywk', // Red Hot Chilli Peppers - Californication
	'https://www.youtube.com/watch?v=ZVq3FIEhxEU', // Pink Floyd - Live at Pompeii
	'https://www.youtube.com/watch?v=JcfgJrHo9XA', // Pink Floyd - Set The Controls For The Heart Of The Sun
	'https://www.youtube.com/watch?v=lumulauzCU0', // Uriah Heep - Easy Living
	'https://www.youtube.com/watch?v=-4SnIJJCH8w', // The Crazy World Of Arthur Brown - Fire
	'https://www.youtube.com/watch?v=p_5yt5IX38I', // Chinggis khaanii Magtaal - Batzorig Vaanchig
	'https://www.youtube.com/watch?v=lZbfNtDCHdM', // Hermeto Pascoal - Música da Lagoa (Sinfonia do Alto Ribeira, 1985)
	'https://www.youtube.com/watch?v=mMWBh0B9F0M', // Cypress Hill - Lowrider
	'https://www.youtube.com/watch?v=5RVWVHzChzE', // Bassnectar & Jantsen - Lost In The Crowd Ft. Fashawn & Zion I
	'https://www.youtube.com/watch?v=FWx0PXl5bWk', // Teebee - Dogs On Acid
	'https://www.youtube.com/watch?v=bzVjZu4fl4o', // Prodigy - Narayan
	'https://www.youtube.com/watch?v=VkndVzfOeRc', // Bob Marley - Natural Mystic
	'https://www.youtube.com/watch?v=TLV4_xaYynY', // Jimi Hendrix - ALl Along The Watchtower
	'https://www.youtube.com/watch?v=t1RTgznup5c', // Metallica - The Call of Ktulu
	'https://www.youtube.com/watch?v=XZuM4zFg-60', // Metallica - Enter Sandman
	'https://www.youtube.com/watch?v=2lvs2FzF64o', // Dio - Holy Diver
	'https://www.youtube.com/watch?v=0lR1tt24mo4', // Jason Becker - Altitudes
	'https://www.youtube.com/watch?v=9IoMrhjRQ1Q', // Marty Friedman - Dragon Mistress
	'https://www.youtube.com/watch?v=OorZcOzNcgE', // Deep Purple - Child In Time
	'https://www.youtube.com/watch?v=btPJPFnesV4', // Survivor - Eye Of The Tiger
	'https://www.youtube.com/watch?v=ZTidn2dBYbY', // David Hasselhoff - True Survivor (from "Kung Fury")
	'https://www.youtube.com/watch?v=rRhY_lB2Fkw', // Man Of No Ego - Blinkers Removed
	'https://www.youtube.com/watch?v=Rw99Jnba4Ig', // Shpongle - The Aquatic Garden Of Extra Celestial Delights
	'https://www.youtube.com/watch?v=Lep-mfhrIro', // Ozzy Osbourne - Walk On Water (Demo)
	'https://www.youtube.com/watch?v=XimyEvDJWzA', // Artifacts - C'mon Wit Da Git Down
	'https://www.youtube.com/watch?v=by6lyNC3D9Y', // Nirvana - Heart Shaped Box
	'https://www.youtube.com/watch?v=HdpLz02CXYM', // Ludus Pinsky Live lockdown diaries
	'https://www.youtube.com/watch?v=kRgj2qtSXlU', // Astral Projection - Enlightened Evolution
	'https://www.youtube.com/watch?v=dggRG8KukFM', // Bijelo Dugme - Hajdemo u Planine
];

export const goodGameMusic = [
	'https://www.youtube.com/watch?v=nKHQB1CLowE', // Warcraft 2
	'https://www.youtube.com/watch?v=EaFmLFalx50', // THPS2 Soundtrack: You - Bad Religion
	'https://www.youtube.com/watch?v=FU_yNE2MMOU', // Eversong Woods - Music & Ambience - World of Warcraft
	'https://www.youtube.com/watch?v=KyHl1YQH7xI', // The Barrens - Music & Ambience | World of Warcraft Classic
	'https://www.youtube.com/watch?v=Z2MZzIhjlpY', // Command & Conquer
	'https://www.youtube.com/watch?v=Qq8PTCxuzTA', // Command and Conquer: Tiberian Sun
	'https://www.youtube.com/watch?v=CHiwmvMBDCw', // Death Rally
	'https://www.youtube.com/watch?v=VWziHqEd0Uw', // Diablo 2
	'https://www.youtube.com/watch?v=JhjkBE3d3Uw', // Deus Ex
	'https://www.youtube.com/watch?v=oSHDAyTUz5A', // Unreal Tournament
	'https://www.youtube.com/watch?v=3eZE1iQh0is', // Fallout 1
	'https://www.youtube.com/watch?v=usQzoyODH30', // Jazz Jackrabbit
	'https://www.youtube.com/watch?v=eQIAyaFReBo', // Transport Tycoon Deluxe
	'https://www.youtube.com/watch?v=l_yuGtZ9U0Y', // Dune 2000
	'https://www.youtube.com/watch?v=jrrr7w4wz18', // Age of Empires 2
	'https://www.youtube.com/watch?v=7yu8qCW6noo', // Duke Nukem 3D
	'https://www.youtube.com/watch?v=f15twYCWlBQ', // Rusty Ruins Zone (Act 2) - Sonic 3D Blast (Genesis)
	'https://www.youtube.com/watch?v=WjW0KYVZFFk', // Interstate 76
	'https://www.youtube.com/watch?v=CYtixitFL1A', // Zero Wing
	'https://www.youtube.com/watch?v=tUwmyHbBrGY', // Trine
	'https://www.youtube.com/watch?v=SO9bK5HVhS0', // Monkey Island
	'https://www.youtube.com/watch?v=sbyz3uTRFeo', // Legend of Kyrandia
];
