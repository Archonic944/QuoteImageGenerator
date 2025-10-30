import { NextRequest, NextResponse } from 'next/server';
import { createCanvas, loadImage, registerFont } from 'canvas';
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';

interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ThemeBoxes {
  quote: BoundingBox | null;
  author: BoundingBox | null;
}

// Parse the URL to extract quote and author
function parseQuoteUrl(slug: string[], themeName?: string): { quote: string; author: string; theme: string } {
  // Join all slug parts and remove .jpg extension
  let fullPath = slug.join('/').replace(/\.jpg$/i, '');

  // Replace underscores with spaces to allow both formats
  fullPath = fullPath.replace(/_/g, ' ');

  // Split by the last dash to separate quote from author
  const lastDashIndex = fullPath.lastIndexOf(' - ');

  if (lastDashIndex === -1) {
    // No author, just quote
    return {
      quote: fullPath.trim(),
      author: '',
      theme: themeName || 'Theme1' // default theme
    };
  }

  const quote = fullPath.substring(0, lastDashIndex).trim();
  const author = fullPath.substring(lastDashIndex + 3).trim();

  return {
    quote,
    author,
    theme: themeName || 'Theme1' // default theme
  };
}

// Detect bounding boxes from template image
async function detectBoundingBoxes(templatePath: string): Promise<ThemeBoxes> {
  const image = await sharp(templatePath).raw().toBuffer({ resolveWithObject: true });
  const { data, info } = image;
  const { width, height, channels } = info;

  let quoteBox: BoundingBox | null = null;
  let authorBox: BoundingBox | null = null;

  // Track min/max coordinates for each color
  const quoteColor = { r: 1, g: 255, b: 1 }; // #01ff01
  const authorColor = { r: 2, g: 255, b: 2 }; // #02ff02

  let quoteMinX = width, quoteMinY = height, quoteMaxX = 0, quoteMaxY = 0;
  let authorMinX = width, authorMinY = height, authorMaxX = 0, authorMaxY = 0;
  let foundQuote = false, foundAuthor = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Check for quote box color (#01ff01)
      if (r === quoteColor.r && g === quoteColor.g && b === quoteColor.b) {
        foundQuote = true;
        quoteMinX = Math.min(quoteMinX, x);
        quoteMinY = Math.min(quoteMinY, y);
        quoteMaxX = Math.max(quoteMaxX, x);
        quoteMaxY = Math.max(quoteMaxY, y);
      }

      // Check for author box color (#02ff02)
      if (r === authorColor.r && g === authorColor.g && b === authorColor.b) {
        foundAuthor = true;
        authorMinX = Math.min(authorMinX, x);
        authorMinY = Math.min(authorMinY, y);
        authorMaxX = Math.max(authorMaxX, x);
        authorMaxY = Math.max(authorMaxY, y);
      }
    }
  }

  if (foundQuote) {
    quoteBox = {
      x: quoteMinX,
      y: quoteMinY,
      width: quoteMaxX - quoteMinX,
      height: quoteMaxY - quoteMinY
    };
  }

  if (foundAuthor) {
    authorBox = {
      x: authorMinX,
      y: authorMinY,
      width: authorMaxX - authorMinX,
      height: authorMaxY - authorMinY
    };
  }

  return { quote: quoteBox, author: authorBox };
}

// Calculate optimal font size to fit text in bounding box
function calculateFontSize(
  ctx: any,
  text: string,
  maxWidth: number,
  maxHeight: number,
  fontFamily: string
): number {
  let fontSize = 100; // Start with a large font size
  let fits = false;

  while (fontSize > 8 && !fits) {
    ctx.font = `${fontSize}px "${fontFamily}"`;

    // Split text into words for wrapping
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const testLine = currentLine + ' ' + words[i];
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);

    // Check if all lines fit in the height
    const lineHeight = fontSize * 1.2;
    const totalHeight = lines.length * lineHeight;

    if (totalHeight <= maxHeight && lines.every(line => ctx.measureText(line).width <= maxWidth)) {
      fits = true;
    } else {
      fontSize -= 2;
    }
  }

  return fontSize;
}

// Draw text centered in bounding box with word wrapping
function drawTextInBox(
  ctx: any,
  text: string,
  box: BoundingBox,
  fontFamily: string,
  color: string = '#ffffff'
) {
  const fontSize = calculateFontSize(ctx, text, box.width, box.height, fontFamily);
  ctx.font = `${fontSize}px "${fontFamily}"`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Word wrap the text
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const testLine = currentLine + ' ' + words[i];
    const metrics = ctx.measureText(testLine);

    if (metrics.width > box.width) {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);

  // Calculate starting Y position to center the text block
  const lineHeight = fontSize * 1.2;
  const totalHeight = lines.length * lineHeight;
  const startY = box.y + (box.height - totalHeight) / 2 + lineHeight / 2;

  // Draw each line
  lines.forEach((line, index) => {
    const y = startY + index * lineHeight;
    const x = box.x + box.width / 2;
    ctx.fillText(line, x, y);
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const themeName = searchParams.get('theme');
    const { quote, author, theme } = parseQuoteUrl(slug, themeName || undefined);

    // Construct theme paths
    const themePath = path.join(process.cwd(), 'assets', 'themes', theme);
    const cleanPath = path.join(themePath, 'clean.png');
    const templatePath = path.join(themePath, 'template.png');

    // Check if theme exists
    if (!fs.existsSync(cleanPath) || !fs.existsSync(templatePath)) {
      return NextResponse.json(
        { error: 'Theme not found' },
        { status: 404 }
      );
    }

    // Find font file
    const files = fs.readdirSync(themePath);
    const fontFile = files.find(f => f.endsWith('.ttf'));
    let fontFamily = 'Times New Roman';

    if (fontFile) {
      const fontPath = path.join(themePath, fontFile);
      fontFamily = fontFile.replace('.ttf', '');
      registerFont(fontPath, { family: fontFamily });
    }

    // Detect bounding boxes from template
    const boxes = await detectBoundingBoxes(templatePath);

    // Load the clean image
    const cleanImage = await loadImage(cleanPath);
    const canvas = createCanvas(cleanImage.width, cleanImage.height);
    const ctx = canvas.getContext('2d');

    // Draw the clean image
    ctx.drawImage(cleanImage, 0, 0);

    // Draw quote if box exists
    if (boxes.quote && quote) {
      drawTextInBox(ctx, quote, boxes.quote, fontFamily);
    }

    // Draw author if box exists
    if (boxes.author && author) {
      drawTextInBox(ctx, author, boxes.author, fontFamily, '#cccccc');
    }

    // Convert canvas to buffer
    const buffer = canvas.toBuffer('image/jpeg', { quality: 0.95 });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error generating quote image:', error);
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    );
  }
}
