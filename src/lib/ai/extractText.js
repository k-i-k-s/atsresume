const MAX_CHARS = 24000;

// PDF extraction using pdfjs-dist
async function extractPdf(file) {
  // Next.js worker gotcha: import with ?url for SSR compatibility
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const { getDocument } = pdfjs;
  const pdfUrl = URL.createObjectURL(file);

  try {
    const doc = await getDocument(pdfUrl);
    const pages = [];

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => item.str || '')
        .join(' ');
      pages.push(pageText);
    }

    return pages.join('\n\n');
  } finally {
    URL.revokeObjectURL(pdfUrl);
  }
}

// DOCX extraction using mammoth (browser build, dynamic import)
async function extractDocx(file) {
  const mammoth = await import('mammoth/mammoth.browser');
  const buffer = await file.arrayBuffer();
  const result = await mammoth.convertArrayBuffer(buffer, 'utf8');
  return result.value;
}

// Native FileReader for text files
function extractTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// Detect if file is an ATSResume export (JSON with resumeData shape)
function isATSResumeExport(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        resolve(
          parsed && typeof parsed === 'object' &&
          ('name' in parsed || 'workExperience' in parsed || 'education' in parsed)
        );
      } catch {
        resolve(false);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// Main extraction function
export async function extractText(file) {
  const type = file.type || '';
  const name = file.name.toLowerCase();

  // ATSResume export — parse directly
  if (type === 'application/json' || name.endsWith('.json')) {
    const isATSExport = await isATSResumeExport(file);
    if (isATSExport) {
      const text = await extractTextFile(file);
      return { text, truncated: false };
    }
  }

  // PDF
  if (type === 'application/pdf' || name.endsWith('.pdf')) {
    const text = await extractPdf(file);
    return truncate(text);
  }

  // DOCX
  if (type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      name.endsWith('.docx')) {
    const text = await extractDocx(file);
    return truncate(text);
  }

  // Text files
  if (type.startsWith('text/') || name.endsWith('.txt') || name.endsWith('.md')) {
    const text = await extractTextFile(file);
    return truncate(text);
  }

  throw new Error(`Unsupported file type: ${type || name}`);
}

function truncate(text) {
  if (text.length <= MAX_CHARS) {
    return { text, truncated: false };
  }
  return {
    text: text.slice(0, MAX_CHARS) + '\n\n[TRUNCATED — file exceeds 24k character limit]',
    truncated: true
  };
}
