// Generates the favicons from the suzani pomegranate (src/components/Logo.astro) in the day
// colors (src/styles/global.css): public/favicon.svg, favicon.ico (16, 32, 48 px),
// apple-touch-icon.png (180 px) and icon-512.png.
// Below 32 px the inner ring and center blur into a muddy spot, so the 16 px image and
// favicon.svg (which browsers draw at 16 px in the tab) use the simplified mark: solid
// fruit and crown with the leaves. The larger images use the full drawing.
// Run: npm run icons (after changing the logo or the colors), then commit the files.
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { color, logoSvg } from "./logo.mjs";

const background = color("background");

// The simplified mark below this size (see the comment at the top).
const FULL_FROM = 32;
const simple = (size) => size < FULL_FROM;

writeFileSync("public/favicon.svg", `${logoSvg(32, { simple: true })}\n`);

const png = (size) =>
	sharp(Buffer.from(logoSvg(size, { simple: simple(size) })))
		.png()
		.toBuffer();

// An opaque square with the logo centered at `scale` of the side.
const padded = async (size, scale) => {
	const inner = Math.round(size * scale);
	return sharp({ create: { width: size, height: size, channels: 4, background } })
		.composite([{ input: await png(inner), gravity: "centre" }])
		.png()
		.toBuffer();
};

// ICO with PNG-encoded images (supported by every current browser).
const ico = (images) => {
	const header = Buffer.alloc(6 + 16 * images.length);
	header.writeUInt16LE(0, 0);
	header.writeUInt16LE(1, 2);
	header.writeUInt16LE(images.length, 4);
	let offset = header.length;
	images.forEach(({ size, data }, i) => {
		const e = 6 + 16 * i;
		header.writeUInt8(size >= 256 ? 0 : size, e);
		header.writeUInt8(size >= 256 ? 0 : size, e + 1);
		header.writeUInt16LE(1, e + 4); // color planes
		header.writeUInt16LE(32, e + 6); // bits per pixel
		header.writeUInt32LE(data.length, e + 8);
		header.writeUInt32LE(offset, e + 12);
		offset += data.length;
	});
	return Buffer.concat([header, ...images.map((i) => i.data)]);
};

const sizes = [16, 32, 48];
writeFileSync(
	"public/favicon.ico",
	ico(await Promise.all(sizes.map(async (size) => ({ size, data: await png(size) })))),
);
writeFileSync("public/apple-touch-icon.png", await padded(180, 0.72));
writeFileSync("public/icon-512.png", await padded(512, 0.72));

console.log("public/favicon.svg, favicon.ico, apple-touch-icon.png, icon-512.png");
