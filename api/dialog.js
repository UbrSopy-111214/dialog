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
    slotBg: '#120b16',
    slotBorder: '#6e1616',
  },
  purple: {
    bg: '#161124',
    border: '#7c3aed',
    nameBg: '#4c1d95',
    nameBorder: '#c4b5fd',
    nameText: '#ffffff',
    text: '#ede9fe',
    slotBg: '#100c1b',
    slotBorder: '#5b21b6',
  },
  blue: {
    bg: '#0f172a',
    border: '#2563eb',
    nameBg: '#1e3a8a',
    nameBorder: '#93c5fd',
    nameText: '#ffffff',
    text: '#e0f2fe',
    slotBg: '#090f1d',
    slotBorder: '#1d4ed8',
  },
  dark: {
    bg: '#18181b',
    border: '#52525b',
    nameBg: '#27272a',
    nameBorder: '#a1a1aa',
    nameText: '#ffffff',
    text: '#f4f4f5',
    slotBg: '#111114',
    slotBorder: '#3f3f46',
  },
  horror: {
    bg: '#090607',
    border: '#7f1d1d',
    nameBg: '#2b060a',
    nameBorder: '#991b1b',
    nameText: '#fca5a5',
    text: '#e5b8b8',
    slotBg: '#050304',
    slotBorder: '#5c1414',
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
  return String(raw || '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
}

// 한 줄이 최대 글자 수를 넘기면 다음 줄로 넘기는 줄바꿈 함수
function wrapToLines(rawText, maxCharsPerLine) {
  const text = cleanText(rawText);
  if (!text) return [];

  const lines = [];
  let current = '';

  for (const ch of text) {
    if (current.length >= maxCharsPerLine) {
      lines.push(current.trimStart());
      current = ch === ' ' ? '' : ch;
    } else {
      current += ch;
    }
  }

  if (current.trim().length > 0) {
    lines.push(current.trim());
  }

  return lines;
}

// 고정 박스(600x170) 안에 들어갈 최대 줄 수(4줄)로 맞추고, 넘치는 뒷부분은 … 처리
function buildFixedLines(rawInputs, maxCharsPerLine, maxLines = 4) {
  const allWrapped = [];

  for (const input of rawInputs) {
    allWrapped.push(...wrapToLines(input, maxCharsPerLine));
  }

  if (allWrapped.length === 0) {
    return ['이미지 테스트 중입니다.'];
  }

  if (allWrapped.length <= maxLines) {
    return allWrapped;
  }

  const sliced = allWrapped.slice(0, maxLines);
  const lastIdx = maxLines - 1;
  const lastLine = sliced[lastIdx];
  sliced[lastIdx] =
    lastLine.length >= maxCharsPerLine
      ? `${lastLine.slice(0, Math.max(1, maxCharsPerLine - 1)).trimEnd()}…`
      : `${lastLine}…`;

  return sliced;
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
    slotBg: parseHex(searchParams.get('slotBg'), baseTheme.slotBg),
    slotBorder: parseHex(searchParams.get('slotBorder'), baseTheme.slotBorder),
  };

  // 이름: 잘리지 않고 오른쪽으로 자연스럽게 확장 (최대 24자)
  const rawName = searchParams.has('name') ? (searchParams.get('name') || '') : '소피';
  const cleanedName = cleanText(rawName);
  const name =
    cleanedName.length > 24
      ? `${cleanedName.slice(0, 23).trimEnd()}…`
      : cleanedName;

  // 배경 / 캐릭터 이미지 링크
  const bgImgUrl = isSafeHttpUrl(searchParams.get('bgImg'));
  const charImgUrl = isSafeHttpUrl(searchParams.get('charImg'));
  const hasRightImageSlot = Boolean(charImgUrl);

  // 오른쪽 이미지 칸이 있을 때는 한 줄 글자 수 제한을 살짝 줄여서 이미지 칸과 겹치지 않게 함
  const maxCharsPerLine = hasRightImageSlot ? 24 : 36;

  const rawInputs = [];
  for (let i = 1; i <= 20; i++) {
    if (searchParams.has(`line${i}`)) {
      rawInputs.push(searchParams.get(`line${i}`) || '');
    }
  }
  if (searchParams.has('text')) {
    rawInputs.push(searchParams.get('text') || '');
  }

  const displayLines = buildFixedLines(rawInputs, maxCharsPerLine, 4);

  const children = [];

  // 1. 배경 이미지 (있을 때만 추가)
  if (bgImgUrl) {
    children.push({
      type: 'img',
      props: {
        src: bgImgUrl,
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.35,
        },
      },
    });
  }

  // 2. 왼쪽 구역: 이름표(잘리지 않게 상단 안쪽 배치) + 대사 텍스트
  children.push({
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        flex: 1,
        height: '100%',
        paddingTop: '10px',
        paddingLeft: '18px',
        paddingRight: hasRightImageSlot ? '12px' : '18px',
        paddingBottom: '12px',
        position: 'relative',
        overflow: 'hidden',
      },
      children: [
        ...(name
          ? [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    alignSelf: 'flex-start',
                    backgroundColor: colors.nameBg,
                    border: `1.5px solid ${colors.nameBorder}`,
                    borderRadius: isHorror ? '2px' : '6px',
                    color: colors.nameText,
                    fontSize: '14px',
                    fontWeight: 'bold',
                    letterSpacing: isHorror ? '1.2px' : '0px',
                    padding: '2px 14px',
                    marginBottom: '8px',
                    whiteSpace: 'nowrap',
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
              justifyContent: 'center',
              gap: '4px',
              flex: 1,
              color: colors.text,
              fontSize: '16px',
              lineHeight: 1.35,
              overflow: 'hidden',
            },
            children: displayLines.map((line) => ({
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  whiteSpace: 'nowrap',
                },
                children: line,
              },
            })),
          },
        },
      ],
    },
  });

  // 3. 오른쪽 전용 이미지 칸 (charImg가 있을 때만 표시, 칸 크기에 꽉 맞게 배치)
  if (hasRightImageSlot) {
    children.push({
      type: 'div',
      props: {
        style: {
          width: '136px',
          height: '100%',
          backgroundColor: colors.slotBg,
          borderLeft: `2px solid ${colors.slotBorder}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          position: 'relative',
        },
        children: [
          {
            type: 'img',
            props: {
              src: charImgUrl,
              style: {
                width: '136px',
                height: '162px',
                objectFit: 'cover',
                objectPosition: 'center',
              },
            },
          },
        ],
      },
    });
  }

  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '600px',
          height: '170px',
          backgroundColor: colors.bg,
          border: `4px solid ${colors.border}`,
          borderRadius: isHorror ? '4px' : '12px',
          boxShadow: isHorror ? 'inset 0 0 28px rgba(127, 29, 29, 0.55)' : 'none',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'stretch',
          overflow: 'hidden',
          position: 'relative',
          boxSizing: 'border-box',
          fontFamily: 'sans-serif',
        },
        children,
      },
    },
    {
      width: 600,
      height: 170,
    }
  );
}
