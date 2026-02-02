// Script to generate PWA icons
// Run with: bun scripts/generate-icons.ts

import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const PUBLIC_DIR = join(process.cwd(), "public");
const ICONS_DIR = join(PUBLIC_DIR, "icons");

// Ensure directory exists
if (!existsSync(ICONS_DIR)) {
  mkdirSync(ICONS_DIR, { recursive: true });
}

// Generate a simple SVG icon
function generateSVGIcon(size: number, maskable = false): string {
  const padding = maskable ? size * 0.1 : 0;
  const innerSize = size - padding * 2;
  const centerX = size / 2;
  const centerY = size / 2;

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#0d1117"/>
  ${maskable ? `<rect x="${padding}" y="${padding}" width="${innerSize}" height="${innerSize}" fill="#0d1117" rx="${innerSize * 0.1}"/>` : ""}
  <circle cx="${centerX}" cy="${centerY}" r="${size * 0.35}" fill="none" stroke="#30363d" stroke-width="${size * 0.04}"/>
  <circle cx="${centerX}" cy="${centerY}" r="${size * 0.35}" fill="none" stroke="#22c55e" stroke-width="${size * 0.04}" stroke-dasharray="${size * 0.55} ${size * 2}" stroke-linecap="round" transform="rotate(-90 ${centerX} ${centerY})"/>
  <text x="${centerX}" y="${centerY + size * 0.06}" font-family="system-ui, sans-serif" font-size="${size * 0.18}" font-weight="bold" fill="#e6edf3" text-anchor="middle">K$</text>
</svg>`;
}


// Generate icons
const icons = [
  { name: "icon-192.png", size: 192, maskable: false },
  { name: "icon-512.png", size: 512, maskable: false },
  { name: "icon-maskable-192.png", size: 192, maskable: true },
  { name: "icon-maskable-512.png", size: 512, maskable: true },
  { name: "shortcut-add.png", size: 96, maskable: false },
];

console.log("Generating PWA icons...\n");

for (const icon of icons) {
  const svg = generateSVGIcon(icon.size, icon.maskable);
  // Save as SVG (browsers handle SVG icons well)
  const svgPath = join(ICONS_DIR, icon.name.replace(".png", ".svg"));
  writeFileSync(svgPath, svg);
  console.log(`✓ Generated: ${icon.name.replace(".png", ".svg")}`);
}

// Also create a simple placeholder PNG using SVG
// Note: In production, use a proper image library or pre-made icons
console.log("\n⚠️  Note: SVG icons generated. For production, convert to PNG using:");
console.log("   - https://realfavicongenerator.net");
console.log("   - sharp library: sharp(buffer).png().toFile(path)");
console.log("   - Figma/Sketch export\n");

// Update manifest to use SVG icons for now
console.log("✓ Icons generated in public/icons/");
