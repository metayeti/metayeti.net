# Agent guide

## Project

- This is the Astro reimplementation of metayeti.net. The React reference is at `D:\Projects\Websites\metayeti_reference`; use it for feature parity where appropriate, but implement changes step by step.
- Astro pages live in `src/pages`, shared document layouts in `src/layouts`, and global Sass in `src/styles`.
- The current home page is intentionally minimal. Do not assume the reference site's features have already been ported.
- `content/` holds JSON listings, Markdown sources, and their assets together under their respective entries; shared media lives in `content/static`.
- `src/pages/content/[...asset].js` generates `/content/...` URLs for non-Markdown, non-JSON files, preserving the reference paths in development and static builds. Add supported content types there when introducing new asset formats.
- All supported assets in `content/` are published, even for unlisted entries; keep private assets elsewhere. Markdown and JSON are not exposed by the asset route. The route assumes Astro is run from the project root.
- `public/` is reserved for the favicon. Everything placed there is copied directly into the published site.
- The reference listings determine which items are published; do not generate pages for unlisted content without an explicit decision.
- Blog and project page generation is not implemented yet.
- Existing content and the ignored `temp` directory are not generated build output; preserve them. The reference React project's SPA rewrite configuration has not been copied.

## Style

- Use tabs for indentation, UTF-8, LF line endings, and a final newline. Generated files may follow their generator's format.
- Use the existing source-file header for site source code, including the 2027-present copyright, actual relative file path, description, author, NOTE, and TODO. Use comment syntax appropriate to the file type; machine-readable formats that do not support comments are exempt. Preserve imported articles and standalone demos as content.
- Keep code readable, group it by intention, and comment where clarification helps.
- Follow the shared Prettier configuration; the Astro and Prettier VS Code extensions are recommended.
- Keep `main.scss` for general styles and imports, `base.scss` for foundational resets, `fonts.scss` for fonts, `theme.scss` for theme variables, and `responsive.scss` for breakpoint mixins.
- Use Sass `@use`; import `responsive.scss` in the stylesheet that needs its mixins. Keep CSS font imports before emitted CSS rules.
- Update this guide when project conventions or implementation details change.

## Commands

- Use Node.js 22.23.4 or newer and npm.
- `npm install`: install dependencies.
- `npm run dev`: start the development server.
- `npm run build`: build the static site in `dist`.
- `npm run preview`: serve the production build locally.
