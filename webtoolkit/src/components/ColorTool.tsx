import { useState, useEffect } from 'react';
import './tools.css';
import './ColorTool.css';

type ColorFormat = 'hex' | 'rgb' | 'hsl';
type ColorScheme = 'monochromatic' | 'analogous' | 'complementary' | 'triadic' | 'split-complementary';

interface RGB { r: number; g: number; b: number; }
interface HSL { h: number; s: number; l: number; }

export default function ColorTool() {
  const [baseColor, setBaseColor] = useState('#3498db');
  const [format, setFormat] = useState<ColorFormat>('hex');
  const [scheme, setScheme] = useState<ColorScheme>('monochromatic');
  const [palette, setPalette] = useState<string[]>([]);
  const [contrast, setContrast] = useState<{ ratio: number; passes: boolean }>({ ratio: 0, passes: false });

  useEffect(() => {
    generatePalette();
    checkContrast(baseColor, '#FFFFFF');
  }, [baseColor, scheme]);

  const hexToRgb = (hex: string): RGB => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  };

  const rgbToHex = ({ r, g, b }: RGB): string => {
    return '#' + [r, g, b]
      .map(x => x.toString(16).padStart(2, '0'))
      .join('');
  };

  const rgbToHsl = ({ r, g, b }: RGB): HSL => {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }

      h /= 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  const hslToRgb = ({ h, s, l }: HSL): RGB => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

    return {
      r: Math.round(255 * f(0)),
      g: Math.round(255 * f(8)),
      b: Math.round(255 * f(4))
    };
  };

  const convertColor = (color: string, to: ColorFormat): string => {
    const rgb = hexToRgb(color);
    
    switch (to) {
      case 'hex':
        return color;
      case 'rgb':
        return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      case 'hsl':
        const hsl = rgbToHsl(rgb);
        return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`;
      default:
        return color;
    }
  };

  const adjustHue = (color: string, amount: number): string => {
    const rgb = hexToRgb(color);
    const hsl = rgbToHsl(rgb);
    hsl.h = (hsl.h + amount) % 360;
    return rgbToHex(hslToRgb(hsl));
  };

  const adjustLightness = (color: string, amount: number): string => {
    const rgb = hexToRgb(color);
    const hsl = rgbToHsl(rgb);
    hsl.l = Math.max(0, Math.min(100, hsl.l + amount));
    return rgbToHex(hslToRgb(hsl));
  };

  const generatePalette = () => {
    const colors: string[] = [];
    
    switch (scheme) {
      case 'monochromatic':
        colors.push(
          adjustLightness(baseColor, 40),
          adjustLightness(baseColor, 20),
          baseColor,
          adjustLightness(baseColor, -20),
          adjustLightness(baseColor, -40)
        );
        break;

      case 'analogous':
        colors.push(
          adjustHue(baseColor, -30),
          adjustHue(baseColor, -15),
          baseColor,
          adjustHue(baseColor, 15),
          adjustHue(baseColor, 30)
        );
        break;

      case 'complementary':
        colors.push(
          adjustLightness(baseColor, 20),
          baseColor,
          adjustLightness(baseColor, -20),
          adjustHue(baseColor, 180),
          adjustLightness(adjustHue(baseColor, 180), 20)
        );
        break;

      case 'triadic':
        colors.push(
          baseColor,
          adjustHue(baseColor, 120),
          adjustHue(baseColor, 240)
        );
        break;

      case 'split-complementary':
        colors.push(
          baseColor,
          adjustHue(baseColor, 150),
          adjustHue(baseColor, 210)
        );
        break;
    }

    setPalette(colors.map(color => convertColor(color, format)));
  };

  const checkContrast = (color1: string, color2: string) => {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);

    const luminance = (rgb: RGB) => {
      const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(value => {
        value /= 255;
        return value <= 0.03928
          ? value / 12.92
          : Math.pow((value + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const l1 = luminance(rgb1);
    const l2 = luminance(rgb2);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    setContrast({
      ratio,
      passes: ratio >= 4.5 // WCAG AA standard for normal text
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="tool-container">
      <div className="tool-header">
        <h2>Color Palette Generator</h2>
        <p>Generate color schemes and check contrast ratios</p>
      </div>

      <div className="input-container">
        <div className="color-picker-section">
          <label>Base Color:</label>
          <input
            type="color"
            value={baseColor}
            onChange={(e) => setBaseColor(e.target.value)}
            className="color-picker"
          />
          <input
            type="text"
            value={baseColor}
            onChange={(e) => setBaseColor(e.target.value)}
            className="input-field color-input"
          />
        </div>

        <div className="controls-group">
          <div className="format-selector">
            <h3>Color Format:</h3>
            {['hex', 'rgb', 'hsl'].map((f) => (
              <label key={f} className="radio-label">
                <input
                  type="radio"
                  checked={format === f}
                  onChange={() => {
                    setFormat(f as ColorFormat);
                    generatePalette();
                  }}
                />
                {f.toUpperCase()}
              </label>
            ))}
          </div>

          <div className="scheme-selector">
            <h3>Color Scheme:</h3>
            {[
              'monochromatic',
              'analogous',
              'complementary',
              'triadic',
              'split-complementary'
            ].map((s) => (
              <label key={s} className="radio-label">
                <input
                  type="radio"
                  checked={scheme === s}
                  onChange={() => setScheme(s as ColorScheme)}
                />
                {s.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="output-container">
        <h3>Generated Palette:</h3>
        <div className="palette-preview">
          {palette.map((color, index) => (
            <div
              key={index}
              className="color-swatch"
              style={{ backgroundColor: color }}
              onClick={() => copyToClipboard(color)}
              title="Click to copy"
            >
              <span>{color}</span>
            </div>
          ))}
        </div>

        <div className="contrast-checker">
          <h3>Contrast with White:</h3>
          <div className="contrast-info">
            <p>Ratio: {contrast.ratio.toFixed(2)}</p>
            <p className={contrast.passes ? 'passes' : 'fails'}>
              {contrast.passes ? '✓ Passes WCAG AA' : '✗ Fails WCAG AA'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}