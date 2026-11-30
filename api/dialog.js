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

// 6자리 HEX를 반투명 rgba로 변환 (이미지가 있을 때 대사 바를 살짝 비치게 하기 위함)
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

// 긴 한 줄을 최대 줄 수(maxLines) 안에 들어가도록 다음 줄로 넘기고, 넘치면 … 처리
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
    // 마지막 줄을 초과한 부분이 있으면 말줄임표(…)로 표시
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

  // 이름: 길어도 오른쪽으로 자연스럽게 확장 (최대 24자)
  const rawName = searchParams.has('name') ? (searchParams.get('name') || '') : '소피';
  const name = cleanLine(rawName).slice(0, 24);

  // 배경 / 캐릭터 이미지 링크
  const bgImgUrl = isSafeHttpUrl(searchParams.get('bgImg'));
  const charImgUrl = isSafeHttpUrl(searchParams.get('charImg'));
  const hasAnyImage = Boolean(bgImgUrl || charImgUrl);

  // 투명도 조절 파라미터 (기본 0.68: 뒷이미지가 은은하게 비치는 정도, 0.0~1.0)
  const opacityParam = parseFloat(searchParams.get('opacity'));
  const panelAlpha =
    !Number.isNaN(opacityParam) && opacityParam >= 0 && opacityParam <= 1
      ? opacityParam
      : hasAnyImage
        ? 0.68
        : 1;

  // 대사 입력 수집 (고정 600x170 박스 안에 들어가도록 최대 3줄로 구성)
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

  const children = [];

  // 1. 뒷배경 이미지 레이어 (대사 바 전체 뒤쪽에 크게 배치)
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
          opacity: 0.75,
        },
      },
    });
  }

  // 2. 캐릭터 이미지 레이어 (우측이 아니라 대사 바 뒤쪽 배경 레이어로 크게 배치)
  if (charImgUrl) {
    children.push({
      type: 'img',
      props: {
        src: charImgUrl,
        style: {
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 25%',
          opacity: bgImgUrl ? 0.55 : 0.75,
        },
      },
    });
  }

  // 3. 반투명 대사 바 오버레이 (뒤 이미지가 살짝 보이도록 알파값 적용)
  children.push({
    type: 'div',
    props: {
      style: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: hexToRgba(colors.bg, panelAlpha),
        boxShadow: isHorror ? 'inset 0 0 28px rgba(127, 29, 29, 0.45)' : 'none',
        display: 'flex',
      },
    },
  });

  // 4. 3줄 대사 텍스트 영역 (박스 길이는 고정, 길면 다음 줄로 내리고 초과 시 … 처리)
  children.push({
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: '4px',
        width: '100%',
        height: '100%',
        paddingTop: '10px',
        paddingLeft: '4px',
        paddingRight: '4px',
        color: colors.text,
        fontSize: '17px',
        lineHeight: 1.32,
        position: 'relative',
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
  });

  // 5. 이름표 (대사 바 상단 경계선 위로 돌출 + 가로 확장)
  if (name) {
    children.push({
      type: 'div',
      props: {
        style: {
          position: 'absolute',
          top: '-15px',
          left: '18px',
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
          height: '170px',
          backgroundColor: colors.bg,
          border: `4px solid ${colors.border}`,
          borderRadius: isHorror ? '4px' : '12px',
          display: 'flex',
          position: 'relative',
          padding: '12px 18px',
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
