<script>
  let activeTool = 'minify';

  const tools = [
    { id: 'minify', label: 'Minify/Prettify', icon: '🗜️' },
    { id: 'unit', label: 'Unit Converter', icon: '📏' },
    { id: 'viewport', label: 'Viewport Helper', icon: '📱' },
    { id: 'shadow', label: 'Box Shadow', icon: '🎯' },
    { id: 'clamp', label: 'Clamp Generator', icon: '📐' }
  ];

  let cssInput = '';
  let cssOutput = '';
  let autoprefixer = true;
  let cssFormat = 'prettify';

  const isFiniteNumber = (value) => Number.isFinite(Number(value));

  const processCSS = (input, format, withPrefixes) => {
    if (!input) {
      return '';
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

    if (withPrefixes) {
      processed = processed.replace(
        /(transform|animation|flex|grid|box-shadow):/g,
        '-webkit-$1:-moz-$1:-ms-$1:$1:'
      );
    }

    return processed;
  };

  $: cssOutput = processCSS(cssInput, cssFormat, autoprefixer);

  let baseSize = 16;
  let unitInput = '';
  let unit = 'px';
  let viewportWidth = 1920;
  let unitResults = {
    px: '',
    rem: '',
    em: '',
    percent: '',
    vw: ''
  };

  $: {
    if (!unitInput) {
      unitResults = { px: '', rem: '', em: '', percent: '', vw: '' };
    } else {
      const value = parseFloat(unitInput);
      if (!Number.isNaN(value)) {
        let pxValue = value;
        if (unit === 'rem' || unit === 'em') {
          pxValue = value * baseSize;
        } else if (unit === '%') {
          pxValue = (value / 100) * baseSize;
        } else if (unit === 'vw') {
          pxValue = (value / 100) * viewportWidth;
        }

        unitResults = {
          px: `${pxValue.toFixed(2)}px`,
          rem: `${(pxValue / baseSize).toFixed(3)}rem`,
          em: `${(pxValue / baseSize).toFixed(3)}em`,
          percent: `${((pxValue / baseSize) * 100).toFixed(2)}%`,
          vw: `${((pxValue / viewportWidth) * 100).toFixed(2)}vw`
        };
      }
    }
  }

  $: isBaseSizeInvalid = !isFiniteNumber(baseSize) || Number(baseSize) <= 0;
  $: isUnitViewportInvalid = !isFiniteNumber(viewportWidth) || Number(viewportWidth) <= 0;
  $: isUnitInputInvalid = unitInput !== '' && !isFiniteNumber(unitInput);

  let viewportHeight = 1080;
  let vwValue = 50;
  let vhValue = 50;
  let viewportResults = { vwToPx: '', vhToPx: '' };

  $: viewportResults = {
    vwToPx: `${((vwValue * viewportWidth) / 100).toFixed(2)}px`,
    vhToPx: `${((vhValue * viewportHeight) / 100).toFixed(2)}px`
  };

  $: isViewportWidthInvalid = !isFiniteNumber(viewportWidth) || Number(viewportWidth) <= 0;
  $: isViewportHeightInvalid = !isFiniteNumber(viewportHeight) || Number(viewportHeight) <= 0;
  $: isVwValueInvalid = !isFiniteNumber(vwValue);
  $: isVhValueInvalid = !isFiniteNumber(vhValue);

  let layers = [
    {
      id: '1',
      offsetX: 5,
      offsetY: 5,
      blur: 10,
      spread: 0,
      color: '#000000',
      opacity: 0.2,
      inset: false
    }
  ];

  let borderRadius = {
    topLeft: 0,
    topRight: 0,
    bottomRight: 0,
    bottomLeft: 0
  };

  const generateShadow = () =>
    layers
      .map((layer) => {
        const rgba = `rgba(${parseInt(layer.color.slice(1, 3), 16)}, ${parseInt(
          layer.color.slice(3, 5),
          16
        )}, ${parseInt(layer.color.slice(5, 7), 16)}, ${layer.opacity})`;
        return `${layer.inset ? 'inset ' : ''}${layer.offsetX}px ${layer.offsetY}px ${layer.blur}px ${
          layer.spread
        }px ${rgba}`;
      })
      .join(', ');

  const generateRadius = () => {
    const { topLeft, topRight, bottomRight, bottomLeft } = borderRadius;
    if (topLeft === topRight && topRight === bottomRight && bottomRight === bottomLeft) {
      return `${topLeft}px`;
    }
    return `${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px`;
  };

  const shadowCSS = () => `box-shadow: ${generateShadow()};\nborder-radius: ${generateRadius()};`;

  const addLayer = () => {
    layers = [
      ...layers,
      {
        id: Date.now().toString(),
        offsetX: 5,
        offsetY: 5,
        blur: 10,
        spread: 0,
        color: '#000000',
        opacity: 0.2,
        inset: false
      }
    ];
  };

  let minValue = 16;
  let maxValue = 32;
  let preferredValue = 24;
  let viewportMin = 320;
  let viewportMax = 1920;
  let clampUnit = 'px';
  let clampResults = { clamp: '', explanation: '' };

  $: isClampMinInvalid = !isFiniteNumber(minValue) || Number(minValue) < 0;
  $: isClampPreferredInvalid = !isFiniteNumber(preferredValue) || Number(preferredValue) < 0;
  $: isClampMaxInvalid = !isFiniteNumber(maxValue) || Number(maxValue) < 0;
  $: isClampRangeInvalid = isFiniteNumber(minValue) && isFiniteNumber(maxValue) && Number(minValue) > Number(maxValue);
  $: isClampViewportMinInvalid = !isFiniteNumber(viewportMin) || Number(viewportMin) <= 0;
  $: isClampViewportMaxInvalid = !isFiniteNumber(viewportMax) || Number(viewportMax) <= 0;
  $: isClampViewportRangeInvalid =
    isFiniteNumber(viewportMin) &&
    isFiniteNumber(viewportMax) &&
    Number(viewportMin) >= Number(viewportMax);

  $: {
    const base = 16;
    const min = clampUnit === 'rem' ? minValue * base : minValue;
    const max = clampUnit === 'rem' ? maxValue * base : maxValue;
    const slope = (max - min) / (viewportMax - viewportMin);
    const vwValueCalc = slope * 100;
    const intersect = min - slope * viewportMin;

    const minValueStr = clampUnit === 'rem' ? `${minValue}rem` : `${min}px`;
    const maxValueStr = clampUnit === 'rem' ? `${maxValue}rem` : `${max}px`;
    const vwIntersectStr =
      clampUnit === 'rem'
        ? `${(vwValueCalc / base).toFixed(4)}vw + ${(intersect / base).toFixed(4)}rem`
        : `${vwValueCalc.toFixed(4)}vw + ${intersect.toFixed(4)}px`;

    const clampExpression = `clamp(${minValueStr}, ${vwIntersectStr}, ${maxValueStr})`;

    clampResults = {
      clamp: clampExpression,
      explanation: `\nThis clamp() function will:\n• Start at ${minValueStr} for viewport widths ≤ ${
        viewportMin
      }px\n• Scale fluidly between ${viewportMin}px and ${viewportMax}px viewport widths\n• Cap at ${
        maxValueStr
      } for viewport widths ≥ ${viewportMax}px`
    };
  }

  const copyText = (text) => navigator.clipboard.writeText(text);
</script>

<div class="tool-container">
  <div class="tool-header">
    <h2>CSS Tools</h2>
    <p>Essential utilities for CSS development</p>
  </div>

  <div class="tools-nav">
    {#each tools as tool}
      <button
        type="button"
        class={activeTool === tool.id ? 'active' : ''}
        on:click={() => (activeTool = tool.id)}
      >
        <span class="tool-icon">{tool.icon}</span>
        {tool.label}
      </button>
    {/each}
  </div>

  <div class="tool-content">
    {#if activeTool === 'minify'}
      <div class="minify-tool">
        <div class="controls">
          <label class="control-checkbox">
            <input type="checkbox" bind:checked={autoprefixer} />
            Add vendor prefixes
          </label>
          <div class="format-buttons">
            <button
              type="button"
              class={cssFormat === 'minify' ? 'active' : ''}
              on:click={() => (cssFormat = 'minify')}
            >
              Minify
            </button>
            <button
              type="button"
              class={cssFormat === 'prettify' ? 'active' : ''}
              on:click={() => (cssFormat = 'prettify')}
            >
              Prettify
            </button>
          </div>
        </div>

        <div class="input-output-grid">
          <div class="input-group">
            <label for="css-input">Input CSS:</label>
            <textarea
              id="css-input"
              rows="10"
              placeholder="Paste your CSS here..."
              bind:value={cssInput}
            ></textarea>
          </div>

          <div class="input-group">
            <label for="css-output">Output:</label>
            <textarea id="css-output" rows="10" readOnly bind:value={cssOutput}></textarea>
            <button type="button" class="copy-button" on:click={() => copyText(cssOutput)}>
              Copy to Clipboard
            </button>
          </div>
        </div>
      </div>
    {:else if activeTool === 'unit'}
      <div class="unit-converter">
        <div class="settings-grid">
          <div class="input-group">
            <label for="base-font-size">Base font size:</label>
            <div class="input-with-unit">
              <input
                id="base-font-size"
                type="number"
                min="1"
                bind:value={baseSize}
                class:has-error={isBaseSizeInvalid}
              />
              <span>px</span>
            </div>
          </div>
          <div class="input-group">
            <label for="unit-viewport-width">Viewport width:</label>
            <div class="input-with-unit">
              <input
                id="unit-viewport-width"
                type="number"
                min="1"
                bind:value={viewportWidth}
                class:has-error={isUnitViewportInvalid}
              />
              <span>px</span>
            </div>
          </div>
        </div>

        <div class="converter-input">
          <div class="input-group">
            <label for="unit-input">Value:</label>
            <div class="value-input-group">
              <input
                id="unit-input"
                type="text"
                placeholder="Enter value"
                bind:value={unitInput}
                class:has-error={isUnitInputInvalid}
              />
              <select bind:value={unit} aria-label="Unit">
                <option value="px">px</option>
                <option value="rem">rem</option>
                <option value="em">em</option>
                <option value="%">%</option>
                <option value="vw">vw</option>
              </select>
            </div>
          </div>
        </div>

        <div class="results-grid">
          {#each Object.entries(unitResults) as [key, value]}
            <button type="button" class="result-item" on:click={() => copyText(value)}>
              <span class="unit-label">{key}:</span>
              <span class="value">{value}</span>
            </button>
          {/each}
        </div>
      </div>
    {:else if activeTool === 'viewport'}
      <div class="viewport-tool">
        <div class="viewport-settings">
          <div class="input-group">
            <label for="viewport-width">Viewport Width:</label>
            <div class="input-with-unit">
              <input
                id="viewport-width"
                type="number"
                min="1"
                bind:value={viewportWidth}
                class:has-error={isViewportWidthInvalid}
              />
              <span>px</span>
            </div>
          </div>
          <div class="input-group">
            <label for="viewport-height">Viewport Height:</label>
            <div class="input-with-unit">
              <input
                id="viewport-height"
                type="number"
                min="1"
                bind:value={viewportHeight}
                class:has-error={isViewportHeightInvalid}
              />
              <span>px</span>
            </div>
          </div>
        </div>

        <div class="viewport-inputs">
          <div class="input-group">
            <label for="viewport-vw-value">VW value:</label>
            <div class="input-with-unit">
              <input
                id="viewport-vw-value"
                type="number"
                step="0.1"
                bind:value={vwValue}
                class:has-error={isVwValueInvalid}
              />
              <span>vw = {viewportResults.vwToPx}</span>
            </div>
          </div>
          <div class="input-group">
            <label for="viewport-vh-value">VH value:</label>
            <div class="input-with-unit">
              <input
                id="viewport-vh-value"
                type="number"
                step="0.1"
                bind:value={vhValue}
                class:has-error={isVhValueInvalid}
              />
              <span>vh = {viewportResults.vhToPx}</span>
            </div>
          </div>
        </div>

        <div class="viewport-preview">
          <div
            class="preview-box"
            style={`width: ${vwValue}%; height: ${vhValue}%;`}
          >
            {viewportResults.vwToPx} × {viewportResults.vhToPx}
          </div>
        </div>
      </div>
    {:else if activeTool === 'shadow'}
      <div class="shadow-tool">
        <div class="preview-section">
          <div class="preview-box" style={`box-shadow: ${generateShadow()}; border-radius: ${generateRadius()};`}>
            Preview
          </div>
        </div>

        <div class="controls-section">
          <div class="border-radius-controls">
            <h3>Border Radius</h3>
            <div class="radius-inputs">
            {#each Object.entries(borderRadius) as [corner, value]}
              <div class="input-group">
                <label for={`radius-${corner}`}>
                  {corner.replace(/([A-Z])/g, ' $1').toLowerCase()}:
                </label>
                <input
                  id={`radius-${corner}`}
                  type="number"
                  min="0"
                  value={value}
                  on:input={(event) =>
                      (borderRadius = { ...borderRadius, [corner]: Number(event.currentTarget.value) })}
                  />
                </div>
              {/each}
            </div>
          </div>

          <div class="shadow-layers">
            <h3>Shadow Layers</h3>
            {#each layers as layer, index}
              <div class="shadow-layer">
                <div class="layer-header">
                  <h4>Layer {index + 1}</h4>
                  {#if layers.length > 1}
                    <button
                      type="button"
                      class="remove-layer"
                      on:click={() => (layers = layers.filter((l) => l.id !== layer.id))}
                    >
                      Remove
                    </button>
                  {/if}
                </div>
                <div class="layer-controls">
                  <div class="input-group">
                    <label for={`shadow-${layer.id}-offsetx`}>Offset X:</label>
                    <input
                      id={`shadow-${layer.id}-offsetx`}
                      type="range"
                      min="-50"
                      max="50"
                      value={layer.offsetX}
                      on:input={(event) =>
                        (layers = layers.map((l) =>
                          l.id === layer.id ? { ...l, offsetX: Number(event.currentTarget.value) } : l
                        ))}
                    />
                    <span>{layer.offsetX}px</span>
                  </div>
                  <div class="input-group">
                    <label for={`shadow-${layer.id}-offsety`}>Offset Y:</label>
                    <input
                      id={`shadow-${layer.id}-offsety`}
                      type="range"
                      min="-50"
                      max="50"
                      value={layer.offsetY}
                      on:input={(event) =>
                        (layers = layers.map((l) =>
                          l.id === layer.id ? { ...l, offsetY: Number(event.currentTarget.value) } : l
                        ))}
                    />
                    <span>{layer.offsetY}px</span>
                  </div>
                  <div class="input-group">
                    <label for={`shadow-${layer.id}-blur`}>Blur:</label>
                    <input
                      id={`shadow-${layer.id}-blur`}
                      type="range"
                      min="0"
                      max="100"
                      value={layer.blur}
                      on:input={(event) =>
                        (layers = layers.map((l) =>
                          l.id === layer.id ? { ...l, blur: Number(event.currentTarget.value) } : l
                        ))}
                    />
                    <span>{layer.blur}px</span>
                  </div>
                  <div class="input-group">
                    <label for={`shadow-${layer.id}-spread`}>Spread:</label>
                    <input
                      id={`shadow-${layer.id}-spread`}
                      type="range"
                      min="-50"
                      max="50"
                      value={layer.spread}
                      on:input={(event) =>
                        (layers = layers.map((l) =>
                          l.id === layer.id ? { ...l, spread: Number(event.currentTarget.value) } : l
                        ))}
                    />
                    <span>{layer.spread}px</span>
                  </div>
                  <div class="input-group">
                    <label for={`shadow-${layer.id}-color`}>Color:</label>
                    <input
                      id={`shadow-${layer.id}-color`}
                      type="color"
                      value={layer.color}
                      on:input={(event) =>
                        (layers = layers.map((l) =>
                          l.id === layer.id ? { ...l, color: event.currentTarget.value } : l
                        ))}
                    />
                  </div>
                  <div class="input-group">
                    <label for={`shadow-${layer.id}-opacity`}>Opacity:</label>
                    <input
                      id={`shadow-${layer.id}-opacity`}
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={layer.opacity}
                      on:input={(event) =>
                        (layers = layers.map((l) =>
                          l.id === layer.id ? { ...l, opacity: Number(event.currentTarget.value) } : l
                        ))}
                    />
                    <span>{layer.opacity}</span>
                  </div>
                  <div class="input-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={layer.inset}
                        on:change={(event) =>
                          (layers = layers.map((l) =>
                            l.id === layer.id ? { ...l, inset: event.currentTarget.checked } : l
                          ))}
                      />
                      Inset
                    </label>
                  </div>
                </div>
              </div>
            {/each}
            <button type="button" class="add-layer" on:click={addLayer}>Add Layer</button>
          </div>
        </div>

        <div class="output-section">
          <pre class="css-output">{shadowCSS()}</pre>
          <button type="button" class="copy-button" on:click={() => copyText(shadowCSS())}>
            Copy CSS
          </button>
        </div>
      </div>
    {:else if activeTool === 'clamp'}
      <div class="clamp-tool">
        <div class="controls-section">
          <div class="unit-selector">
            <label for="clamp-unit">Unit:</label>
            <select id="clamp-unit" bind:value={clampUnit}>
              <option value="px">px</option>
              <option value="rem">rem</option>
            </select>
          </div>

          <div class="size-inputs">
            <div class="input-group">
              <label for="clamp-min">Minimum size:</label>
              <input
                id="clamp-min"
                type="number"
                bind:value={minValue}
                step={clampUnit === 'rem' ? 0.1 : 1}
                class:has-error={isClampMinInvalid || isClampRangeInvalid}
              />
              <span>{clampUnit}</span>
            </div>

            <div class="input-group">
              <label for="clamp-preferred">Preferred size:</label>
              <input
                id="clamp-preferred"
                type="number"
                bind:value={preferredValue}
                step={clampUnit === 'rem' ? 0.1 : 1}
                class:has-error={isClampPreferredInvalid}
              />
              <span>{clampUnit}</span>
            </div>

            <div class="input-group">
              <label for="clamp-max">Maximum size:</label>
              <input
                id="clamp-max"
                type="number"
                bind:value={maxValue}
                step={clampUnit === 'rem' ? 0.1 : 1}
                class:has-error={isClampMaxInvalid || isClampRangeInvalid}
              />
              <span>{clampUnit}</span>
            </div>
          </div>

          <div class="viewport-inputs">
            <div class="input-group">
              <label for="clamp-viewport-min">Min viewport width:</label>
              <input
                id="clamp-viewport-min"
                type="number"
                bind:value={viewportMin}
                class:has-error={isClampViewportMinInvalid || isClampViewportRangeInvalid}
              />
              <span>px</span>
            </div>

            <div class="input-group">
              <label for="clamp-viewport-max">Max viewport width:</label>
              <input
                id="clamp-viewport-max"
                type="number"
                bind:value={viewportMax}
                class:has-error={isClampViewportMaxInvalid || isClampViewportRangeInvalid}
              />
              <span>px</span>
            </div>
          </div>
        </div>

        <div class="output-section">
          <h3>Generated clamp():</h3>
          <pre class="clamp-output">{clampResults.clamp}</pre>
          <button type="button" class="copy-button" on:click={() => copyText(clampResults.clamp)}>
            Copy to Clipboard
          </button>

          <div class="explanation">
            <h3>Explanation:</h3>
            <pre>{clampResults.explanation}</pre>
          </div>

          <div class="preview">
            <div class="sample-text" style={`font-size: ${clampResults.clamp};`}>Sample Text</div>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>
