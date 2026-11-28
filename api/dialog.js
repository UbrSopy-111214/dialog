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

// 가로폭(글자 수 기준)을 넘길 때마다 줄을 새로 하나씩 추가하는 함수
function splitIntoWrappedLines(rawText, maxCharsPerLine = 30) {
  const normalized = String(rawText || '').replace(/_/g, ' ');
  if (normalized.length === 0) return [''];

  const result = [];
  // 명시적 개행(\n)이 있으면 먼저 나누고, 각 줄이 길면 maxCharsPerLine 단위로 새 줄 추가
  const paragraphs = normalized.split('\n');

  for (const para of paragraphs) {
    if (para.length === 0) {
      result.push('');
      continue;
    }
    let current = '';
    for (const ch of para) {
      current += ch;
      if (current.length >= maxCharsPerLine) {
        result.push(current);
        current = '';
      }
    }
    if (current.length > 0) {
      result.push(current);
    }
  }

  return result;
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

  const name = searchParams.has('name')
    ? (searchParams.get('name') || '').replace(/_/g, ' ')
    : '소피';

  // 입력된 파라미터에서 실제 줄 목록 추출
  const rawInputs = [];
  for (let i = 1; i <= 30; i++) {
    if (searchParams.has(`line${i}`)) {
      rawInputs.push(searchParams.get(`line${i}`) || '');
    }
  }
  if (searchParams.has('text')) {
    rawInputs.push(searchParams.get('text') || '');
  }

  const hasAnyTextParam = rawInputs.length > 0;
  if (!hasAnyTextParam) {
    rawInputs.push('이미지 테스트 중입니다.');
  }

  // 각 입력을 가로폭에 맞춰 새 줄로 분리해 최종 줄 배열 생성
  const wrappedLines = [];
  for (const input of rawInputs) {
    wrappedLines.push(...splitIntoWrappedLines(input, 30));
  }

  // 줄 수에 맞춰 박스 높이를 정확히 계산 (여백 최소화)
  const fontSize = 17;
  const lineHeightPx = 24;
  const lineGapPx = 4;
  const topBottomPadding = 24; // 위 12px + 아래 12px
  const borderThickness = 8;  // 위 4px + 아래 4px
  const nameBadgeHeight = name ? 30 : 0; // 이름표 + 아래 간격

  const linesTotalHeight =
    wrappedLines.length * lineHeightPx +
    Math.max(0, wrappedLines.length - 1) * lineGapPx;

  const calculatedHeight =
    borderThickness + topBottomPadding + nameBadgeHeight + linesTotalHeight;

  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '600px',
          height: `${calculatedHeight}px`,
          backgroundColor: colors.bg,
          border: `4px solid ${colors.border}`,
          borderRadius: isHorror ? '4px' : '12px',
          boxShadow: isHorror ? 'inset 0 0 28px rgba(127, 29, 29, 0.55)' : 'none',
          display: 'flex',
          flexDirection: 'column',
          padding: '12px 18px',
          boxSizing: 'border-box',
          fontFamily: 'sans-serif',
        },
        children: [
          ...(name
            ? [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: colors.nameBg,
                      border: `1.5px solid ${colors.nameBorder}`,
                      borderRadius: isHorror ? '2px' : '6px',
                      color: colors.nameText,
                      fontSize: '14px',
                      fontWeight: 'bold',
                      letterSpacing: isHorror ? '1.5px' : '0px',
                      padding: '2px 14px',
                      height: '24px',
                      alignSelf: 'flex-start',
                      marginBottom: '6px',
                    },
                    children: name,
                  },
                },
              ]
            : []),
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: `${lineGapPx}px`,
                color: colors.text,
                fontSize: `${fontSize}px`,
                lineHeight: `${lineHeightPx}px`,
              },
              children: wrappedLines.map((lineText) => ({
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    height: `${lineHeightPx}px`,
                    alignItems: 'center',
                    whiteSpace: 'pre',
                  },
                  children: lineText.length > 0 ? lineText : ' ',
                },
              })),
            },
          },
        ],
      },
    },
    {
      width: 600,
      height: calculatedHeight,
    }
  );
}
