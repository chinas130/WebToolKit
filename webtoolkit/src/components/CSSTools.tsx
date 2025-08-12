import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import './CSSTools.css';

type CssTool = 'minify' | 'unit' | 'viewport' | 'shadow' | 'clamp';

interface ToolItem {
  id: CssTool;
  label: string;
  icon: string;
  component: React.ReactNode;
}

function CSSMinifyTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [autoprefixer, setAutoprefixer] = useState(true);
  const [format, setFormat] = useState<'minify' | 'prettify'>('prettify');

  const processCSS = () => {
    if (!input) {
      setOutput('');
      return;
    }

    let processed = input;
    if (format === 'minify') {
      processed = processed
        .replace(/\/\*(?:(?!\*\/)[\s\S])*\*\/|[\r\n\t]+/g, '')
        .replace(/ {2,}/g, ' ')
        .replace(/ ([{:}]) /g, '$1')
        .replace(/([;,]) /g, '$1')
        .trim();
    } else {
      processed = processed
        .replace(/\s*{\s*/g, ' {\n  ')
        .replace(/\s*}\s*/g, '\n}\n')
        .replace(/;\s*/g, ';\n  ')
        .replace(/,\s*/g, ', ')
        .replace(/\n\s*\n/g, '\n')
        .trim();
    }

    if (autoprefixer) {
      processed = processed.replace(
        /(transform|animation|flex|grid|box-shadow):/g,
        '-webkit-$1:-moz-$1:-ms-$1:$1:'
      );
    }

    setOutput(processed);
  };

  useEffect(() => {
    processCSS();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, format, autoprefixer]);

  return (
    <div className="minify-tool">
      <div className="controls">
        <label className="control-checkbox">
          <input
            type="checkbox"
            checked={autoprefixer}
            onChange={(e) => setAutoprefixer(e.target.checked)}
          />
          Add vendor prefixes
        </label>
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
          <label>Input CSS:</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your CSS here..."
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

function UnitConverterTool() {
  const [baseSize, setBaseSize] = useState(16);
  const [input, setInput] = useState('');
  const [unit, setUnit] = useState<'px' | 'rem' | 'em' | '%' | 'vw'>('px');
  const [viewportWidth, setViewportWidth] = useState(1920);
  const [results, setResults] = useState({
    px: '',
    rem: '',
    em: '',
    percent: '',
    vw: ''
  });

  useEffect(() => {
    if (!input) {
      setResults({ px: '', rem: '', em: '', percent: '', vw: '' });
      return;
    }

    const value = parseFloat(input);
    if (isNaN(value)) return;

    let pxValue: number;
    switch (unit) {
      case 'rem':
        pxValue = value * baseSize;
        break;
      case 'em':
        pxValue = value * baseSize;
        break;
      case '%':
        pxValue = (value / 100) * baseSize;
        break;
      case 'vw':
        pxValue = (value / 100) * viewportWidth;
        break;
      default:
        pxValue = value;
    }

    setResults({
      px: `${pxValue.toFixed(2)}px`,
      rem: `${(pxValue / baseSize).toFixed(3)}rem`,
      em: `${(pxValue / baseSize).toFixed(3)}em`,
      percent: `${((pxValue / baseSize) * 100).toFixed(2)}%`,
      vw: `${((pxValue / viewportWidth) * 100).toFixed(2)}vw`
    });
  }, [input, unit, baseSize, viewportWidth]);

  return (
    <div className="unit-converter">
      <div className="settings-grid">
        <div className="input-group">
          <label>Base font size:</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={baseSize}
              onChange={(e) => setBaseSize(Number(e.target.value))}
              min="1"
            />
            <span>px</span>
          </div>
        </div>
        <div className="input-group">
          <label>Viewport width:</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={viewportWidth}
              onChange={(e) => setViewportWidth(Number(e.target.value))}
              min="1"
            />
            <span>px</span>
          </div>
        </div>
      </div>

      <div className="converter-input">
        <div className="input-group">
          <label>Value:</label>
          <div className="value-input-group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter value"
            />
            <select 
              value={unit} 
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onChange={(e) => setUnit(e.target.value as any)}
            >
              <option value="px">px</option>
              <option value="rem">rem</option>
              <option value="em">em</option>
              <option value="%">%</option>
              <option value="vw">vw</option>
            </select>
          </div>
        </div>
      </div>

      <div className="results-grid">
        {Object.entries(results).map(([key, value]) => (
          <div 
            key={key} 
            className="result-item"
            onClick={() => navigator.clipboard.writeText(value)}
          >
            <span className="unit-label">{key}:</span>
            <span className="value">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ViewportTool() {
  const [viewportWidth, setViewportWidth] = useState(1920);
  const [viewportHeight, setViewportHeight] = useState(1080);
  const [vwValue, setVwValue] = useState(50);
  const [vhValue, setVhValue] = useState(50);
  const [results, setResults] = useState({
    vwToPx: '',
    vhToPx: ''
  });

  useEffect(() => {
    setResults({
      vwToPx: `${(vwValue * viewportWidth / 100).toFixed(2)}px`,
      vhToPx: `${(vhValue * viewportHeight / 100).toFixed(2)}px`
    });
  }, [viewportWidth, viewportHeight, vwValue, vhValue]);

  return (
    <div className="viewport-tool">
      <div className="viewport-settings">
        <div className="input-group">
          <label>Viewport Width:</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={viewportWidth}
              onChange={(e) => setViewportWidth(Number(e.target.value))}
              min="1"
            />
            <span>px</span>
          </div>
        </div>
        <div className="input-group">
          <label>Viewport Height:</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={viewportHeight}
              onChange={(e) => setViewportHeight(Number(e.target.value))}
              min="1"
            />
            <span>px</span>
          </div>
        </div>
      </div>

      <div className="viewport-inputs">
        <div className="input-group">
          <label>VW value:</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={vwValue}
              onChange={(e) => setVwValue(Number(e.target.value))}
              step="0.1"
            />
            <span>vw = {results.vwToPx}</span>
          </div>
        </div>
        <div className="input-group">
          <label>VH value:</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={vhValue}
              onChange={(e) => setVhValue(Number(e.target.value))}
              step="0.1"
            />
            <span>vh = {results.vhToPx}</span>
          </div>
        </div>
      </div>

      <div className="viewport-preview">
        <div
          className="preview-box"
          style={{
            width: `${vwValue}%`,
            height: `${vhValue}%`,
          }}
        >
          {results.vwToPx} × {results.vhToPx}
        </div>
      </div>
    </div>
  );
}

function BoxShadowTool() {
  const [layers, setLayers] = useState([{
    id: '1',
    offsetX: 5,
    offsetY: 5,
    blur: 10,
    spread: 0,
    color: '#000000',
    opacity: 0.2,
    inset: false
  }]);

  const [borderRadius, setBorderRadius] = useState({
    topLeft: 0,
    topRight: 0,
    bottomRight: 0,
    bottomLeft: 0
  });

  const generateShadow = () => {
    return layers
      .map(layer => {
        const rgba = `rgba(${parseInt(layer.color.slice(1, 3), 16)}, ${
          parseInt(layer.color.slice(3, 5), 16)}, ${
          parseInt(layer.color.slice(5, 7), 16)}, ${layer.opacity})`;
        return `${layer.inset ? 'inset ' : ''}${layer.offsetX}px ${layer.offsetY}px ${
          layer.blur}px ${layer.spread}px ${rgba}`;
      })
      .join(', ');
  };

  const generateRadius = () => {
    const { topLeft, topRight, bottomRight, bottomLeft } = borderRadius;
    if (topLeft === topRight && topRight === bottomRight && bottomRight === bottomLeft) {
      return `${topLeft}px`;
    }
    return `${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px`;
  };

  const generatedCSS = `box-shadow: ${generateShadow()};\nborder-radius: ${generateRadius()};`;

  return (
    <div className="shadow-tool">
      <div className="preview-section">
        <div
          className="preview-box"
          style={{
            boxShadow: generateShadow(),
            borderRadius: generateRadius()
          }}
        >
          Preview
        </div>
      </div>

      <div className="controls-section">
        <div className="border-radius-controls">
          <h3>Border Radius</h3>
          <div className="radius-inputs">
            {Object.entries(borderRadius).map(([corner, value]) => (
              <div key={corner} className="input-group">
                <label>{corner.replace(/([A-Z])/g, ' $1').toLowerCase()}:</label>
                <input
                  type="number"
                  value={value}
                  onChange={(e) => setBorderRadius({
                    ...borderRadius,
                    [corner]: Number(e.target.value)
                  })}
                  min="0"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="shadow-layers">
          <h3>Shadow Layers</h3>
          {layers.map((layer, index) => (
            <div key={layer.id} className="shadow-layer">
              <div className="layer-header">
                <h4>Layer {index + 1}</h4>
                {layers.length > 1 && (
                  <button
                    className="remove-layer"
                    onClick={() => setLayers(layers.filter(l => l.id !== layer.id))}
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="layer-controls">
                <div className="input-group">
                  <label>Offset X:</label>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={layer.offsetX}
                    onChange={(e) => setLayers(layers.map(l =>
                      l.id === layer.id ? { ...l, offsetX: Number(e.target.value) } : l
                    ))}
                  />
                  <span>{layer.offsetX}px</span>
                </div>
                <div className="input-group">
                  <label>Offset Y:</label>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={layer.offsetY}
                    onChange={(e) => setLayers(layers.map(l =>
                      l.id === layer.id ? { ...l, offsetY: Number(e.target.value) } : l
                    ))}
                  />
                  <span>{layer.offsetY}px</span>
                </div>
                <div className="input-group">
                  <label>Blur:</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={layer.blur}
                    onChange={(e) => setLayers(layers.map(l =>
                      l.id === layer.id ? { ...l, blur: Number(e.target.value) } : l
                    ))}
                  />
                  <span>{layer.blur}px</span>
                </div>
                <div className="input-group">
                  <label>Spread:</label>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={layer.spread}
                    onChange={(e) => setLayers(layers.map(l =>
                      l.id === layer.id ? { ...l, spread: Number(e.target.value) } : l
                    ))}
                  />
                  <span>{layer.spread}px</span>
                </div>
                <div className="input-group">
                  <label>Color:</label>
                  <input
                    type="color"
                    value={layer.color}
                    onChange={(e) => setLayers(layers.map(l =>
                      l.id === layer.id ? { ...l, color: e.target.value } : l
                    ))}
                  />
                </div>
                <div className="input-group">
                  <label>Opacity:</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={layer.opacity}
                    onChange={(e) => setLayers(layers.map(l =>
                      l.id === layer.id ? { ...l, opacity: Number(e.target.value) } : l
                    ))}
                  />
                  <span>{layer.opacity}</span>
                </div>
                <div className="input-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={layer.inset}
                      onChange={(e) => setLayers(layers.map(l =>
                        l.id === layer.id ? { ...l, inset: e.target.checked } : l
                      ))}
                    />
                    Inset
                  </label>
                </div>
              </div>
            </div>
          ))}
          <button
            className="add-layer"
            onClick={() => setLayers([...layers, {
              id: Date.now().toString(),
              offsetX: 5,
              offsetY: 5,
              blur: 10,
              spread: 0,
              color: '#000000',
              opacity: 0.2,
              inset: false
            }])}
          >
            Add Layer
          </button>
        </div>
      </div>

      <div className="output-section">
        <pre className="css-output">{generatedCSS}</pre>
        <button
          className="copy-button"
          onClick={() => navigator.clipboard.writeText(generatedCSS)}
        >
          Copy CSS
        </button>
      </div>
    </div>
  );
}

function ClampTool() {
  const [minValue, setMinValue] = useState(16);
  const [maxValue, setMaxValue] = useState(32);
  const [preferredValue, setPreferredValue] = useState(24);
  const [viewportMin, setViewportMin] = useState(320);
  const [viewportMax, setViewportMax] = useState(1920);
  const [unit, setUnit] = useState<'px' | 'rem'>('px');
  const [results, setResults] = useState({
    clamp: '',
    explanation: ''
  });

  useEffect(() => {
    const baseSize = 16;
    
    const min = unit === 'rem' ? minValue * baseSize : minValue;
    const max = unit === 'rem' ? maxValue * baseSize : maxValue;
    const preferred = unit === 'rem' ? preferredValue * baseSize : preferredValue;

    const slope = (max - min) / (viewportMax - viewportMin);
    const vwValue = slope * 100;
    const intersect = min - (slope * viewportMin);

    const minValueStr = unit === 'rem' ? `${minValue}rem` : `${min}px`;
    const maxValueStr = unit === 'rem' ? `${maxValue}rem` : `${max}px`;
    const vwIntersectStr = unit === 'rem' 
      ? `${(vwValue / baseSize).toFixed(4)}vw + ${(intersect / baseSize).toFixed(4)}rem`
      : `${vwValue.toFixed(4)}vw + ${intersect.toFixed(4)}px`;

    const clampExpression = `clamp(${minValueStr}, ${vwIntersectStr}, ${maxValueStr})`;
    
    setResults({
      clamp: clampExpression,
      explanation: `
This clamp() function will:
• Start at ${minValueStr} for viewport widths ≤ ${viewportMin}px
• Scale fluidly between ${viewportMin}px and ${viewportMax}px viewport widths
• Cap at ${maxValueStr} for viewport widths ≥ ${viewportMax}px`
    });
  }, [minValue, maxValue, preferredValue, viewportMin, viewportMax, unit]);

  return (
    <div className="clamp-tool">
      <div className="controls-section">
        <div className="unit-selector">
          <label>Unit:</label>
          <select value={unit} onChange={(e) => setUnit(e.target.value as 'px' | 'rem')}>
            <option value="px">px</option>
            <option value="rem">rem</option>
          </select>
        </div>

        <div className="size-inputs">
          <div className="input-group">
            <label>Minimum size:</label>
            <input
              type="number"
              value={minValue}
              onChange={(e) => setMinValue(Number(e.target.value))}
              step={unit === 'rem' ? 0.1 : 1}
            />
            <span>{unit}</span>
          </div>

          <div className="input-group">
            <label>Preferred size:</label>
            <input
              type="number"
              value={preferredValue}
              onChange={(e) => setPreferredValue(Number(e.target.value))}
              step={unit === 'rem' ? 0.1 : 1}
            />
            <span>{unit}</span>
          </div>

          <div className="input-group">
            <label>Maximum size:</label>
            <input
              type="number"
              value={maxValue}
              onChange={(e) => setMaxValue(Number(e.target.value))}
              step={unit === 'rem' ? 0.1 : 1}
            />
            <span>{unit}</span>
          </div>
        </div>

        <div className="viewport-inputs">
          <div className="input-group">
            <label>Min viewport width:</label>
            <input
              type="number"
              value={viewportMin}
              onChange={(e) => setViewportMin(Number(e.target.value))}
            />
            <span>px</span>
          </div>

          <div className="input-group">
            <label>Max viewport width:</label>
            <input
              type="number"
              value={viewportMax}
              onChange={(e) => setViewportMax(Number(e.target.value))}
            />
            <span>px</span>
          </div>
        </div>
      </div>

      <div className="output-section">
        <h3>Generated clamp():</h3>
        <pre className="clamp-output" onClick={() => navigator.clipboard.writeText(results.clamp)}>
          {results.clamp}
        </pre>
        <button
          className="copy-button"
          onClick={() => navigator.clipboard.writeText(results.clamp)}
        >
          Copy to Clipboard
        </button>

        <div className="explanation">
          <h3>Explanation:</h3>
          <pre>{results.explanation}</pre>
        </div>

        <div className="preview">
          <div 
            className="sample-text"
            style={{ fontSize: results.clamp }}
          >
            Sample Text
          </div>
        </div>
      </div>
    </div>
  );
}

const tools: ToolItem[] = [
  { id: 'minify', label: 'Minify/Prettify', icon: '🗜️', component: <CSSMinifyTool /> },
  { id: 'unit', label: 'Unit Converter', icon: '📏', component: <UnitConverterTool /> },
  { id: 'viewport', label: 'Viewport Helper', icon: '📱', component: <ViewportTool /> },
  { id: 'shadow', label: 'Box Shadow', icon: '🎯', component: <BoxShadowTool /> },
  { id: 'clamp', label: 'Clamp Generator', icon: '📐', component: <ClampTool /> }
];

export default function CSSTools() {
  const [activeTool, setActiveTool] = useState<CssTool>('minify');

  return (
    <div className="tool-container">
      <div className="tool-header">
        <h2>CSS Tools</h2>
        <p>Essential utilities for CSS development</p>
      </div>

      <div className="tools-nav">
        {tools.map(tool => (
          <button 
            key={tool.id}
            className={activeTool === tool.id ? 'active' : ''}
            onClick={() => setActiveTool(tool.id)}
          >
            <span className="tool-icon">{tool.icon}</span>
            {tool.label}
          </button>
        ))}
      </div>

      <div className="tool-content">
        <AnimatePresence mode="wait">
        <motion.div
          key={activeTool}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {tools.find(tool => tool.id === activeTool)?.component}
        </motion.div>
      </AnimatePresence>
      </div>
    </div>
  );
}