const FORMULA_TRIGGER_PREFIXES = ["=", "+", "-", "@", "\t", "\r"];

export const sanitizeCsvCell = (
  value: string | number | boolean | null | undefined
): string => {
  if (value === null || value === undefined) {
    return "";
  }

  let text = String(value);

  // Neutralize spreadsheet formula injection even with leading whitespace
  const trimmedLeading = text.replace(/^[ ]+/, "");
  if (
    FORMULA_TRIGGER_PREFIXES.some(
      (prefix) => text.startsWith(prefix) || trimmedLeading.startsWith(prefix)
    )
  ) {
    text = `'${text}`;
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
};

export const buildCsvDocument = (
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): Buffer => {
  const headerLine = headers.map((header) => sanitizeCsvCell(header)).join(",");
  const dataLines = rows.map((row) =>
    row.map((cell) => sanitizeCsvCell(cell)).join(",")
  );
  // Prepend UTF-8 BOM for reliable Microsoft Excel encoding
  const csvContent = `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
  return Buffer.from(csvContent, "utf8");
};
