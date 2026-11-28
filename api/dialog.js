export default function handler(req, res) {
  const name = String(req.query.name || '소피').replace(/_/g, ' ');
  const line1 = String(req.query.line1 || '').replace(/_/g, ' ');
  const line2 = String(req.query.line2 || '').replace(/_/g, ' ');
  const line3 = String(req.query.line3 || '').replace(/_/g, ' ');

  const escapeXml = (str) =>
    str.replace(/[<>&'"]/g, (char) => {
      switch (char) {
        case '<':
          return '&lt;';
        case '>':
          return '&gt;';
        case '&':
          return '&amp;';
        case "'":
          return '&apos;';
        case '"':
          return '&quot;';
        default:
          return char;
      }
    });

  const safeName = escapeXml(name);
  const safeLine1 = escapeXml(line1);
  const safeLine2 = escapeXml(line2);
  const safeLine3 = escapeXml(line3);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="680" height="180" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Gamja+Flower&amp;display=swap');
      .script-font {
        font-family: 'Gamja Flower', cursive, sans-serif;
      }
      .name-text {
        font-size: 18px;
        font-weight: bold;
        fill: #fff3d6;
      }
      .dialog-box {
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        padding: 10px 14px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 6px;
        color: #ffe8b3;
        font-size: 20px;
        line-height: 1.3;
        overflow: hidden;
        word-break: break-word;
        overflow-wrap: anywhere;
      }
      .dialog-line {
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    </style>
  </defs>

  <!-- 외부 프레임 -->
  <rect x="4" y="4" width="672" height="172" rx="10" fill="#18111e" stroke="#9e1b24" stroke-width="4" />
  <rect x="11" y="11" width="658" height="158" rx="6" fill="none" stroke="#3a1726" stroke-width="2" />

  <!-- 모서리 붉은 장식 -->
  <polygon points="4,4 28,4 4,28" fill="#8f1622" />
  <circle cx="15" cy="15" r="4" fill="#ff3b5c" />
  <polygon points="676,4 652,4 676,28" fill="#8f1622" />
  <circle cx="665" cy="15" r="4" fill="#ff3b5c" />
  <polygon points="4,176 28,176 4,152" fill="#8f1622" />
  <circle cx="15" cy="165" r="4" fill="#ff3b5c" />
  <polygon points="676,176 652,176 676,152" fill="#8f1622" />
  <circle cx="665" cy="165" r="4" fill="#ff3b5c" />

  <!-- 왼쪽 캐릭터 영역 (검은 머리, 보라색 눈, 흰 상의 + 보라색 넥타이 여자 학생) -->
  <g transform="translate(22, 18)">
    <rect x="0" y="0" width="112" height="112" rx="6" fill="#261324" stroke="#c92a37" stroke-width="2.5" />

    <!-- 교복 상의(흰색) 및 보라색 넥타이 -->
    <path d="M 24,110 L 32,84 L 80,84 L 88,110 Z" fill="#f2f2f7" stroke="#1c1624" stroke-width="2.5" />
    <polygon points="56,86 48,84 52,92" fill="#7c3aed" stroke="#1c1624" stroke-width="1.5" />
    <polygon points="52,92 60,92 62,110 50,110" fill="#7c3aed" stroke="#1c1624" stroke-width="1.5" />

    <!-- 목 -->
    <rect x="49" y="72" width="14" height="14" fill="#f5d0c5" stroke="#1c1624" stroke-width="2" />

    <!-- 뒷머리(검은색) -->
    <path d="M 26,48 C 24,24 40,14 56,14 C 72,14 88,24 86,48 L 90,82 L 78,78 L 74,86 L 38,86 L 34,78 L 22,82 Z" fill="#171521" stroke="#0d0b12" stroke-width="2.5" />

    <!-- 얼굴 -->
    <path d="M 34,36 C 34,26 78,26 78,36 L 76,62 C 75,72 64,77 56,77 C 48,77 37,72 36,62 Z" fill="#f7d6cb" stroke="#1c1624" stroke-width="2.5" />

    <!-- 눈(보라색) -->
    <rect x="40" y="48" width="10" height="8" rx="2" fill="#8b5cf6" stroke="#1c1624" stroke-width="1.5" />
    <rect x="42" y="50" width="3" height="3" fill="#ffffff" />
    <rect x="62" y="48" width="10" height="8" rx="2" fill="#8b5cf6" stroke="#1c1624" stroke-width="1.5" />
    <rect x="64" y="50" width="3" height="3" fill="#ffffff" />

    <!-- 입 -->
    <line x1="52" y1="66" x2="60" y2="66" stroke="#8c4a4a" stroke-width="2" />

    <!-- 앞머리(검은색) -->
    <path d="M 32,42 C 34,22 78,22 80,42 L 74,46 L 68,38 L 60,48 L 54,38 L 44,49 L 38,40 Z" fill="#171521" stroke="#0d0b12" stroke-width="2" />

    <!-- 이름표 -->
    <rect x="6" y="118" width="100" height="26" rx="5" fill="#7d1522" stroke="#ff6b7a" stroke-width="1.5" />
    <text x="56" y="136" text-anchor="middle" class="script-font name-text">${safeName}</text>
  </g>

  <!-- 오른쪽 3줄 대사 영역 -->
  <rect x="148" y="20" width="508" height="140" rx="6" fill="#221729" stroke="#5c1924" stroke-width="2" />
  <foreignObject x="152" y="24" width="500" height="132">
    <div xmlns="http://www.w3.org/1999/xhtml" class="script-font dialog-box">
      <p class="dialog-line">${safeLine1}</p>
      <p class="dialog-line">${safeLine2}</p>
      <p class="dialog-line">${safeLine3}</p>
    </div>
  </foreignObject>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.status(200).send(svg);
}
