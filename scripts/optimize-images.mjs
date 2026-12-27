import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const IMAGES_DIR = path.resolve(process.cwd(), 'public/images');

const TARGETS = [
  { file: 'hero-course.jpg', webp: 'hero-course.webp', width: 1248, quality: 80, rewriteJpg: true },
  { file: 'event-corporate.jpg', webp: 'event-corporate.webp', width: 960, quality: 80, rewriteJpg: false },
  { file: 'event-wedding.jpg', webp: 'event-wedding.webp', width: 960, quality: 80, rewriteJpg: false },
  { file: 'event-backyard.jpg', webp: 'event-backyard.webp', width: 960, quality: 80, rewriteJpg: false },
];

for (const t of TARGETS) {
  const srcPath = path.join(IMAGES_DIR, t.file);
  const webpPath = path.join(IMAGES_DIR, t.webp);
  const beforeBytes = fs.statSync(srcPath).size;

  await sharp(srcPath)
    .resize({ width: t.width, withoutEnlargement: true })
    .webp({ quality: t.quality, effort: 5 })
    .toFile(webpPath);

  const webpBytes = fs.statSync(webpPath).size;
  console.log(
    `${t.file} (${Math.round(beforeBytes / 1024)} KB) -> ${t.webp} (${Math.round(webpBytes / 1024)} KB, -${Math.round(
      (1 - webpBytes / beforeBytes) * 100
    )}%)`
  );

  if (t.rewriteJpg) {
    const tmpPath = srcPath + '.tmp.jpg';
    await sharp(srcPath)
      .resize({ width: t.width, withoutEnlargement: true })
      .jpeg({ quality: t.quality, progressive: true, mozjpeg: true })
      .toFile(tmpPath);
    fs.renameSync(tmpPath, srcPath);
    const afterJpgBytes = fs.statSync(srcPath).size;
    console.log(
      `${t.file} re-compressed progressive mozjpeg: ${Math.round(beforeBytes / 1024)} KB -> ${Math.round(
        afterJpgBytes / 1024
      )} KB (-${Math.round((1 - afterJpgBytes / beforeBytes) * 100)}%)`
    );
  }
}
