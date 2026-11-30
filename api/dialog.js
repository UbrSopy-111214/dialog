import { ImageResponse } from '@vercel/og';

export const config = {
  runtime: 'edge',
};

const THEMES = {
  red: {
    bg: '#1b1220',
    border: '#a31d1d',
    nameBg: '#5e0b18',
    nameBorder: '#ffb3b3',
    nameText: '#ffffff',
    text: '#ffe6a3',
    radius: '12px',
    nameRadius: '6px',
  },
  purple: {
    bg: '#161124',
    border: '#7c3aed',
    nameBg: '#4c1d95',
    nameBorder: '#ddd6fe',
    nameText: '#ffffff',
    text: '#ede9fe',
    radius: '12px',
    nameRadius: '8px',
  },
  blue: {
    bg: '#0b192c',
    border: '#2563eb',
    nameBg: '#172554',
    nameBorder: '#93c5fd',
    nameText: '#ffffff',
    text: '#e0f2fe',
    radius: '12px',
    nameRadius: '6px',
  },
  dark: {
    bg: '#141417',
    border: '#52525b',
    nameBg: '#27272a',
    nameBorder: '#d4d4d8',
    nameText: '#ffffff',
    text: '#f4f4f5',
    radius: '10px',
    nameRadius: '5px',
  },
  horror: {
    bg: '#090708',
    border: '#451a1f',
    nameBg: '#1c0c10',
    nameBorder: '#7f1d1d',
    nameText: '#fecaca',
    text: '#e2d4d4',
    radius: '6px',
    nameRadius: '4px',
  },
  letter: {
    bg: '#fffdf7',
    border: '#c2a878',
    nameBg: '#f3e8d2',
    nameBorder: '#b08d57',
    nameText: '#4a3520',
    text: '#3b2f23',
    radius: '8px',
    nameRadius: '5px',
  },
  parchment: {
    bg: '#e6d2a8',
    border: '#8c6239',
    nameBg: '#cbb07c',
    nameBorder: '#734d26',
    nameText: '#2e1d0e',
    text: '#382412',
    radius: '10px',
    nameRadius: '5px',
  },
  romance: {
    bg: '#26121d',
    border: '#f472b6',
    nameBg: '#831843',
    nameBorder: '#fbcfe8',
    nameText: '#fff1f2',
    text: '#fce7f3',
    radius: '16px',
    nameRadius: '10px',
  },
};

function parseHex(val, fallback) {
  if (!val) return fallback;
  const cleaned = val.replace(/^#/, '').trim();
  return /^[0-9a-fA-F]{3,8}$/.test(cleaned) ? `#${cleaned}` : fallback;
}

// 한 줄 최대 글자 수를 넘기면 말줄임표(…)로 자르기
function truncateWithEllipsis(str, maxChars) {
  const clean = String(str || '').replace(/_/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(1, maxChars - 1))}…`;
}

// 테마별 장식 레이어 생성
function renderThemeDecoration(themeKey) {
  if (themeKey === 'red') {
    // 상장/문장 스타일 코너 장식 및 중앙 하단 작은 문장
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '8px',
            right: '10px',
            width: '28px',
            height: '28px',
            borderTop: '2px solid #f59e0b',
            borderRight: '2px solid #f59e0b',
            borderTopRightRadius: '6px',
            opacity: 0.85,
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '8px',
            left: '10px',
            width: '28px',
            height: '28px',
            borderBottom: '2px solid #f59e0b',
            borderLeft: '2px solid #f59e0b',
            borderBottomLeftRadius: '6px',
            opacity: 0.85,
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '7px',
            right: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            opacity: 0.75,
          },
          children: [
            {
              type: 'div',
              props: {
                style: {
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  border: '1.5px solid #fbbf24',
                  backgroundColor: '#7f1d1d',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  width: '18px',
                  height: '2px',
                  backgroundColor: '#f59e0b',
                },
              },
            },
          ],
        },
      },
    ];
  }

  if (themeKey === 'purple') {
    // 꽃잎/꽃송이 장식
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '8px',
            right: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '26px',
            height: '26px',
            opacity: 0.9,
          },
          children: [
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  backgroundColor: '#c084fc',
                  top: '2px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  backgroundColor: '#c084fc',
                  bottom: '2px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  backgroundColor: '#a855f7',
                  left: '2px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '10px',
                  height: '10px',
                  borderRadius: '9999px',
                  backgroundColor: '#a855f7',
                  right: '2px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '7px',
                  height: '7px',
                  borderRadius: '9999px',
                  backgroundColor: '#fef08a',
                },
              },
            },
          ],
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '8px',
            right: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            opacity: 0.8,
          },
          children: [
            {
              type: 'div',
              props: {
                style: {
                  width: '8px',
                  height: '8px',
                  borderRadius: '9999px',
                  backgroundColor: '#d8b4fe',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  width: '6px',
                  height: '6px',
                  borderRadius: '9999px',
                  backgroundColor: '#f0abfc',
                },
              },
            },
          ],
        },
      },
    ];
  }

  if (themeKey === 'blue') {
    // 물결 마법 라인 + 물방울 장식
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '12px',
            left: '24px',
            right: '24px',
            height: '10px',
            borderBottom: '2px dashed rgba(125, 211, 252, 0.55)',
            borderRadius: '9999px',
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '12px',
            right: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          },
          children: [
            {
              type: 'div',
              props: {
                style: {
                  width: '8px',
                  height: '11px',
                  borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%',
                  backgroundColor: '#38bdf8',
                  opacity: 0.85,
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  width: '6px',
                  height: '8px',
                  borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%',
                  backgroundColor: '#7dd3fc',
                  marginTop: '6px',
                  opacity: 0.75,
                },
              },
            },
          ],
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '20px',
            right: '36px',
            width: '7px',
            height: '10px',
            borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%',
            backgroundColor: '#bae6fd',
            opacity: 0.8,
          },
        },
      },
    ];
  }

  if (themeKey === 'dark') {
    // 외곽에서 안쪽으로 스며드는 짧은 흰색 그라데이션 테두리 효과
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '16px',
            background:
              'linear-gradient(to bottom, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0))',
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '16px',
            background:
              'linear-gradient(to top, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0))',
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: '18px',
            background:
              'linear-gradient(to right, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0))',
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            width: '18px',
            background:
              'linear-gradient(to left, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0))',
          },
        },
      },
    ];
  }

  if (themeKey === 'horror') {
    // 피·해골 대신 어두운 검은색 몽글몽글한 그림자 덩어리 효과
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '-8px',
            right: '24px',
            width: '54px',
            height: '28px',
            borderRadius: '9999px',
            backgroundColor: '#030203',
            boxShadow: '0 0 18px 8px #030203',
            opacity: 0.92,
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '4px',
            right: '62px',
            width: '34px',
            height: '22px',
            borderRadius: '9999px',
            backgroundColor: '#050304',
            boxShadow: '0 0 14px 6px #050304',
            opacity: 0.85,
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '18px',
            right: '14px',
            width: '38px',
            height: '24px',
            borderRadius: '9999px',
            backgroundColor: '#040203',
            boxShadow: '0 0 16px 6px #040203',
            opacity: 0.8,
          },
        },
      },
    ];
  }

  if (themeKey === 'letter') {
    // 편지지 가로 밑줄(노트 선)
    return [1, 2, 3].map((rowIdx) => ({
      type: 'div',
      props: {
        style: {
          position: 'absolute',
          left: '20px',
          right: '20px',
          top: `${54 + rowIdx * 30}px`,
          height: '1px',
          backgroundColor: 'rgba(180, 141, 87, 0.35)',
        },
      },
    }));
  }

  if (themeKey === 'parchment') {
    // 낡은 양피지 가장자리 그을음/세월 자국
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            inset: '4px',
            border: '1px dashed rgba(115, 77, 38, 0.45)',
            borderRadius: '7px',
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '10px',
            right: '14px',
            width: '26px',
            height: '26px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(139, 94, 43, 0.18)',
          },
        },
      },
    ];
  }

  if (themeKey === 'romance') {
    // 로맨스 부드러운 하트/별빛 포인트
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '10px',
            right: '14px',
            color: '#f9a8d4',
            fontSize: '16px',
            opacity: 0.85,
          },
          children: '♥',
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '10px',
            right: '18px',
            color: '#fbcfe8',
            fontSize: '13px',
            opacity: 0.75,
          },
          children: '✦',
        },
      },
    ];
  }

  return [];
}

export default async function handler(req) {
  const { searchParams } = new URL(req.url);

  // 1. 테마 및 색상 지정
  const rawTheme = (searchParams.get('theme') || 'red').toLowerCase();
  const themeKey = THEMES[rawTheme] ? rawTheme : 'red';
  const baseTheme = THEMES[themeKey];

  const colors = {
    bg: parseHex(searchParams.get('bg'), baseTheme.bg),
    border: parseHex(searchParams.get('border'), baseTheme.border),
    nameBg: parseHex(searchParams.get('nameBg'), baseTheme.nameBg),
    nameBorder: parseHex(searchParams.get('nameBorder'), baseTheme.nameBorder),
    nameText: parseHex(searchParams.get('nameText'), baseTheme.nameText),
    text: parseHex(searchParams.get('text'), baseTheme.text),
  };

  // 2. 이름 파라미터 (없으면 '소피', ?name= 로 비우면 이름표 미표시)
  const rawName = searchParams.has('name')
    ? (searchParams.get('name') || '').replace(/_/g, ' ').trim()
    : '소피';
  const name = rawName ? truncateWithEllipsis(rawName, 14) : '';

  // 3. 최대 3줄까지만 출력, 4번째 줄 이상이나 한 줄 초과분은 '…'으로 표시
  const collected = [];
  for (let i = 1; i <= 20; i++) {
    if (searchParams.has(`line${i}`)) {
      collected.push((searchParams.get(`line${i}`) || '').replace(/_/g, ' '));
    }
  }
  if (searchParams.has('text')) {
    collected.push((searchParams.get('text') || '').replace(/_/g, ' '));
  }

  let finalLines = ['', '', ''];
  if (collected.length === 0) {
    finalLines = ['이미지 테스트 중입니다.', '', ''];
  } else if (collected.length === 1 && collected[0].length > 34) {
    // 한 줄에 길게 이어 쓴 경우 앞 3줄 분량으로 나누고 넘치면 '…' 처리
    const full = collected[0].trim();
    const maxTotal = 34 * 3;
    const clipped = full.length > maxTotal ? `${full.slice(0, maxTotal - 1)}…` : full;
    finalLines = [
      clipped.slice(0, 34),
      clipped.slice(34, 68),
      clipped.slice(68, 102),
    ];
  } else {
    finalLines = [
      truncateWithEllipsis(collected[0] || '', 34),
      truncateWithEllipsis(collected[1] || '', 34),
      collected.length > 3
        ? truncateWithEllipsis(`${collected[2] || ''} …`, 34)
        : truncateWithEllipsis(collected[2] || '', 34),
    ];
  }

  const decorations = renderThemeDecoration(themeKey);

  // 4. 고정 크기(600x170) 렌더링 — 크기 확장/축소 없음
  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '600px',
          height: '170px',
          backgroundColor: colors.bg,
          border: `3px solid ${colors.border}`,
          borderRadius: baseTheme.radius,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          padding: '8px 20px 14px 20px',
          boxSizing: 'border-box',
          fontFamily: 'sans-serif',
        },
        children: [
          // 테마별 장식
          ...decorations,

          // 상단 경계선 바로 아래 밀착된 이름표 (길이에 따라 오른쪽으로 확장)
          ...(name
            ? [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: '84px',
                      maxWidth: '240px',
                      height: '24px',
                      padding: '0 12px',
                      backgroundColor: colors.nameBg,
                      border: `1.5px solid ${colors.nameBorder}`,
                      borderRadius: baseTheme.nameRadius,
                      color: colors.nameText,
                      fontSize: '13px',
                      fontWeight: 'bold',
                      alignSelf: 'flex-start',
                      marginBottom: '6px',
                      zIndex: 2,
                    },
                    children: name,
                  },
                },
              ]
            : []),

          // 고정 3줄 대사 영역
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: name ? '110px' : '138px',
                color: colors.text,
                fontSize: '17px',
                lineHeight: '32px',
                zIndex: 2,
              },
              children: finalLines.map((lineText) => ({
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    height: '32px',
                    whiteSpace: 'pre',
                  },
                  children: lineText || ' ',
                },
              })),
            },
          },
        ],
      },
    },
    {
      width: 600,
      height: 170,
    }
  );
}
