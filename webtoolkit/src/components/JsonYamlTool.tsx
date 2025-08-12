import { useState } from 'react';
import * as yaml from 'js-yaml';
import './tools.css';


export default function JsonYamlTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const convert = () => {
    try {
      if (input.trim().startsWith('{')) {
        const obj = JSON.parse(input);
        setOutput(yaml.dump(obj));
      } else {
        const obj = yaml.load(input);
        setOutput(JSON.stringify(obj, null, 2));
      }
    } catch (e: any) {
      setOutput('Error: ' + e.message);
    }
  };

  return (
    <div className="tool-container">
      <div className="tool-header">
        <h2>JSON ↔ YAML Converter</h2>
        <p>Convert between JSON and YAML formats</p>
      </div>
      <div className='input-container'>
        <div className='input-group'>
          <label>Input:</label>
          <textarea
            className="input-field"
            rows={10}
            placeholder="Enter JSON or YAML here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            />
        </div>
        <div className='controls-group'>
          <button onClick={convert}>Convert</button>
        </div>
        <div className='output-container'>
          <div className='input-group'>
            <label>Output:</label>
            <pre className="input-field">{output}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
