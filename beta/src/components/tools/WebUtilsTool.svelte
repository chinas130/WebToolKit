<script>
  import { v1 as uuidv1, v4 as uuidv4 } from 'uuid';

  let activeUtil = 'entity';

  let entityInput = '';
  let entityOutput = '';
  let entityMode = 'encode';

  const processEntities = () => {
    if (entityMode === 'encode') {
      entityOutput = entityInput.replace(/[<>&"']/g, (char) => {
        const entities = {
          '<': '&lt;',
          '>': '&gt;',
          '&': '&amp;',
          '"': '&quot;',
          "'": '&apos;'
        };
        return entities[char] || char;
      });
    } else {
      const textarea = document.createElement('textarea');
      textarea.innerHTML = entityInput;
      entityOutput = textarea.value;
    }
  };

  let jsonInput = '';
  let jsonOutput = '';
  let jsonError = '';
  let nodeStates = [];
  let stats = { size: 0, nodes: 0 };

  const processJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      jsonOutput = JSON.stringify(parsed, null, 2);
      jsonError = '';

      const size = new Blob([jsonInput]).size;
      let nodes = 0;
      JSON.stringify(parsed, (_key, value) => {
        nodes += 1;
        return value;
      });
      stats = { size, nodes };

      const newNodes = [];
      const traverse = (obj, level = 0, prefix = '') => {
        Object.entries(obj).forEach(([key, value]) => {
          const fullKey = prefix ? `${prefix}.${key}` : key;
          if (typeof value === 'object' && value !== null) {
            newNodes.push({ key: fullKey, value, level, isCollapsed: false });
            traverse(value, level + 1, fullKey);
          }
        });
      };

      traverse(parsed);
      nodeStates = newNodes;
    } catch (err) {
      jsonError = err instanceof Error ? err.message : 'Invalid JSON';
      jsonOutput = '';
      stats = { size: 0, nodes: 0 };
      nodeStates = [];
    }
  };

  let obfuscatorInput = '';
  let obfuscatorOutput = '';
  let obfuscatorMode = 'obfuscate';
  let obfuscationMap = '';
  let isMapInvalid = false;
  let obfuscationStyle = 'short';
  let obfuscationMinify = false;

  const reservedWords = new Set([
    'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
    'delete', 'do', 'else', 'export', 'extends', 'finally', 'for', 'function', 'if', 'import',
    'in', 'instanceof', 'let', 'new', 'return', 'super', 'switch', 'this', 'throw', 'try',
    'typeof', 'var', 'void', 'while', 'with', 'yield', 'async', 'of', 'get', 'set'
  ]);

  const reservedGlobals = new Set([
    'window', 'document', 'navigator', 'console', 'location', 'history', 'Math', 'JSON',
    'Object', 'Array', 'String', 'Number', 'Boolean', 'Date', 'RegExp', 'Error', 'Promise',
    'Set', 'Map', 'WeakMap', 'WeakSet', 'Symbol', 'BigInt', 'Intl', 'parseInt', 'parseFloat',
    'isNaN', 'isFinite', 'encodeURI', 'decodeURI', 'encodeURIComponent', 'decodeURIComponent',
    'atob', 'btoa', 'require', 'module', 'exports', 'process', 'globalThis', 'setTimeout',
    'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame'
  ]);

  const isIdentifierStart = (char) => /[A-Za-z_$]/.test(char);
  const isIdentifierChar = (char) => /[A-Za-z0-9_$]/.test(char);

  const transformIdentifiers = (code, map, reverse = false, style = 'short') => {
    let output = '';
    let i = 0;
    let allowRegex = true;
    const allowRegexAfter = new Set([
      'return', 'throw', 'case', 'else', 'do', 'typeof', 'delete', 'void', 'instanceof', 'in', 'of'
    ]);
    const getPrevNonWs = (index) => {
      let k = index - 1;
      while (k >= 0 && /\s/.test(code[k])) k -= 1;
      return k >= 0 ? code[k] : '';
    };
    const getNextNonWs = (index) => {
      let k = index;
      while (k < code.length && /\s/.test(code[k])) k += 1;
      return k < code.length ? code[k] : '';
    };

    const usedValues = new Set(Object.values(map));
    const generateHexName = () => {
      let candidate = '';
      do {
        const hex = Math.floor(Math.random() * 0xffffff)
          .toString(16)
          .padStart(6, '0');
        candidate = `_0x${hex}`;
      } while (usedValues.has(candidate));
      usedValues.add(candidate);
      return candidate;
    };

    const nextReplacement = (value) => {
      if (reverse) {
        return map[value] || value;
      }
      if (reservedWords.has(value) || reservedGlobals.has(value)) return value;
      if (!map[value]) {
        const index = Object.keys(map).length + 1;
        if (style === 'hex') {
          map[value] = generateHexName();
        } else {
          map[value] = `_v${index}`;
        }
      }
      return map[value];
    };

    const skipString = (quote) => {
      output += quote;
      i += 1;
      while (i < code.length) {
        const char = code[i];
        output += char;
        if (char === '\\') {
          i += 2;
          if (i <= code.length) {
            output += code[i - 1] || '';
          }
          continue;
        }
        if (char === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      allowRegex = false;
    };

    const skipTemplate = () => {
      output += '`';
      i += 1;
      while (i < code.length) {
        const char = code[i];
        output += char;
        if (char === '\\') {
          i += 2;
          if (i <= code.length) {
            output += code[i - 1] || '';
          }
          continue;
        }
        if (char === '`') {
          i += 1;
          break;
        }
        i += 1;
      }
      allowRegex = false;
    };

    const skipRegex = () => {
      output += '/';
      i += 1;
      let inClass = false;
      while (i < code.length) {
        const char = code[i];
        output += char;
        if (char === '\\') {
          i += 2;
          if (i <= code.length) {
            output += code[i - 1] || '';
          }
          continue;
        }
        if (char === '[') {
          inClass = true;
          i += 1;
          continue;
        }
        if (char === ']' && inClass) {
          inClass = false;
          i += 1;
          continue;
        }
        if (char === '/' && !inClass) {
          i += 1;
          break;
        }
        i += 1;
      }
      while (i < code.length && /[a-z]/i.test(code[i])) {
        output += code[i];
        i += 1;
      }
      allowRegex = false;
    };

    while (i < code.length) {
      const char = code[i];
      const next = code[i + 1];

      if (char === '/' && next === '/') {
        const end = code.indexOf('\n', i);
        const sliceEnd = end === -1 ? code.length : end;
        output += code.slice(i, sliceEnd);
        i = sliceEnd;
        continue;
      }
      if (char === '/' && next === '*') {
        const end = code.indexOf('*/', i + 2);
        const sliceEnd = end === -1 ? code.length : end + 2;
        output += code.slice(i, sliceEnd);
        i = sliceEnd;
        continue;
      }
      if (char === '/' && next !== '/' && next !== '*') {
        if (allowRegex) {
          skipRegex();
          continue;
        }
        output += char;
        i += 1;
        allowRegex = true;
        continue;
      }
      if (char === '"' || char === "'") {
        skipString(char);
        continue;
      }
      if (char === '`') {
        skipTemplate();
        continue;
      }

      if (/[0-9]/.test(char)) {
        let j = i + 1;
        while (j < code.length && /[0-9._xXa-fA-F]/.test(code[j])) j += 1;
        output += code.slice(i, j);
        i = j;
        allowRegex = false;
        continue;
      }

      if (isIdentifierStart(char)) {
        let j = i + 1;
        while (j < code.length && isIdentifierChar(code[j])) j += 1;
        const identifier = code.slice(i, j);
        const prevChar = getPrevNonWs(i);
        const nextChar = getNextNonWs(j);
        const isSpread = code[i - 1] === '.' && code[i - 2] === '.' && code[i - 3] === '.';
        const isPropertyAccess = (prevChar === '.' || prevChar === '#') && !isSpread;
        const isObjectKey = nextChar === ':';
        if (isPropertyAccess || isObjectKey) {
          output += identifier;
        } else {
          output += nextReplacement(identifier);
        }
        allowRegex = allowRegexAfter.has(identifier);
        i = j;
        continue;
      }

      output += char;
      if (!/\s/.test(char)) {
        if (/[)\]}]/.test(char)) {
          allowRegex = false;
        } else if (/[({\[=,:;!&|?+\-*%^~<>]/.test(char)) {
          allowRegex = true;
        } else if (char === '.') {
          allowRegex = false;
        }
      }
      i += 1;
    }

    return output;
  };

  const minifyCode = (code) =>
    code
      .replace(/\/\*(?:(?!\*\/)[\s\S])*\*\/|[\r\n\t]+/g, ' ')
      .replace(/ {2,}/g, ' ')
      .replace(/\s*([{}();,:])\s*/g, '$1')
      .trim();

  const obfuscate = (code, style, minify) => {
    const trimmed = code.trim();
    if (!trimmed) return { code: '', map: '' };
    const map = {};
    const transformed = transformIdentifiers(code, map, false, style);
    const finalCode = minify ? minifyCode(transformed) : transformed;
    return { code: finalCode, map: JSON.stringify(map, null, 2) };
  };

  const deobfuscate = (code) => {
    try {
      const map = JSON.parse(obfuscationMap || '{}');
      if (!Object.keys(map).length) return code;
      const reversed = Object.fromEntries(Object.entries(map).map(([key, value]) => [value, key]));
      return transformIdentifiers(code, reversed, true);
    } catch {
      return code;
    }
  };

  const processObfuscator = () => {
    if (obfuscatorMode === 'obfuscate') {
      const result = obfuscate(obfuscatorInput, obfuscationStyle, obfuscationMinify);
      obfuscatorOutput = result.code;
      obfuscationMap = result.map;
    } else {
      obfuscatorOutput = deobfuscate(obfuscatorInput);
    }
  };

  $: {
    if (!obfuscationMap) {
      isMapInvalid = false;
    } else {
      try {
        JSON.parse(obfuscationMap);
        isMapInvalid = false;
      } catch {
        isMapInvalid = true;
      }
    }
  }

  let evalCode = '';
  let evalOutput = '';
  let evalError = '';

  const runCode = () => {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);

      const sandboxWindow = iframe.contentWindow;
      if (!sandboxWindow) throw new Error('Failed to create sandbox');

      const sandbox = {
        console: {
          log: (...args) => {
            evalOutput = `${evalOutput}${args.join(' ')}\n`;
          },
          error: (...args) => {
            evalOutput = `${evalOutput}Error: ${args.join(' ')}\n`;
          }
        }
      };

      const fn = new sandboxWindow.Function(
        'sandbox',
        `with (sandbox) {\n${evalCode}\n}`
      );

      evalOutput = '';
      evalError = '';
      fn(sandbox);
    } catch (err) {
      evalError = err instanceof Error ? err.message : 'Runtime error';
    }
  };

  let uuids = [];
  let uuidVersion = 'v4';
  let uuidCount = 1;

  const generateUuids = () => {
    uuids = Array.from({ length: uuidCount }, () => (uuidVersion === 'v1' ? uuidv1() : uuidv4()));
  };

  const copyText = (text) => navigator.clipboard.writeText(text);
</script>

<div class="tool-container">
  <div class="tool-header">
    <h2>Web Utils</h2>
    <p>HTML & JavaScript utilities</p>
  </div>

  <div class="utils-nav">
    <button type="button" class={activeUtil === 'entity' ? 'active' : ''} on:click={() => (activeUtil = 'entity')}>
      HTML Entities
    </button>
    <button type="button" class={activeUtil === 'json' ? 'active' : ''} on:click={() => (activeUtil = 'json')}>
      JSON Tools
    </button>
    <button
      type="button"
      class={activeUtil === 'obfuscator' ? 'active' : ''}
      on:click={() => (activeUtil = 'obfuscator')}
    >
      JS Obfuscator
    </button>
    <button type="button" class={activeUtil === 'eval' ? 'active' : ''} on:click={() => (activeUtil = 'eval')}>
      JS Sandbox
    </button>
    <button type="button" class={activeUtil === 'uuid' ? 'active' : ''} on:click={() => (activeUtil = 'uuid')}>
      UUID Generator
    </button>
  </div>

  <div class="util-content">
    {#if activeUtil === 'entity'}
      <div class="entity-tool">
        <div class="controls">
          <button
            type="button"
            class={entityMode === 'encode' ? 'active' : ''}
            on:click={() => {
              entityMode = 'encode';
              processEntities();
            }}
          >
            Encode
          </button>
          <button
            type="button"
            class={entityMode === 'decode' ? 'active' : ''}
            on:click={() => {
              entityMode = 'decode';
              processEntities();
            }}
          >
            Decode
          </button>
        </div>

        <div class="input-output-grid">
          <div class="input-group">
            <label for="entity-input">Input:</label>
            <textarea
              id="entity-input"
              rows="10"
              bind:value={entityInput}
              on:input={() => {
                processEntities();
              }}
            ></textarea>
          </div>
          <div class="input-group">
            <span class="field-label">Output:</span>
            <textarea rows="10" readOnly bind:value={entityOutput}></textarea>
            <button type="button" class="copy-button" on:click={() => copyText(entityOutput)}>
              Copy to Clipboard
            </button>
          </div>
        </div>
      </div>
    {:else if activeUtil === 'json'}
      <div class="json-tool">
        <div class="input-output-grid">
          <div class="input-group">
            <label for="json-input">Input JSON:</label>
            <textarea
              id="json-input"
              rows="15"
              class={jsonError ? 'has-error' : ''}
              bind:value={jsonInput}
              on:input={processJson}
            ></textarea>
            {#if jsonError}
              <div class="error-message">{jsonError}</div>
            {/if}
          </div>
          <div class="input-group">
            <span class="field-label">
              Formatted JSON
              {#if stats.size > 0}
                <span class="stats">({stats.size} bytes, {stats.nodes} nodes)</span>
              {/if}
            </span>
            <div class="json-output">
              <pre>{jsonOutput}</pre>
              <div class="json-tree">
                {#each nodeStates as node, index}
                  <div class="tree-node" style={`margin-left: ${node.level * 20}px;`}>
                    <button
                      type="button"
                      on:click={() => {
                        const updated = [...nodeStates];
                        updated[index] = { ...updated[index], isCollapsed: !updated[index].isCollapsed };
                        nodeStates = updated;
                      }}
                    >
                      {node.isCollapsed ? '▶' : '▼'}
                    </button>
                    <span>{node.key}</span>
                  </div>
                {/each}
              </div>
            </div>
            <button type="button" class="copy-button" on:click={() => copyText(jsonOutput)}>
              Copy to Clipboard
            </button>
          </div>
        </div>
      </div>
    {:else if activeUtil === 'obfuscator'}
      <div class="obfuscator-tool">
        <div class="controls">
          <div class="format-buttons">
            <button
              type="button"
              class={obfuscationStyle === 'short' ? 'active' : ''}
              on:click={() => {
                obfuscationStyle = 'short';
                if (obfuscatorMode === 'obfuscate') processObfuscator();
              }}
            >
              Short (_Vn)
            </button>
            <button
              type="button"
              class={obfuscationStyle === 'hex' ? 'active' : ''}
              on:click={() => {
                obfuscationStyle = 'hex';
                if (obfuscatorMode === 'obfuscate') processObfuscator();
              }}
            >
              HEX (0xXXXXXX)
            </button>
          </div>
          <label class="control-checkbox">
            <input type="checkbox" bind:checked={obfuscationMinify} on:change={processObfuscator} />
            Minify output
          </label>
          <button
            type="button"
            class={obfuscatorMode === 'obfuscate' ? 'active' : ''}
            on:click={() => {
              obfuscatorMode = 'obfuscate';
              processObfuscator();
            }}
          >
            Obfuscate
          </button>
          <button
            type="button"
            class={obfuscatorMode === 'deobfuscate' ? 'active' : ''}
            on:click={() => {
              obfuscatorMode = 'deobfuscate';
              processObfuscator();
            }}
          >
            Deobfuscate
          </button>
        </div>

        <div class="input-output-grid">
          <div class="input-group">
            <label for="obfuscator-input">Input JavaScript:</label>
            <textarea
              id="obfuscator-input"
              rows="10"
              bind:value={obfuscatorInput}
              on:input={processObfuscator}
            ></textarea>
          </div>
          <div class="input-group">
            <span class="field-label">Output:</span>
            <textarea rows="10" readOnly bind:value={obfuscatorOutput}></textarea>
            <button type="button" class="copy-button" on:click={() => copyText(obfuscatorOutput)}>
              Copy to Clipboard
            </button>
          </div>
        </div>
        <div class="input-group">
          <label for="obfuscator-map">Obfuscation Map (JSON):</label>
          <textarea
            id="obfuscator-map"
            rows="6"
            readOnly={obfuscatorMode === 'obfuscate'}
            bind:value={obfuscationMap}
            on:input={processObfuscator}
            class:has-error={isMapInvalid}
          ></textarea>
        </div>
      </div>
    {:else if activeUtil === 'eval'}
      <div class="eval-tool">
        <div class="code-editor">
          <label for="eval-code">JavaScript Code:</label>
          <textarea
            id="eval-code"
            rows="10"
            placeholder="console.log('Hello World!');"
            bind:value={evalCode}
          ></textarea>
          <button type="button" on:click={runCode}>Run Code</button>
        </div>

        <div class="output-panel">
          <span class="field-label">Output:</span>
          <pre class="output">
            {evalOutput}
            {#if evalError}
              <div class="error-message">{evalError}</div>
            {/if}
          </pre>
        </div>
      </div>
    {:else if activeUtil === 'uuid'}
      <div class="uuid-tool">
        <div class="controls">
          <div class="version-select">
            <button
              type="button"
              class={uuidVersion === 'v1' ? 'active' : ''}
              on:click={() => (uuidVersion = 'v1')}
            >
              UUID v1
            </button>
            <button
              type="button"
              class={uuidVersion === 'v4' ? 'active' : ''}
              on:click={() => (uuidVersion = 'v4')}
            >
              UUID v4
            </button>
          </div>

          <div class="count-input">
            <label for="uuid-count">Count:</label>
            <input
              id="uuid-count"
              type="number"
              min="1"
              max="100"
              bind:value={uuidCount}
              on:input={(event) =>
                (uuidCount = Math.min(100, Math.max(1, Number(event.currentTarget.value))))}
            />
          </div>

          <button type="button" on:click={generateUuids}>Generate</button>
        </div>

        <div class="uuid-list">
          {#each uuids as uuid}
            <button type="button" class="uuid-item" on:click={() => copyText(uuid)}>
              {uuid}
            </button>
          {/each}
        </div>
      </div>
    {/if}
  </div>
</div>
