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
  },
  purple: {
    bg: '#161124',
    border: '#7c3aed',
    nameBg: '#4c1d95',
    nameBorder: '#c4b5fd',
    nameText: '#ffffff',
    text: '#ede9fe',
    slotBg: '#0e0a18',
  },
  blue: {
    bg: '#0f172a',
    border: '#2563eb',
    nameBg: '#1e3a8a',
    nameBorder: '#93c5fd',
    nameText: '#ffffff',
    text: '#e0f2fe',
    slotBg: '#090f1d',
  },
  dark: {
    bg: '#18181b',
    border: '#52525b',
    nameBg: '#27272a',
    nameBorder: '#a1a1aa',
    nameText: '#ffffff',
    text: '#f4f4f5',
    slotBg: '#101012',
  },
  horror: {
    bg: '#090607',
    border: '#7f1d1d',
    nameBg: '#2b060a',
    nameBorder: '#991b1b',
    nameText: '#fca5a5',
    text: '#e5b8b8',
    slotBg: '#050304',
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

// 한 줄 최대 글자 수에 맞춰 다음 줄로 넘기고, 최대 줄 수를 넘기면 … 처리
function buildWrappedLines(rawInputs, maxCharsPerLine, maxLines) {
  const lines = [];

  for (const raw of rawInputs) {
    const clean = String(raw || '').replace(/_/g, ' ');
    const segments = clean.split('\n');

    for (const seg of segments) {
      if (seg.length === 0) {
        lines.push('');
        continue;
      }

      let current = '';
      for (const ch of seg) {
        const next = current + ch;
        if (next.length > maxCharsPerLine) {
          lines.push(current.trimEnd());
          current = ch === ' ' ? '' : ch;
        } else {
          current = next;
        }
      }
      if (current.length > 0) {
        lines.push(current.trimEnd());
      }
    }
  }

  if (lines.length <= maxLines) {
    return lines;
  }

  const trimmed = lines.slice(0, maxLines);
  const lastIdx = maxLines - 1;
  const lastLine = trimmed[lastIdx] || '';
  trimmed[lastIdx] =
    lastLine.length >= maxCharsPerLine
      ? `${lastLine.slice(0, Math.max(0, maxCharsPerLine - 1)).trimEnd()}…`
      : `${lastLine}…`;

  return trimmed;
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
    slotBg: baseTheme.slotBg,
  };

  // 이름 (오른쪽으로 넓게 확보하되 너무 길면 … 처리)
  const rawName = searchParams.has('name') ? (searchParams.get('name') || '') : '소피';
  const cleanName = rawName.replace(/_/g, ' ').trim();
  const name =
    cleanName.length > 22 ? `${cleanName.slice(0, 21).trimEnd()}…` : cleanName;

  // 입력된 대사 파라미터 수집
  const rawInputs = [];
  for (let i = 1; i <= 20; i++) {
    if (searchParams.has(`line${i}`)) {
      rawInputs.push(searchParams.get(`line${i}`) || '');
    }
  }
  if (searchParams.has('text')) {
    rawInputs.push(searchParams.get('text') || '');
  }
  if (rawInputs.length === 0) {
    rawInputs.push('이미지 테스트 중입니다.');
  }

  // 배경 / 캐릭터 이미지 링크
  const bgImgUrl = isSafeHttpUrl(searchParams.get('bgImg'));
  const charImgUrl = isSafeHttpUrl(searchParams.get('charImg'));
  const removeCharBgParam = searchParams.get('removeBg');
  const shouldRemoveCharBg =
    Boolean(charImgUrl) &&
    !bgImgUrl &&
    removeCharBgParam !== '0' &&
    String(removeCharBgParam).toLowerCase() !== 'false';

  // 캐릭터 칸이 왼쪽에 있을 때와 없을 때 한 줄 글자 수 및 최대 줄 수 계산
  const hasCharSlot = Boolean(charImgUrl);
  const maxCharsPerLine = hasCharSlot ? 24 : 36;
  const maxLines = 4;

  const displayLines = buildWrappedLines(rawInputs, maxCharsPerLine, maxLines);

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

  // 2. 왼쪽 캐릭터 칸 (charImg가 있을 때만 표시)
  if (hasCharSlot) {
    children.push({
      type: 'div',
      props: {
        style: {
          width: '124px',
          height: '134px',
          marginTop: '22px',
          marginRight: '14px',
          backgroundColor: colors.slotBg,
          border: `1.5px solid ${colors.border}`,
          borderRadius: isHorror ? '3px' : '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          flexShrink: 0,
          position: 'relative',
        },
        children: [
          {
            type: 'img',
            props: {
              src: charImgUrl,
              style: {
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
                mixBlendMode: shouldRemoveCharBg ? 'multiply' : 'normal',
                filter: shouldRemoveCharBg ? 'contrast(1.12)' : 'none',
              },
            },
          },
        ],
      },
    });
  }

  // 3. 이름표 (잘리지 않도록 박스 안쪽 상단에 위치, 긴 이름도 오른쪽으로 확장)
  if (name) {
    children.push({
      type: 'div',
      props: {
        style: {
          position: 'absolute',
          top: '8px',
          left: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.nameBg,
          border: `1.5px solid ${colors.nameBorder}`,
          borderRadius: isHorror ? '2px' : '6px',
          color: colors.nameText,
          fontSize: '13px',
          fontWeight: 'bold',
          letterSpacing: isHorror ? '1px' : '0px',
          padding: '2px 12px',
          whiteSpace: 'nowrap',
        },
        children: name,
      },
    });
  }

  // 4. 오른쪽 대사 영역 (왼쪽 캐릭터 칸과 절대 겹치지 않는 영역)
  children.push({
    type: 'div',
    props: {
      style: {
        flex: 1,
        height: '100%',
        paddingTop: name ? '24px' : '4px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: '4px',
        color: colors.text,
        fontSize: '16px',
        lineHeight: 1.35,
        overflow: 'hidden',
        position: 'relative',
      },
      children: displayLines.map((lineText) => ({
        type: 'div',
        props: {
          style: {
            display: 'flex',
            whiteSpace: 'nowrap',
          },
          children: lineText || '\u00A0',
        },
      })),
    },
  });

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
          alignItems: 'flex-start',
          position: 'relative',
          padding: '10px 16px',
          boxSizing: 'border-box',
          overflow: 'hidden',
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
