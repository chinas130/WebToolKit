<script>
  import CryptoJS from 'crypto-js';

  let input = '';
  let algorithm = 'md5';
  let output = '';

  const algorithms = {
    md5: CryptoJS.MD5,
    sha1: CryptoJS.SHA1,
    sha256: CryptoJS.SHA256,
    sha512: CryptoJS.SHA512
  };

  const generateHash = () => {
    const hash = algorithms[algorithm](input).toString();
    output = hash;
  };
</script>

<div class="tool-container">
  <h2>Hash Generator</h2>

  <div class="algorithm-selector">
    {#each Object.keys(algorithms) as algo}
      <label>
        <input
          type="radio"
          name="hash-algorithm"
          value={algo}
          checked={algorithm === algo}
          on:change={(event) => (algorithm = event.currentTarget.value)}
        />
        {algo.toUpperCase()}
      </label>
    {/each}
  </div>

  <textarea
    class="input-field"
    rows="8"
    placeholder="Enter text to hash..."
    bind:value={input}
  ></textarea>

  <button type="button" on:click={generateHash}>Generate Hash</button>

  <div class="output-container">
    <h3>Output:</h3>
    <pre class="hash-output">{output}</pre>
  </div>
</div>
