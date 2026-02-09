<script>
  let pattern = '';
  let flags = 'g';
  let testText = '';
  let matches = [];
  let groups = [];
  let error = '';

  const availableFlags = [
    { flag: 'g', label: 'Global search' },
    { flag: 'i', label: 'Case-insensitive' },
    { flag: 'm', label: 'Multiline mode' },
    { flag: 's', label: 'Dot matches newlines' },
    { flag: 'u', label: 'Unicode support' },
    { flag: 'y', label: 'Sticky search' }
  ];

  const toggleFlag = (flag, enabled) => {
    flags = enabled ? flags + flag : flags.replace(flag, '');
  };

  $: {
    if (!pattern) {
      matches = [];
      groups = [];
      error = '';
    } else {
      try {
        const regex = new RegExp(pattern, flags);
        const foundMatches = [];
        const foundGroups = [];

        let match;
        while ((match = regex.exec(testText)) !== null) {
          foundMatches.push(match[0]);
          if (match.length > 1) {
            foundGroups.push(match.slice(1));
          }
          if (!flags.includes('g')) break;
        }

        matches = foundMatches;
        groups = foundGroups;
        error = '';
      } catch (err) {
        error = err instanceof Error ? err.message : 'Invalid regex';
        matches = [];
        groups = [];
      }
    }
  }
</script>

<div class="regex-tool">
  <div class="regex-header">
    <h2>Regular Expression Tester</h2>
    <p>Test and debug your regular expressions with real-time matching</p>
  </div>

  <div class="regex-pattern-container">
    <div class="input-group">
      <label for="pattern">Pattern:</label>
      <input
        id="pattern"
        type="text"
        bind:value={pattern}
        placeholder="Enter regex pattern... (e.g. \b\w+@\w+\.\w+\b)"
        class="pattern-input"
        class:has-error={!!error}
      />
    </div>

    <div class="flags-container">
      {#each availableFlags as { flag, label }}
        <label class="flag-checkbox">
          <input
            type="checkbox"
            checked={flags.includes(flag)}
            on:change={(event) => toggleFlag(flag, event.currentTarget.checked)}
          />
          <span class="flag-name">{flag}</span>
          <span class="flag-description">{label}</span>
        </label>
      {/each}
    </div>
  </div>

  {#if error}
    <div class="error-message">
      <span class="error-icon">⚠️</span> {error}
    </div>
  {/if}

  <div class="input-group">
    <label for="testString">Test String:</label>
    <textarea
      id="testString"
      bind:value={testText}
      placeholder="Enter text to test against..."
      rows="6"
      class="test-input"
    ></textarea>
  </div>

  <div class="matches-container">
    <h3>Matches ({matches.length})</h3>
    {#if matches.length > 0}
      <ul class="matches-list">
        {#each matches as match, i}
          <li class="match-item">
            <pre class="match-text">{match}</pre>
            {#if groups[i] && groups[i].length > 0}
              <div class="groups">
                <h4>Groups:</h4>
                {#each groups[i] as group, j}
                  <div class="group-item">
                    <span class="group-number">{j + 1}:</span>
                    <pre class="group-text">{group}</pre>
                  </div>
                {/each}
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="no-matches">No matches found</p>
    {/if}
  </div>
</div>
