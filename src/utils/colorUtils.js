export const generateRandomHex = () => {
  return '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0').toUpperCase();
};

export const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
};

export const rgbToHsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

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
  return [h * 360, s * 100, l * 100];
};

export const hslToHex = (h, s, l) => {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
};

export const generateByMood = (mood, count) => {
  const colors = [];
  let baseH, baseS, baseL;

  switch(mood) {
    case 'calm':
      baseH = Math.random() * 100 + 140; 
      baseS = 20 + Math.random() * 30;
      baseL = 60 + Math.random() * 20;
      break;
    case 'energetic':
      baseH = Math.random() * 60 - 15; 
      baseS = 70 + Math.random() * 30;
      baseL = 50 + Math.random() * 10;
      break;
    case 'professional':
      baseH = 200 + Math.random() * 40;
      baseS = 10 + Math.random() * 30;
      baseL = 30 + Math.random() * 40;
      break;
    default:
      return generateHarmony(generateRandomHex(), 'random', count);
  }

  for(let i=0; i<count; i++) {
    const h = (baseH + (Math.random() * 40 - 20)) % 360;
    const s = Math.max(0, Math.min(100, baseS + (Math.random() * 20 - 10)));
    const l = Math.max(10, Math.min(90, baseL + (i * (40/count) - 20)));
    colors.push(hslToHex(h, s, l));
  }
  return colors;
};

export const generateHarmony = (baseHex, type, count) => {
  if(['calm', 'energetic', 'professional'].includes(type)) {
    return generateByMood(type, count);
  }

  const rgb = hexToRgb(baseHex);
  const [h, s, l] = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const colors = [baseHex];

  for (let i = 1; i < count; i++) {
    let newH;
    switch (type) {
      case 'analogous': 
        newH = (h + 30 * i) % 360; 
        colors.push(hslToHex(newH, s, l)); 
        break;
      case 'monochromatic': 
        let newL = l - (15 * i);
        if (newL < 10) newL = l + (15 * i);
        colors.push(hslToHex(h, s, Math.max(10, Math.min(95, newL)))); 
        break;
      case 'triadic': 
        newH = (h + 120 * i) % 360; 
        colors.push(hslToHex(newH, s, l)); 
        break;
      case 'complementary': 
        newH = (h + 180 * i) % 360; 
        colors.push(hslToHex(newH, s, l)); 
        break;
      default:
        colors.push(generateRandomHex());
    }
  }
  
  while(colors.length < count) {
    colors.push(generateRandomHex());
  }
  
  return colors.slice(0, count);
};

export const getContrastRatio = (hex1, hex2) => {
  const getLuminance = (hex) => {
    const rgb = hexToRgb(hex);
    const a = [rgb.r, rgb.g, rgb.b].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

export const getAccessibilityLevel = (ratio) => {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
};