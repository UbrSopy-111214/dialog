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

  const themeKey = (searchParams.get('theme') || 'red').toLowerCase();
  const baseTheme = THEMES[themeKey] || THEMES.red;
  const isHorror = themeKey === 'horror';

  const colors = {
    bg: parseHex(searchParams.get('bg'), baseTheme.bg),
    border: parseHex(searchParams.get('border'), baseTheme.border),
    nameBg: parseHex(searchParams.get('nameBg'), baseTheme.nameBg),
    nameBorder: parseHex(searchParams.get('nameBorder'), baseTheme.nameBorder),
    nameText: parseHex(searchParams.get('nameText'), baseTheme.nameText),
    text: parseHex(searchParams.get('text'), baseTheme.text),
  };

  const rawName = searchParams.has('name') ? (searchParams.get('name') || '') : '소피';
  const name = cleanLine(rawName).slice(0, 24);

  const bgImgUrl = isSafeHttpUrl(searchParams.get('bgImg'));
  const charImgUrl = isSafeHttpUrl(searchParams.get('charImg'));
  const hasAnyImage = Boolean(bgImgUrl || charImgUrl);

  const opacityParam = parseFloat(searchParams.get('opacity'));
  const panelAlpha =
    !Number.isNaN(opacityParam) && opacityParam >= 0 && opacityParam <= 1
      ? opacityParam
      : hasAnyImage
        ? 0.68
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
    const wrapped = wrapToMaxLines(input, 42, remaining);
    displayLines.push(...wrapped);
  }

  // 전체 캔버스: 이미지가 있을 때는 위쪽까지 넉넉히 보이도록 600x240, 이미지가 없으면 600x170
  const canvasHeight = hasAnyImage ? 240 : 170;
  // 대사 바 본체 위치 및 높이 (하단에 배치해 위쪽 이미지와 이름표 돌출 공간 확보)
  const boxTop = hasAnyImage ? 72 : 16;
  const boxHeight = hasAnyImage ? 156 : 142;

  const canvasChildren = [];

  // 1. 전체 캔버스 뒤쪽 이미지 레이어 (위쪽까지 잘리지 않게 전체 영역에 배치)
  if (bgImgUrl) {
    canvasChildren.push({
      type: 'img',
      props: {
        src: bgImgUrl,
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '600px',
          height: `${canvasHeight}px`,
          objectFit: 'cover',
          objectPosition: 'center top',
          opacity: 0.9,
        },
      },
    });
  }

  if (charImgUrl) {
    canvasChildren.push({
      type: 'img',
      props: {
        src: charImgUrl,
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '600px',
          height: `${canvasHeight}px`,
          objectFit: 'cover',
          objectPosition: 'center 15%',
          opacity: bgImgUrl ? 0.6 : 0.9,
        },
      },
    });
  }

  // 2. 반투명 대사 바 본체 (이미지 위에 올라감)
  canvasChildren.push({
    type: 'div',
    props: {
      style: {
        position: 'absolute',
        top: `${boxTop}px`,
        left: '10px',
        width: '580px',
        height: `${boxHeight}px`,
        backgroundColor: hexToRgba(colors.bg, panelAlpha),
        border: `4px solid ${colors.border}`,
        borderRadius: isHorror ? '4px' : '12px',
        boxShadow: isHorror ? 'inset 0 0 28px rgba(127, 29, 29, 0.45)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '18px 18px 10px 18px',
        boxSizing: 'border-box',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '4px',
              width: '100%',
              color: colors.text,
              fontSize: '17px',
              lineHeight: 1.32,
            },
            children: [0, 1, 2].map((idx) => ({
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  height: '23px',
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

  // 3. 이름표 (대사 바 상단 경계선 위로 살짝 올라오되 캔버스 위쪽 잘림 없이 배치)
  if (name) {
    canvasChildren.push({
      type: 'div',
      props: {
        style: {
          position: 'absolute',
          top: `${Math.max(2, boxTop - 15)}px`,
          left: '26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.nameBg,
          border: `1.5px solid ${colors.nameBorder}`,
          borderRadius: isHorror ? '2px' : '6px',
          color: colors.nameText,
          fontSize: '14px',
          fontWeight: 'bold',
          letterSpacing: isHorror ? '1.2px' : '0px',
          padding: '2px 14px',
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
          width: '600px',
          height: `${canvasHeight}px`,
          backgroundColor: colors.bg,
          display: 'flex',
          position: 'relative',
          boxSizing: 'border-box',
          fontFamily: 'sans-serif',
        },
        children: canvasChildren,
      },
    },
    {
      width: 600,
      height: canvasHeight,
    }
  );
}
