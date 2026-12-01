# DocuNest — PDF-first online tools platform

This is the initial responsive Next.js prototype for DocuNest.

## Included
- Responsive homepage and navigation
- Searchable tool directory and category filters
- PDF-first tool inventory, with image, calculator and productivity categories
- Static individual placeholder pages for the listed tools
- PDF tools directory
- Static export configuration for deployment to Cloudflare Pages

## Important implementation status

This is a **homepage and navigation prototype**, not a production PDF processor. File processing, OCR, Office conversion, AI features, accounts, payments and advertising are not connected. Do not upload confidential documents to placeholder tool pages. Each tool must be implemented and tested before it is advertised as working.

## Deploy on Cloudflare Pages (free tier)

1. Upload the contents of this project folder to a GitHub repository (the `package.json` file must be at the repository root).
2. In Cloudflare, open Workers & Pages and create a Pages project using the Git integration with that GitHub repository.
3. Set production branch to `main`.
4. Set build command to `npx next build`.
5. Set build output directory to `out`.
6. Deploy. Cloudflare will provide a `*.pages.dev` address.

## Run locally

Requires Node.js 20 or later:

```bash
npm install
npm run dev
```

For a production static build:

```bash
npm run build
```

The exported website is written to `out/`.

## Next implementation stages

1. Add and test browser-side PDF operations (merge, split, rotate, watermark, page ordering).
2. Add file validation, progress, clear errors and downloadable outputs.
3. Add secure server-side processing only for tools that require it (OCR, Office conversion, advanced editing).
4. Add privacy, retention and deletion controls before accepting sensitive files.
5. Add analytics, search metadata, sitemap, robots rules and accessibility testing.
6. Add advertising only after quality, privacy disclosures and publisher approval are ready.

## Brand

`DocuNest` is a working name. Check trademark and domain availability before public launch.
