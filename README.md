<img src="logo.png">

Personal homesite/blog/etc.

## Development

Requires Node.js 22.23.4 or newer and npm.

```sh
npm install
npm run dev
```

Run `npm run build` to generate the static site and `npm run preview` to preview the build.
The project uses Astro and SCSS. See [AGENTS.md](AGENTS.md) for its structure and conventions.

## Content

The reference blog and project listings, Markdown sources, and assets are organized
together in `content/`. Astro generates the existing `/content/...` URLs for supported
assets, but does not yet generate blog or project pages. All supported assets in
`content/` are published, including those for unlisted entries; keep private assets
elsewhere. Markdown and JSON sources are not published by the asset route.

`public/` contains only the favicon.


## Legal

Copyright &copy; 2026 Danijel Durakovic

The source code of this repository is made available for viewing purposes only. You may view the code for personal, non-commercial reference or study.

No permission is granted to use, copy, modify, distribute, or create derivative works from this source code for any purpose. All rights are reserved by the copyright holder.

This code is provided "as is," without any warranty, express or implied.
