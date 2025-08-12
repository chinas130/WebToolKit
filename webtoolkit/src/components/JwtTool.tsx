import { useState } from 'react';
import './tools.css';


export default function JwtTool() {
  const [input, setInput] = useState('');
  const [decoded, setDecoded] = useState<{
    header: string;
    payload: string;
    signature: string;
  }>({ header: '', payload: '', signature: '' });

  const decodeJwt = () => {
    try {
      const [header, payload, signature] = input.split('.');
      
      setDecoded({
        header: JSON.stringify(JSON.parse(atob(header)), null, 2),
        payload: JSON.stringify(JSON.parse(atob(payload)), null, 2),
        signature
      });
    } catch (e: any) {
      setDecoded({
        header: 'Error parsing header',
        payload: 'Error parsing payload',
        signature: 'Invalid JWT'
      });
    }
  };

  return (
    <div className='tool-container'>
      <div className="tool-header">
        <h2>JWT Decoder</h2>
        <p>Decode your JWT tokens</p>
      </div>
      
      <div className='input-container'>
        <div className='input-group'>
            <label>JWT Token:</label>
            <textarea
              className="input-field textarea"
              placeholder="Paste your JWT token here"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
        </div>
      
      <div className='controls-group'>
        <button onClick={decodeJwt}>Decode</button>
      </div>
    </div>

    <div className='output-container'>
      <h3>Header</h3>
      <pre>{decoded.header}</pre>
      
      <h3>Payload</h3>
      <pre>{decoded.payload}</pre>
      
      <h3>Signature</h3>
      <pre style={{ wordBreak: 'break-all' }}>{decoded.signature}</pre>
    </div>
    </div>
  );
}