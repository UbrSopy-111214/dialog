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

function cleanText(raw) {
  return String(raw || '').replace(/_/g, ' ').trim();
}

// 한 줄이 길어지면 다음 줄로 내리고, 최대 줄 수를 넘기면 …으로 자름
function buildLines(rawInputs, maxChars = 42, maxLines = 3) {
  const lines = [];

  for (const input of rawInputs) {
    const text = cleanText(input);
    if (!text) continue;

    let current = '';
    for (const ch of text) {
      current += ch;
      if (current.length >= maxChars) {
        lines.push(current);
        current = '';
        if (lines.length === maxLines) {
          return lines.map((line, idx) =>
            idx === maxLines - 1 && text.length > maxChars * maxLines
              ? `${line.slice(0, maxChars - 1)}…`
              : line
          );
        }
      }
    }

    if (current.length > 0 && lines.length < maxLines) {
      lines.push(current);
    }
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

  const name = searchParams.has('name')
    ? cleanText(searchParams.get('name')).slice(0, 24)
    : '소피';

  const bgImgUrl = isSafeHttpUrl(searchParams.get('bgImg'));
  const charImgUrl = isSafeHttpUrl(searchParams.get('charImg'));
  const activeImgUrl = charImgUrl || bgImgUrl;

  const hasAnyLine =
    searchParams.has('line1') || searchParams.has('line2') || searchParams.has('line3');

  const rawInputs = hasAnyLine
    ? [
        searchParams.get('line1') || '',
        searchParams.get('line2') || '',
        searchParams.get('line3') || '',
      ]
    : ['이미지 테스트 중입니다.'];

  const lines = buildLines(rawInputs, 42, 3);
  if (lines.length === 0) {
    lines.push(' ');
  }

  // 이미지 유무에 따라 전체 높이를 명확히 지정
  const imgHeight = activeImgUrl ? 150 : 0;
  const boxHeight = 140;
  const totalHeight = imgHeight + boxHeight;

  const children = [];

  // 1. 상단 이미지 영역 (이미지가 있을 때만 표시, 잘림 없이 비율 유지)
  if (activeImgUrl) {
    children.push({
      type: 'div',
      props: {
        style: {
          width: '600px',
          height: `${imgHeight}px`,
          backgroundColor: colors.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        children: [
          {
            type: 'img',
            props: {
              src: activeImgUrl,
              style: {
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 20%',
              },
            },
          },
        ],
      },
    });
  }

  // 2. 하단 대사 바 영역 (고정 높이 140px, 이름표 + 최대 3줄 대사)
  children.push({
    type: 'div',
    props: {
      style: {
        width: '600px',
        height: `${boxHeight}px`,
        backgroundColor: colors.bg,
        borderTop: `4px solid ${colors.border}`,
        borderBottom: `4px solid ${colors.border}`,
        borderLeft: `4px solid ${colors.border}`,
        borderRight: `4px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        padding: '10px 18px',
        boxSizing: 'border-box',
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
                    alignSelf: 'flex-start',
                    backgroundColor: colors.nameBg,
                    border: `1.5px solid ${colors.nameBorder}`,
                    borderRadius: isHorror ? '2px' : '6px',
                    color: colors.nameText,
                    fontSize: '14px',
                    fontWeight: 'bold',
                    padding: '2px 12px',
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
              gap: '4px',
              color: colors.text,
              fontSize: '17px',
              lineHeight: 1.3,
            },
            children: lines.map((line) => ({
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                },
                children: line || ' ',
              },
            })),
          },
        },
      ],
    },
  });

  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '600px',
          height: `${totalHeight}px`,
          backgroundColor: colors.bg,
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'sans-serif',
        },
        children,
      },
    },
    {
      width: 600,
      height: totalHeight,
    }
  );
}
