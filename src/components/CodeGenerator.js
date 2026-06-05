import React from 'react';
import './CodeGenerator.css';

const CodeGenerator = ({ code }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esp32_sketch.ino';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="code-generator" style={{ background: '#ffffff', color: '#000000', fontFamily: 'Arial, sans-serif' }}>
      <div className="code-header" style={{ background: '#ffffff', color: '#000000', fontFamily: 'Arial, sans-serif' }}>
        <h3 style={{ color: '#000000', fontFamily: 'Arial, sans-serif', margin: 0 }}>Generated Arduino Code</h3>
        <div className="code-actions" style={{ color: '#000000', fontFamily: 'Arial, sans-serif' }}>
          <button onClick={copyToClipboard} className="code-button" style={{ color: '#000000', fontFamily: 'Arial, sans-serif', background: '#f5f5f5', border: '1px solid #ddd', padding: '8px 16px' }}>
            Copy
          </button>
          <button onClick={downloadCode} className="code-button" style={{ color: '#000000', fontFamily: 'Arial, sans-serif', background: '#f5f5f5', border: '1px solid #ddd', padding: '8px 16px' }}>
            Download
          </button>
        </div>
      </div>
      <div className="code-editor" style={{ background: '#2d2d2d', padding: '20px', borderRadius: '8px' }}>
        <pre style={{ color: '#ffffff', fontFamily: 'Courier New, monospace', fontSize: '14px', margin: 0, whiteSpace: 'pre-wrap' }}>{code}</pre>
      </div>
    </div>
  );
};

export default CodeGenerator;
