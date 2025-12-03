import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { BookOpenCheck, Copy, CheckCircle2, FileText, Printer } from 'lucide-react';

interface SolutionOutputProps {
  content: string;
}

const SolutionOutput: React.FC<SolutionOutputProps> = ({ content }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Function to convert simple Markdown to a compilable LaTeX document
  const markdownToLatex = (md: string) => {
    let latexBody = md;

    // 1. Convert Headers
    latexBody = latexBody.replace(/^### (.*$)/gm, '\\section*{$1}');
    latexBody = latexBody.replace(/^## (.*$)/gm, '\\section*{$1}');
    latexBody = latexBody.replace(/^# (.*$)/gm, '\\section*{$1}');

    // 2. Convert Bold
    latexBody = latexBody.replace(/\*\*(.*?)\*\*/g, '\\textbf{$1}');
    latexBody = latexBody.replace(/__(.*?)__/g, '\\textbf{$1}');

    // 3. Convert Italics
    latexBody = latexBody.replace(/\*(.*?)\*/g, '\\textit{$1}');
    latexBody = latexBody.replace(/_(.*?)_/g, '\\textit{$1}');

    // 4. Handle Lists (Bullet points)
    // This is a simple regex for lists. It wraps continuous lines starting with "- " or "* " in itemize
    // Note: Complex nested lists might need a more robust parser, but this works for the standard output format.
    latexBody = latexBody.replace(/((?:^\s*[*-] .+\n)+)/gm, (match) => {
      const items = match.replace(/^\s*[*-] (.*)/gm, '  \\item $1');
      return `\\begin{itemize}\n${items}\\end{itemize}\n`;
    });

    // 5. Clean up special characters if they aren't math
    // (This is tricky because we have math $...$. We assume Gemini outputs valid LaTeX math inside $...$)

    const preamble = `\\documentclass{article}
\\usepackage[utf8]{inputenc}
\\usepackage[spanish]{babel}
\\usepackage{amsmath}
\\usepackage{amssymb}
\\usepackage{geometry}
\\usepackage{parskip}
\\usepackage{hyperref}
\\geometry{a4paper, margin=1in}

\\title{Solución Física DECO}
\\author{Física DECO Expert}
\\date{\\today}

\\begin{document}
\\maketitle

${latexBody}

\\end{document}`;

    return preamble;
  };

  const handleDownloadLatex = () => {
    const latexContent = markdownToLatex(content);
    downloadFile('solucion_fisica.tex', latexContent, 'text/plain');
  };

  const handleDownloadWord = () => {
    // We add a specific Word-compatible header styles
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Solución Física</title>
        <style>
          body { font-family: 'Times New Roman', serif; font-size: 12pt; }
          h3 { color: #1e3a8a; font-size: 14pt; font-weight: bold; border-bottom: 1px solid #ddd; margin-top: 15px; margin-bottom: 5px; }
          ul { margin-bottom: 10px; }
          li { margin-bottom: 5px; }
          strong { font-weight: bold; }
        </style>
      </head>
      <body>
        <!-- Note: Word handles simple MathML or images better, but raw LaTeX strings might display as text unless converted. 
             Since we are exporting HTML, we rely on the text representation. -->
        <h1>Solución del Problema de Física</h1>
        ${content
          .replace(/\n/g, '<br>')
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/### (.*)/g, '<h3>$1</h3>')
          .replace(/\$\$(.*?)\$\$/g, '<p style="font-family: monospace; background: #f0f0f0; padding: 5px;">$1</p>') // Highlight block math
          .replace(/\$(.*?)\$/g, '<span style="font-family: monospace;">$1</span>') // Highlight inline math
        }
      </body>
      </html>
    `;
    downloadFile('solucion_fisica.doc', htmlContent, 'application/msword');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 solution-container">
      <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 no-print">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
          <BookOpenCheck className="text-green-600" size={20} />
          Solución Detallada
        </h3>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Download Options */}
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1">
            <button
                onClick={handleDownloadLatex}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors flex items-center gap-1"
                title="Descargar código LaTeX (.tex)"
            >
                <span className="text-xs font-bold font-mono">TeX</span>
            </button>
            <div className="w-px h-4 bg-slate-200 mx-1"></div>
            <button
                onClick={handleDownloadWord}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Descargar para Word (.doc)"
            >
                <FileText size={16} />
            </button>
             <div className="w-px h-4 bg-slate-200 mx-1"></div>
            <button
                onClick={handlePrintPdf}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Guardar como PDF (Imprimir)"
            >
                <Printer size={16} />
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1.5 text-sm font-medium px-2"
          >
            {copied ? (
              <>
                <CheckCircle2 size={16} className="text-green-600" />
                <span className="text-green-600">Copiado</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>
      </div>
      
      <div className="p-8 prose prose-slate max-w-none prose-headings:text-slate-800 prose-p:text-slate-600 prose-li:text-slate-600 prose-strong:text-slate-900 prose-code:text-blue-600 prose-code:bg-blue-50 prose-code:px-1 prose-code:rounded prose-code:font-normal print:p-0 print:text-black">
        <ReactMarkdown
          remarkPlugins={[remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            h3: ({node, ...props}) => <h3 className="text-xl font-bold mt-8 mb-4 pb-2 border-b border-slate-100 text-blue-800 print:text-black print:border-black" {...props} />,
            strong: ({node, ...props}) => <strong className="font-bold text-slate-900 print:text-black" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-2 my-4" {...props} />,
            li: ({node, ...props}) => <li className="pl-1" {...props} />,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>

      <div className="bg-yellow-50 p-4 border-t border-yellow-100 text-center text-sm text-yellow-800 no-print">
        💡 Recuerda verificar siempre los cálculos y las unidades.
      </div>
    </div>
  );
};

export default SolutionOutput;