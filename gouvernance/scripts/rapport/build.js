// Rendu du rapport docx à partir de contenu.json (généré par contenu.py)
// Blocs : {t:"h1"|"h2"|"h3"|"p"|"bullets"|"numbers"|"table"|"code"|"callout"|"pagebreak", ...}
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, LevelFormat, BorderStyle, Footer, PageNumber, TableOfContents, PageBreak,
} = require("docx");

const [, , input, output] = process.argv;
const C = JSON.parse(fs.readFileSync(input, "utf8"));
const FONT = "Arial";
const W = 9638; // largeur utile A4 avec marges 2 cm (11906 - 2*1134)
const ACCENT = "1F4E79";

// texte riche minimal : **gras**, `code`
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const tok = m[0];
    if (tok.startsWith("**")) out.push(new TextRun({ text: tok.slice(2, -2), bold: true, ...base }));
    else out.push(new TextRun({ text: tok.slice(1, -1), font: "Consolas", size: 18, ...base }));
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}
const border = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
const borders = { top: border, bottom: border, left: border, right: border };

function table(b) {
  const n = b.header.length;
  const widths = b.widths ? b.widths.map((x) => Math.round((x / b.widths.reduce((a, c) => a + c, 0)) * W)) : Array(n).fill(Math.floor(W / n));
  widths[n - 1] += W - widths.reduce((a, c) => a + c, 0);
  const cell = (txt, i, head, fill) => new TableCell({
    borders, width: { size: widths[i], type: WidthType.DXA },
    shading: head ? { fill: ACCENT, type: ShadingType.CLEAR, color: "auto" } : fill ? { fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: String(txt).split("\n").map((line) => new Paragraph({
      spacing: { before: 0, after: 0 },
      children: runs(line, head ? { bold: true, color: "FFFFFF", size: 18 } : { size: 18 }),
    })),
  });
  const rows = [new TableRow({ tableHeader: true, children: b.header.map((h, i) => cell(h, i, true)) })];
  b.rows.forEach((r, k) => {
    let fill = k % 2 ? "F2F6FA" : undefined;
    const last = String(r[r.length - 1]);
    if (b.status) {
      if (/^(oui|OK|✔|Conforme)/i.test(last)) fill = "E2EFDA";
      else if (/^(NON|KO|✘|Non conforme)/.test(last)) fill = "FCE4D6";
      else if (/^(Partiel|Contournable|⚠)/i.test(last)) fill = "FFF2CC";
    }
    rows.push(new TableRow({ children: r.map((c, i) => cell(c, i, false, fill)) }));
  });
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: widths, rows });
}

const children = [];
// page de titre
children.push(new Paragraph({ spacing: { before: 2400, after: 200 }, children: [new TextRun({ text: C.title, font: FONT, size: 52, bold: true, color: ACCENT })] }));
children.push(new Paragraph({ spacing: { after: 400 }, children: [new TextRun({ text: C.subtitle, font: FONT, size: 28, color: "595959" })] }));
for (const l of C.meta) children.push(new Paragraph({ spacing: { after: 80 }, children: runs(l, { size: 20, color: "404040" }) }));
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Sommaire")] }));
C.blocks.filter((b) => b.t === "h1").forEach((b) => children.push(new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: b.text, size: 22 })] })));
children.push(new Paragraph({ children: [new PageBreak()] }));

for (const b of C.blocks) {
  if (b.t === "h1") children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !!b.newpage, children: [new TextRun(b.text)] }));
  else if (b.t === "h2") children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(b.text)] }));
  else if (b.t === "h3") children.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(b.text)] }));
  else if (b.t === "p") children.push(new Paragraph({ spacing: { after: 120 }, children: runs(b.text) }));
  else if (b.t === "bullets" || b.t === "numbers")
    b.items.forEach((it) => children.push(new Paragraph({ numbering: { reference: b.t === "bullets" ? "puces" : "num" + (b.id || 0), level: 0 }, spacing: { after: 60 }, children: runs(it) })));
  else if (b.t === "table") { children.push(table(b)); children.push(new Paragraph({ spacing: { after: 120 }, children: [] })); }
  else if (b.t === "code")
    b.lines.forEach((l, i) => children.push(new Paragraph({ keepNext: i < b.lines.length - 1, keepLines: true, shading: { fill: "F2F2F2", type: ShadingType.CLEAR, color: "auto" }, spacing: { before: i ? 0 : 80, after: i === b.lines.length - 1 ? 120 : 0 }, children: [new TextRun({ text: l || " ", font: "Consolas", size: 17 })] })));
  else if (b.t === "callout")
    children.push(new Paragraph({ shading: { fill: b.color || "DEEAF6", type: ShadingType.CLEAR, color: "auto" }, border: { left: { style: BorderStyle.SINGLE, size: 24, color: b.bar || ACCENT, space: 6 } }, spacing: { before: 120, after: 160 }, indent: { left: 120 }, children: runs(b.text) }));
  else if (b.t === "pagebreak") children.push(new Paragraph({ children: [new PageBreak()] }));
}

const numIds = [...new Set(C.blocks.filter((b) => b.t === "numbers").map((b) => b.id || 0))];
const doc = new Document({
  creator: "Simulation gouvernance Metabase",
  title: C.title,
  styles: {
    default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 32, bold: true, color: ACCENT }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 26, bold: true, color: "2E75B6" }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 22, bold: true, color: "404040" }, paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: {
    config: [
      { reference: "puces", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 260 } } } }] },
      ...numIds.map((id) => ({ reference: "num" + id, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 500, hanging: 320 } } } }] })),
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: C.footer + "   ", size: 16, color: "808080" }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "808080" })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(output, buf); console.log("écrit", output); });
