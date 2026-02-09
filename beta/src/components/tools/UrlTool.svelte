<script>
  let input = '';
  let mode = 'encode';
  let output = '';
  let component = 'full';
  let error = '';

  const processUrl = () => {
    try {
      if (mode === 'encode') {
        output = component === 'full'
          ? encodeURI(input)
          : encodeURIComponent(input);
      } else {
        output = component === 'full'
          ? decodeURI(input)
          : decodeURIComponent(input);
      }
      error = '';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid input';
      output = `Error: ${message}`;
      error = message;
    }
  };
</script>

<div class="tool-container">
  <h2>URL Encoder/Decoder</h2>
  <div class="input-container">
    <div class="input-group">
      <label for="url-input">Input:</label>
      <textarea
        id="url-input"
        class="input-field"
        rows="8"
        placeholder={`Enter ${mode === 'encode' ? 'URL to encode' : 'encoded URL to decode'}...`}
        bind:value={input}
        class:has-error={!!error}
        on:input={() => (error = '')}
      ></textarea>
    </div>
  </div>
  <div class="controls-group">
    <label>
      <input
        type="radio"
        name="url-mode"
        checked={mode === 'encode'}
        on:change={() => (mode = 'encode')}
      /> Encode
    </label>
    <label>
      <input
        type="radio"
        name="url-mode"
        checked={mode === 'decode'}
        on:change={() => (mode = 'decode')}
      /> Decode
    </label>
    <label>
      <input
        type="radio"
        name="url-component"
        checked={component === 'full'}
        on:change={() => (component = 'full')}
      /> Full URL
    </label>
    <label>
      <input
        type="radio"
        name="url-component"
        checked={component === 'component'}
        on:change={() => (component = 'component')}
      /> URL Component
    </label>
    <button type="button" on:click={processUrl}>
      {mode === 'encode' ? 'Encode' : 'Decode'}
    </button>
  </div>
  <div class="output-container">
    <h3>Output:</h3>
    <pre class="url-output">{output}</pre>
  </div>
</div>
