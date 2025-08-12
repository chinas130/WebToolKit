import { useState, useEffect } from 'react';
import prettier from 'prettier/standalone';
import * as parserHtml from 'prettier/parser-html';
import './tools.css';
import './HtmlTool.css';

export default function HtmlTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [format, setFormat] = useState<'minify' | 'prettify'>('prettify');
  const [error, setError] = useState<string>('');

  const processHTML = async () => {
    if (!input) {
      setOutput('');
      setError('');
      return;
    }

    try {
      if (format === 'minify') {
        const minified = input
          .replace(/\n/g, '')
          .replace(/[\t ]+/g, ' ')
          .replace(/> </g, '><')
          .replace(/<!--.*?-->/g, '')
          .trim();
        
        setOutput(minified);
        setError('');
      } else {
        // Use prettier with HTML parser for formatting
        const formatted = await prettier.format(input, {
          parser: 'html',
          plugins: [parserHtml],
          printWidth: 80,
          tabWidth: 2,
          useTabs: false,
          htmlWhitespaceSensitivity: 'css',
          bracketSameLine: false,
        });

        setOutput(formatted);
        setError('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid HTML');
      setOutput('');
    }
  };

  useEffect(() => {
    processHTML();
  }, [input, format]);

  return (
    <div className="tool-container">
      <div className="tool-header">
        <h2>HTML {format === 'minify' ? 'Minifier' : 'Formatter'}</h2>
        <p>Clean up and format HTML code</p>
      </div>

      <div className="html-tool">
        <div className="controls">
          <div className="format-buttons">
            <button
              className={format === 'minify' ? 'active' : ''}
              onClick={() => setFormat('minify')}
            >
              Minify
            </button>
            <button
              className={format === 'prettify' ? 'active' : ''}
              onClick={() => setFormat('prettify')}
            >
              Prettify
            </button>
          </div>
        </div>

        <div className="input-output-grid">
          <div className="input-group">
            <label>Input HTML:</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your HTML here..."
              rows={15}
              spellCheck={false}
              className={error ? 'has-error' : ''}
            />
          </div>

          <div className="input-group">
            <label>Output:</label>
            {error ? (
              <div className="error-message">{error}</div>
            ) : (
              <textarea
                value={output}
                readOnly
                rows={15}
                spellCheck={false}
              />
            )}
            {!error && output && (
              <button 
                className="copy-button"
                onClick={() => navigator.clipboard.writeText(output)}
              >
                Copy to Clipboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}