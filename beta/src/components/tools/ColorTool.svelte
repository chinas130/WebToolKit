<script>
  let baseColor = '#3498db';
  let format = 'hex';
  let scheme = 'monochromatic';
  let palette = [];
  let contrast = { ratio: 0, passes: false };
  let isHexValid = true;

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      : { r: 0, g: 0, b: 0 };
  };

  const rgbToHex = ({ r, g, b }) =>
    `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;

  const rgbToHsl = ({ r, g, b }) => {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s;
    const l = (max + min) / 2;

    if (max === min) {
      h = 0;
      s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
      }

      h /= 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  const hslToRgb = ({ h, s, l }) => {
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

    return {
      r: Math.round(255 * f(0)),
      g: Math.round(255 * f(8)),
      b: Math.round(255 * f(4))
    };
  };

  const convertColor = (color, to) => {
    const rgb = hexToRgb(color);

    switch (to) {
      case 'hex':
        return color;
      case 'rgb':
        return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      case 'hsl': {
        const hsl = rgbToHsl(rgb);
        return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`;
      }
      default:
        return color;
    }
  };

  const adjustHue = (color, amount) => {
    const rgb = hexToRgb(color);
    const hsl = rgbToHsl(rgb);
    hsl.h = (hsl.h + amount + 360) % 360;
    return rgbToHex(hslToRgb(hsl));
  };

  const adjustLightness = (color, amount) => {
    const rgb = hexToRgb(color);
    const hsl = rgbToHsl(rgb);
    hsl.l = Math.max(0, Math.min(100, hsl.l + amount));
    return rgbToHex(hslToRgb(hsl));
  };

  const createPalette = (colorBase, colorScheme, outputFormat) => {
    const colors = [];

    switch (colorScheme) {
      case 'monochromatic':
        colors.push(
          adjustLightness(colorBase, 40),
          adjustLightness(colorBase, 20),
          colorBase,
          adjustLightness(colorBase, -20),
          adjustLightness(colorBase, -40)
        );
        break;
      case 'analogous':
        colors.push(
          adjustHue(colorBase, -30),
          adjustHue(colorBase, -15),
          colorBase,
          adjustHue(colorBase, 15),
          adjustHue(colorBase, 30)
        );
        break;
      case 'complementary':
        colors.push(
          adjustLightness(colorBase, 20),
          colorBase,
          adjustLightness(colorBase, -20),
          adjustHue(colorBase, 180),
          adjustLightness(adjustHue(colorBase, 180), 20)
        );
        break;
      case 'triadic':
        colors.push(colorBase, adjustHue(colorBase, 120), adjustHue(colorBase, 240));
        break;
      case 'split-complementary':
        colors.push(colorBase, adjustHue(colorBase, 150), adjustHue(colorBase, 210));
        break;
    }

    return colors.map((color) => convertColor(color, outputFormat));
  };

  const getContrast = (color1, color2) => {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);

    const luminance = (rgb) => {
      const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((value) => {
        value /= 255;
        return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const l1 = luminance(rgb1);
    const l2 = luminance(rgb2);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    return { ratio, passes: ratio >= 4.5 };
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  $: isHexValid = /^#([0-9a-fA-F]{6})$/.test(baseColor.trim());
  $: palette = isHexValid ? createPalette(baseColor, scheme, format) : [];
  $: contrast = isHexValid ? getContrast(baseColor, '#FFFFFF') : { ratio: 0, passes: false };
</script>

<div class="tool-container">
  <div class="tool-header">
    <h2>Color Palette Generator</h2>
    <p>Generate color schemes and check contrast ratios</p>
  </div>

  <div class="input-container">
    <div class="color-picker-section">
      <label for="base-color-input">Base Color:</label>
      <input type="color" bind:value={baseColor} class="color-picker" aria-label="Base color picker" />
      <input
        id="base-color-input"
        type="text"
        bind:value={baseColor}
        class="input-field color-input"
        class:has-error={!isHexValid}
      />
    </div>

    <div class="controls-group">
      <div class="format-selector">
        <h3>Color Format:</h3>
        {#each ['hex', 'rgb', 'hsl'] as f}
          <label class="radio-label">
            <input type="radio" name="color-format" checked={format === f} on:change={() => (format = f)} />
            {f.toUpperCase()}
          </label>
        {/each}
      </div>

      <div class="scheme-selector">
        <h3>Color Scheme:</h3>
        {#each ['monochromatic', 'analogous', 'complementary', 'triadic', 'split-complementary'] as s}
          <label class="radio-label">
            <input type="radio" name="color-scheme" checked={scheme === s} on:change={() => (scheme = s)} />
            {s
              .split('-')
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ')}
          </label>
        {/each}
      </div>
    </div>
  </div>

  <div class="output-container">
    <h3>Generated Palette:</h3>
    <div class="palette-preview">
      {#each palette as color}
        <button
          type="button"
          class="color-swatch"
          style={`background-color: ${color};`}
          on:click={() => copyToClipboard(color)}
          title="Click to copy"
        >
          <span>{color}</span>
        </button>
      {/each}
    </div>

    <div class="contrast-checker">
      <h3>Contrast with White:</h3>
      <div class="contrast-info">
        <p>Ratio: {contrast.ratio.toFixed(2)}</p>
        <p class={contrast.passes ? 'passes' : 'fails'}>
          {contrast.passes ? '✓ Passes WCAG AA' : '✗ Fails WCAG AA'}
        </p>
      </div>
    </div>
  </div>
</div>
