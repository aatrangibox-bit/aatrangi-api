/**
 * Generic Aatrangi catalogue PDF.
 * Cover uses the brand intro art. Inner pages: cream, purple/gold, two finds a page.
 * Run: node scripts/make-catalogue.js
 */
const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const ROOT = path.join(__dirname, "../..");
const OUT = path.join(ROOT, "frontend/public/catalogues/aatrangi-catalogue.pdf");
const ART = path.join(ROOT, "frontend/public/images/brand/aatrangi-intro.jpg");

const PLUM = "#5b214e";
const MUSTARD = "#f6c445";
const CREAM = "#fff9f0";
const CREAM2 = "#fffdf8";
const CORAL = "#ff6b5a";
const INK = "#3d2a38";
const YELLOW = "#ffe27a";

const FINDS = Array.from({ length: 8 }, (_, i) => ({
  sku: `AAT-0${i + 1}`,
  title: "Product name",
  short: "A short description of this find goes here. Replace this line.",
  features: ["What's in the box", "A second detail", "A third detail"],
  priceLabel: "Price TBA"
}));

const PILLARS = [
  ["Unique products", "#ff6b5a"],
  ["Perfect for gifting", "#e85d75"],
  ["Stylish & aesthetic", "#35a66f"],
  ["Quirky & fun", "#8b6bc9"],
  ["Made for you", "#2bb3a3"]
];

function blobs(doc) {
  doc.save();
  doc.circle(-40, -20, 120).fill(PLUM);
  doc.circle(doc.page.width + 30, 40, 110).fill(YELLOW);
  doc.circle(36, 210, 3).fill(MUSTARD);
  doc.circle(doc.page.width - 48, 180, 3).fill(CORAL);
  doc.circle(70, 80, 2).fill("#ffffff");
  doc.restore();
}

function goldRule(doc, x, y, w) {
  doc.save();
  doc.strokeColor(MUSTARD).lineWidth(1.4).moveTo(x, y).lineTo(x + w, y).stroke();
  doc.restore();
}

function footer(doc, page, pages) {
  const y = 812;
  goldRule(doc, 36, y - 8, doc.page.width - 72);
  doc.fillColor(PLUM).font("Times-Italic").fontSize(9);
  doc.text("Stay weird. Stay Aatrangi.", 36, y + 4, { width: 320 });
  doc.text(`${page} / ${pages}`, 0, y + 4, { width: doc.page.width - 36, align: "right" });
}

function brandHead(doc) {
  doc.fillColor(PLUM).font("Times-Bold").fontSize(11).text("AATRANGI", 36, 28, {
    width: doc.page.width - 72,
    align: "center",
    characterSpacing: 4
  });
  goldRule(doc, 210, 46, 176);
  doc.fillColor(PLUM).font("Times-Italic").fontSize(11).text("Stay weird. Stay Aatrangi.", 36, 54, {
    width: doc.page.width - 72,
    align: "center"
  });
  const start = 46;
  PILLARS.forEach((item, i) => {
    const x = start + i * 105;
    doc.circle(x + 8, 86, 5).fill(item[1]);
    doc.fillColor(INK).font("Times-Roman").fontSize(7).text(item[0], x + 18, 81, { width: 80 });
  });
}

function photoSlot(doc, x, y, w, h) {
  doc.save();
  doc.roundedRect(x, y, w, h, 8).fill("#fff7ec");
  doc.lineWidth(1).strokeColor("#e8d4c4").roundedRect(x, y, w, h, 8).stroke();
  doc.moveTo(x + 22, y + 22).lineTo(x + w - 22, y + h - 22).strokeColor("#f0ddd0").lineWidth(0.7).stroke();
  doc.moveTo(x + w - 22, y + 22).lineTo(x + 22, y + h - 22).stroke();
  doc.fillColor(PLUM).font("Times-Italic").fontSize(12).text("Photo", x, y + h / 2 - 8, {
    width: w,
    align: "center"
  });
  doc.restore();
}

function writeCopy(doc, find, x, y, w, h) {
  const padY = y + 18;
  doc.fillColor(CORAL).font("Times-Bold").fontSize(9).text(find.sku, x, padY, { width: w });
  doc.fillColor(PLUM).font("Times-Bold").fontSize(18).text(find.title, x, doc.y + 6, { width: w });
  doc.fillColor(INK).font("Times-Roman").fontSize(11).text(find.short, x, doc.y + 10, { width: w });
  let ty = doc.y + 12;
  find.features.forEach((line) => {
    doc.fillColor("#5c4a56").font("Times-Roman").fontSize(11).text(`•  ${line}`, x, ty, { width: w });
    ty = doc.y + 5;
  });
  doc.fillColor(PLUM).font("Times-Bold").fontSize(14).text(find.priceLabel, x, y + h - 28, { width: w });
}

function row(doc, find, y, imageFirst) {
  const img = 248;
  const gap = 18;
  const textW = 250;
  const xImg = imageFirst ? 36 : 36 + img + gap;
  const xText = imageFirst ? 36 + img + gap : 36;
  doc.save();
  doc.roundedRect(36, y, 523, img + 8, 10).fill(CREAM2);
  doc.lineWidth(0.8).strokeColor("#ead8c8").roundedRect(36, y, 523, img + 8, 10).stroke();
  doc.restore();
  photoSlot(doc, xImg, y + 4, img, img);
  writeCopy(doc, find, xText, y + 4, textW, img);
}

async function main() {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const productPages = Math.ceil(FINDS.length / 2);
  const pages = 1 + productPages + 1;
  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    info: {
      Title: "Aatrangi Catalogue",
      Author: "Aatrangi",
      Subject: "Placeholder catalogue — two finds a page"
    }
  });
  const stream = fs.createWriteStream(OUT);
  doc.pipe(stream);

  doc.rect(0, 0, doc.page.width, doc.page.height).fill(CREAM);
  blobs(doc);
  if (fs.existsSync(ART)) {
    const side = Math.min(doc.page.width - 48, 520);
    const x = (doc.page.width - side) / 2;
    const y = 56;
    doc.save();
    doc.roundedRect(x, y, side, side, 6).clip();
    doc.image(ART, x, y, { width: side, height: side });
    doc.restore();
  } else {
    doc.fillColor(PLUM).font("Times-Bold").fontSize(28).text("Aatrangi", 36, 220, {
      width: doc.page.width - 72,
      align: "center"
    });
  }
  doc.fillColor(PLUM).font("Times-Italic").fontSize(11).text("Catalogue  ·  sample sheet", 36, 780, {
    width: doc.page.width - 72,
    align: "center"
  });
  footer(doc, 1, pages);

  let pageNo = 2;
  for (let i = 0; i < FINDS.length; i += 2) {
    doc.addPage();
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(CREAM);
    blobs(doc);
    brandHead(doc);
    row(doc, FINDS[i], 112, true);
    if (FINDS[i + 1]) row(doc, FINDS[i + 1], 384, false);
    footer(doc, pageNo, pages);
    pageNo += 1;
  }

  doc.addPage();
  doc.rect(0, 0, doc.page.width, doc.page.height).fill(CREAM);
  blobs(doc);
  brandHead(doc);
  doc.fillColor(PLUM).font("Times-Bold").fontSize(28).text("A little different.\nA lot more you.", 36, 160, {
    width: doc.page.width - 72,
    align: "center"
  });
  doc.fillColor(INK).font("Times-Roman").fontSize(12).text(
    "Prices and details here are placeholders. WhatsApp +91 84488 61083 or hello@aatrangi.test — say the SKU, the count, and the city.",
    80,
    270,
    { width: 430, align: "center" }
  );
  doc.roundedRect(148, 360, 300, 88, 12).fill(PLUM);
  doc.fillColor(MUSTARD).font("Times-Bold").fontSize(11).text("WhatsApp the house", 148, 378, {
    width: 300,
    align: "center"
  });
  doc.fillColor(CREAM).font("Times-Roman").fontSize(16).text("+91 84488 61083", 148, 400, {
    width: 300,
    align: "center"
  });
  doc.fillColor(PLUM).font("Times-Italic").fontSize(16).text("Explore the Aatrangi vibe", 36, 500, {
    width: doc.page.width - 72,
    align: "center"
  });
  footer(doc, pageNo, pages);

  doc.end();
  await new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });
  console.log("Wrote", OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
