import { ImageResponse } from '@vercel/og';

export const config = {
  runtime: 'edge',
};

// 미리 정의된 색상 테마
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

// HEX 코드 안전 변환 (앞에 #이 없으면 붙여줌)
function parseHex(val, fallback) {
  if (!val) return fallback;
  const cleaned = val.replace(/^#/, '').trim();
  return /^[0-9a-fA-F]{3,8}$/.test(cleaned) ? `#${cleaned}` : fallback;
}

export default async function handler(req) {
  const { searchParams } = new URL(req.url);

  // 1. 색상 테마 및 개별 색상 파라미터 적용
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

  // 2. 이름 파라미터 (없으면 기본 '소피', ?name= 으로 비우면 이름표 숨김)
  const name = searchParams.has('name')
    ? (searchParams.get('name') || '').replace(/_/g, ' ')
    : '소피';

  // 3. 실제로 URL에 포함된 line 파라미터만 수집 (빈 줄 남발 방지)
  const lines = [];
  for (let i = 1; i <= 20; i++) {
    if (searchParams.has(`line${i}`)) {
      const val = (searchParams.get(`line${i}`) || '').replace(/_/g, ' ');
      lines.push(val);
    }
  }

  if (searchParams.has('text')) {
    lines.push((searchParams.get('text') || '').replace(/_/g, ' '));
  }

  // line1~line20과 text 파라미터가 하나도 없을 때만 기본 테스트 문구 1줄 출력
  const hasAnyTextParam =
    searchParams.has('text') ||
    Array.from({ length: 20 }, (_, idx) => searchParams.has(`line${idx + 1}`)).some(Boolean);

  if (!hasAnyTextParam) {
    lines.push('이미지 테스트 중입니다.');
  }

  // 4. 입력한 줄 수에 딱 맞춰 박스 높이 결정
  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '600px',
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
          // 상단 왼쪽 이름표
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
                      alignSelf: 'flex-start',
                      marginBottom: '6px',
                    },
                    children: name,
                  },
                },
              ]
            : []),
          // 대사 영역 (입력된 줄만 출력)
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                color: colors.text,
                fontSize: '17px',
                lineHeight: 1.35,
              },
              children: lines.map((text) => ({
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexWrap: 'wrap',
                  },
                  children: text || '\u00A0',
                },
              })),
            },
          },
        ],
      },
    },
    {
      width: 600,
    }
  );
}
