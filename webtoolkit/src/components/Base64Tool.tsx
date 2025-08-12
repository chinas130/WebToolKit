import { useState } from 'react';
import './tools.css';


export default function Base64Tool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const convert = () => {
    try {
      if (mode === 'encode') {
        setOutput(btoa(input));
      } else {
        setOutput(atob(input));
      }
    } catch (e: any) {
      setOutput('Error: ' + e.message);
    }
  };

  return (
    <div className="tool-container">
      <div className="tool-header">
        <h2>Base64 Encoder/Decoder</h2>
        <p>Convert text to and from Base64 encoding</p>
      </div>

      <div className="input-container">
        <div className="input-group">
          <label>Input:</label>
          <textarea
            className="input-field textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === 'encode' ? "Enter text to encode" : "Enter base64 to decode"}
          />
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
          <button onClick={convert}>Convert</button>
        </div>
      </div>

      <div className="output-container">
        <div className="input-group">
          <label>Output:</label>
          <pre className="input-field">{output}</pre>
        </div>
      </div>
    </div>
  );
}