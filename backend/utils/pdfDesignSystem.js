
const COLORS = {
  navy: "#17365D",
  blue: "#244F7A",
  lightBlue: "#EAF0F6",
  dark: "#263445",
  grey: "#667085",
  lightGrey: "#F3F5F7",
  border: "#D7DEE7",
  white: "#FFFFFF",
  green: "#198754",
  red: "#C0392B",
  yellow: "#B7791F",
};

const PAGE = {
  margin: 48,
  headerHeight: 75,
  footerHeight: 42,
};

export function configurePDF(doc) {
  return doc;
}

export function drawDocumentHeader(doc, options = {}) {
  const {
    organization = "ACADYN TECHNOLOGIES",
    subtitle = "INFORMATION SECURITY MANAGEMENT SYSTEM",
    documentTitle = options.title || "AUDIT REPORT",
    documentId = "Not recorded",
    version = "1.0",
    classification = "CONFIDENTIAL",
  } = options;

  const left = PAGE.margin;
  const right = doc.page.width - PAGE.margin;

  doc.save();

  doc.rect(0, 0, doc.page.width, 9).fill(COLORS.navy);

  doc.font("Helvetica-Bold")
    .fontSize(17)
    .fillColor(COLORS.navy)
    .text(organization, left, 32, {
      width: 330,
      lineBreak: false,
    });

  doc.font("Helvetica")
    .fontSize(7.5)
    .fillColor(COLORS.grey)
    .text(subtitle, left, 54);

  doc.font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(COLORS.blue)
    .text(classification.toUpperCase(), right - 130, 34, {
      width: 130,
      align: "right",
    });

  doc.moveTo(left, 76)
    .lineTo(right, 76)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();

  doc.font("Helvetica-Bold")
    .fontSize(19)
    .fillColor(COLORS.dark)
    .text(documentTitle.toUpperCase(), left, 94, {
      width: right - left,
    });

  doc.font("Helvetica")
    .fontSize(8)
    .fillColor(COLORS.grey)
    .text(
      `Document ID: ${documentId}    |    Version: ${version}`,
      left,
      doc.y + 7
    );

  doc.moveDown(1.5);
  doc.restore();
}

export function drawSectionHeading(doc, number, title) {
  ensureSpace(doc, 55);

  const x = PAGE.margin;
  const y = doc.y + 8;
  const width = doc.page.width - PAGE.margin * 2;

  doc.roundedRect(x, y, width, 27, 3)
    .fill(COLORS.lightBlue);

  doc.font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(COLORS.navy)
    .text(`${number}.  ${title.toUpperCase()}`, x + 10, y + 8, {
      width: width - 20,
    });

  doc.y = y + 36;
}

export function drawParagraph(doc, content, options = {}) {
  const {
    fontSize = 9,
    color = COLORS.dark,
    indent = 0,
    align = "left",
    lineGap = 3,
  } = options;

  const text = String(content ?? "Not recorded");

  const width = doc.page.width - PAGE.margin * 2 - indent;

  const requiredHeight =
    doc.heightOfString(text, {
      width,
      font: "Helvetica",
      fontSize,
      lineGap,
    }) + 15;

  ensureSpace(doc, requiredHeight);

  doc.font("Helvetica")
    .fontSize(fontSize)
    .fillColor(color)
    .text(text, PAGE.margin + indent, doc.y, {
      width,
      align,
      lineGap,
    });

  doc.moveDown(0.7);
}

export function drawKeyValueTable(doc, rows = []) {
  const x = PAGE.margin;
  const width = doc.page.width - PAGE.margin * 2;
  const labelWidth = width * 0.34;
  const valueWidth = width - labelWidth;

  rows.forEach((row) => {
    const label = String(row.label ?? "");
    const value = String(row.value ?? "Not recorded");

    const labelHeight = doc.heightOfString(label, {
      width: labelWidth - 18,
      font: "Helvetica-Bold",
      fontSize: 8,
    });

    const valueHeight = doc.heightOfString(value, {
      width: valueWidth - 18,
      font: "Helvetica",
      fontSize: 8,
    });

    const height = Math.max(27, labelHeight + 14, valueHeight + 14);

    ensureSpace(doc, height + 5);

    const y = doc.y;

    doc.rect(x, y, labelWidth, height)
      .fillAndStroke(COLORS.lightGrey, COLORS.border);

    doc.rect(x + labelWidth, y, valueWidth, height)
      .fillAndStroke(COLORS.white, COLORS.border);

    doc.font("Helvetica-Bold")
      .fontSize(8)
      .fillColor(COLORS.dark)
      .text(label, x + 9, y + 9, {
        width: labelWidth - 18,
      });

    doc.font("Helvetica")
      .fontSize(8)
      .fillColor(COLORS.dark)
      .text(value, x + labelWidth + 9, y + 9, {
        width: valueWidth - 18,
      });

    doc.y = y + height;
  });

  doc.moveDown(0.8);
}

export function drawDataTable(doc, columns = [], rows = []) {
  const x = PAGE.margin;
  const totalWidth = doc.page.width - PAGE.margin * 2;
  const headerHeight = 29;

  if (!columns.length) return;

  const widths = columns.map((column) =>
    column.width ? totalWidth * column.width : totalWidth / columns.length
  );

  const drawHeader = () => {
    let currentX = x;
    const y = doc.y;

    columns.forEach((column, index) => {
      doc.rect(currentX, y, widths[index], headerHeight)
        .fillAndStroke(COLORS.navy, COLORS.navy);

      doc.font("Helvetica-Bold")
        .fontSize(7.5)
        .fillColor(COLORS.white)
        .text(String(column.header), currentX + 6, y + 9, {
          width: widths[index] - 12,
        });

      currentX += widths[index];
    });

    doc.y = y + headerHeight;
  };

  drawHeader();

  rows.forEach((row, rowIndex) => {
    const values = columns.map((column) =>
      String(row[column.key] ?? "Not recorded")
    );

    const heights = values.map((value, index) =>
      doc.heightOfString(value, {
        width: widths[index] - 12,
        font: "Helvetica",
        fontSize: 7.5,
        lineGap: 2,
      }) + 14
    );

    const rowHeight = Math.max(27, ...heights);

    ensureSpace(doc, rowHeight + headerHeight);

    // Repeat table header when a new page is created.
    if (doc.y === PAGE.margin) {
      drawHeader();
    }

    let currentX = x;
    const y = doc.y;

    values.forEach((value, index) => {
      doc.rect(currentX, y, widths[index], rowHeight)
        .fillAndStroke(
          rowIndex % 2 === 0 ? COLORS.white : COLORS.lightGrey,
          COLORS.border
        );

      doc.font("Helvetica")
        .fontSize(7.5)
        .fillColor(COLORS.dark)
        .text(value, currentX + 6, y + 7, {
          width: widths[index] - 12,
          lineGap: 2,
        });

      currentX += widths[index];
    });

    doc.y = y + rowHeight;
  });

  doc.moveDown(1);
}

export function drawBulletList(doc, items = []) {
  items.forEach((item) => {
    const text = String(item);

    const requiredHeight =
      doc.heightOfString(text, {
        width: doc.page.width - PAGE.margin * 2 - 30,
        font: "Helvetica",
        fontSize: 9,
        lineGap: 3,
      }) + 12;

    ensureSpace(doc, requiredHeight);

    const x = PAGE.margin + 12;
    const y = doc.y;

    doc.circle(x, y + 5, 2).fill(COLORS.blue);

    doc.font("Helvetica")
      .fontSize(9)
      .fillColor(COLORS.dark)
      .text(text, x + 12, y, {
        width: doc.page.width - PAGE.margin * 2 - 30,
        lineGap: 3,
      });

    doc.moveDown(0.5);
  });
}

export function ensureSpace(doc, requiredHeight = 50) {
  const bottomLimit =
    doc.page.height - PAGE.margin - PAGE.footerHeight;

  if (doc.y + requiredHeight > bottomLimit) {
    doc.addPage();
  }
}

export function addPageNumbers(doc) {
  const range = doc.bufferedPageRange();

  for (
    let i = range.start;
    i < range.start + range.count;
    i++
  ) {
    doc.switchToPage(i);

    const left = PAGE.margin;
    const right = doc.page.width - PAGE.margin;

    // Keep footer text inside PDFKit's printable bottom margin.
    const y = doc.page.height - PAGE.margin - 18;

    doc.save();

    doc.moveTo(left, y - 9)
      .lineTo(right, y - 9)
      .lineWidth(0.7)
      .strokeColor(COLORS.border)
      .stroke();

    doc.font("Helvetica")
      .fontSize(7)
      .fillColor(COLORS.grey)
      .text(
        "ACADYN TECHNOLOGIES  |  CONFIDENTIAL - INTERNAL USE ONLY",
        left,
        y,
        {
          width: 350,
          lineBreak: false,
        }
      );

    doc.text(
      `Page ${i - range.start + 1} of ${range.count}`,
      right - 100,
      y,
      {
        width: 100,
        align: "right",
        lineBreak: false,
      }
    );

    doc.restore();
  }
}

export const PDF_COLORS = COLORS;
export const PDF_PAGE = PAGE;
