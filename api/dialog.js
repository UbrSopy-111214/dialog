import { ImageResponse } from '@vercel/og';

export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  const { searchParams } = new URL(req.url);

  // 1. URL 파라미터 받기 (_ 를 공백으로 변환)
  const name = (searchParams.get('name') || '소피').replace(/_/g, ' ');
  const line1 = (searchParams.get('line1') || '모험가님, 여깁니다! 빨리 오세요!').replace(/_/g, ' ');
  const line2 = (searchParams.get('line2') || '어둠의 기운이 점점 더 강해지고 있어요...').replace(/_/g, ' ');
  const line3 = (searchParams.get('line3') || '어서 준비를 마쳐야 합니다!').replace(/_/g, ' ');

  // 2. HTML/CSS 디자인을 실제 PNG 이미지로 렌더링
  return new ImageResponse(
    {
      type: 'div',
      props: {
        style: {
          width: '600px',
          height: '160px',
          backgroundColor: '#1b1220',
          border: '4px solid #a31d1d',
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px 24px',
          boxSizing: 'border-box',
          position: 'relative',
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
                marginBottom: '10px',
              },
              children: name,
            },
          },
          // 3줄 대사 영역
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-around',
                flex: 1,
                color: '#ffe6a3',
                fontSize: '18px',
                lineHeight: 1.4,
              },
              children: [
                { type: 'div', props: { children: line1 } },
                { type: 'div', props: { children: line2 } },
                { type: 'div', props: { children: line3 } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 600,
      height: 160,
    }
  );
}
