<script>
  import prettier from 'prettier/standalone';
  import * as parserHtml from 'prettier/parser-html';

  let input = '';
  let output = '';
  let format = 'prettify';
  let error = '';
  let runId = 0;

  const processHTML = async () => {
    if (!input) {
      output = '';
      error = '';
      return;
    }

    const currentRun = ++runId;

    try {
      if (format === 'minify') {
        const minified = input
          .replace(/\n/g, '')
          .replace(/[\t ]+/g, ' ')
          .replace(/> </g, '><')
          .replace(/<!--.*?-->/g, '')
          .trim();

        if (currentRun === runId) {
          output = minified;
          error = '';
        }
      } else {
        const formatted = await prettier.format(input, {
          parser: 'html',
          plugins: [parserHtml],
          printWidth: 80,
          tabWidth: 2,
          useTabs: false,
          htmlWhitespaceSensitivity: 'css',
          bracketSameLine: false
        });

        if (currentRun === runId) {
          output = formatted;
          error = '';
        }
      }
    } catch (err) {
      if (currentRun === runId) {
        error = err instanceof Error ? err.message : 'Invalid HTML';
        output = '';
      }
    }
  };
</script>

<div class="tool-container">
  <div class="tool-header">
    <h2>HTML {format === 'minify' ? 'Minifier' : 'Formatter'}</h2>
    <p>Clean up and format HTML code</p>
  </div>

  <div class="html-tool">
    <div class="controls">
      <div class="format-buttons">
        <button
          type="button"
          class={format === 'minify' ? 'active' : ''}
          on:click={() => {
            format = 'minify';
            processHTML();
          }}
        >
          Minify
        </button>
        <button
          type="button"
          class={format === 'prettify' ? 'active' : ''}
          on:click={() => {
            format = 'prettify';
            processHTML();
          }}
        >
          Prettify
        </button>
      </div>
    </div>

    <div class="input-output-grid">
      <div class="input-group">
        <label for="html-input">Input HTML:</label>
        <textarea
          id="html-input"
          rows="15"
          placeholder="Paste your HTML here..."
          spellcheck="false"
          class={error ? 'has-error' : ''}
          bind:value={input}
          on:input={processHTML}
        ></textarea>
      </div>

      <div class="input-group">
        <span class="field-label">Output:</span>
        {#if error}
          <div class="error-message">{error}</div>
        {:else}
          <textarea rows="15" readOnly spellcheck="false" bind:value={output}></textarea>
        {/if}
        {#if !error && output}
          <button type="button" class="copy-button" on:click={() => navigator.clipboard.writeText(output)}>
            Copy to Clipboard
          </button>
        {/if}
      </div>
    </div>
  </div>
</div>
