# GS PDF Studio

A browser-based toolkit for PDFs and images by [Md Saif Alam](https://github.com/mdsaifbarauni).

![GS PDF Studio tool directory](preview.png)

Choose a tool or drop a file on the homepage to see compatible actions. Adjust your settings and download the result. Multiple outputs are bundled into one ZIP.

## Tools

| Tool | Output |
| --- | --- |
| Merge PDF | One PDF in your chosen file order |
| Split PDF | Separate pages, multiple ranges, or selected pages in one PDF |
| Compress PDF | Optimize eligible JPEG streams and PDF structure, or flatten to smaller image pages |
| Resize PDF | A3, A4, A5, Letter, Legal or custom dimensions in mm |
| Images to PDF | One photo per page with configurable margins and quality |
| PDF to Images | Selected pages as JPG, PNG or WebP |
| Resize Image | Pixel dimensions, optional aspect lock and output quality |
| Convert Image | Convert between JPG, PNG and WebP |
| Organize PDF | Thumbnails for reordering and removing pages |
| Rotate PDF | 90°, 180° or 270° rotation on selected pages |
| PDF to Word | Editable DOCX from selectable text |
| PDF to Text | UTF-8 text from selectable text |

## Development

Use Node.js 24 and npm. Run these commands from the project root.

```sh
npm ci
npm test
npm run dev
```

For production, run `npm run build` and serve `dist/` over HTTPS. Use `npm run preview` for a local check. On Vercel import the repository with the Vite preset and default output directory. No credentials, external API, storage service or database are required.

The homepage loads separately from the document engines. PDF.js renders pages with its own worker. pdf-lib handles document changes, canvas handles image conversion and fflate creates archives. The build includes local fonts, character maps, decoders and dependency license files. The Vercel configuration restricts connections and scripts to this origin.

## Privacy and limits

- The app reads local files and creates browser object URLs for downloads. It stores only the theme preference. There are no analytics scripts or file upload endpoints. Hosting providers may log asset requests.
- Use unlocked documents from trusted sources. PDF editing does not remove all active content or metadata. Check forms, links, bookmarks, accessibility tags and signatures after editing. Keep your originals.
- Flattening rasterizes text and interactive content. Text-preserving compression skips incompatible image encodings. The original is offered if compression does not reduce its size.
- Word and TXT export extract text in reading order reported by PDF.js. Complex layout, images and scanned text are not reconstructed. Image-only scans need a separate OCR tool.
- Input is limited to 40 files and 150 MB per job. Canvas size and memory limits vary by browser. Use smaller batches on mobile. Animated images export as still frames.

## Verification

`npm test` covers range validation, page units and image-size limits. To check the complete workflow, try two multipage PDFs and an image, verify edited output in an independent viewer, and test each tool on a narrow screen. The Network panel should show requests for static assets only.
