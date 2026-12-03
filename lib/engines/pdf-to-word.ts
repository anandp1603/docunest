
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  PageBreak,
} from "docx";

// PDF.js worker configuration
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://unpkg.com/pdfjs-dist@4.10.38/legacy/build/pdf.worker.mjs";

type PdfTextItem = {
  str: string;
  transform: number[];
  width: number;
};

type PdfLineItem = {
  x: number;
  y: number;
  width: number;
  text: string;
};

/**
 * Extract readable text from one PDF page.
 * Groups words into lines based on their page coordinates.
 */
async function extractPageText(page: any): Promise<string[]> {
  const content = await page.getTextContent();

  const items: PdfLineItem[] = content.items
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
      text: item.str,
    }))
    .sort((a: PdfLineItem, b: PdfLineItem) => {
      if (Math.abs(b.y - a.y) > 3) {
        return b.y - a.y;
      }
      return a.x - b.x;
    });

  const lines: PdfLineItem[][] = [];

  for (const item of items) {
    const lastLine = lines[lines.length - 1];

    if (
      !lastLine ||
      Math.abs(lastLine[0].y - item.y) > 3
    ) {
      lines.push([item]);
    } else {
      lastLine.push(item);
    }
  }

  return lines.map((line) => {
    line.sort((a, b) => a.x - b.x);

    let result = "";
    let previousEnd = 0;

    for (const item of line) {
      const gap = item.x - previousEnd;

      if (result && gap > 1.5) {
        result += " ";
      }

      result += item.text;
      previousEnd = item.x + item.width;
    }

    return result.trim();
  }).filter(Boolean);
}

/**
 * Convert an uploaded PDF into an editable DOCX Blob.
 */
export async function convertPdfToWord(
  file: File
): Promise<Blob> {
  if (!file) {
    throw new Error("Please select a PDF file.");
  }

  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new Error("Invalid file. Please upload a PDF.");
  }

  if (file.size === 0) {
    throw new Error("The selected PDF file is empty.");
  }

  try {
    const buffer = await file.arrayBuffer();

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,
    });

    const pdf = await loadingTask.promise;

    const documentChildren: Paragraph[] = [];

    for (let pageNumber = 1;
      pageNumber <= pdf.numPages;
      pageNumber++
    ) {
      const page = await pdf.getPage(pageNumber);

      const lines = await extractPageText(page);

      if (pageNumber > 1) {
        documentChildren.push(
          new Paragraph({
            children: [new PageBreak()],
          })
        );
      }

      for (const line of lines) {
        documentChildren.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                font: "Arial",
                size: 22,
              }),
            ],
            spacing: {
              after: 100,
            },
          })
        );
      }
    }

    if (documentChildren.length === 0) {
      throw new Error(
        "No readable text found. This may be a scanned PDF. OCR support is required."
      );
    }

    const wordDocument = new Document({
      creator: "DocuNest",
      title: file.name.replace(/\.pdf$/i, ""),
      description: "Converted PDF document",
      sections: [
        {
          properties: {},
          children: documentChildren,
        },
      ],
    });

    const blob = await Packer.toBlob(wordDocument);

    return blob;

  } catch (error) {
    console.error("PDF to Word conversion failed:", error);

    if (error instanceof Error) {
      throw new Error(error.message);
    }

    throw new Error(
      "Unable to convert this PDF. Please try another file."
    );
  }
}

/**
 * Download the converted Word document.
 */
export function downloadWordDocument(
  blob: Blob,
  originalFileName: string
): void {
  const outputName = originalFileName
    .replace(/\.pdf$/i, "")
    .replace(/[\\/:*?"<>|]/g, "_") + ".docx";

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = outputName;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}