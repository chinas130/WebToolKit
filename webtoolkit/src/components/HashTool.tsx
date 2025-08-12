import { useState } from 'react';
import CryptoJS from 'crypto-js';
import './tools.css';


export default function HashTool() {
  const [input, setInput] = useState('');
  const [algorithm, setAlgorithm] = useState<'md5' | 'sha1' | 'sha256' | 'sha512'>('md5');
  const [output, setOutput] = useState('');

  const algorithms = {
    md5: CryptoJS.MD5,
    sha1: CryptoJS.SHA1,
    sha256: CryptoJS.SHA256,
    sha512: CryptoJS.SHA512
  };

  const generateHash = () => {
    const hash = algorithms[algorithm](input).toString();
    setOutput(hash);
  };

  return (
    <div className="tool-container">
      <h2>Hash Generator</h2>
      
      <div className="algorithm-selector">
        {Object.keys(algorithms).map(algo => (
          <label key={algo}>
            <input
              type="radio"
              value={algo}
              checked={algorithm === algo}
              onChange={(e) => setAlgorithm(e.target.value as typeof algorithm)}
            />
            {algo.toUpperCase()}
          </label>
        ))}
      </div>

      <textarea
        className="input-field"
        rows={8}
        placeholder="Enter text to hash..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      
      <button onClick={generateHash}>Generate Hash</button>
      
      <div className="output-container">
        <h3>Output:</h3>
        <pre className="hash-output">{output}</pre>
      </div>
    </div>
  );
}