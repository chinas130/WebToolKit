<script>
  let input = '';
  let decoded = { header: '', payload: '', signature: '' };
  let error = '';

  const decodeJwt = () => {
    try {
      const [header, payload, signature] = input.split('.');
      decoded = {
        header: JSON.stringify(JSON.parse(atob(header)), null, 2),
        payload: JSON.stringify(JSON.parse(atob(payload)), null, 2),
        signature: signature || ''
      };
      error = '';
    } catch (err) {
      decoded = {
        header: 'Error parsing header',
        payload: 'Error parsing payload',
        signature: 'Invalid JWT'
      };
      error = 'Invalid JWT';
    }
  };
</script>

<div class="tool-container">
  <div class="tool-header">
    <h2>JWT Decoder</h2>
    <p>Decode your JWT tokens</p>
  </div>

  <div class="input-container">
    <div class="input-group">
      <label for="jwt-input">JWT Token:</label>
      <textarea
        id="jwt-input"
        class="input-field textarea"
        placeholder="Paste your JWT token here"
        bind:value={input}
        class:has-error={!!error}
        on:input={() => (error = '')}
      ></textarea>
    </div>

    <div class="controls-group">
      <button type="button" on:click={decodeJwt}>Decode</button>
    </div>
  </div>

  <div class="output-container">
    <h3>Header</h3>
    <pre>{decoded.header}</pre>

    <h3>Payload</h3>
    <pre>{decoded.payload}</pre>

    <h3>Signature</h3>
    <pre style="word-break: break-all;">{decoded.signature}</pre>
  </div>
</div>
