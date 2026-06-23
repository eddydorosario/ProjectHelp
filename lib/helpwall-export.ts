// Canvas-based export for Help Wall cards.
// Draws everything directly in 2D canvas — no html2canvas, no DOM capture.
// This guarantees exact pixel dimensions regardless of screen size.

export type ExportFormat = 'website' | 'instagram_post' | 'instagram_story';

export interface ExportSpec {
  format: ExportFormat;
  width: number;
  height: number;
  filename: string;
  label: string;
  ratio: string;
}

export const EXPORT_SPECS: ExportSpec[] = [
  { format: 'website',          width: 1920, height: 1080, filename: 'help-wall-website-card.png',      label: 'Website Card',      ratio: '16:9' },
  { format: 'instagram_post',   width: 1080, height: 1350, filename: 'help-wall-instagram-post.png',    label: 'Instagram Post',    ratio: '4:5' },
  { format: 'instagram_story',  width: 1080, height: 1920, filename: 'help-wall-instagram-story.png',   label: 'Instagram Story',   ratio: '9:16' },
];

export interface ExportCardData {
  message:          string;
  author_name:      string;
  organization:     string;
  highlight_word:   string;
  background_theme: string;
  image_url:        string;
  template:         string;
}

// Background gradients per theme
const BG_GRADIENTS: Record<string, [string, string, string]> = {
  space:       ['#040608', '#0d1120', '#080a14'],
  city_lights: ['#0a0a14', '#1a0a2e', '#0d0d1f'],
  mountains:   ['#050b14', '#0a1628', '#0d1f2d'],
  warm_glow:   ['#100704', '#1a0c04', '#150906'],
  calm_blue:   ['#030810', '#051828', '#040c1e'],
};

// Load a remote image, handling CORS via proxy pattern
async function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload  = () => resolve(img);
    img.onerror = () => resolve(null); // silently skip if image fails
    img.src = src;
  });
}

// Wrap text into lines that fit within maxWidth
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// Draw word-wrapped text with optional highlight on one word
function drawHighlightedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  highlight: string,
  x: number,
  y: number,
  lineHeight: number,
  maxWidth: number,
  baseColor: string,
  accentColor: string,
): number {
  const lines = wrapText(ctx, text, maxWidth);

  for (const line of lines) {
    if (!highlight.trim()) {
      ctx.fillStyle = baseColor;
      ctx.fillText(line, x, y);
    } else {
      // Draw word by word, applying accent colour to matching words
      const hlLower = highlight.toLowerCase();
      const wordParts = line.split(/(\s+)/);
      let curX = x;

      // First pass: measure total line width to respect left-align
      for (const part of wordParts) {
        const isHighlight = part.trim().toLowerCase() === hlLower;
        ctx.fillStyle = isHighlight ? accentColor : baseColor;
        ctx.fillText(part, curX, y);
        curX += ctx.measureText(part).width;
      }
    }
    y += lineHeight;
  }

  return y; // return next Y position after text block
}

// Draw a linear gradient background for the canvas
function drawBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: string,
) {
  const stops = BG_GRADIENTS[theme] ?? BG_GRADIENTS.space;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0,   stops[0]);
  grad.addColorStop(0.5, stops[1]);
  grad.addColorStop(1,   stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle nebula glow: amber at top-left
  const nebula = ctx.createRadialGradient(w * 0.25, h * 0.18, 0, w * 0.25, h * 0.18, Math.min(w, h) * 0.5);
  nebula.addColorStop(0, 'rgba(255,209,0,0.055)');
  nebula.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, w, h);
}

// Branding watermark
function drawBranding(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const size = Math.round(w * 0.018);
  ctx.font = `600 ${size}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Project HELP', Math.round(w * 0.042), h - Math.round(h * 0.03));
}

export async function exportHelpWallCard(
  data: ExportCardData,
  spec: ExportSpec,
): Promise<void> {
  const { width: W, height: H, filename } = spec;

  // Create off-screen canvas
  const canvas = document.createElement('canvas');
  canvas.width  = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // ── Background ──────────────────────────────────────────────
  drawBackground(ctx, W, H, data.background_theme);

  // ── Image layer (if present) ─────────────────────────────────
  const img = await loadImage(data.image_url);

  if (img && data.image_url) {
    // Fill entire canvas with image, then darken
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const sw    = img.naturalWidth  * scale;
    const sh    = img.naturalHeight * scale;
    const sx    = (W - sw) / 2;
    const sy    = (H - sh) / 2;

    ctx.globalAlpha = 0.55;
    ctx.drawImage(img, sx, sy, sw, sh);
    ctx.globalAlpha = 1;

    // Gradient overlay: darken bottom where text sits
    const overlay = ctx.createLinearGradient(0, 0, 0, H);
    overlay.addColorStop(0,   'rgba(0,0,0,0.15)');
    overlay.addColorStop(0.4, 'rgba(0,0,0,0.35)');
    overlay.addColorStop(1,   'rgba(0,0,0,0.88)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, H);
  }

  // ── Typography metrics ───────────────────────────────────────
  const pad        = Math.round(W * 0.058);   // horizontal padding
  const textW      = W - pad * 2;

  // Open-quote decorative mark
  const decoSize = Math.round(W * 0.18);
  ctx.font      = `bold ${decoSize}px Georgia, serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('\u201C', W - pad - ctx.measureText('\u201C').width, Math.round(H * 0.03));

  // ── Quote block ──────────────────────────────────────────────
  // Font sizes scale with canvas width
  const quoteFontSize = Math.round(W * (data.template === 'quote_of_week' ? 0.052 : 0.038));
  const quoteLineH    = Math.round(quoteFontSize * 1.48);
  const authorFontSize = Math.round(W * 0.022);
  const orgFontSize    = Math.round(W * 0.018);

  // Estimate text block height to bottom-anchor content
  ctx.font = `${data.template === 'quote_of_week' ? 'bold' : '500'} ${quoteFontSize}px Inter, system-ui, sans-serif`;
  ctx.textBaseline = 'alphabetic';
  const quoteLines = wrapText(ctx, `\u201C${data.message}\u201D`, textW);
  const quoteBlockH = quoteLines.length * quoteLineH;

  const totalContentH = quoteBlockH
    + (data.template === 'quote_of_week' ? Math.round(W * 0.04) : 0)
    + Math.round(quoteLineH * 0.8)  // gap before author
    + authorFontSize
    + (data.organization ? orgFontSize + 6 : 0)
    + Math.round(H * 0.06);          // bottom padding above branding

  // Position: bottom-anchor the entire block
  let y = H - totalContentH;
  y = Math.max(y, Math.round(H * 0.15)); // never start too high

  // Quote of the week label
  if (data.template === 'quote_of_week') {
    const labelSize = Math.round(W * 0.015);
    ctx.font      = `600 ${labelSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,209,0,0.8)';
    ctx.textAlign = 'left';
    ctx.fillText('✦  QUOTE VAN DE WEEK', pad, y);
    y += Math.round(labelSize * 2.2);
  }

  // Partner org label
  if (data.template === 'partner' && data.organization) {
    const orgLabelSize = Math.round(W * 0.016);
    ctx.font      = `600 ${orgLabelSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,209,0,0.55)';
    ctx.textAlign = 'left';
    ctx.fillText(data.organization.toUpperCase(), pad, y);
    y += Math.round(orgLabelSize * 2.2);
  }

  // Message
  ctx.font         = `${data.template === 'quote_of_week' ? 'bold' : '500'} ${quoteFontSize}px Inter, system-ui, sans-serif`;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'alphabetic';

  y = drawHighlightedText(
    ctx,
    `\u201C${data.message}\u201D`,
    data.highlight_word,
    pad,
    y,
    quoteLineH,
    textW,
    'rgba(255,255,255,0.92)',
    '#FFD100',
  );

  y += Math.round(quoteLineH * 0.55); // gap

  // Author
  ctx.font      = `600 ${authorFontSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.fillText(
    data.template === 'quote_of_week' ? `— ${data.author_name}` : data.author_name,
    pad,
    y,
  );
  y += Math.round(authorFontSize * 1.4);

  // Organization (non-partner)
  if (data.organization && data.template !== 'partner') {
    ctx.font      = `400 ${orgFontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillText(data.organization, pad, y);
  }

  // ── Branding ─────────────────────────────────────────────────
  drawBranding(ctx, W, H);

  // ── Download ─────────────────────────────────────────────────
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) { reject(new Error('toBlob failed')); return; }
      const url = URL.createObjectURL(blob);
      const a   = document.createElement('a');
      a.href     = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      resolve();
    }, 'image/png', 1.0);
  });
}
