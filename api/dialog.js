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

function truncateWithEllipsis(str, maxLen) {
  const clean = String(str || '').replace(/_/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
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

  // 이름: 길어도 잘리지 않게 넓게 허용(최대 24자), 비어있으면 숨김
  const rawName = searchParams.has('name') ? (searchParams.get('name') || '') : '소피';
  const name = truncateWithEllipsis(rawName, 24);

  // 대사 3줄 고정 (더 길면 … 처리, 파라미터 없으면 빈 줄)
  const hasAnyLine =
    searchParams.has('line1') || searchParams.has('line2') || searchParams.has('line3');

  const line1 = hasAnyLine
    ? truncateWithEllipsis(searchParams.get('line1') || '', 38)
    : '이미지 테스트 중입니다.';
  const line2 = hasAnyLine
    ? truncateWithEllipsis(searchParams.get('line2') || '', 38)
    : '';
  const line3 = hasAnyLine
    ? truncateWithEllipsis(searchParams.get('line3') || '', 38)
    : '';

  // 배경 / 캐릭터 이미지 링크
  const bgImgUrl = isSafeHttpUrl(searchParams.get('bgImg'));
  const charImgUrl = isSafeHttpUrl(searchParams.get('charImg'));
  const removeCharBgParam = searchParams.get('removeBg');
  // 배경 이미지가 없고 removeBg가 0/false가 아니면 캐릭터 배경 제거 블렌드 적용
  const shouldRemoveCharBg =
    Boolean(charImgUrl) &&
    !bgImgUrl &&
    removeCharBgParam !== '0' &&
    String(removeCharBgParam).toLowerCase() !== 'false';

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
          opacity: 0.45,
        },
      },
    });
  }

  // 2. 캐릭터 이미지 (있을 때만 추가, 배경 이미지 없을 시 배경 제거 블렌드 적용)
  if (charImgUrl) {
    children.push({
      type: 'img',
      props: {
        src: charImgUrl,
        style: {
          position: 'absolute',
          right: '14px',
          bottom: '4px',
          width: '126px',
          height: '146px',
          objectFit: 'contain',
          objectPosition: 'bottom right',
          mixBlendMode: shouldRemoveCharBg ? 'multiply' : 'normal',
          filter: shouldRemoveCharBg ? 'contrast(1.12)' : 'none',
        },
      },
    });
  }

  // 3. 이름표 (대사 바 상단 테두리 경계선 위로 돌출 + 글자 길이에 맞춰 가로 확장)
  if (name) {
    children.push({
      type: 'div',
      props: {
        style: {
          position: 'absolute',
          top: '-15px',
          left: '20px',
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

  // 4. 3줄 대사 텍스트 영역 (캐릭터가 있을 때만 오른쪽 여백 확보)
  const textRightPadding = charImgUrl ? '148px' : '20px';

  children.push({
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: '6px',
        width: '100%',
        height: '100%',
        paddingTop: '8px',
        paddingRight: textRightPadding,
        color: colors.text,
        fontSize: '17px',
        lineHeight: 1.35,
        position: 'relative',
      },
      children: [
        {
          type: 'div',
          props: {
            style: { display: 'flex', whiteSpace: 'nowrap' },
            children: line1 || ' ',
          },
        },
        {
          type: 'div',
          props: {
            style: { display: 'flex', whiteSpace: 'nowrap' },
            children: line2 || ' ',
          },
        },
        {
          type: 'div',
          props: {
            style: { display: 'flex', whiteSpace: 'nowrap' },
            children: line3 || ' ',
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
          height: '170px',
          backgroundColor: colors.bg,
          border: `4px solid ${colors.border}`,
          borderRadius: isHorror ? '4px' : '12px',
          boxShadow: isHorror ? 'inset 0 0 28px rgba(127, 29, 29, 0.55)' : 'none',
          display: 'flex',
          position: 'relative',
          padding: '14px 20px',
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
