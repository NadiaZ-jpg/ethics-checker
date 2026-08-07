import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { Document, Packer, Paragraph, TextRun } from 'docx';

const GoogleDocsExport = ({ htmlContent, fileName, rawText, results }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(null);
  const [exportError, setExportError] = useState(null);

  const fallbackToWord = async () => {
    try {
      setExportError('Autentificarea Google a eșuat (permisiuni lipsă). Generăm alternativa: descărcare format Word (.docx)!');
      
      let docxText = rawText || '';
      if (results && results.highlights) {
        results.highlights.forEach(h => {
          if (h.replacement) {
            const escapedText = h.text.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            const regex = new RegExp(escapedText, 'gi');
            docxText = docxText.replace(regex, h.replacement);
          }
        });
      }

      const paragraphs = docxText.split('\n').map(line => {
        return new Paragraph({
          children: [new TextRun(line)]
        });
      });

      const doc = new Document({
        sections: [{
          properties: {},
          children: paragraphs
        }]
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `document_revizuit_${fileName || 'raport'}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setTimeout(() => {
        setExportSuccess('Fișierul Word a fost descărcat ca rezervă. Îl puteți deschide sau încărca manual în Google Drive.');
      }, 500);
    } catch (err) {
      console.error(err);
      setExportError('Eroare la generarea fișierului Word: ' + err.message);
    }
  };

  const exportToGoogleDrive = async (accessToken) => {
    setIsExporting(true);
    setExportError(null);
    setExportSuccess(null);

    try {
      const metadata = {
        name: `Raport_Integritate_${fileName || 'Document'}`,
        mimeType: 'application/vnd.google-apps.document', // Tells Google Drive to convert HTML to Docs
      };

      const boundary = '-------314159265358979323846';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const multipartRequestBody =
        delimiter +
        'Content-Type: application/json\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: text/html\r\n\r\n' +
        htmlContent +
        closeDelimiter;

      const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartRequestBody,
      });

      if (!response.ok) {
        throw new Error('Eroare la încărcarea documentului în Google Drive.');
      }

      const fileData = await response.json();
      setExportSuccess(`https://docs.google.com/document/d/${fileData.id}/edit`);
    } catch (err) {
      console.error(err);
      await fallbackToWord();
    } finally {
      setIsExporting(false);
    }
  };

  const loginAndExport = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      exportToGoogleDrive(tokenResponse.access_token);
    },
    onError: () => {
      fallbackToWord();
    },
    scope: 'https://www.googleapis.com/auth/drive.file',
  });

  return (
    <div style={{ marginTop: '1rem' }}>
      <button 
        className="btn-secondary" 
        onClick={() => loginAndExport()}
        disabled={isExporting}
        style={{ 
          width: '100%', 
          padding: '1rem', 
          fontSize: '1.1rem', 
          background: 'var(--surface-color)', 
          border: '1px solid var(--surface-border)', 
          color: 'var(--text-primary)', 
          cursor: isExporting ? 'not-allowed' : 'pointer',
          borderRadius: '8px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        {isExporting ? (
          <><div className="loader" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div> Exportare...</>
        ) : (
          '📄 Salvează direct în Google Docs'
        )}
      </button>

      {exportError && (
        <p style={{ color: 'var(--danger-color)', fontSize: '0.9rem', marginTop: '0.5rem', textAlign: 'center' }}>
          {exportError}
        </p>
      )}

      {exportSuccess && (
        <div style={{ marginTop: '0.5rem', textAlign: 'center', background: 'rgba(16,185,129,0.1)', padding: '0.5rem', borderRadius: '4px' }}>
          <p style={{ color: 'var(--success-color)', fontSize: '0.9rem', margin: '0 0 0.5rem 0' }}>Export finalizat!</p>
          {exportSuccess.includes('http') ? (
            <a href={exportSuccess} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'underline', fontSize: '0.9rem' }}>
              Deschideți Google Docs aici
            </a>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>{exportSuccess}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default GoogleDocsExport;
