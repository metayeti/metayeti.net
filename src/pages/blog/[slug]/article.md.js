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
//  File:         src/pages/blog/[slug]/article.md.js
//  Description:  Generates downloadable Markdown for published blog posts.
//
//  Author:       Danijel Durakovic <metayetidev@gmail.com>
//
//  ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
//
//  NOTE:         -
//  TODO:         -
//

import { formatBlogDate, loadBlogEntries } from '../../../lib/blog.js';

export async function getStaticPaths() {
	const posts = await loadBlogEntries();
	return posts.map((post) => ({ params: { slug: post.slug }, props: { post } }));
}

export function GET({ props }) {
	const { post } = props;
	const updated = post['date-updated'] ? `\nUpdated: ${formatBlogDate(post['date-updated'])}` : '';
	const markdown = `# ${post.title}
${post.description}

---

${post.markdown}

---

Original article URL: https://metayeti.net/blog/${post.slug}

Published: ${formatBlogDate(post['date-published'])}${updated}

by Danijel Durakovic (https://metayeti.net)
`;
	return new Response(markdown, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
