import sharp from 'sharp';
import { readdirSync, statSync, mkdirSync, copyFileSync } from 'fs';
import { join, dirname, extname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = join(__dirname, '..', 'src', 'assets');
const OPTIMIZED_DIR = join(ASSETS_DIR, 'optimized');
const PUBLIC_IMAGES = join(__dirname, '..', 'public', 'images');
const HERO_TARGET_KB = 150;
const OTHER_TARGET_KB = 100;
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg'];

function isHeroImage(filePath) {
  const name = basename(filePath, extname(filePath)).toLowerCase();
  return name.includes('hero') || name === 'home1' || name === 'ther-home';
}

function collectImages(dir, baseDir = dir) {
  const images = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'optimized') {
        images.push(...collectImages(fullPath, baseDir));
      }
    } else if (IMAGE_EXTENSIONS.includes(extname(entry.name).toLowerCase())) {
      images.push(fullPath);
    }
  }
  return images;
}

async function compressToTarget(inputPath, outputPath, targetKB) {
  const targetBytes = targetKB * 1024;
  let quality = 85;
  let result;

  do {
    result = await sharp(inputPath)
      .webp({ quality })
      .toFile(outputPath);
    if (result.size <= targetBytes || quality <= 20) break;
    quality -= 5;
  } while (quality > 20);

  return result;
}

async function processImage(inputPath) {
  const name = basename(inputPath, extname(inputPath));
  const relativeDir = dirname(inputPath).replace(ASSETS_DIR, '').replace(/^[\\/]/, '');
  const outputDir = relativeDir ? join(OPTIMIZED_DIR, relativeDir) : OPTIMIZED_DIR;
  const outputPath = join(outputDir, name + '.webp');

  mkdirSync(outputDir, { recursive: true });

  const targetKB = isHeroImage(inputPath) ? HERO_TARGET_KB : OTHER_TARGET_KB;
  const result = await compressToTarget(inputPath, outputPath, targetKB);
  const originalSize = statSync(inputPath).size;
  const saved = ((1 - result.size / originalSize) * 100).toFixed(1);
  return { inputPath, outputPath, originalSize, newSize: result.size, saved };
}

async function main() {
  console.log('Compressing images to WebP...\n');
  mkdirSync(OPTIMIZED_DIR, { recursive: true });
  mkdirSync(PUBLIC_IMAGES, { recursive: true });

  const images = collectImages(ASSETS_DIR);
  console.log('Found ' + images.length + ' images to process.\n');

  const heroImages = ['hero', 'home1'];

  for (const img of images) {
    try {
      const { inputPath, outputPath, originalSize, newSize, saved } = await processImage(img);
      const origKB = (originalSize / 1024).toFixed(1);
      const newKB = (newSize / 1024).toFixed(1);
      console.log(basename(inputPath) + ' -> ' + basename(outputPath) + ' | ' + origKB + 'KB -> ' + newKB + 'KB (' + saved + '% saved)');

      const name = basename(inputPath, extname(inputPath));
      if (heroImages.includes(name)) {
        const publicPath = join(PUBLIC_IMAGES, (name === 'home1' ? 'hero' : name) + '.webp');
        copyFileSync(outputPath, publicPath);
        console.log('  -> copied to public/images/ for LCP preload');
      }
    } catch (err) {
      console.error('Error processing ' + img + ':', err.message);
    }
  }

  console.log('\nDone. Optimized images in src/assets/optimized/ and public/images/');
}

main().catch(console.error);

