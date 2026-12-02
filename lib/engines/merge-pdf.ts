
import { PDFDocument } from 'pdf-lib';

/**
 * DocuNest – Merge PDF Engine
 * Browser-side PDF processing.
 * Files are processed locally in the browser.
 */

export async function mergePdfFiles(files: File[]): Promise<Blob> {
  if (!files || files.length < 2) {
    throw new Error('Please select at least two PDF files.');
  }

  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      throw new Error(`${file.name} is not a PDF file.`);
    }

    if (file.size === 0) {
      throw new Error(`${file.name} is empty.`);
    }

    const fileBytes = await file.arrayBuffer();

    // Verify PDF file signature.
    const header = new TextDecoder().decode(
      fileBytes.slice(0, 1024)
    );

    if (!header.includes('%PDF-')) {
      throw new Error(`${file.name} is not a valid PDF.`);
    }

    // Load source PDF.
    const sourcePdf = await PDFDocument.load(fileBytes);

    // Copy all pages in their original order.
    const copiedPages = await mergedPdf.copyPages(
      sourcePdf,
      sourcePdf.getPageIndices()
    );

    copiedPages.forEach((page) => {
      mergedPdf.addPage(page);
    });
  }

  // Generate final merged PDF.
  const pdfBytes = await mergedPdf.save();

  return new Blob([pdfBytes], {
    type: 'application/pdf'
  });
}

/**
 * Download the merged PDF.
 */
export function downloadMergedPdf(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'DocuNest-Merged.pdf';

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}