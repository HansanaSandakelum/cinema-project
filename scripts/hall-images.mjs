/**
 * Makes small AVIF and WebP versions of the hall photo in public/images/hall/, and share.jpg for
 * links on social sites, which do not all read AVIF or WebP.
 */
import { existsSync, mkdirSync, statSync } from 'node:fs';
import sharp from 'sharp';

const source = 'src/assets/hall.jpg';
const folder = 'public/images/hall';
const widths = [640, 1280, 1600];
const formats = { avif: { quality: 55 }, webp: { quality: 78 } };

mkdirSync(folder, { recursive: true });
const changed = statSync(source).mtimeMs;
const isNew = (file) => existsSync(file) && statSync(file).mtimeMs >= changed;

const jobs = widths.flatMap((width) =>
  Object.entries(formats).map(async ([format, options]) => {
    const file = `${folder}/hall-${width}.${format}`;
    if (isNew(file)) return 0;
    await sharp(source)
      .resize({ width, withoutEnlargement: true })
      .toFormat(format, options)
      .toFile(file);
    return 1;
  }),
);
const share = `${folder}/share.jpg`;
if (!isNew(share)) {
  jobs.push(
    sharp(source)
      .resize({ width: 1200, height: 630, fit: 'cover' })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(share)
      .then(() => 1),
  );
}
const made = (await Promise.all(jobs)).reduce((sum, count) => sum + count, 0);
if (made > 0) console.log(`Made ${made} versions of the hall photo`);
