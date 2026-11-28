import { ImageResponse } from '@vercel/og';

export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  const { searchParams } = new URL(req.url);

  // 파라미터가 아예 하나도 없을 때만 기본 테스트 문구 표시
  const hasAnyLineParam =
    searchParams.has('line1') || searchParams.has('line2') || searchParams.has('line3');

  const name = searchParams.has('name')
    ? (searchParams.get('name') || '').replace(/_/g, ' ')
    : '소피';

  const line1 = searchParams.has('line1')
    ? (searchParams.get('line1') || '').replace(/_/g, ' ')
    : hasAnyLineParam
      ? ''
      : '이미지 테스트 중입니다.';

  const line2 = searchParams.has('line2')
    ? (searchParams.get('line2') || '').replace(/_/g, ' ')
    : '';

  const line3 = searchParams.has('line3')
    ? (searchParams.get('line3') || '').replace(/_/g, ' ')
    : '';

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
              children: name || ' ',
            },
          },
          // 3줄 대사 영역 (빈 줄이라도 높이 간격을 유지하도록 공백 처리)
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
                { type: 'div', props: { children: line1 || ' ' } },
                { type: 'div', props: { children: line2 || ' ' } },
                { type: 'div', props: { children: line3 || ' ' } },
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
