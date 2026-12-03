
import { PDFDocument } from 'pdf-lib';

/**
 * DocuNest - Compress PDF Engine
 * Optimizes PDF structure using object streams.
 * All processing happens locally in the browser.
 * No files are uploaded to any server.
 */

/**
 * Compress a PDF file.
 */
export async function compressPdf(file: File): Promise<Blob> {
  // Validate selected file.
  if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Please select a valid PDF file.');
  }

  if (file.size === 0) {
    throw new Error('The selected PDF file is empty.');
  }

  // Read PDF locally.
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
  }

  // Save PDF using object streams for structural optimization.
  const compressedBytes = await sourcePdf.save({
    useObjectStreams: true,
  });

  // Generate compressed PDF.
  return new Blob([compressedBytes], {
    type: 'application/pdf',
  });
}

/**
 * Download the compressed PDF.
 */
export function downloadCompressedPdf(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'DocuNest-Compressed.pdf';

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}