# Agent guide

## Project

- Never alter `README.md`.
- This is the Astro reimplementation of metayeti.net. The React reference is at `D:\Projects\Websites\metayeti_reference`; use it for feature parity where appropriate, but implement changes step by step.
- Astro pages live in `src/pages`, shared document layouts in `src/layouts`, and global Sass in `src/styles`.
- Shared main content starts below the header with `calc(10vh + 10px)` top padding, matching the reference's viewport-height-based spacing.
- The home page shows the first three listed blog posts and up to six featured projects from the project listing. Featured projects share the project index's animated screenshot preview behavior.
- The About page keeps its profile, favorites, and music links in `src/components/About`; the age is refreshed in the browser so static builds do not become stale. Hexagonal panels use the current theme and remain visible without JavaScript.
- `SiteHeader` is part of the shared layout and scrolls with the page. It contains the banner, social links, and primary navigation; the selected navigation link is derived from the current URL.
- `SiteFooter` is shared by all pages and follows the current theme; its version comes from `package.json` and its copyright year refreshes in the browser.
- Primary navigation visually selects a clicked link while its page loads and restores the URL-derived selection when a page is shown from the browser cache; `aria-current` continues to describe the actual page.
- Theme selection uses the `lightmode` class on `html` and the reference site's `site-theme` localStorage values (`lightmode` and `default`). Apply the stored theme before painting and keep the switch state accessible.
- Theme switch sound effects play on desktop only. Device detection uses `is-mobile` with tablet and iPad feature detection enabled, not viewport size.
- `content/` holds JSON listings, Markdown sources, and their assets together under their respective entries; shared media lives in `content/static`.
- `src/pages/content/[...asset].js` generates `/content/...` URLs for non-Markdown, non-JSON files, preserving the reference paths in development and static builds. Add supported content types there when introducing new asset formats.
- All supported assets in `content/` are published, even for unlisted entries; keep private assets elsewhere. Markdown and JSON are not exposed by the asset route. The route assumes Astro is run from the project root.
- `public/` is reserved for the favicon. Everything placed there is copied directly into the published site.
- Put trusted source SVG icons in `dev/icons` and run `npm run generate:icons` to create Astro-importable SVGs in `src/assets/icons`. Edit the source icons, not the generated output; source comments and attribution are retained, but do not add a generated comment header.
- Generated icons use `currentColor`, preserve `none` paints and stroke geometry, and retain or derive a `viewBox`. Complex effects, embedded-alpha colors, and unsupported styles require manual simplification; generation reports errors instead of changing them silently. Removed source icons do not automatically delete generated files.
- The reference listings determine which items are published; do not generate pages for unlisted content without an explicit decision.
- The blog reads `content/blog/listing.json` and the listed entries' `article.md` files at build time. `src/lib/blog.js` renders the content and generates article paths; unlisted Markdown is not published.
- Blog Markdown is trusted author content and may contain raw HTML. It supports `--PAGE BREAK--`, `:::gallery` blocks containing Markdown images, standalone YouTube URLs, numbered code blocks, and fenced-code line ranges such as ` ```js {1,3-5} `; relative assets resolve under the corresponding `/content/blog/<slug>/` URL.
- Blog articles, numbered pages, and raw Markdown downloads are statically generated. Index filters, gallery controls, the table of contents, and lazy Giscus comments are progressively enhanced in the browser.
- Projects and their devlogs are loaded from `content/projects/listing.json` and each listed project's `devlog/listing.json`; project pages are generated only for listed entries. Work is intentionally empty.
- Project category links work without JavaScript and are progressively enhanced into keyboard-accessible tabs. Project details reuse the image gallery, trusted Markdown renderer, and shared theme-aware Giscus component.
- Existing content and the ignored `temp` directory are not generated build output; preserve them. The reference React project's SPA rewrite configuration has not been copied.

## Style

- Use tabs for indentation, UTF-8, LF line endings, and a final newline. Generated files may follow their generator's format.
- Use the existing source-file header for site source code, including the 2027-present copyright, actual relative file path, description, author, NOTE, and TODO. Use comment syntax appropriate to the file type; machine-readable formats that do not support comments are exempt. Preserve imported articles and standalone demos as content.
- Keep code readable, group it by intention, and comment where clarification helps.
- Use BEM class naming. Keep component-specific SCSS alongside its component; `src/styles` is for general site-wide styles only.
- Do not add `prefers-reduced-motion` media queries or selectors.
- Define theme and component colors as variables in `src/styles/theme.scss`; header colors remain dark in both themes.
- Follow the shared Prettier configuration; the Astro and Prettier VS Code extensions are recommended.
- Keep `main.scss` for general styles and imports, `base.scss` for foundational resets, `fonts.scss` for fonts, `theme.scss` for theme variables, and `responsive.scss` for breakpoint mixins.
- Barlow is the site-wide content font; the site title uses Press Start 2P, while headings, navigation, and code retain their dedicated font variables.
- Use Sass `@use`; import `responsive.scss` in the stylesheet that needs its mixins. Keep CSS font imports before emitted CSS rules.
- Update this guide when project conventions or implementation details change.
- Use comments to explain non-obvious code decisions and clarify the purpose of complex sections.

## Commands

- Use Node.js 22.23.4 or newer and npm.
- `npm install`: install dependencies.
- `npm run dev`: start the development server on all network interfaces, configured in `astro.config.mjs`; use only on trusted networks.
- `npm run build`: build the static site in `dist`.
- `npm run preview`: serve the production build locally.
- `npm run generate:icons`: normalize all source SVG icons for Astro.
- `node --test tests/generateIcons.test.js`: run the focused icon normalization tests.
- `node --test tests/blog.test.js`: run the focused blog content and route-generation tests.
- `node --test tests/projects.test.js`: run the focused project content and route-generation tests.
