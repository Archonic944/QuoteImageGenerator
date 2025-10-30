# Quote Image Generator

Generate beautiful quote images dynamically via URL! Built with Next.js and Canvas.

## How It Works

Simply access a URL with your quote and author, and the service generates an image on the fly:

```
https://yoursite.com/Every dog has its day - Arnold Mueller.jpg
```

## URL Format

- Everything before ` - ` (space-dash-space) is the **quote**
- Everything after ` - ` is the **author**
- End with `.jpg`
- Use real spaces (modern browsers handle them perfectly!)
- Optional: Add `?theme=ThemeName` to use a specific theme (defaults to `Theme1`)

## Examples

- `/Every dog has its day - Arnold Mueller.jpg`
- `/The only way to do great work is to love what you do - Steve Jobs.jpg?theme=Theme1`
- `/Be yourself everyone else is already taken - Oscar Wilde.jpg`

## Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to see the homepage with examples.

## Creating Themes

Themes are stored in `assets/themes/[theme-name]/` with three files:

1. **clean.png** - Your base image (the final background)
2. **template.png** - Same image with colored bounding boxes:
   - `#01ff01` (bright green) marks where the **quote** goes
   - `#02ff02` (slightly different green) marks where the **author** goes
3. **[font-name].ttf** - Optional custom font (falls back to Times New Roman)

### How the bounding boxes work:

- The system scans `template.png` for the special green colors
- It calculates the bounding box dimensions automatically
- Text is centered and auto-sized to fit perfectly
- The clean image is used for the final output (no green boxes!)

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Deploy - that's it!

The `canvas` library is automatically supported on Vercel.

### Cloudflare Pages

1. Connect your GitHub repo
2. Build command: `npm run build`
3. Output directory: `.next`
4. Framework preset: Next.js

Note: Cloudflare Pages may have issues with native dependencies like `canvas`. Vercel is recommended for this project.

## How It Works Technically

1. **URL Parsing**: Extracts quote and author from the URL path
2. **Template Analysis**: Uses `sharp` to read the template image and detect the exact pixel coordinates of the green bounding boxes
3. **Image Generation**: Uses `canvas` to:
   - Load the clean background image
   - Calculate optimal font size to fit text in bounding boxes
   - Word wrap text if needed
   - Center and render the text
4. **Delivery**: Returns the generated JPEG with aggressive caching headers

The images are generated on-demand and cached by CDNs for instant subsequent loads.

## Features

- Automatic text sizing to fill available space
- Smart word wrapping
- Custom font support per theme
- Perfect centering
- CDN-friendly caching
- Works with spaces in URLs

## Tech Stack

- Next.js 16 (App Router)
- Canvas (for server-side image rendering)
- Sharp (for template analysis)
- TypeScript
