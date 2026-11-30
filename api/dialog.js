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

function truncateWithEllipsis(str, maxChars) {
  const clean = String(str || '').replace(/_/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(1, maxChars - 1))}…`;
}

function renderThemeDecoration(themeKey) {
  if (themeKey === 'red') {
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
            bottom: '10px',
            right: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            opacity: 0.8,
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
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '10px',
            right: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px',
            opacity: 0.9,
          },
          children: [
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '9px',
                  height: '9px',
                  borderRadius: '9999px',
                  backgroundColor: '#c084fc',
                  top: '1px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '9px',
                  height: '9px',
                  borderRadius: '9999px',
                  backgroundColor: '#c084fc',
                  bottom: '1px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '9px',
                  height: '9px',
                  borderRadius: '9999px',
                  backgroundColor: '#a855f7',
                  left: '1px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '9px',
                  height: '9px',
                  borderRadius: '9999px',
                  backgroundColor: '#a855f7',
                  right: '1px',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  width: '6px',
                  height: '6px',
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
            bottom: '10px',
            right: '16px',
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
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '12px',
            left: '24px',
            right: '24px',
            height: '8px',
            borderBottom: '2px dashed #7dd3fc',
            opacity: 0.6,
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
                  width: '9px',
                  height: '9px',
                  borderRadius: '9999px',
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
                  height: '6px',
                  borderRadius: '9999px',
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
            height: '7px',
            borderRadius: '9999px',
            backgroundColor: '#bae6fd',
            opacity: 0.8,
          },
        },
      },
    ];
  }

  if (themeKey === 'dark') {
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '2px',
            left: '2px',
            right: '2px',
            bottom: '2px',
            border: '6px solid #ffffff',
            borderRadius: '8px',
            opacity: 0.14,
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '8px',
            left: '8px',
            right: '8px',
            bottom: '8px',
            border: '4px solid #ffffff',
            borderRadius: '6px',
            opacity: 0.08,
          },
        },
      },
    ];
  }

  if (themeKey === 'horror') {
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            bottom: '-6px',
            right: '24px',
            width: '48px',
            height: '32px',
            borderRadius: '9999px',
            backgroundColor: '#030203',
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
            right: '58px',
            width: '32px',
            height: '24px',
            borderRadius: '9999px',
            backgroundColor: '#050304',
            opacity: 0.85,
          },
        },
      },
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '16px',
            right: '16px',
            width: '36px',
            height: '26px',
            borderRadius: '9999px',
            backgroundColor: '#040203',
            opacity: 0.8,
          },
        },
      },
    ];
  }

  if (themeKey === 'letter') {
    return [1, 2, 3].map((rowIdx) => ({
      type: 'div',
      props: {
        style: {
          position: 'absolute',
          left: '20px',
          right: '20px',
          top: `${54 + rowIdx * 30}px`,
          height: '1px',
          backgroundColor: '#d4b88a',
          opacity: 0.65,
        },
      },
    }));
  }

  if (themeKey === 'parchment') {
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '5px',
            left: '5px',
            right: '5px',
            bottom: '5px',
            border: '1px dashed #734d26',
            borderRadius: '7px',
            opacity: 0.55,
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
            width: '24px',
            height: '24px',
            borderRadius: '9999px',
            backgroundColor: '#8b5e2b',
            opacity: 0.22,
          },
        },
      },
    ];
  }

  if (themeKey === 'romance') {
    return [
      {
        type: 'div',
        props: {
          style: {
            position: 'absolute',
            top: '10px',
            right: '14px',
            display: 'flex',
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
            display: 'flex',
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

  const rawName = searchParams.has('name')
    ? (searchParams.get('name') || '').replace(/_/g, ' ').trim()
    : '소피';
  const name = rawName ? truncateWithEllipsis(rawName, 14) : '';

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
          ...decorations,
          ...(name
            ? [
                {
                  type: 'div',
                  props: {
                    style: {
                      display: 'flex',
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
                justifyContent: 'space-between',
                height: name ? '110px' : '138px',
                color: colors.text,
                fontSize: '17px',
                lineHeight: '32px',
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
