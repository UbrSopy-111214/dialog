export default function handler(req, res) {
  // 1. URL 파라미터 받기 (언더바 '_'는 띄어쓰기로 자동 변환)
  const name = String(req.query.name || '소피').replace(/_/g, ' ');
  const line1 = String(req.query.line1 || '모험가님, 여깁니다! 빨리 오세요!').replace(/_/g, ' ');
  const line2 = String(req.query.line2 || '어둠의 기운이 점점 더 강해지고 있어요...').replace(/_/g, ' ');
  const line3 = String(req.query.line3 || '어서 준비를 마쳐야 합니다!').replace(/_/g, ' ');

  // 2. XML/HTML 특수문자 안전 처리 (문법 깨짐 방지)
  const escapeXml = (str) =>
    str.replace(/[<>&'"]/g, (char) => {
      switch (char) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return char;
      }
    });

  const safeName = escapeXml(name);
  const safeLine1 = escapeXml(line1);
  const safeLine2 = escapeXml(line2);
  const safeLine3 = escapeXml(line3);

  // 3. 소피 캐릭터 이미지 URL (기본값으로 제공하신 GitHub Raw 링크 사용, 필요시 ?img=주소 로 변경 가능)
  const rawImg = req.query.img
    ? String(req.query.img)
    : 'https://raw.githubusercontent.com/UbrSopy-111214/dialog/main/IMG_5878.png';
  const safeImg = escapeXml(rawImg);

  // 4. SVG 조립
  const svg = `
    <svg width="640" height="170" viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- 필기체 웹폰트 (감자꽃체) -->
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Gamja+Flower&amp;display=swap');
          
          .script-font {
            font-family: 'Gamja Flower', cursive, sans-serif;
          }
          .name-text {
            font-family: 'Gamja Flower', cursive, sans-serif;
            font-size: 16px;
            font-weight: bold;
            fill: #fff5f5;
            letter-spacing: 1px;
          }
          .dialog-box {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 6px;
            color: #ffe8b3;
            font-size: 18px;
            line-height: 1.35;
            word-break: keep-all;
            overflow-wrap: break-word;
            overflow: hidden;
          }
          .dialog-line {
            margin: 0;
            padding: 0;
          }
        </style>

        <!-- 캐릭터 이미지 둥근 모서리 클리핑 -->
        <clipPath id="portraitClip">
          <rect x="24" y="20" width="104" height="104" rx="6" />
        </clipPath>
      </defs>

      <!-- 메인 배경 프레임 -->
      <rect x="4" y="4" width="632" height="162" rx="12" fill="#18101c" stroke="#9e1928" stroke-width="4" />
      <!-- 내부 금/적색 이중 테두리선 -->
      <rect x="11" y="11" width="618" height="148" rx="8" fill="none" stroke="#4a1525" stroke-width="2" />

      <!-- 붉은 판타지 모서리 장식 (좌상단) -->
      <path d="M 4,28 L 4,4 L 28,4 L 22,12 L 12,12 L 12,22 Z" fill="#d92638" />
      <polygon points="14,8 20,14 14,20 8,14" fill="#ff5c77" stroke="#590915" stroke-width="1" />

      <!-- 붉은 판타지 모서리 장식 (우상단) -->
      <path d="M 636,28 L 636,4 L 612,4 L 618,12 L 628,12 L 628,22 Z" fill="#d92638" />
      <polygon points="626,8 632,14 626,20 620,14" fill="#ff5c77" stroke="#590915" stroke-width="1" />

      <!-- 붉은 판타지 모서리 장식 (좌하단) -->
      <path d="M 4,142 L 4,166 L 28,166 L 22,158 L 12,158 L 12,148 Z" fill="#d92638" />
      <polygon points="14,150 20,156 14,162 8,156" fill="#ff5c77" stroke="#590915" stroke-width="1" />

      <!-- 붉은 판타지 모서리 장식 (우하단) -->
      <path d="M 636,142 L 636,166 L 612,166 L 618,158 L 628,158 L 628,148 Z" fill="#d92638" />
      <polygon points="626,150 632,156 626,162 620,156" fill="#ff5c77" stroke="#590915" stroke-width="1" />

      <!-- 왼쪽: 소피 캐릭터 초상화 액자 -->
      <rect x="22" y="18" width="108" height="108" rx="8" fill="#100a14" stroke="#c92a3e" stroke-width="2.5" />
      
      <!-- 소피 이미지 (preserveAspectRatio="xMidYMid slice"로 찌그러짐 방지) -->
      <image
        href="${safeImg}"
        x="24"
        y="20"
        width="104"
        height="104"
        preserveAspectRatio="xMidYMid slice"
        clip-path="url(#portraitClip)"
        style="image-rendering: pixelated;"
      />

      <!-- 왼쪽 하단: 캐릭터 이름표 -->
      <rect x="20" y="128" width="112" height="24" rx="5" fill="#6e1120" stroke="#e05368" stroke-width="1.5" />
      <text x="76" y="145" text-anchor="middle" class="name-text">${safeName}</text>

      <!-- 오른쪽: 대사 텍스트 배경 영역 -->
      <rect x="146" y="20" width="472" height="130" rx="8" fill="#211626" stroke="#3b1d2e" stroke-width="1.5" />

      <!-- 오른쪽: 3줄 대사 (화면 밖 이탈 방지 및 자동 줄바꿈) -->
      <foreignObject x="160" y="26" width="444" height="118">
        <div xmlns="http://www.w3.org/1999/xhtml" class="script-font dialog-box">
          <p class="dialog-line">${safeLine1}</p>
          <p class="dialog-line">${safeLine2}</p>
          <p class="dialog-line">${safeLine3}</p>
        </div>
      </foreignObject>
    </svg>
  `;

  // 5. 응답 헤더 설정
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.status(200).send(svg);
}
