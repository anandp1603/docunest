
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import * as XLSX from "xlsx";

// PDF.js worker configuration
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://unpkg.com/pdfjs-dist@4.10.38/legacy/build/pdf.worker.mjs";

type PdfTextItem = {
  str: string;
  transform: number[];
  width: number;
};

type PositionedText = {
  x: number;
  y: number;
  width: number;
  text: string;
};

/**
 * Extract text from a PDF page and arrange
 * the extracted content into spreadsheet rows.
 */
async function extractPageRows(page: any): Promise<string[][]> {
  const content = await page.getTextContent();

  const items: PositionedText[] = content.items
    .filter(
      (item: any): item is PdfTextItem =>
        typeof item.str === "string" &&
        item.str.trim().length > 0 &&
        Array.isArray(item.transform)
    )
    .map((item: PdfTextItem) => ({
      x: item.transform[4],
      y: item.transform[5],
      width: item.width || 0,
      text: item.str.trim(),
    }))
    .sort((a, b) => {
      if (Math.abs(a.y - b.y) > 3) {
        return b.y - a.y;
      }
      return a.x - b.x;
    });

  const lines: PositionedText[][] = [];

  for (const item of items) {
    const lastLine = lines[lines.length - 1];

    if (!lastLine || Math.abs(lastLine[0].y - item.y) > 3) {
      lines.push([item]);
    } else {
      lastLine.push(item);
    }
  }

  return lines.map((line) => {
    line.sort((a, b) => a.x - b.x);

    const cells: string[] = [];
    let currentCell = "";
    let previousEnd = 0;

    for (const item of line) {
      const gap = item.x - previousEnd;

      // Detect likely column boundaries.
      if (currentCell && gap > 20) {
        cells.push(currentCell.trim());
        currentCell = "";
      } else if (currentCell && gap > 1.5) {
        currentCell += " ";
      }

      currentCell += item.text;
      previousEnd = item.x + item.width;
    }

    if (currentCell.trim()) {
      cells.push(currentCell.trim());
    }

    return cells;
  }).filter((row) => row.length > 0);
}

/**
 * Convert an uploaded PDF into an Excel workbook.
 * Each PDF page becomes a separate worksheet.
 */
export async function convertPdfToExcel(
  file: File
): Promise<Blob> {
  if (!file) {
    throw new Error("Please select a PDF file.");
  }

  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new Error("Please upload a valid PDF file.");
  }

  if (file.size === 0) {
    throw new Error("The selected PDF file is empty.");
  }

  try {
    const buffer = await file.arrayBuffer();

    const header = new TextDecoder().decode(
      buffer.slice(0, 1024)
    );

    if (!header.includes("%PDF-")) {
      throw new Error("The selected file is not a valid PDF.");
    }

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
    });

    const pdf = await loadingTask.promise;

    const workbook = XLSX.utils.book_new();
    let extractedText = false;

    for (
      let pageNumber = 1;
      pageNumber <= pdf.numPages;
      pageNumber++
    ) {
      const page = await pdf.getPage(pageNumber);

      const rows = await extractPageRows(page);

      if (rows.length > 0) {
        extractedText = true;
      }

      const worksheet = XLSX.utils.aoa_to_sheet(
        rows.length > 0 ? rows : [["No readable text found"]]
      );

      // Set readable default column widths.
      const maxColumns = Math.max(
        1,
        ...rows.map((row) => row.length)
      );

      worksheet["!cols"] = Array.from(
        { length: maxColumns },
        (_, index) => ({
          wch: Math.min(
            35,
            Math.max(
              12,
              ...rows.map((row) => (row[index] || "").length)
            )
          ),
        })
      );

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        `Page ${pageNumber}`
      );
    }

    if (!extractedText) {
      throw new Error(
        "No readable text found. This PDF may be scanned. OCR support is required."
      );
    }

    const excelData = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    return new Blob([excelData], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

  } catch (error) {
    console.error("PDF to Excel conversion failed:", error);

    if (error instanceof Error) {
      throw new Error(error.message);
    }

    throw new Error(
      "Unable to convert this PDF. Please try another file."
    );
  }
}

/**
 * Download the converted Excel workbook.
 */
export function downloadExcelDocument(
  blob: Blob,
  originalFileName: string
): void {
  const outputName = originalFileName
    .replace(/\.pdf$/i, "")
    .replace(/[\\/:*?"<>|]/g, "_") + ".xlsx";

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = outputName;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}