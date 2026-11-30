import { ImageResponse } from '@vercel/og';

export const config = {
  runtime: 'edge',
};

const THEMES = {
  red: {
    bg: '#1b1220',
    border: '#a31d1d',
    nameBg: '#660d1b',
    nameBorder: '#ffa3a3',
    nameText: '#ffffff',
    text: '#ffe6a3',
  },
  purple: {
    bg: '#161124',
    border: '#7c3aed',
    nameBg: '#4c1d95',
    nameBorder: '#c4b5fd',
    nameText: '#ffffff',
    text: '#ede9fe',
  },
  blue: {
    bg: '#0f172a',
    border: '#2563eb',
    nameBg: '#1e3a8a',
    nameBorder: '#93c5fd',
    nameText: '#ffffff',
    text: '#e0f2fe',
  },
  dark: {
    bg: '#18181b',
    border: '#52525b',
    nameBg: '#27272a',
    nameBorder: '#a1a1aa',
    nameText: '#ffffff',
    text: '#f4f4f5',
  },
  horror: {
    bg: '#090607',
    border: '#7f1d1d',
    nameBg: '#2b060a',
    nameBorder: '#991b1b',
    nameText: '#fca5a5',
    text: '#e5b8b8',
  },
};

function parseHex(val, fallback) {
  if (!val) return fallback;
  const cleaned = val.replace(/^#/, '').trim();
  return /^[0-9a-fA-F]{3,8}$/.test(cleaned) ? `#${cleaned}` : fallback;
}

function hexToRgba(hex, alpha) {
  const clean = (hex || '#1b1220').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(27, 18, 32, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function isSafeHttpUrl(raw) {
  if (!raw) return '';
  try {
    const u = new URL(raw.trim());
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      return u.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function cleanLine(raw) {
  return String(raw || '').replace(/_/g, ' ').trim();
}

function wrapToMaxLines(rawText, maxCharsPerLine = 42, maxLines = 3) {
  const text = cleanLine(rawText);
  if (!text) return [];

  const lines = [];
  let current = '';

  for (const ch of text) {
    current += ch;
    if (current.length >= maxCharsPerLine) {
      lines.push(current);
      current = '';
      if (lines.length === maxLines) {
        break;
      }
    }
  }

  if (lines.length < maxLines && current.length > 0) {
    lines.push(current);
  } else if (lines.length === maxLines && current.length > 0) {
    const lastIdx = maxLines - 1;
    const base = lines[lastIdx].slice(0, Math.max(0, maxCharsPerLine - 1)).trimEnd();
    lines[lastIdx] = `${base}…`;
  }

  return lines;
}

export default async function handler(req) {
  const { searchParams } = new URL(req.url);

  const themeKey = (searchParams.get('theme') || 'blue').toLowerCase();
  const baseTheme = THEMES[themeKey] || THEMES.blue;
  const isHorror = themeKey === 'horror';

  const colors = {
    bg: parseHex(searchParams.get('bg'), baseTheme.bg),
    border: parseHex(searchParams.get('border'), baseTheme.border),
    nameBg: parseHex(searchParams.get('nameBg'), baseTheme.nameBg),
    nameBorder: parseHex(searchParams.get('nameBorder'), baseTheme.nameBorder),
    nameText: parseHex(searchParams.get('nameText'), baseTheme.nameText),
    text: parseHex(searchParams.get('text'), baseTheme.text),
  };

  const rawName = searchParams.has('name') ? (searchParams.get('name') || '') : '이름';
  const name = cleanLine(rawName).slice(0, 24);

  const bgImgUrl = isSafeHttpUrl(searchParams.get('bgImg') || searchParams.get('charImg'));
  const hasBg = Boolean(bgImgUrl);

  const width = 800;
  const height = hasBg ? 420 : 190;

  const opacityParam = parseFloat(searchParams.get('opacity'));
  const boxAlpha =
    !Number.isNaN(opacityParam) && opacityParam >= 0 && opacityParam <= 1
      ? opacityParam
      : hasBg
        ? 0.78
        : 1;

  const hasAnyLine =
    searchParams.has('line1') || searchParams.has('line2') || searchParams.has('line3');

  const rawInputs = hasAnyLine
    ? [
        searchParams.get('line1') || '',
        searchParams.get('line2') || '',
        searchParams.get('line3') || '',
      ]
    : ['이미지 테스트 중입니다.'];

  const displayLines = [];
  for (const input of rawInputs) {
    const remaining = 3 - displayLines.length;
    if (remaining <= 0) break;
    displayLines.push(...wrapToMaxLines(input, 46, remaining));
  }

  const children = [];

  // 1. 배경 이미지 (있을 때만 캔버스 전체 뒤쪽에 배치)
  if (hasBg) {
    children.push({
      type: 'img',
      props: {
        src: bgImgUrl,
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${width}px`,
          height: `${height}px`,
          objectFit: 'cover',
        },
      },
    });
  }

  // 2. 게임 대사 바 본체 (배경이 있으면 하단에 배치, 없으면 전체 영역 차지)
  const boxHeight = 154;
  const boxTop = hasBg ? height - boxHeight - 18 : 18;

  children.push({
    type: 'div',
    props: {
      style: {
        position: 'absolute',
        left: '24px',
        top: `${boxTop}px`,
        width: `${width - 48}px`,
        height: `${boxHeight}px`,
        backgroundColor: hexToRgba(colors.bg, boxAlpha),
        border: `3px solid ${colors.border}`,
        borderRadius: isHorror ? '4px' : '12px',
        boxShadow: isHorror
          ? 'inset 0 0 28px rgba(127, 29, 29, 0.5)'
          : '0 8px 24px rgba(0, 0, 0, 0.45)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '24px 24px 14px 24px',
        boxSizing: 'border-box',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              color: colors.text,
              fontSize: '19px',
              lineHeight: 1.38,
            },
            children: [0, 1, 2].map((idx) => ({
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  height: '26px',
                  alignItems: 'center',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                },
                children: displayLines[idx] || ' ',
              },
            })),
          },
        },
      ],
    },
  });

  // 3. 이름표 (잘림이 없도록 대사 바 상단 선에 맞춰 안쪽 여백 확보)
  if (name) {
    children.push({
      type: 'div',
      props: {
        style: {
          position: 'absolute',
          left: '42px',
          top: `${Math.max(4, boxTop - 14)}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.nameBg,
          border: `2px solid ${colors.nameBorder}`,
          borderRadius: isHorror ? '2px' : '8px',
          color: colors.nameText,
          fontSize: '15px',
          fontWeight: 'bold',
          padding: '3px 16px',
          whiteSpace: 'nowrap',
        },
        children: name,
      },
    });
  }

  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: `${width}px`,
          height: `${height}px`,
          backgroundColor: colors.bg,
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: 'sans-serif',
        },
        children,
      },
    },
    {
      width,
      height,
    }
  );
}
