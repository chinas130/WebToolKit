import { useState } from 'react';
import './tools.css';


export default function UrlTool() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [output, setOutput] = useState('');
  const [component, setComponent] = useState<'full' | 'component'>('full');

  const processUrl = () => {
    try {
      if (mode === 'encode') {
        setOutput(component === 'full' 
          ? encodeURI(input)
          : encodeURIComponent(input)
        );
      } else {
        setOutput(component === 'full'
          ? decodeURI(input)
          : decodeURIComponent(input)
        );
      }
    } catch (e: any) {
      setOutput('Error: ' + e.message);
    }
  };

  return (
    <div className="tool-container">
      <h2>URL Encoder/Decoder</h2>
      <div className="input-container">
        <div className="input-group">
            <label>Input:</label>
            <textarea
              className="input-field"
              rows={8}
              placeholder={`Enter ${mode === 'encode' ? 'URL to encode' : 'encoded URL to decode'}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
        </div>
      </div>
      <div className="controls-group">
          <label>
            <input
              type="radio"
              checked={mode === 'encode'}
              onChange={() => setMode('encode')}
            /> Encode
          </label>
          <label>
            <input
              type="radio"
              checked={mode === 'decode'}
              onChange={() => setMode('decode')}
            /> Decode
          </label>
          <label>
            <input
              type="radio"
              checked={component === 'full'}
              onChange={() => setComponent('full')}
            /> Full URL
          </label>
          <label>
            <input
              type="radio"
              checked={component === 'component'}
              onChange={() => setComponent('component')}
            /> URL Component
          </label>
      <button onClick={processUrl}>{mode === 'encode' ? 'Encode' : 'Decode'}</button>
      </div>
      <div className="output-container">
        <h3>Output:</h3>
        <pre className="url-output">{output}</pre>
      </div>
    </div>
  );
}