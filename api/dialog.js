import { ImageResponse } from '@vercel/og';

export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  const { searchParams } = new URL(req.url);

  // 1. 이름 파라미터
  const name = searchParams.has('name')
    ? (searchParams.get('name') || '').replace(/_/g, ' ')
    : '소피';

  // 2. line1, line2, line3, line4... 개수 제한 없이 순서대로 모두 수집
  const lines = [];
  for (let i = 1; i <= 20; i++) {
    if (searchParams.has(`line${i}`)) {
      lines.push((searchParams.get(`line${i}`) || '').replace(/_/g, ' '));
    }
  }

  // 혹시 ?text=... 로 한 번에 길게 보낼 경우에도 지원
  if (searchParams.has('text')) {
    lines.push((searchParams.get('text') || '').replace(/_/g, ' '));
  }

  // 아무 대사 파라미터도 없을 때만 기본 테스트 문구 표시
  if (lines.length === 0) {
    lines.push('이미지 테스트 중입니다.');
  }

  // 3. 높이(height)를 지정하지 않으면 내용 길이에 맞춰 이미지 높이가 자동으로 늘어남
  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '600px',
          minHeight: '130px',
          backgroundColor: '#1b1220',
          border: '4px solid #a31d1d',
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 24px',
          boxSizing: 'border-box',
          fontFamily: 'sans-serif',
        },
        children: [
          // 상단 왼쪽 이름표
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#660d1b',
                border: '1.5px solid #ffa3a3',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '15px',
                fontWeight: 'bold',
                padding: '3px 16px',
                alignSelf: 'flex-start',
                marginBottom: '12px',
              },
              children: name || ' ',
            },
          },
          // 대사 영역 (줄 수만큼 자동 확장 + 긴 문장 자동 줄바꿈)
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                color: '#ffe6a3',
                fontSize: '18px',
                lineHeight: 1.45,
                wordBreak: 'keep-all',
              },
              children: lines.map((text) => ({
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexWrap: 'wrap',
                    minHeight: '24px',
                  },
                  children: text || ' ',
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
