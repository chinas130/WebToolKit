import { useState } from 'react';
import './tools.css';
import './LayoutTool.css';

type LayoutType = 'flexbox' | 'grid';
type FlexDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse';
type JustifyContent = 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
type AlignItems = 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
type GridTemplate = 'custom' | '2-equal' | '3-equal' | '2-1' | '1-2' | 'holy-grail';

interface FlexboxSettings {
  direction: FlexDirection;
  justify: JustifyContent;
  align: AlignItems;
  wrap: boolean;
  gap: number;
}

interface GridSettings {
  template: GridTemplate;
  columns: string;
  rows: string;
  gap: number;
}

export default function LayoutTool() {
  const [layoutType, setLayoutType] = useState<LayoutType>('flexbox');
  const [items, setItems] = useState(3);
  const [flexSettings, setFlexSettings] = useState<FlexboxSettings>({
    direction: 'row',
    justify: 'flex-start',
    align: 'stretch',
    wrap: false,
    gap: 10
  });
  const [gridSettings, setGridSettings] = useState<GridSettings>({
    template: '3-equal',
    columns: '1fr 1fr 1fr',
    rows: 'auto',
    gap: 10
  });

  const generateCSSCode = (): string => {
    if (layoutType === 'flexbox') {
      return `.container {
  display: flex;
  flex-direction: ${flexSettings.direction};
  justify-content: ${flexSettings.justify};
  align-items: ${flexSettings.align};
  flex-wrap: ${flexSettings.wrap ? 'wrap' : 'nowrap'};
  gap: ${flexSettings.gap}px;
}`;
    } else {
      return `.container {
  display: grid;
  grid-template-columns: ${gridSettings.columns};
  grid-template-rows: ${gridSettings.rows};
  gap: ${gridSettings.gap}px;
}`;
    }
  };

  const getPreviewStyle = () => {
    if (layoutType === 'flexbox') {
      return {
        display: 'flex',
        flexDirection: flexSettings.direction,
        justifyContent: flexSettings.justify,
        alignItems: flexSettings.align,
        flexWrap: flexSettings.wrap ? 'wrap' : 'nowrap',
        gap: `${flexSettings.gap}px`
      };
    } else {
      return {
        display: 'grid',
        gridTemplateColumns: gridSettings.columns,
        gridTemplateRows: gridSettings.rows,
        gap: `${gridSettings.gap}px`
      };
    }
  };

  const updateGridTemplate = (template: GridTemplate) => {
    const templates = {
      'custom': { cols: gridSettings.columns, rows: gridSettings.rows },
      '2-equal': { cols: '1fr 1fr', rows: 'auto' },
      '3-equal': { cols: '1fr 1fr 1fr', rows: 'auto' },
      '2-1': { cols: '2fr 1fr', rows: 'auto' },
      '1-2': { cols: '1fr 2fr', rows: 'auto' },
      'holy-grail': { cols: '200px 1fr 200px', rows: 'auto 1fr auto' }
    };

    setGridSettings({
      ...gridSettings,
      template,
      columns: templates[template].cols,
      rows: templates[template].rows
    });
  };

  return (
    <div className="tool-container">
      <div className="tool-header">
        <h2>Layout Generator</h2>
        <p>Visual constructor for Flexbox and Grid layouts</p>
      </div>

      <div className="layout-controls">
        <div className="layout-type-selector">
          <button
            className={layoutType === 'flexbox' ? 'active' : ''}
            onClick={() => setLayoutType('flexbox')}
          >
            Flexbox
          </button>
          <button
            className={layoutType === 'grid' ? 'active' : ''}
            onClick={() => setLayoutType('grid')}
          >
            Grid
          </button>
        </div>

        {layoutType === 'flexbox' ? (
          <div className="flex-controls">
            <div className="control-group">
              <label>Direction:</label>
              <select
                value={flexSettings.direction}
                onChange={(e) => setFlexSettings({
                  ...flexSettings,
                  direction: e.target.value as FlexDirection
                })}
              >
                <option value="row">Row</option>
                <option value="row-reverse">Row Reverse</option>
                <option value="column">Column</option>
                <option value="column-reverse">Column Reverse</option>
              </select>
            </div>

            <div className="control-group">
              <label>Justify Content:</label>
              <select
                value={flexSettings.justify}
                onChange={(e) => setFlexSettings({
                  ...flexSettings,
                  justify: e.target.value as JustifyContent
                })}
              >
                <option value="flex-start">Start</option>
                <option value="flex-end">End</option>
                <option value="center">Center</option>
                <option value="space-between">Space Between</option>
                <option value="space-around">Space Around</option>
                <option value="space-evenly">Space Evenly</option>
              </select>
            </div>

            <div className="control-group">
              <label>Align Items:</label>
              <select
                value={flexSettings.align}
                onChange={(e) => setFlexSettings({
                  ...flexSettings,
                  align: e.target.value as AlignItems
                })}
              >
                <option value="flex-start">Start</option>
                <option value="flex-end">End</option>
                <option value="center">Center</option>
                <option value="stretch">Stretch</option>
                <option value="baseline">Baseline</option>
              </select>
            </div>

            <div className="control-group">
              <label>
                <input
                  type="checkbox"
                  checked={flexSettings.wrap}
                  onChange={(e) => setFlexSettings({
                    ...flexSettings,
                    wrap: e.target.checked
                  })}
                />
                Wrap items
              </label>
            </div>

            <div className="control-group">
              <label>Gap (px):</label>
              <input
                type="number"
                value={flexSettings.gap}
                onChange={(e) => setFlexSettings({
                  ...flexSettings,
                  gap: parseInt(e.target.value) || 0
                })}
                min="0"
                max="50"
              />
            </div>
          </div>
        ) : (
          <div className="grid-controls">
            <div className="control-group">
              <label>Template:</label>
              <select
                value={gridSettings.template}
                onChange={(e) => updateGridTemplate(e.target.value as GridTemplate)}
              >
                <option value="custom">Custom</option>
                <option value="2-equal">2 Equal Columns</option>
                <option value="3-equal">3 Equal Columns</option>
                <option value="2-1">2:1 Split</option>
                <option value="1-2">1:2 Split</option>
                <option value="holy-grail">Holy Grail Layout</option>
              </select>
            </div>

            <div className="control-group">
              <label>Columns:</label>
              <input
                type="text"
                value={gridSettings.columns}
                onChange={(e) => setGridSettings({
                  ...gridSettings,
                  template: 'custom',
                  columns: e.target.value
                })}
                placeholder="e.g. 1fr 2fr 1fr"
              />
            </div>

            <div className="control-group">
              <label>Rows:</label>
              <input
                type="text"
                value={gridSettings.rows}
                onChange={(e) => setGridSettings({
                  ...gridSettings,
                  template: 'custom',
                  rows: e.target.value
                })}
                placeholder="e.g. auto 1fr auto"
              />
            </div>

            <div className="control-group">
              <label>Gap (px):</label>
              <input
                type="number"
                value={gridSettings.gap}
                onChange={(e) => setGridSettings({
                  ...gridSettings,
                  gap: parseInt(e.target.value) || 0
                })}
                min="0"
                max="50"
              />
            </div>
          </div>
        )}

        <div className="control-group">
          <label>Number of items:</label>
          <input
            type="number"
            value={items}
            onChange={(e) => setItems(parseInt(e.target.value) || 1)}
            min="1"
            max="12"
          />
        </div>
      </div>

      <div className="preview-section">
        <h3>Preview:</h3>
        <div className="preview-container" style={getPreviewStyle()}>
          {Array.from({ length: items }, (_, i) => (
            <div key={i} className="preview-item">
              Item {i + 1}
            </div>
          ))}
        </div>
      </div>

      <div className="code-section">
        <h3>Generated CSS:</h3>
        <pre className="code-output">
          {generateCSSCode()}
        </pre>
        <button
          onClick={() => navigator.clipboard.writeText(generateCSSCode())}
          className="copy-button"
        >
          Copy CSS
        </button>
      </div>
    </div>
  );
}