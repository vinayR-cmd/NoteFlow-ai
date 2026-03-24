import * as pdfjsLib from 'pdfjs-dist';
// Vite specific worker import
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export const parseFile = async (file) => {
  const extension = file.name.split('.').pop().toLowerCase();
  
  if (extension === 'pdf') {
    return await parsePDF(file);
  } else {
    // Assume text-based for others (.txt, .md, .js, .py, etc)
    return await parseTextFile(file);
  }
};

const parseTextFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

const parsePDF = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
    }
    
    return fullText;
  } catch (error) {
    console.error("Error parsing PDF: ", error);
    throw new Error('Failed to parse PDF document.');
  }
};
