<script>
  import * as yaml from 'js-yaml';

  let input = '';
  let output = '';
  let error = '';

  const convert = () => {
    try {
      if (input.trim().startsWith('{')) {
        const obj = JSON.parse(input);
        output = yaml.dump(obj);
        error = '';
      } else {
        const obj = yaml.load(input);
        output = JSON.stringify(obj, null, 2);
        error = '';
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      output = `Error: ${message}`;
      error = message;
    }
  };
</script>

<div class="tool-container">
  <div class="tool-header">
    <h2>JSON ↔ YAML Converter</h2>
    <p>Convert between JSON and YAML formats</p>
  </div>
  <div class="input-container">
    <div class="input-group">
      <label for="json-yaml-input">Input:</label>
      <textarea
        id="json-yaml-input"
        class="input-field"
        rows="10"
        placeholder="Enter JSON or YAML here..."
        bind:value={input}
        class:has-error={!!error}
        on:input={() => (error = '')}
      ></textarea>
    </div>
    <div class="controls-group">
      <button type="button" on:click={convert}>Convert</button>
    </div>
    <div class="output-container">
      <div class="input-group">
        <span class="field-label">Output:</span>
        <pre class="input-field">{output}</pre>
      </div>
    </div>
  </div>
</div>
