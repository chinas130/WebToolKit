<script>
  let layoutType = 'flexbox';
  let items = 3;
  let flexSettings = {
    direction: 'row',
    justify: 'flex-start',
    align: 'stretch',
    wrap: false,
    gap: 10
  };
  let gridSettings = {
    template: '3-equal',
    columns: '1fr 1fr 1fr',
    rows: 'auto',
    gap: 10
  };

  const generateCSSCode = () => {
    if (layoutType === 'flexbox') {
      return `.container {\n  display: flex;\n  flex-direction: ${flexSettings.direction};\n  justify-content: ${flexSettings.justify};\n  align-items: ${flexSettings.align};\n  flex-wrap: ${flexSettings.wrap ? 'wrap' : 'nowrap'};\n  gap: ${flexSettings.gap}px;\n}`;
    }

    return `.container {\n  display: grid;\n  grid-template-columns: ${gridSettings.columns};\n  grid-template-rows: ${gridSettings.rows};\n  gap: ${gridSettings.gap}px;\n}`;
  };

  const getPreviewStyle = () => {
    if (layoutType === 'flexbox') {
      return `display:flex;flex-direction:${flexSettings.direction};justify-content:${flexSettings.justify};align-items:${flexSettings.align};flex-wrap:${flexSettings.wrap ? 'wrap' : 'nowrap'};gap:${flexSettings.gap}px;`;
    }

    return `display:grid;grid-template-columns:${gridSettings.columns};grid-template-rows:${gridSettings.rows};gap:${gridSettings.gap}px;`;
  };

  const updateGridTemplate = (template) => {
    const templates = {
      custom: { cols: gridSettings.columns, rows: gridSettings.rows },
      '2-equal': { cols: '1fr 1fr', rows: 'auto' },
      '3-equal': { cols: '1fr 1fr 1fr', rows: 'auto' },
      '2-1': { cols: '2fr 1fr', rows: 'auto' },
      '1-2': { cols: '1fr 2fr', rows: 'auto' },
      'holy-grail': { cols: '200px 1fr 200px', rows: 'auto 1fr auto' }
    };

    gridSettings = {
      ...gridSettings,
      template,
      columns: templates[template].cols,
      rows: templates[template].rows
    };
  };

  const copyCSS = () => navigator.clipboard.writeText(generateCSSCode());

  $: isFlexGapInvalid = flexSettings.gap < 0 || flexSettings.gap > 50 || Number.isNaN(flexSettings.gap);
  $: isGridGapInvalid = gridSettings.gap < 0 || gridSettings.gap > 50 || Number.isNaN(gridSettings.gap);
  $: isItemsInvalid = items < 1 || items > 12 || Number.isNaN(items);
</script>

<div class="tool-container">
  <div class="tool-header">
    <h2>Layout Generator</h2>
    <p>Visual constructor for Flexbox and Grid layouts</p>
  </div>

  <div class="layout-controls">
    <div class="layout-type-selector">
      <button
        type="button"
        class={layoutType === 'flexbox' ? 'active' : ''}
        on:click={() => (layoutType = 'flexbox')}
      >
        Flexbox
      </button>
      <button
        type="button"
        class={layoutType === 'grid' ? 'active' : ''}
        on:click={() => (layoutType = 'grid')}
      >
        Grid
      </button>
    </div>

    {#if layoutType === 'flexbox'}
      <div class="flex-controls">
        <div class="control-group">
          <label for="flex-direction">Direction:</label>
          <select
            id="flex-direction"
            value={flexSettings.direction}
            on:change={(event) =>
              (flexSettings = { ...flexSettings, direction: event.currentTarget.value })}
          >
            <option value="row">Row</option>
            <option value="row-reverse">Row Reverse</option>
            <option value="column">Column</option>
            <option value="column-reverse">Column Reverse</option>
          </select>
        </div>

        <div class="control-group">
          <label for="flex-justify">Justify Content:</label>
          <select
            id="flex-justify"
            value={flexSettings.justify}
            on:change={(event) =>
              (flexSettings = { ...flexSettings, justify: event.currentTarget.value })}
          >
            <option value="flex-start">Start</option>
            <option value="flex-end">End</option>
            <option value="center">Center</option>
            <option value="space-between">Space Between</option>
            <option value="space-around">Space Around</option>
            <option value="space-evenly">Space Evenly</option>
          </select>
        </div>

        <div class="control-group">
          <label for="flex-align">Align Items:</label>
          <select
            id="flex-align"
            value={flexSettings.align}
            on:change={(event) =>
              (flexSettings = { ...flexSettings, align: event.currentTarget.value })}
          >
            <option value="flex-start">Start</option>
            <option value="flex-end">End</option>
            <option value="center">Center</option>
            <option value="stretch">Stretch</option>
            <option value="baseline">Baseline</option>
          </select>
        </div>

        <div class="control-group">
          <label>
            <input
              type="checkbox"
              checked={flexSettings.wrap}
              on:change={(event) =>
                (flexSettings = { ...flexSettings, wrap: event.currentTarget.checked })}
            />
            Wrap items
          </label>
        </div>

        <div class="control-group">
          <label for="flex-gap">Gap (px):</label>
          <input
            id="flex-gap"
            type="number"
            min="0"
            max="50"
            value={flexSettings.gap}
            on:input={(event) =>
              (flexSettings = {
                ...flexSettings,
                gap: parseInt(event.currentTarget.value, 10) || 0
              })}
            class:has-error={isFlexGapInvalid}
          />
        </div>
      </div>
    {:else}
      <div class="grid-controls">
        <div class="control-group">
          <label for="grid-template">Template:</label>
          <select
            id="grid-template"
            value={gridSettings.template}
            on:change={(event) => updateGridTemplate(event.currentTarget.value)}
          >
            <option value="custom">Custom</option>
            <option value="2-equal">2 Equal Columns</option>
            <option value="3-equal">3 Equal Columns</option>
            <option value="2-1">2:1 Split</option>
            <option value="1-2">1:2 Split</option>
            <option value="holy-grail">Holy Grail Layout</option>
          </select>
        </div>

        <div class="control-group">
          <label for="grid-columns">Columns:</label>
          <input
            id="grid-columns"
            type="text"
            value={gridSettings.columns}
            on:input={(event) =>
              (gridSettings = {
                ...gridSettings,
                template: 'custom',
                columns: event.currentTarget.value
              })}
            placeholder="e.g. 1fr 2fr 1fr"
          />
        </div>

        <div class="control-group">
          <label for="grid-rows">Rows:</label>
          <input
            id="grid-rows"
            type="text"
            value={gridSettings.rows}
            on:input={(event) =>
              (gridSettings = {
                ...gridSettings,
                template: 'custom',
                rows: event.currentTarget.value
              })}
            placeholder="e.g. auto 1fr auto"
          />
        </div>

        <div class="control-group">
          <label for="grid-gap">Gap (px):</label>
          <input
            id="grid-gap"
            type="number"
            min="0"
            max="50"
            value={gridSettings.gap}
            on:input={(event) =>
              (gridSettings = {
                ...gridSettings,
                gap: parseInt(event.currentTarget.value, 10) || 0
              })}
            class:has-error={isGridGapInvalid}
          />
        </div>
      </div>
    {/if}

    <div class="control-group">
      <label for="layout-items">Number of items:</label>
      <input
        id="layout-items"
        type="number"
        min="1"
        max="12"
        bind:value={items}
        on:input={(event) => (items = parseInt(event.currentTarget.value, 10) || 1)}
        class:has-error={isItemsInvalid}
      />
    </div>
  </div>

  <div class="preview-section">
    <h3>Preview:</h3>
    <div class="preview-container" style={getPreviewStyle()}>
      {#each Array(items) as _, i}
        <div class="preview-item">Item {i + 1}</div>
      {/each}
    </div>
  </div>

  <div class="code-section">
    <h3>Generated CSS:</h3>
    <pre class="code-output">{generateCSSCode()}</pre>
    <button type="button" class="copy-button" on:click={copyCSS}>Copy CSS</button>
  </div>
</div>
