<script>
  let input = '';
  let output = '';
  let mode = 'encode';
  let error = '';

  const convert = () => {
    try {
      if (mode === 'encode') {
        output = btoa(input);
      } else {
        output = atob(input);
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
  <div class="tool-header">
    <h2>Base64 Encoder/Decoder</h2>
    <p>Convert text to and from Base64 encoding</p>
  </div>

  <div class="input-container">
    <div class="input-group">
      <label for="base64-input">Input:</label>
      <textarea
        id="base64-input"
        class="input-field textarea"
        bind:value={input}
        placeholder={mode === 'encode' ? 'Enter text to encode' : 'Enter base64 to decode'}
        class:has-error={!!error}
        on:input={() => (error = '')}
      ></textarea>
    </div>

    <div class="controls-group">
      <label>
        <input
          type="radio"
          name="base64-mode"
          checked={mode === 'encode'}
          on:change={() => (mode = 'encode')}
        /> Encode
      </label>
      <label>
        <input
          type="radio"
          name="base64-mode"
          checked={mode === 'decode'}
          on:change={() => (mode = 'decode')}
        /> Decode
      </label>
      <button type="button" on:click={convert}>Convert</button>
    </div>
  </div>

  <div class="output-container">
    <div class="input-group">
      <span class="field-label">Output:</span>
      <pre class="input-field">{output}</pre>
    </div>
  </div>
</div>
