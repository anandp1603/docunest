
import { PDFDocument } from 'pdf-lib';

/**
 * DocuNest - Split PDF Engine
 * Extracts selected pages into a new PDF.
 * Processing happens locally in the browser.
 */

export async function splitPdf(
  file: File,
  pageNumbers: number[]
): Promise<Blob> {
  if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Please select a valid PDF file.');
  }

  if (file.size === 0) {
    throw new Error('The selected PDF file is empty.');
  }

  if (!pageNumbers.length) {
    throw new Error('Please select at least one page.');
  }

  const fileBytes = await file.arrayBuffer();
  const header = new TextDecoder().decode(
    fileBytes.slice(0, 1024)
  );

  if (!header.includes('%PDF-')) {
    throw new Error('The selected file is not a valid PDF.');
  }
  const sourcePdf = await PDFDocument.load(fileBytes);
  const totalPages = sourcePdf.getPageCount();

  const uniquePages = [...new Set(pageNumbers)];

  for (const page of uniquePages) {
    if (
      !Number.isInteger(page) ||
      page < 1 ||
      page > totalPages
    ) {
      throw new Error(
        `Invalid page number: ${page}. PDF has ${totalPages} pages.`
      );
    }
  }

  const splitPdf = await PDFDocument.create();

  const copiedPages = await splitPdf.copyPages(
    sourcePdf,
    uniquePages.map(page => page - 1)
  );

  copiedPages.forEach(page => splitPdf.addPage(page));

  const pdfBytes = await splitPdf.save();

  return new Blob([pdfBytes], {
    type: 'application/pdf'
  });
}

/**
 * Download extracted PDF.
 */

export function downloadSplitPdf(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'DocuNest-Split.pdf';

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}