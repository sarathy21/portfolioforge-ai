import { PDFParse } from 'pdf-parse';

/**
 * Extracts text from a PDF Buffer.
 * Normalizes excessive whitespace and preserves basic structure.
 */
export async function extractPdfText(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    let text = result.text;

    if (!text || text.trim() === '') {
      throw new Error('PDF extraction resulted in empty text. The file might be a scanned image or invalid.');
    }

    // Normalize excessive whitespace: replace 3+ newlines with 2 newlines
    text = text.replace(/\n{3,}/g, '\n\n');
    // Normalize excessive spaces
    text = text.replace(/ {3,}/g, '  ');

    return text.trim();
  } catch (error: any) {
    throw new Error('Failed to extract text from PDF: ' + error.message);
  } finally {
    await parser.destroy();
  }
}

