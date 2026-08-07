import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertTriangle, XCircle, FileText, X, ChevronDown, FileDown } from 'lucide-react';
import { parseFile } from './utils/fileParser';
import { analyzeText } from './utils/analysisEngine';
import { romanianUniversities } from './utils/universities';
import GoogleDocsExport from './components/GoogleDocsExport';
import SearchableDropdown from './components/SearchableDropdown';
import html2pdf from 'html2pdf.js';
import './index.css';

function App() {
  const [context, setContext] = useState('academic'); // 'academic' or 'creative'
  const [university, setUniversity] = useState('Standard Național (CNATDCU) - Implicit');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [expandedCardId, setExpandedCardId] = useState(null);
  const fileInputRef = useRef(null);

  const toggleCard = (id) => {
    setExpandedCardId(prev => prev === id ? null : id);
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    setResults(null); // Reset results on change
    setExpandedCardId(null);
    setError('');
  };

  const generateHtml = () => {
    if (!results) return '';

    let htmlContent = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (results.highlights) {
      results.highlights.forEach((h) => {
         const escapedText = h.text.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&').replace(/</g, '&lt;').replace(/>/g, '&gt;');
         const regex = new RegExp(`(${escapedText})(?![^<]*>)`, 'gi');
         const color = h.status === 'danger' ? 'rgba(239,68,68,0.3)' : (h.status === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)');
         const border = h.status === 'danger' ? '#ef4444' : (h.status === 'success' ? '#10b981' : '#f59e0b');
         
         const tooltipHtml = h.title && h.rule ? `<span class="tooltiptext"><b>${h.title}</b><br/><span style="color:#cbd5e1; font-size:0.8rem; margin-top:4px; display:block;">Conform: ${h.rule}</span>${h.solution ? `<span style="color:#e2e8f0; font-size:0.85rem; margin-top:8px; display:block; border-top:1px solid #334155; padding-top:6px;"><b>Remediere:</b> ${h.solution}</span>` : ''}</span>` : '';
         htmlContent = htmlContent.replace(regex, `<mark class="highlight" style="background: ${color}; border-bottom: 2px solid ${border}; color: #222; padding: 0 2px; border-radius: 2px;">$1${tooltipHtml}</mark>`);
      });
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Raport Analiza Etica - ${context}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 900px; margin: 40px auto; padding: 20px; background: #f8fafc; }
          h1 { color: #1e293b; border-bottom: 2px solid #cbd5e1; padding-bottom: 10px; margin-bottom: 30px; }
          .legend { background: #fff; padding: 20px; border-radius: 8px; margin-bottom: 30px; border: 1px solid #e2e8f0; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
          .legend h3 { margin-top: 0; color: #475569; }
          .document { white-space: pre-wrap; background: #fff; padding: 40px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border-radius: 8px; font-size: 1.1rem; }
          
          /* Tooltip styles */
          .highlight { position: relative; cursor: help; }
          .highlight .tooltiptext {
            visibility: hidden;
            width: 280px;
            background-color: #1e293b;
            color: #f8fafc;
            text-align: left;
            border-radius: 6px;
            padding: 12px;
            position: absolute;
            z-index: 10;
            bottom: 130%;
            left: 50%;
            margin-left: -140px;
            opacity: 0;
            transition: opacity 0.2s;
            font-size: 0.9rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-weight: normal;
            line-height: 1.4;
          }
          .highlight .tooltiptext::after {
            content: "";
            position: absolute;
            top: 100%;
            left: 50%;
            margin-left: -6px;
            border-width: 6px;
            border-style: solid;
            border-color: #1e293b transparent transparent transparent;
          }
          .highlight:hover .tooltiptext {
            visibility: visible;
            opacity: 1;
          }
        </style>
      </head>
      <body>
        <h1>Raport de Integritate - Mediul ${context === 'academic' ? 'Academic' : 'de Creație'}</h1>
        <div class="legend">
          <h3>Legendă Culori</h3>
          <p><mark style="background: rgba(239,68,68,0.3); border-bottom: 2px solid #ef4444; padding: 0 4px;">Roșu (Critic / Danger)</mark> - Plagiat direct, copy-paste nedeclarat, agregare neetică sau surse invalide.</p>
          <p><mark style="background: rgba(245,158,11,0.3); border-bottom: 2px solid #f59e0b; padding: 0 4px;">Galben (Atenționare / Warning)</mark> - Limbaj subiectiv, riscuri de halucinații, ton neacademic sau lipsă de voce originală.</p>
          <p><mark style="background: rgba(16,185,129,0.3); border-bottom: 2px solid #10b981; padding: 0 4px;">Verde (Validat / Success)</mark> - Bune practici respectate (ex: declarații IA corecte).</p>
        </div>
        <h2>Conținutul Analizat:</h2>
        <div class="document">${htmlContent}</div>
      </body>
      </html>
    `;
  };

  const generateRevisedHtml = () => {
    if (!results) return '';
    let htmlContent = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (results.highlights) {
      results.highlights.forEach((h) => {
         if (!h.replacement) return;
         const escapedText = h.text.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&').replace(/</g, '&lt;').replace(/>/g, '&gt;');
         const regex = new RegExp(`(${escapedText})(?![^<]*>)`, 'gi');
         htmlContent = htmlContent.replace(regex, `<strong style="color: #10b981;">${h.replacement}</strong>`);
      });
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Document Revizuit</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 900px; margin: 40px auto; padding: 20px; background: #fff; }
          h1 { color: #1e293b; border-bottom: 2px solid #cbd5e1; padding-bottom: 10px; margin-bottom: 30px; }
          .document { white-space: pre-wrap; font-size: 1.1rem; }
        </style>
      </head>
      <body>
        <h1>Document Revizuit - Integritate Validată</h1>
        <div class="document">${htmlContent}</div>
      </body>
      </html>
    `;
  };

  const handleDownload = () => {
    if (!results) return;
    const fullHtml = generateRevisedHtml();

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `document_revizuit_${fileName || 'raport'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    if (!results) return;
    const fullHtml = generateRevisedHtml();
    
    const opt = {
      margin:       10,
      filename:     `document_revizuit_${fileName || 'raport'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(fullHtml).save();
  };

  const renderLegend = () => {
    return (
      <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px solid var(--surface-border)', minHeight: '300px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <h3 style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.5rem', margin: 0 }}>Legendă Marcaje</h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: 'rgba(239,68,68,0.3)', border: '2px solid #ef4444' }}></div>
          <div>
            <strong style={{ color: 'var(--danger-color)' }}>Roșu (Critic)</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Probleme grave, plagiat copy-paste, lipsă surse, agregare neetică.</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: 'rgba(245,158,11,0.3)', border: '2px solid #f59e0b' }}></div>
          <div>
            <strong style={{ color: 'var(--warning-color)' }}>Galben (Atenționare)</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Limbaj subiectiv, riscuri de halucinații, ton neacademic.</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: 'rgba(16,185,129,0.3)', border: '2px solid #10b981' }}></div>
          <div>
            <strong style={{ color: 'var(--success-color)' }}>Verde (Validat)</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Bune practici detectate și respectate (ex. declarații IA).</p>
          </div>
        </div>

        <div style={{ marginTop: 'auto', textAlign: 'center', paddingTop: '1.5rem' }}>
          <button 
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', textDecoration: 'underline', marginTop: '1rem', cursor: 'pointer' }}
            onClick={() => setResults(null)}
          >
            ← Înapoi la încărcare document
          </button>
        </div>
      </div>
    );
  };

  const renderHighlightedText = () => {
    if (!results || !text) return null;
    
    let htmlContent = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (results.highlights && results.highlights.length > 0) {
      results.highlights.forEach((h) => {
         const escapedText = h.text.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&').replace(/</g, '&lt;').replace(/>/g, '&gt;');
         const regex = new RegExp(`(${escapedText})(?![^<]*>)`, 'gi');
         const color = h.status === 'danger' ? 'rgba(239,68,68,0.4)' : (h.status === 'success' ? 'rgba(16,185,129,0.4)' : 'rgba(245,158,11,0.4)');
         const border = h.status === 'danger' ? '#ef4444' : (h.status === 'success' ? '#10b981' : '#f59e0b');
         
         const tooltipHtml = h.title && h.rule ? `<span class="tooltiptext"><b>${h.title}</b><br/><span style="color:#cbd5e1; font-size:0.8rem; margin-top:4px; display:block;">Conform: ${h.rule}</span>${h.solution ? `<span style="color:#e2e8f0; font-size:0.85rem; margin-top:8px; display:block; border-top:1px solid #334155; padding-top:6px;"><b>Remediere:</b> ${h.solution}</span>` : ''}</span>` : '';
         htmlContent = htmlContent.replace(regex, `<mark class="highlight" style="background: ${color}; border-bottom: 2px solid ${border}; color: var(--text-primary); padding: 0 4px; border-radius: 4px; font-weight: 500;">$1${tooltipHtml}</mark>`);
      });
    }

    return (
      <div 
        className="document-preview animate-fade-in"
        style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--surface-border)', marginTop: '1.5rem', fontSize: '1.05rem', lineHeight: '1.7', color: 'var(--text-primary)' }}
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    );
  };

  const renderRevisedText = () => {
    if (!results || !text) return null;
    let htmlContent = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (results.highlights && results.highlights.length > 0) {
      results.highlights.forEach((h) => {
         if (!h.replacement) return;
         const escapedText = h.text.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&').replace(/</g, '&lt;').replace(/>/g, '&gt;');
         const regex = new RegExp(`(${escapedText})(?![^<]*>)`, 'gi');
         htmlContent = htmlContent.replace(regex, `<del style="color: var(--danger-color); text-decoration: line-through; margin-right: 6px; opacity: 0.7;">$1</del><span style="color: #10b981; font-weight: 600; background: rgba(16,185,129,0.15); padding: 2px 6px; border-radius: 4px;">${h.replacement}</span>`);
      });
    }

    return (
      <div 
        className="document-preview animate-fade-in"
        style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--surface-border)', fontSize: '1.05rem', lineHeight: '1.7', color: 'var(--text-primary)' }}
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    );
  };

  const processFile = async (file) => {
    if (!file) return;
    
    setFileName(file.name);
    setError('');
    setText('Extragere text din document...');
    
    try {
      const extractedText = await parseFile(file);
      setText(extractedText);
    } catch (err) {
      setError(err.message);
      setText('');
      setFileName('');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    processFile(file);
    // Reset file input so same file can be selected again
    e.target.value = null;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setFileName('');
    setText('');
    setResults(null);
  };

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError("Vă rugăm să introduceți text sau să încărcați un document.");
      return;
    }
    
    setIsAnalyzing(true);
    setResults(null);
    setExpandedCardId(null);
    setError('');

    try {
      const report = await analyzeText(text, context, university);
      setResults(report);
    } catch (err) {
      setError("Eroare la analiza textului.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'danger': return <XCircle className="icon" size={24} />;
      case 'warning': return <AlertTriangle className="icon" size={24} />;
      case 'success': return <CheckCircle className="icon" size={24} />;
      default: return null;
    }
  };

  return (
    <div 
      className="container"
      onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
    >
      {isDragging && (
        <div 
          style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(99, 102, 241, 0.15)', backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999, border: '4px dashed var(--primary-color)'
          }}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <div style={{ pointerEvents: 'none', background: 'var(--surface-color)', padding: '2rem 4rem', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', textAlign: 'center' }}>
            <UploadCloud size={64} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
            <h2 style={{ margin: 0, fontSize: '2rem', color: '#fff' }}>Eliberați fișierul aici</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>pentru a începe analiza</p>
          </div>
        </div>
      )}

      <div className="animate-fade-in">
        <h1>Ethics & Plagiarism Checker</h1>
        <p className="subtitle">Validare de integritate adaptată noului ecosistem media și IA</p>
      </div>

      <div className="context-selector animate-fade-in">
        <button 
          className={`context-btn ${context === 'academic' ? 'active' : ''}`}
          onClick={() => { setContext('academic'); setResults(null); }}
        >
          🎓 Mediul Academic
        </button>
        <button 
          className={`context-btn ${context === 'creative' ? 'active' : ''}`}
          onClick={() => { setContext('creative'); setResults(null); }}
        >
          💡 Mediul de Creație
        </button>
      </div>

      {context === 'academic' && (
        <div className="animate-fade-in" style={{ textAlign: 'center', marginBottom: '2rem', zIndex: 50, position: 'relative' }}>
          <label style={{ color: 'var(--text-secondary)', marginRight: '10px', fontSize: '1.1rem', display: 'block', marginBottom: '10px' }}>Ghidul Universității:</label>
          <SearchableDropdown 
            options={romanianUniversities}
            value={university}
            onChange={(val) => { setUniversity(val); setResults(null); }}
            placeholder="Alegeți universitatea..."
          />
        </div>
      )}

      <div className={results && !isAnalyzing ? "results-grid" : "main-grid"}>
        {/* Input Column / Original Doc */}
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
          <h2>1. Introducere Document</h2>
          
          <div 
            className={`drop-zone ${fileName ? 'has-file' : ''}`} 
            onClick={triggerFileInput}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf,.docx,.txt" 
              onChange={handleFileUpload}
            />
            <UploadCloud className="icon" />
            <h3>Încărcați un document</h3>
            <p style={{color: 'var(--text-muted)'}}>Suportă PDF, Word (.docx) și TXT</p>
          </div>

          {fileName && (
            <div className="file-info">
              <FileText size={18} />
              <span style={{flex: 1}}>{fileName}</span>
              <button className="clear-btn" onClick={clearFile}><X size={18} /></button>
            </div>
          )}

          <div style={{ margin: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>SAU PASTE TEXT</div>

          {results && !isAnalyzing ? (
            <div className="animate-fade-in">
              {renderLegend()}
              {renderHighlightedText()}
            </div>
          ) : (
            <textarea 
              placeholder="Lipiți textul lucrării aici..."
              value={text}
              onChange={handleTextChange}
            />
          )}

          {error && (
            <div style={{ color: 'var(--danger-color)', marginTop: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
              {error}
            </div>
          )}

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <button 
              className="btn-primary" 
              onClick={handleAnalyze} 
              disabled={isAnalyzing || !text.trim()}
              style={{ width: '100%', padding: '1rem', fontSize: '1.2rem' }}
            >
              {isAnalyzing ? (
                <><div className="loader"></div> Se analizează...</>
              ) : (
                '🔍 Analizează Textul'
              )}
            </button>
          </div>
        </div>

        {/* Results Column */}
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
          <h2>2. Raport de Analiză</h2>
          
          {!results && !isAnalyzing && (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '4rem' }}>
              <FileText size={48} style={{ opacity: 0.2, margin: '0 auto 1rem auto' }} />
              <p>Încărcați un fișier și apăsați "Analizează Textul" pentru a genera raportul.</p>
            </div>
          )}

          {isAnalyzing && (
            <div style={{ textAlign: 'center', marginTop: '4rem' }}>
              <div className="loader" style={{ width: '48px', height: '48px', margin: '0 auto 1rem auto', borderWidth: '4px' }}></div>
              <p style={{ color: 'var(--primary-color)' }}>Se rulează modelele de verificare...</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                Verificare context: {context === 'academic' ? 'Standarde Academice rigide' : 'Originalitate și Agregare Neetică'}
              </p>
            </div>
          )}

          {results && (
            <div className="animate-fade-in">
              <div className="score-circle">
                <div className="score-value">{results.score}</div>
                <div className="score-label">Scor Siguranță</div>
              </div>

              <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--surface-border)', paddingBottom: '0.5rem' }}>
                Reguli: {context === 'academic' ? 'Mediul Academic' : 'Mediul de Creație'}
              </h3>

              <div className="report-grid">
                {results.results.map((item) => {
                  const isExpanded = expandedCardId === item.id;
                  return (
                    <div 
                      key={item.id} 
                      className={`report-card ${item.status} ${isExpanded ? 'expanded' : ''}`}
                      onClick={() => toggleCard(item.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="report-header">
                        {getStatusIcon(item.status)}
                        <span className="report-title" style={{ flex: 1 }}>{item.title}</span>
                        <div style={{
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.3s ease'
                        }}>
                          <ChevronDown size={20} color="var(--text-secondary)" />
                        </div>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
                        {item.description}
                      </p>
                      
                      {isExpanded && item.solution && (
                        <div className="solution-box animate-fade-in" style={{
                          marginTop: '1rem',
                          padding: '1rem',
                          background: 'rgba(255,255,255,0.05)',
                          borderRadius: '8px',
                          borderLeft: '2px solid var(--primary-color)'
                        }}>
                          <strong style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--primary-color)' }}>Soluție recomandată:</strong>
                          <div 
                            style={{ fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: '1.6' }}
                            dangerouslySetInnerHTML={{ __html: item.solution }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Revised Column */}
        {results && !isAnalyzing && (
          <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
            <h2>3. Document Revizuit</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Sugestiile de corectare sunt aplicate cu verde.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              <button 
                className="btn-primary" 
                onClick={handleDownload}
                style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', background: 'var(--success-color)' }}
              >
                📥 Descarcă Documentul Revizuit (.html)
              </button>
              
              <button 
                className="btn-primary" 
                onClick={handleDownloadPDF}
                style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', background: '#ef4444' }}
              >
                📄 Descarcă Documentul Revizuit (.pdf)
              </button>
              
              <div>
                <GoogleDocsExport htmlContent={generateRevisedHtml()} fileName={fileName} rawText={text} results={results} />
              </div>
            </div>

            {renderRevisedText()}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
