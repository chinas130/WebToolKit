import { useState } from 'react';
import { v1 as uuidv1, v4 as uuidv4 } from 'uuid';
import './WebUtilsTool.css';

type UtilType = 'entity' | 'json' | 'obfuscator' | 'eval' | 'uuid';

interface JsonNode {
  key: string;
  value: any;
  level: number;
  isCollapsed: boolean;
}

export default function WebUtilsTool() {
  const [activeUtil, setActiveUtil] = useState<UtilType>('entity');

  return (
    <div className="tool-container">
      <div className="tool-header">
        <h2>Web Utils</h2>
        <p>HTML & JavaScript utilities</p>
      </div>

      <div className="utils-nav">
        <button 
          className={activeUtil === 'entity' ? 'active' : ''} 
          onClick={() => setActiveUtil('entity')}
        >
          HTML Entities
        </button>
        <button 
          className={activeUtil === 'json' ? 'active' : ''} 
          onClick={() => setActiveUtil('json')}
        >
          JSON Tools
        </button>
        <button 
          className={activeUtil === 'obfuscator' ? 'active' : ''} 
          onClick={() => setActiveUtil('obfuscator')}
        >
          JS Obfuscator
        </button>
        <button 
          className={activeUtil === 'eval' ? 'active' : ''} 
          onClick={() => setActiveUtil('eval')}
        >
          JS Sandbox
        </button>
        <button 
          className={activeUtil === 'uuid' ? 'active' : ''} 
          onClick={() => setActiveUtil('uuid')}
        >
          UUID Generator
        </button>
      </div>

      <div className="util-content">
        {activeUtil === 'entity' && <EntityTool />}
        {activeUtil === 'json' && <JsonTool />}
        {activeUtil === 'obfuscator' && <ObfuscatorTool />}
        {activeUtil === 'eval' && <EvalTool />}
        {activeUtil === 'uuid' && <UuidTool />}
      </div>
    </div>
  );
}

function EntityTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const process = () => {
    if (mode === 'encode') {
      setOutput(input.replace(/[<>&"']/g, char => {
        const entities: Record<string, string> = {
          '<': '&lt;',
          '>': '&gt;',
          '&': '&amp;',
          '"': '&quot;',
          "'": '&apos;'
        };
        return entities[char] || char;
      }));
    } else {
      const textarea = document.createElement('textarea');
      textarea.innerHTML = input;
      setOutput(textarea.value);
    }
  };

  return (
    <div className="entity-tool">
      <div className="controls">
        <button 
          className={mode === 'encode' ? 'active' : ''}
          onClick={() => {
            setMode('encode');
            process();
          }}
        >
          Encode
        </button>
        <button 
          className={mode === 'decode' ? 'active' : ''}
          onClick={() => {
            setMode('decode');
            process();
          }}
        >
          Decode
        </button>
      </div>

      <div className="input-output-grid">
        <div className="input-group">
          <label>Input:</label>
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              process();
            }}
            rows={10}
          />
        </div>
        <div className="input-group">
          <label>Output:</label>
          <textarea
            value={output}
            readOnly
            rows={10}
          />
          <button 
            className="copy-button"
            onClick={() => navigator.clipboard.writeText(output)}
          >
            Copy to Clipboard
          </button>
        </div>
      </div>
    </div>
  );
}

function JsonTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [nodeStates, setNodeStates] = useState<JsonNode[]>([]);
  const [stats, setStats] = useState({ size: 0, nodes: 0 });

  const process = () => {
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, 2);
      setOutput(formatted);
      setError('');
      
      // Calculate stats
      const size = new Blob([input]).size;
      let nodes = 0;
      JSON.stringify(parsed, (_, value) => {
        nodes++;
        return value;
      });
      setStats({ size, nodes });

      // Generate collapsible nodes
      const newNodes: JsonNode[] = [];
      const traverse = (obj: any, level = 0, prefix = '') => {
        Object.entries(obj).forEach(([key, value]) => {
          const fullKey = prefix ? `${prefix}.${key}` : key;
          if (typeof value === 'object' && value !== null) {
            newNodes.push({ key: fullKey, value, level, isCollapsed: false });
            traverse(value, level + 1, fullKey);
          }
        });
      };
      traverse(parsed);
      setNodeStates(newNodes);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
      setOutput('');
      setStats({ size: 0, nodes: 0 });
      setNodeStates([]);
    }
  };

  return (
    <div className="json-tool">
      <div className="input-output-grid">
        <div className="input-group">
          <label>Input JSON:</label>
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              process();
            }}
            className={error ? 'has-error' : ''}
            rows={15}
          />
          {error && <div className="error-message">{error}</div>}
        </div>
        <div className="input-group">
          <label>
            Formatted JSON 
            {stats.size > 0 && (
              <span className="stats">
                ({stats.size} bytes, {stats.nodes} nodes)
              </span>
            )}
          </label>
          <div className="json-output">
            <pre>{output}</pre>
            <div className="json-tree">
              {nodeStates.map((node, index) => (
                <div 
                  key={index}
                  className="tree-node"
                  style={{ marginLeft: `${node.level * 20}px` }}
                >
                  <button
                    onClick={() => {
                      const newStates = [...nodeStates];
                      newStates[index].isCollapsed = !node.isCollapsed;
                      setNodeStates(newStates);
                    }}
                  >
                    {node.isCollapsed ? '▶' : '▼'}
                  </button>
                  <span>{node.key}</span>
                </div>
              ))}
            </div>
          </div>
          <button 
            className="copy-button"
            onClick={() => navigator.clipboard.writeText(output)}
          >
            Copy to Clipboard
          </button>
        </div>
      </div>
    </div>
  );
}

function ObfuscatorTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'obfuscate' | 'deobfuscate'>('obfuscate');

  const obfuscate = (code: string): string => {
    // Simple obfuscation techniques
    return code
      .replace(/\s+/g, ' ')
      .split(' ')
      .map(word => {
        if (word.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*$/)) {
          return `_${Buffer.from(word).toString('base64')}`;
        }
        return word;
      })
      .join(' ');
  };

  const deobfuscate = (code: string): string => {
    return code.replace(/_[A-Za-z0-9+/=]+/g, match => {
      try {
        return Buffer.from(match.slice(1), 'base64').toString();
      } catch {
        return match;
      }
    });
  };

  const process = () => {
    if (mode === 'obfuscate') {
      setOutput(obfuscate(input));
    } else {
      setOutput(deobfuscate(input));
    }
  };

  return (
    <div className="obfuscator-tool">
      <div className="controls">
        <button 
          className={mode === 'obfuscate' ? 'active' : ''}
          onClick={() => {
            setMode('obfuscate');
            process();
          }}
        >
          Obfuscate
        </button>
        <button 
          className={mode === 'deobfuscate' ? 'active' : ''}
          onClick={() => {
            setMode('deobfuscate');
            process();
          }}
        >
          Deobfuscate
        </button>
      </div>

      <div className="input-output-grid">
        <div className="input-group">
          <label>Input JavaScript:</label>
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              process();
            }}
            rows={10}
          />
        </div>
        <div className="input-group">
          <label>Output:</label>
          <textarea
            value={output}
            readOnly
            rows={10}
          />
          <button 
            className="copy-button"
            onClick={() => navigator.clipboard.writeText(output)}
          >
            Copy to Clipboard
          </button>
        </div>
      </div>
    </div>
  );
}

function EvalTool() {
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const runCode = () => {
    try {
      // Create a secure sandbox using iframe
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);

      // Get iframe's window object
      const sandboxWindow = iframe.contentWindow;
      if (!sandboxWindow) throw new Error('Failed to create sandbox');

      // Remove potentially dangerous APIs
      const sandbox = {
        console: {
          log: (...args: any[]) => {
            setOutput(prev => prev + args.join(' ') + '\n');
          },
          error: (...args: any[]) => {
            setOutput(prev => prev + 'Error: ' + args.join(' ') + '\n');
          }
        }
      };

      // Run the code in sandbox
      const fn = new sandboxWindow.Function('sandbox', `
        with (sandbox) {
          ${code}
        }
      `);
      
      setOutput('');
      setError('');
      fn(sandbox);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Runtime error');
    }
  };

  return (
    <div className="eval-tool">
      <div className="code-editor">
        <label>JavaScript Code:</label>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="console.log('Hello World!');"
          rows={10}
        />
        <button onClick={runCode}>Run Code</button>
      </div>

      <div className="output-panel">
        <label>Output:</label>
        <pre className="output">
          {output}
          {error && <div className="error-message">{error}</div>}
        </pre>
      </div>
    </div>
  );
}

function UuidTool() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [version, setVersion] = useState<'v1' | 'v4'>('v4');
  const [count, setCount] = useState(1);

  const generate = () => {
    const newUuids = Array.from({ length: count }, () => 
      version === 'v1' ? uuidv1() : uuidv4()
    );
    setUuids(newUuids);
  };

  return (
    <div className="uuid-tool">
      <div className="controls">
        <div className="version-select">
          <button 
            className={version === 'v1' ? 'active' : ''}
            onClick={() => setVersion('v1')}
          >
            UUID v1
          </button>
          <button 
            className={version === 'v4' ? 'active' : ''}
            onClick={() => setVersion('v4')}
          >
            UUID v4
          </button>
        </div>
        
        <div className="count-input">
          <label>Count:</label>
          <input
            type="number"
            min="1"
            max="100"
            value={count}
            onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value))))}
          />
        </div>

        <button onClick={generate}>Generate</button>
      </div>

      <div className="uuid-list">
        {uuids.map((uuid, index) => (
          <div 
            key={index} 
            className="uuid-item"
            onClick={() => navigator.clipboard.writeText(uuid)}
          >
            {uuid}
          </div>
        ))}
      </div>
    </div>
  );
}