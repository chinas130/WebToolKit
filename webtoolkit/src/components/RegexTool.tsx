import { useState, useEffect } from 'react';
import './RegexTool.css';

export default function RegexTool() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [testText, setTestText] = useState('');
  const [matches, setMatches] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [groups, setGroups] = useState<string[][]>([]);

  const availableFlags = [
    { flag: 'g', label: 'Global search' },
    { flag: 'i', label: 'Case-insensitive' },
    { flag: 'm', label: 'Multiline mode' },
    { flag: 's', label: 'Dot matches newlines' },
    { flag: 'u', label: 'Unicode support' },
    { flag: 'y', label: 'Sticky search' }
  ];

  useEffect(() => {
    if (!pattern) {
      setMatches([]);
      setGroups([]);
      setError('');
      return;
    }

    try {
      const regex = new RegExp(pattern, flags);
      const foundMatches: string[] = [];
      const foundGroups: string[][] = [];
      
      let match;
      while ((match = regex.exec(testText)) !== null) {
        foundMatches.push(match[0]);
        if (match.length > 1) {
          foundGroups.push(match.slice(1));
        }
        if (!flags.includes('g')) break;
      }

      setMatches(foundMatches);
      setGroups(foundGroups);
      setError('');
    } catch (e: any) {
      setError(e.message);
      setMatches([]);
      setGroups([]);
    }
  }, [pattern, flags, testText]);

  return (
    <div className="regex-tool">
      <div className="regex-header">
        <h2>Regular Expression Tester</h2>
        <p>Test and debug your regular expressions with real-time matching</p>
      </div>

      <div className="regex-pattern-container">
        <div className="input-group">
          <label htmlFor="pattern">Pattern:</label>
          <input
            id="pattern"
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Enter regex pattern... (e.g. \b\w+@\w+\.\w+\b)"
            className="pattern-input"
          />
        </div>

        <div className="flags-container">
          {availableFlags.map(({ flag, label }) => (
            <label key={flag} className="flag-checkbox">
              <input
                type="checkbox"
                checked={flags.includes(flag)}
                onChange={(e) => {
                  setFlags(prev => 
                    e.target.checked 
                      ? prev + flag 
                      : prev.replace(flag, '')
                  );
                }}
              />
              <span className="flag-name">{flag}</span>
              <span className="flag-description">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span> {error}
        </div>
      )}

      <div className="input-group">
        <label htmlFor="testString">Test String:</label>
        <textarea
          id="testString"
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          placeholder="Enter text to test against..."
          rows={6}
          className="test-input"
        />
      </div>

      <div className="matches-container">
        <h3>Matches ({matches.length})</h3>
        {matches.length > 0 ? (
          <ul className="matches-list">
            {matches.map((match, i) => (
              <li key={i} className="match-item">
                <pre className="match-text">{match}</pre>
                {groups[i]?.length > 0 && (
                  <div className="groups">
                    <h4>Groups:</h4>
                    {groups[i].map((group, j) => (
                      <div key={j} className="group-item">
                        <span className="group-number">{j + 1}:</span>
                        <pre className="group-text">{group}</pre>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-matches">No matches found</p>
        )}
      </div>
    </div>
  );
}
