/**
 * Generates a valid, standards-compliant minimal PDF buffer for seeded demo CVs
 * so that previewing or downloading a seeded CV opens cleanly in any PDF viewer.
 */
export function buildSamplePdfBuffer(candidateName: string, subtitle: string, bodyLines: string[]): Buffer {
  const escapePdfText = (text: string) =>
    text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

  const streamOps: string[] = [
    "BT",
    "/F1 20 Tf",
    "54 740 Td",
    `(${escapePdfText(candidateName)}) Tj`,
    "/F1 12 Tf",
    "0 -24 Td",
    `(${escapePdfText(subtitle)}) Tj`,
    "0 -14 Td",
    "(____________________________________________________________________) Tj",
    "/F1 11 Tf",
  ];

  for (const line of bodyLines) {
    streamOps.push("0 -18 Td");
    streamOps.push(`(${escapePdfText(line)}) Tj`);
  }
  streamOps.push("ET");

  const contentStream = streamOps.join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(contentStream, "utf8")} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}
