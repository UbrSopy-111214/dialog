export default function handler(req, res) {
  // 1. 파라미터 받기 (기본값 설정 및 _ 를 공백으로 변환)
  const name = String(req.query.name || '소피').replace(/_/g, ' ');
  const line1 = String(req.query.line1 || '모험가님, 여깁니다! 빨리 오세요!').replace(/_/g, ' ');
  const line2 = String(req.query.line2 || '어둠의 기운이 점점 더 강해지고 있어요...').replace(/_/g, ' ');
  const line3 = String(req.query.line3 || '어서 준비를 마쳐야 합니다!').replace(/_/g, ' ');

  // 2. XML 특수문자 안전 처리
  const escapeXml = (str) =>
    str.replace(/[<>&'"]/g, (char) => {
      switch (char) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case "'": return '&apos;';
        case '"': return '&quot;';
      }
    });

  const safeName = escapeXml(name);
  const safeLine1 = escapeXml(line1);
  const safeLine2 = escapeXml(line2);
  const safeLine3 = escapeXml(line3);

  // 3. foreignObject 및 외부 @import 제거 -> 순수 SVG <text>로 모든 뷰어 호환성 확보
  const svg = `
    <svg width="600" height="160" viewBox="0 0 600 160" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <!-- 배경 & 붉은 판타지 장식 테두리 -->
      <rect x="5" y="5" width="590" height="150" rx="10" fill="#1b1220" stroke="#a31d1d" stroke-width="4"/>
      <rect x="12" y="12" width="576" height="136" rx="6" fill="none" stroke="#2e1a33" stroke-width="2"/>

      <!-- 네 모서리 붉은 보석 장식 -->
      <path d="M 5,5 Q 30,5 30,30 Q 5,30 5,5 Z" fill="#7a1420" />
      <circle cx="20" cy="20" r="5" fill="#ff2e5c" />
      <path d="M 595,5 Q 570,5 570,30 Q 595,30 595,5 Z" fill="#7a1420" />
      <circle cx="580" cy="20" r="5" fill="#ff2e5c" />
      <path d="M 5,155 Q 30,155 30,130 Q 5,130 5,155 Z" fill="#7a1420" />
      <circle cx="20" cy="140" r="5" fill="#ff2e5c" />
      <path d="M 595,155 Q 570,155 570,130 Q 595,130 595,155 Z" fill="#7a1420" />
      <circle cx="580" cy="140" r="5" fill="#ff2e5c" />

      <!-- 상단 왼쪽 화자 이름표 -->
      <rect x="24" y="18" width="96" height="24" rx="5" fill="#660d1b" stroke="#ffa3a3" stroke-width="1.5"/>
      <text x="72" y="35" text-anchor="middle" font-weight="bold" font-size="14" fill="#ffffff" font-family="'Apple Chancery', 'Segoe Script', 'Nanum Brush Script', 'Malgun Gothic', cursive, sans-serif">
        ${safeName}
      </text>

      <!-- 3줄 대사 텍스트 영역 (영역 밖 넘침 방지를 위해 적당한 글자 수 유지 권장) -->
      <text x="28" y="72" font-size="17" fill="#ffe6a3" font-family="'Apple Chancery', 'Segoe Script', 'Nanum Brush Script', 'Malgun Gothic', cursive, sans-serif">
        ${safeLine1}
      </text>
      <text x="28" y="102" font-size="17" fill="#ffe6a3" font-family="'Apple Chancery', 'Segoe Script', 'Nanum Brush Script', 'Malgun Gothic', cursive, sans-serif">
        ${safeLine2}
      </text>
      <text x="28" y="132" font-size="17" fill="#ffe6a3" font-family="'Apple Chancery', 'Segoe Script', 'Nanum Brush Script', 'Malgun Gothic', cursive, sans-serif">
        ${safeLine3}
      </text>
    </svg>
  `;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.status(200).send(svg);
}
