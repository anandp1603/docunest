
import { PDFDocument } from 'pdf-lib';

/**
 * DocuNest - Organize PDF Engine
 * Reorder and remove PDF pages.
 * Browser-side processing.
 * Files remain on the user's device.
 *
 * pageOrder uses 1-based page numbers.
 * Example: [3, 1, 2] rearranges pages.
 * Example: [1, 3] removes page 2.
 */

export async function organizePdf(
  file: File,
  pageOrder: number[]
): Promise<Blob> {

  if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Please select a valid PDF file.');
  }

  if (file.size === 0) {
    throw new Error('The selected PDF file is empty.');
  }

  if (!pageOrder || pageOrder.length === 0) {
    throw new Error('Please select at least one page.');
  }

  const fileBytes = await file.arrayBuffer();

  // Verify PDF signature.
  const header = new TextDecoder().decode(
    fileBytes.slice(0, 1024)
  );

  if (!header.includes('%PDF-')) {
    throw new Error('The selected file is not a valid PDF.');
  }

  // Load source PDF.
  const sourcePdf = await PDFDocument.load(fileBytes);
  const totalPages = sourcePdf.getPageCount();

  if (totalPages === 0) {
    throw new Error('The PDF contains no pages.');

  if (new Set(pageOrder).size !== pageOrder.length) {
  throw new Error('Duplicate page numbers are not allowed.');

  }

  // Validate page numbers.
  for (const page of pageOrder) {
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

  // Create a new PDF.
  const organizedPdf = await PDFDocument.create();

  // Copy pages in the requested order.
  const copiedPages = await organizedPdf.copyPages(
    sourcePdf,
    pageOrder.map(page => page - 1)
  );

  copiedPages.forEach(page => {
    organizedPdf.addPage(page);
  });

  // Generate final PDF.
  const pdfBytes = await organizedPdf.save();

  return new Blob([pdfBytes], {
    type: 'application/pdf'
  });
}

/**
 * Download organized PDF.
 */
export function downloadOrganizedPdf(blob: Blob): void {

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'DocuNest-Organized.pdf';

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}