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

  // 3. 소피 캐릭터 이미지 주소 (GitHub Raw URL)
  const charImageUrl = 'https://raw.githubusercontent.com/UbrSopy-111214/dialog/main/IMG_5883.png';

  // 4. 비율 유지 및 왜곡 방지가 적용된 SVG 템플릿
  const svg = `
    <svg width="600" height="160" viewBox="0 0 600 160" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Gamja+Flower&amp;display=swap');
          .font-script {
            font-family: 'Gamja Flower', cursive, sans-serif;
          }
          .dialog-text {
            color: #ffe6a3;
            font-size: 16px;
            line-height: 1.4;
            word-break: keep-all;
            overflow-wrap: break-word;
          }
          .char-name {
            font-family: 'Gamja Flower', cursive, sans-serif;
            font-size: 14px;
            color: #ffffff;
            text-shadow: 1px 1px 2px #000000;
          }
        </style>
        <!-- 캐릭터 액자 모서리 둥근 클리핑 영역 -->
        <clipPath id="portrait-clip">
          <rect x="2" y="2" width="96" height="96" rx="4" ry="4" />
        </clipPath>
      </defs>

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

      <!-- 왼쪽 캐릭터 액자 영역 -->
      <g transform="translate(20, 22)">
        <rect x="0" y="0" width="100" height="100" rx="6" fill="#110d18" stroke="#ff4d4d" stroke-width="2"/>
        <!-- 원본 비율을 유지한 채 중앙 기준으로 크롭(slice)하여 왜곡 방지 -->
        <image
          href="${charImageUrl}"
          x="2"
          y="2"
          width="96"
          height="96"
          preserveAspectRatio="xMidYMid slice"
          clip-path="url(#portrait-clip)"
        />
        <!-- 캐릭터 이름표 -->
        <rect x="5" y="88" width="90" height="22" rx="4" fill="#660d1b" stroke="#ffa3a3" stroke-width="1.5"/>
        <text x="50" y="104" text-anchor="middle" font-weight="bold" class="char-name">${safeName}</text>
      </g>

      <!-- 오른쪽 3줄 대사 영역 -->
      <foreignObject x="138" y="20" width="442" height="120">
        <div xmlns="http://www.w3.org/1999/xhtml" class="font-script dialog-text" style="height: 100%; display: flex; flex-direction: column; justify-content: space-around;">
          <p style="margin: 0; padding: 2px 0;">${safeLine1}</p>
          <p style="margin: 0; padding: 2px 0;">${safeLine2}</p>
          <p style="margin: 0; padding: 2px 0;">${safeLine3}</p>
        </div>
      </foreignObject>
    </svg>
  `;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.status(200).send(svg);
}
