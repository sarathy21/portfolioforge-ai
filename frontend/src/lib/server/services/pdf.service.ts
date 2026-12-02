import { extractText } from 'unpdf';

/**
 * Extracts text from a PDF Buffer using serverless-safe unpdf.
 * Normalizes excessive whitespace and preserves basic structure.
 */
export async function extractPdfText(buffer: Buffer): Promise<string> {
  try {
    const { text: rawText } = await extractText(new Uint8Array(buffer), { mergePages: true });
    let text = rawText;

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
  }
}
