import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export const parseFile = async (file) => {
  const extension = file.name.split('.').pop().toLowerCase();
  
  try {
    if (extension === 'pdf') {
      return await parsePDF(file);
    } else if (extension === 'docx') {
      return await parseDocx(file);
    } else if (extension === 'txt') {
      return await file.text();
    } else {
      throw new Error("Format fișier nesuportat. Folosiți PDF, DOCX sau TXT.");
    }
  } catch (error) {
    console.error("Error parsing file:", error);
    throw new Error("Eroare la citirea fișierului: " + error.message);
  }
};

const parsePDF = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map(item => item.str).join(' ');
    fullText += pageText + '\n\n';
  }
  
  return fullText;
};

const parseDocx = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
};
