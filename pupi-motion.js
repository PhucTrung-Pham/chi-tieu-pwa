/**
 * Chi tiêu Pupi — Interactive 2-Cat Mascot & 3D Motion Engine
 * Inspired by user's two real cats:
 *  - Bé Xám Bạc (Silver Shaded British Shorthair: golden amber eyes, forehead M-tabby, dark brown nose)
 *  - Bé Đen Trắng (Tuxedo Cat: symmetrical black mask, white inverted-V blaze, pink nose, fiery amber eyes)
 * Motion language inspired by Lumora Cadet Skyranger (gaze tracking, glowing glass helmet dome,
 * tactile push button, trailing ring cursor, WAAPI blur-to-crisp stagger) & Orbis / Pulse 3D glass parallax.
 */
(function () {
  'use strict';

  const MOTION_KEY = 'chi_tieu_pupi_motion';
  const REDUCED_QUERY = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  const QUIPS = {
    idle: [
      'Pupi đang canh ví nè 🐾',
      'Meow~ Nhớ ghi đủ nha sen!',
      'Hôm nay nhớ chừa tiền mua pate nha',
      '2 boss đang soi từng đồng đó 👀',
      'Ước gì có ly trà sữa nữa ta~'
    ],
    expenseLow: [
      'Chi nhẹ nhàng, duyệt nha sen 👌',
      'Ghi liền kẻo quên nè 🐾',
      '2 boss đã chấm nhận!'
    ],
    expenseMid: [
      'Ơ kìa... hơi đau ví rồi đó 👀',
      'Nhớ cân đối cuối tháng nha sen!',
      'Tiền bay nhanh quá vậy ta 💨'
    ],
    expenseHigh: [
      'Ối giời ơi!! Nhiều zạ sen?! 😱',
      'Còn tiền mua pate cho tụi nhỏ không?!',
      'Khoan đã sen ơi, số to quá!! 🙀'
    ],
    income: [
      'Ting ting! Có tiền mua pate rồi ✨',
      'Giàu to rồi sen ơi! 🥳',
      '2 boss thích điều này lắm luôn 💛'
    ],
    transfer: [
      'Chuyền tiền qua lại thật nhịp nhàng 💫',
      'Túi này sang túi kia, tổng vẫn y nguyên 🐾'
    ],
    pinHide: [
      'Che mắt rồi nha, không nhìn trộm PIN đâu 🙈'
    ],
    pinPeek: [
      'Hé nhẹ xíu thôi à... 👀'
    ]
  };

  let motionEnabled = true;
  let currentEntryType = 'expense';
  let currentEntryAmount = 0;
  let quipIdx = 0;
  let quipTimer = null;
  let rafId = null;

  // Smooth gaze & parallax state (Skyranger-style lerped tracking + idle drift)
  const pointer = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    nx: 0, // -1 .. 1
    ny: 0, // -1 .. 1
    sx: 0, // smoothed nx
    sy: 0, // smoothed ny
    cx: -120,
    cy: -120,
    rx: -120,
    ry: -120,
    lastMove: -1e9,
    isMouseOnLock: false
  };

  const trackedStages = [];

  function isReduced() {
    return Boolean(REDUCED_QUERY && REDUCED_QUERY.matches) || !motionEnabled;
  }

  function getSavedMotionPref() {
    return localStorage.getItem(MOTION_KEY) !== 'false';
  }

  function setMotionEnabled(enabled, persist) {
    motionEnabled = Boolean(enabled);
    if (persist) {
      localStorage.setItem(MOTION_KEY, motionEnabled ? 'true' : 'false');
    }
    document.documentElement.dataset.pupiMotion = motionEnabled ? 'on' : 'off';
    const toggleBtn = document.getElementById('btnToggleMotion');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', motionEnabled ? 'true' : 'false');
      toggleBtn.textContent = motionEnabled ? 'Đang bật' : 'Đã tắt';
      toggleBtn.classList.toggle('is-on', motionEnabled);
    }
  }

  /**
   * Builds the artisan layered SVG featuring BOTH cats side-by-side:
   * Left: Bé Xám Bạc (Silver Shaded British Shorthair)
   * Right: Bé Đen Trắng (Tuxedo Cat)
   * Every movable part has a data-part attribute for 60fps JS gaze/ear/paw/tail control.
   */
  function buildCatDuoSVG(idPrefix, variant) {
    const p = idPrefix;
    const isPeek = variant === 'peek';
    const viewBox = isPeek ? '0 0 260 112' : '0 0 280 164';
    const baseY = isPeek ? 14 : 18;

    return `
      <svg class="pupi-cats-svg pupi-cats-${variant}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <!-- Silver Shaded British Shorthair fur gradients -->
          <radialGradient id="${p}_silverHead" cx="46%" cy="38%" r="60%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="52%" stop-color="#e5eaf1"/>
            <stop offset="86%" stop-color="#bcc6d4"/>
            <stop offset="100%" stop-color="#96a3b5"/>
          </radialGradient>
          <radialGradient id="${p}_silverBody" cx="50%" cy="28%" r="68%">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="65%" stop-color="#d5dde8"/>
            <stop offset="100%" stop-color="#9aa7b8"/>
          </radialGradient>
          <radialGradient id="${p}_silverEye" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="48%" stop-color="#d99a1e"/>
            <stop offset="88%" stop-color="#855509"/>
            <stop offset="100%" stop-color="#472b03"/>
          </radialGradient>

          <!-- Tuxedo Cat fur gradients -->
          <radialGradient id="${p}_tuxBlack" cx="42%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#3a4152"/>
            <stop offset="48%" stop-color="#1e222b"/>
            <stop offset="100%" stop-color="#0d0f14"/>
          </radialGradient>
          <radialGradient id="${p}_tuxWhite" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="72%" stop-color="#f1f5f9"/>
            <stop offset="100%" stop-color="#d7e0ea"/>
          </radialGradient>
          <radialGradient id="${p}_tuxEye" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fdba74"/>
            <stop offset="45%" stop-color="#ea580c"/>
            <stop offset="86%" stop-color="#9a3412"/>
            <stop offset="100%" stop-color="#431407"/>
          </radialGradient>

          <!-- Soft inner ear pink & tuxedo pink nose -->
          <linearGradient id="${p}_earPink" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fbcfe8"/>
            <stop offset="100%" stop-color="#f472b6" stop-opacity="0.72"/>
          </linearGradient>
          <radialGradient id="${p}_blush" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fb7185" stop-opacity="0.52"/>
            <stop offset="100%" stop-color="#fb7185" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${p}_coinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="50%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
          <filter id="${p}_softShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
          </filter>
        </defs>

        <!-- Floating transfer coin (shown in transfer mode) -->
        <g class="pupi-transfer-coin" data-part="transfer-coin" opacity="0">
          <circle cx="${isPeek ? 130 : 140}" cy="${isPeek ? 36 : 42}" r="11" fill="url(#${p}_coinGrad)" stroke="#fef9c3" stroke-width="1.6"/>
          <text x="${isPeek ? 130 : 140}" y="${isPeek ? 40 : 46}" text-anchor="middle" font-size="11" font-weight="800" fill="#78350f">₫</text>
        </g>

        <!-- ==================== CAT 1: BÉ XÁM BẠC (SILVER SHADED) ==================== -->
        <g class="pupi-cat pupi-cat-silver" data-cat="silver" transform="translate(${isPeek ? 14 : 24}, ${baseY})" filter="url(#${p}_softShadow)">
          <!-- Swaying fluffy tail with dark grey tip -->
          ${!isPeek ? `
          <g class="cat-tail cat-tail-silver" data-part="tail">
            <path d="M22 114 C-4 110, -10 82, 8 72 C15 68, 21 76, 15 84 C8 93, 14 102, 28 104 Z" fill="url(#${p}_silverBody)" stroke="#94a3b8" stroke-width="0.9"/>
            <path d="M3 80 C1 74, 8 69, 14 73 C17 75, 16 80, 12 83 C8 85, 5 83, 3 80 Z" fill="#64748b"/>
          </g>` : ''}

          <!-- Chubby Silver Body -->
          ${!isPeek ? `
          <ellipse cx="56" cy="112" rx="37" ry="29" fill="url(#${p}_silverBody)"/>
          <ellipse cx="56" cy="114" rx="22" ry="20" fill="#ffffff" opacity="0.72"/>
          <!-- Soft tabby stripes on front legs -->
          <path d="M36 112 Q42 110 46 113 M35 120 Q41 118 45 121" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.65"/>
          <path d="M66 113 Q70 110 76 112 M67 121 Q71 118 77 120" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.65"/>
          ` : ''}

          <!-- Animated Head Group -->
          <g class="cat-head" data-part="head" data-cx="56" data-cy="56">
            <!-- Left & Right Ears -->
            <g class="cat-ear-l" data-part="ear-l">
              <path d="M22 44 L17 12 Q24 9 34 18 L43 31 Z" fill="url(#${p}_silverHead)" stroke="#94a3b8" stroke-width="1"/>
              <path d="M24 39 L21 17 Q27 16 33 22 L38 31 Z" fill="url(#${p}_earPink)"/>
            </g>
            <g class="cat-ear-r" data-part="ear-r">
              <path d="M90 44 L95 12 Q88 9 78 18 L69 31 Z" fill="url(#${p}_silverHead)" stroke="#94a3b8" stroke-width="1"/>
              <path d="M88 39 L91 17 Q85 16 79 22 L74 31 Z" fill="url(#${p}_earPink)"/>
            </g>

            <!-- Round British Shorthair Face + Cheek Tufts -->
            <path d="M16 58 C15 35, 32 23, 56 23 C80 23, 97 35, 96 58 C96 76, 81 88, 56 88 C31 88, 16 76, 16 58 Z" fill="url(#${p}_silverHead)"/>
            <!-- Cute fluffy cheek fur tufts -->
            <path d="M16 58 L11 63 L17 65 M96 58 L101 63 L95 65" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

            <!-- Forehead Silver Tabby "M" Markings (signature of user's silver cat!) -->
            <path d="M44 27 Q47 36 45 41 M56 25 L56 39 M68 27 Q65 36 67 41" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.72"/>
            <path d="M35 33 Q40 38 38 42 M77 33 Q72 38 74 42" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.5"/>

            <!-- White muzzle pads -->
            <ellipse cx="48" cy="69" rx="10" ry="7.5" fill="#ffffff" opacity="0.92"/>
            <ellipse cx="64" cy="69" rx="10" ry="7.5" fill="#ffffff" opacity="0.92"/>

            <!-- Rosy cheeks -->
            <ellipse cx="29" cy="66" rx="8" ry="5" fill="url(#${p}_blush)"/>
            <ellipse cx="83" cy="66" rx="8" ry="5" fill="url(#${p}_blush)"/>

            <!-- Big Round Golden-Amber Eyes -->
            <g class="cat-eyes" data-part="eyes">
              <!-- Left Eye -->
              <g class="cat-eye-wrap">
                <ellipse cx="40" cy="54" rx="10.2" ry="10.6" fill="#1e293b"/>
                <ellipse cx="40" cy="54.2" rx="9" ry="9.4" fill="url(#${p}_silverEye)"/>
                <g class="cat-pupil" data-part="pupil">
                  <ellipse cx="40" cy="54.5" rx="4.7" ry="6.2" fill="#0f172a"/>
                  <circle cx="36.8" cy="50.6" r="2.6" fill="#ffffff"/>
                  <circle cx="42.8" cy="57.4" r="1.15" fill="#ffffff" opacity="0.88"/>
                </g>
                <!-- Star sparkle overlay (income mode) -->
                <path class="eye-star" d="M40 47 L41.8 52.2 L47 54 L41.8 55.8 L40 61 L38.2 55.8 L33 54 L38.2 52.2 Z" fill="#fef08a" opacity="0"/>
                <!-- Blink eyelid -->
                <path class="cat-eyelid" d="M29 54 Q40 41 51 54 L51 42 L29 42 Z" fill="#dce3ed"/>
              </g>

              <!-- Right Eye -->
              <g class="cat-eye-wrap">
                <ellipse cx="72" cy="54" rx="10.2" ry="10.6" fill="#1e293b"/>
                <ellipse cx="72" cy="54.2" rx="9" ry="9.4" fill="url(#${p}_silverEye)"/>
                <g class="cat-pupil" data-part="pupil">
                  <ellipse cx="72" cy="54.5" rx="4.7" ry="6.2" fill="#0f172a"/>
                  <circle cx="68.8" cy="50.6" r="2.6" fill="#ffffff"/>
                  <circle cx="74.8" cy="57.4" r="1.15" fill="#ffffff" opacity="0.88"/>
                </g>
                <path class="eye-star" d="M72 47 L73.8 52.2 L79 54 L73.8 55.8 L72 61 L70.2 55.8 L65 54 L70.2 52.2 Z" fill="#fef08a" opacity="0"/>
                <path class="cat-eyelid" d="M61 54 Q72 41 83 54 L83 42 L61 42 Z" fill="#dce3ed"/>
              </g>
            </g>

            <!-- Cute Dark Brown Nose & Expressive Mouth -->
            <path d="M52 63.5 Q56 61.5 60 63.5 L56 68 Z" fill="#4a3228"/>
            <path class="cat-mouth cat-mouth-normal" d="M56 68 Q52 74 47 71.5 M56 68 Q60 74 65 71.5" stroke="#475569" stroke-width="1.8" stroke-linecap="round" fill="none"/>
            <ellipse class="cat-mouth-shock" cx="56" cy="73.5" rx="4.2" ry="5" fill="#fb7185" stroke="#475569" stroke-width="1.5" opacity="0"/>

            <!-- Whiskers -->
            <g stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round" opacity="0.85">
              <line x1="25" y1="64" x2="7" y2="61"/>
              <line x1="24" y1="69" x2="6" y2="70"/>
              <line x1="26" y1="74" x2="10" y2="78"/>
              <line x1="87" y1="64" x2="105" y2="61"/>
              <line x1="88" y1="69" x2="106" y2="70"/>
              <line x1="86" y1="74" x2="102" y2="78"/>
            </g>

            <!-- Sweat drop (high expense reaction) -->
            <path class="cat-sweat" d="M93 34 C93 34 98 41 98 44 A5 5 0 1 1 88 44 C88 41 93 34 93 34 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" opacity="0"/>
          </g>

          <!-- Paws (rest on edge in peek mode, or lift to cover eyes on PIN focus!) -->
          <g class="cat-paws" data-part="paws">
            <g class="cat-paw-l" data-part="paw-l">
              <ellipse cx="36" cy="${isPeek ? 86 : 124}" rx="12" ry="9" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.1"/>
              <circle cx="32" cy="${isPeek ? 87 : 125}" r="2.2" fill="#f9a8d4"/>
              <circle cx="36" cy="${isPeek ? 85 : 123}" r="2.2" fill="#f9a8d4"/>
              <circle cx="40" cy="${isPeek ? 87 : 125}" r="2.2" fill="#f9a8d4"/>
            </g>
            <g class="cat-paw-r" data-part="paw-r">
              <ellipse cx="76" cy="${isPeek ? 86 : 124}" rx="12" ry="9" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.1"/>
              <circle cx="72" cy="${isPeek ? 87 : 125}" r="2.2" fill="#f9a8d4"/>
              <circle cx="76" cy="${isPeek ? 85 : 123}" r="2.2" fill="#f9a8d4"/>
              <circle cx="80" cy="${isPeek ? 87 : 125}" r="2.2" fill="#f9a8d4"/>
            </g>
          </g>
        </g>

        <!-- ==================== CAT 2: BÉ ĐEN TRẮNG (TUXEDO CAT) ==================== -->
        <g class="pupi-cat pupi-cat-tux" data-cat="tux" transform="translate(${isPeek ? 132 : 144}, ${baseY + 2})" filter="url(#${p}_softShadow)">
          <!-- Plush Black Tail -->
          ${!isPeek ? `
          <g class="cat-tail cat-tail-tux" data-part="tail">
            <path d="M90 112 C116 108, 122 80, 104 70 C97 66, 91 74, 97 82 C104 91, 98 100, 84 102 Z" fill="url(#${p}_tuxBlack)"/>
          </g>` : ''}

          <!-- Tuxedo Body (black coat + crisp white chest bib!) -->
          ${!isPeek ? `
          <ellipse cx="56" cy="110" rx="36" ry="28" fill="url(#${p}_tuxBlack)"/>
          <path d="M38 89 Q56 96 74 89 C77 108, 70 132, 56 134 C42 132, 35 108, 38 89 Z" fill="url(#${p}_tuxWhite)"/>
          ` : ''}

          <!-- Animated Head Group -->
          <g class="cat-head" data-part="head" data-cx="56" data-cy="54">
            <!-- Pointed Tuxedo Ears (black outer, warm soft pink inner) -->
            <g class="cat-ear-l" data-part="ear-l">
              <path d="M23 42 L16 8 Q24 6 35 16 L44 30 Z" fill="url(#${p}_tuxBlack)"/>
              <path d="M25 38 L21 15 Q27 14 34 21 L38 30 Z" fill="url(#${p}_earPink)" opacity="0.82"/>
            </g>
            <g class="cat-ear-r" data-part="ear-r">
              <path d="M89 42 L96 8 Q88 6 77 16 L68 30 Z" fill="url(#${p}_tuxBlack)"/>
              <path d="M87 38 L91 15 Q85 14 78 21 L74 30 Z" fill="url(#${p}_earPink)" opacity="0.82"/>
            </g>

            <!-- Sleek Tuxedo Head Base (Jet Black) -->
            <path d="M17 56 C16 33, 33 22, 56 22 C79 22, 96 33, 95 56 C95 75, 80 86, 56 86 C32 86, 17 75, 17 56 Z" fill="url(#${p}_tuxBlack)"/>
            <!-- Soft specular rim highlight on top of black fur -->
            <path d="M35 28 Q56 22 77 28" stroke="#64748b" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.35"/>

            <!-- Iconic Symmetrical White Inverted-V Blaze + Fluffy White Muzzle/Chin! -->
            <path d="M56 34 C59 46, 66 56, 86 60 C89 72, 76 86, 56 86 C36 86, 23 72, 26 60 C46 56, 53 46, 56 34 Z" fill="url(#${p}_tuxWhite)"/>

            <!-- Rosy cheeks -->
            <ellipse cx="32" cy="67" rx="7.5" ry="4.5" fill="url(#${p}_blush)"/>
            <ellipse cx="80" cy="67" rx="7.5" ry="4.5" fill="url(#${p}_blush)"/>

            <!-- Warm Fiery Amber-Orange Eyes -->
            <g class="cat-eyes" data-part="eyes">
              <!-- Left Eye -->
              <g class="cat-eye-wrap">
                <ellipse cx="40" cy="52" rx="9.8" ry="10.2" fill="#090b10"/>
                <ellipse cx="40" cy="52.2" rx="8.8" ry="9.1" fill="url(#${p}_tuxEye)"/>
                <g class="cat-pupil" data-part="pupil">
                  <ellipse cx="40" cy="52.5" rx="4.4" ry="6" fill="#090b10"/>
                  <circle cx="37" cy="48.8" r="2.5" fill="#ffffff"/>
                  <circle cx="42.6" cy="55.3" r="1.1" fill="#ffffff" opacity="0.88"/>
                </g>
                <path class="eye-star" d="M40 45 L41.8 50.2 L47 52 L41.8 53.8 L40 59 L38.2 53.8 L33 52 L38.2 50.2 Z" fill="#fef08a" opacity="0"/>
                <path class="cat-eyelid" d="M29 52 Q40 39 51 52 L51 40 L29 40 Z" fill="#1e222b"/>
              </g>

              <!-- Right Eye -->
              <g class="cat-eye-wrap">
                <ellipse cx="72" cy="52" rx="9.8" ry="10.2" fill="#090b10"/>
                <ellipse cx="72" cy="52.2" rx="8.8" ry="9.1" fill="url(#${p}_tuxEye)"/>
                <g class="cat-pupil" data-part="pupil">
                  <ellipse cx="72" cy="52.5" rx="4.4" ry="6" fill="#090b10"/>
                  <circle cx="69" cy="48.8" r="2.5" fill="#ffffff"/>
                  <circle cx="74.6" cy="55.3" r="1.1" fill="#ffffff" opacity="0.88"/>
                </g>
                <path class="eye-star" d="M72 45 L73.8 50.2 L79 52 L73.8 53.8 L72 59 L70.2 53.8 L65 52 L70.2 50.2 Z" fill="#fef08a" opacity="0"/>
                <path class="cat-eyelid" d="M61 52 Q72 39 83 52 L83 40 L61 40 Z" fill="#1e222b"/>
              </g>
            </g>

            <!-- Cute Pink Nose & Mouth (exact trademark of user's Tuxedo cat!) -->
            <path d="M51.8 62.5 Q56 60.5 60.2 62.5 L56 67.2 Z" fill="#f472b6"/>
            <path class="cat-mouth cat-mouth-normal" d="M56 67.2 Q52 73 47 70.5 M56 67.2 Q60 73 65 70.5" stroke="#475569" stroke-width="1.8" stroke-linecap="round" fill="none"/>
            <ellipse class="cat-mouth-shock" cx="56" cy="72.5" rx="4" ry="4.8" fill="#fb7185" stroke="#475569" stroke-width="1.5" opacity="0"/>

            <!-- Crisp White Whiskers + Eyebrow Whiskers (just like real Tuxedo photos!) -->
            <g stroke="#e2e8f0" stroke-width="1.25" stroke-linecap="round" opacity="0.92">
              <line x1="25" y1="63" x2="7" y2="60"/>
              <line x1="24" y1="68" x2="6" y2="69"/>
              <line x1="26" y1="73" x2="10" y2="77"/>
              <line x1="87" y1="63" x2="105" y2="60"/>
              <line x1="88" y1="68" x2="106" y2="69"/>
              <line x1="86" y1="73" x2="102" y2="77"/>
              <!-- Signature white eyebrow whiskers against black fur -->
              <path d="M38 39 Q33 30 28 28" fill="none" stroke="#f8fafc" stroke-width="1.1" opacity="0.85"/>
              <path d="M74 39 Q79 30 84 28" fill="none" stroke="#f8fafc" stroke-width="1.1" opacity="0.85"/>
            </g>

            <!-- Sweat drop -->
            <path class="cat-sweat" d="M92 33 C92 33 97 40 97 43 A5 5 0 1 1 87 43 C87 40 92 33 92 33 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" opacity="0"/>
          </g>

          <!-- White Mittens Paws with Pink Toe Beans -->
          <g class="cat-paws" data-part="paws">
            <g class="cat-paw-l" data-part="paw-l">
              <ellipse cx="36" cy="${isPeek ? 84 : 122}" rx="12" ry="9" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.1"/>
              <circle cx="32" cy="${isPeek ? 85 : 123}" r="2.2" fill="#f9a8d4"/>
              <circle cx="36" cy="${isPeek ? 83 : 121}" r="2.2" fill="#f9a8d4"/>
              <circle cx="40" cy="${isPeek ? 85 : 123}" r="2.2" fill="#f9a8d4"/>
            </g>
            <g class="cat-paw-r" data-part="paw-r">
              <ellipse cx="76" cy="${isPeek ? 84 : 122}" rx="12" ry="9" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.1"/>
              <circle cx="72" cy="${isPeek ? 85 : 123}" r="2.2" fill="#f9a8d4"/>
              <circle cx="76" cy="${isPeek ? 83 : 121}" r="2.2" fill="#f9a8d4"/>
              <circle cx="80" cy="${isPeek ? 85 : 123}" r="2.2" fill="#f9a8d4"/>
            </g>
          </g>
        </g>
      </svg>
    `;
  }

  /**
   * Spawns burst particles (hearts, stars, coins) at a container or viewport position.
   */
  function spawnBurst(containerEl, mode) {
    if (isReduced() || !containerEl) return;
    const symbols =
      mode === 'income'
        ? ['✨', '💛', '⭐', '₫', '✨']
        : mode === 'helmet'
          ? ['🚀', '✨', '⭐', '🐾', '💫']
          : mode === 'expense'
            ? ['₫', '🐾', '💨', '✨']
            : mode === 'transfer'
              ? ['⇄', '💫', '₫', '✨']
              : ['💖', '🐾', '✨', '💛', '⭐'];

    const layer = document.createElement('div');
    layer.className = 'pupi-burst-layer';
    containerEl.appendChild(layer);

    const count = mode === 'income' || mode === 'helmet' ? 10 : 7;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'pupi-particle';
      sp.textContent = symbols[i % symbols.length];
      const angle = (-155 + (130 / Math.max(1, count - 1)) * i + (Math.random() * 18 - 9)) * (Math.PI / 180);
      const dist = 42 + Math.random() * 44;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 14;
      const rot = Math.round(Math.random() * 50 - 25);
      sp.style.setProperty('--tx', tx.toFixed(1) + 'px');
      sp.style.setProperty('--ty', ty.toFixed(1) + 'px');
      sp.style.setProperty('--rot', rot + 'deg');
      sp.style.animationDelay = (i * 28) + 'ms';
      layer.appendChild(sp);
    }

    setTimeout(() => {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 950);
  }

  function showStageSpeech(stageEl, text, durationMs) {
    if (!stageEl || !text) return;
    const bubble = stageEl.querySelector('.pupi-speech');
    if (!bubble) return;
    bubble.textContent = text;
    bubble.classList.add('is-show');
    clearTimeout(bubble._hideTimer);
    bubble._hideTimer = setTimeout(() => {
      bubble.classList.remove('is-show');
    }, durationMs || 2800);
  }

  function pickQuip(bucket) {
    const arr = QUIPS[bucket] || QUIPS.idle;
    quipIdx = (quipIdx + 1) % arr.length;
    return arr[quipIdx];
  }

  /**
   * Registers a cat SVG stage for continuous 60fps gaze tracking + idle blinks + mood states.
   */
  function registerStage(rootEl) {
    if (!rootEl) return null;
    const stageObj = {
      el: rootEl,
      pupils: Array.from(rootEl.querySelectorAll('[data-part="pupil"]')),
      heads: Array.from(rootEl.querySelectorAll('[data-part="head"]')),
      earsL: Array.from(rootEl.querySelectorAll('[data-part="ear-l"]')),
      earsR: Array.from(rootEl.querySelectorAll('[data-part="ear-r"]')),
      mood: 'idle'
    };
    trackedStages.push(stageObj);

    // Desynchronized natural cat blinks
    const cats = Array.from(rootEl.querySelectorAll('.pupi-cat'));
    cats.forEach((catEl, idx) => {
      const scheduleBlink = () => {
        const wait = 2600 + Math.random() * 3400 + idx * 700;
        setTimeout(() => {
          if (!isReduced() && !rootEl.classList.contains('mood-pin-hide')) {
            catEl.classList.add('is-blinking');
            setTimeout(() => catEl.classList.remove('is-blinking'), 170);
          }
          scheduleBlink();
        }, wait);
      };
      scheduleBlink();

      // Occasional cute ear twitch
      const scheduleTwitch = () => {
        const wait = 4500 + Math.random() * 5500 + idx * 1200;
        setTimeout(() => {
          if (!isReduced()) {
            catEl.classList.add('is-twitch');
            setTimeout(() => catEl.classList.remove('is-twitch'), 360);
          }
          scheduleTwitch();
        }, wait);
      };
      scheduleTwitch();
    });

    return stageObj;
  }

  function setStageMood(rootEl, mood) {
    if (!rootEl) return;
    rootEl.classList.remove(
      'mood-idle',
      'mood-income',
      'mood-expense-mid',
      'mood-expense-high',
      'mood-transfer',
      'mood-pin-hide',
      'mood-pin-peek',
      'mood-shock'
    );
    if (mood) rootEl.classList.add('mood-' + mood);
  }

  /**
   * 1. Mount Lock Screen Interactive Hero Stage (Skyranger × Orbis 3D)
   */
  function mountLockStage() {
    const lockScreen = document.getElementById('lockScreen');
    const lockStageHost = document.getElementById('pupiLockStage');
    if (!lockScreen || !lockStageHost) return;

    // Add ambient Orbis 3D aurora orbs behind lock-card
    if (!lockScreen.querySelector('.pupi-aurora-bg')) {
      const aurora = document.createElement('div');
      aurora.className = 'pupi-aurora-bg';
      aurora.setAttribute('aria-hidden', 'true');
      aurora.innerHTML =
        '<span class="pupi-orb orb-1"></span><span class="pupi-orb orb-2"></span><span class="pupi-orb orb-3"></span>';
      lockScreen.insertBefore(aurora, lockScreen.firstChild);
    }

    // Add Skyranger trailing cursor ring + dot (desktop mouse on lock screen only)
    if (!lockScreen.querySelector('.pupi-cursor-ring')) {
      const ring = document.createElement('div');
      ring.className = 'pupi-cursor-ring';
      ring.setAttribute('aria-hidden', 'true');
      const dot = document.createElement('div');
      dot.className = 'pupi-cursor-dot';
      dot.setAttribute('aria-hidden', 'true');
      lockScreen.appendChild(ring);
      lockScreen.appendChild(dot);
    }

    // Render interactive 2-cat starry deck (tap either cat to boop!)
    lockStageHost.innerHTML = `
      <div class="pupi-stage-deck" id="pupiLockDeck">
        <div class="pupi-stars" aria-hidden="true">
          <span class="pstar s1"></span><span class="pstar s2"></span><span class="pstar s3"></span>
          <span class="pstar s4"></span><span class="pstar s5"></span>
        </div>
        <div class="pupi-speech" id="pupiLockSpeech">Meow~ Chào mừng trở lại! 🐾</div>
        <div class="pupi-stage-cats" id="pupiLockCats">
          ${buildCatDuoSVG('lock', 'full')}
        </div>
      </div>
    `;

    registerStage(lockStageHost);

    const deck = document.getElementById('pupiLockDeck');

    // Tapping either cat directly boops them!
    lockStageHost.querySelectorAll('.pupi-cat').forEach((catEl) => {
      catEl.style.cursor = 'pointer';
      catEl.addEventListener('click', (e) => {
        e.stopPropagation();
        catEl.classList.remove('is-booped');
        void catEl.offsetWidth;
        catEl.classList.add('is-booped');
        spawnBurst(deck, 'boop');
        const isSilver = catEl.dataset.cat === 'silver';
        showStageSpeech(
          lockStageHost,
          isSilver ? 'Bé Xám: Meow~ Nhớ tiết kiệm mua pate nha 🐾' : 'Bé Đen Trắng: Mở khóa vô coi ví liền sen ơi! 💛',
          2400
        );
      });
    });

    // PIN input privacy reaction: paws cover eyes while typing masked PIN!
    const pinInput = document.getElementById('lockPinInput');
    const pinEyeBtn = document.getElementById('btnToggleLockPinMask');
    if (pinInput) {
      const syncPinMood = () => {
        const focused = document.activeElement === pinInput;
        if (!focused) {
          setStageMood(lockStageHost, 'idle');
          return;
        }
        if (pinInput.type === 'password') {
          setStageMood(lockStageHost, 'pin-hide');
          showStageSpeech(lockStageHost, QUIPS.pinHide[0], 2000);
        } else {
          setStageMood(lockStageHost, 'pin-peek');
          showStageSpeech(lockStageHost, QUIPS.pinPeek[0], 1800);
        }
      };
      pinInput.addEventListener('focus', syncPinMood);
      pinInput.addEventListener('blur', () => setStageMood(lockStageHost, 'idle'));
      if (pinEyeBtn) {
        pinEyeBtn.addEventListener('click', () => setTimeout(syncPinMood, 20));
      }
    }

    // Wrong PIN error observer → shocked reaction
    const lockError = document.getElementById('lockError');
    if (lockError && window.MutationObserver) {
      new MutationObserver(() => {
        if (!lockError.classList.contains('hidden') && lockError.textContent.trim()) {
          setStageMood(lockStageHost, 'shock');
          showStageSpeech(lockStageHost, 'Á! Sai mã PIN rùi sen ơi 🙀', 2500);
          setTimeout(() => setStageMood(lockStageHost, 'idle'), 1600);
        }
      }).observe(lockError, { attributes: true, attributeFilter: ['class'] });
    }

    // Desktop trailing cursor ring on lock screen
    lockScreen.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && !isReduced()) {
        lockScreen.classList.add('has-custom-cursor');
        pointer.isMouseOnLock = true;
        pointer.cx = e.clientX;
        pointer.cy = e.clientY;
      }
    });
    lockScreen.addEventListener('pointerleave', () => {
      lockScreen.classList.remove('has-custom-cursor');
      pointer.isMouseOnLock = false;
    });
    lockScreen.addEventListener('pointerdown', () => {
      lockScreen.classList.add('cursor-down');
    });
    lockScreen.addEventListener('pointerup', () => {
      lockScreen.classList.remove('cursor-down');
    });

    // Run Lumora-style staggered blur-to-crisp entrance on lock card
    runLockEntrance();
  }

  function runLockEntrance() {
    if (isReduced() || !Element.prototype.animate) return;
    const lockScreen = document.getElementById('lockScreen');
    if (!lockScreen || lockScreen.classList.contains('hidden')) return;
    const E = 'cubic-bezier(.2,.8,.2,1)';

    const stage = document.getElementById('pupiLockDeck');
    const title = document.getElementById('lockGreeting');
    const sub = document.getElementById('lockSubtitle');
    const switcher = document.getElementById('lockBackendSwitch');

    if (stage) {
      stage.animate(
        [{ opacity: 0, transform: 'translateY(-14px) scale(0.92)' }, { opacity: 1, transform: 'none' }],
        { duration: 680, delay: 40, easing: E, fill: 'backwards' }
      );
    }
    if (title) {
      title.animate(
        [
          { opacity: 0, transform: 'translateY(14px) scale(0.96)', filter: 'blur(10px)' },
          { opacity: 1, transform: 'none', filter: 'blur(0)' }
        ],
        { duration: 760, delay: 140, easing: E, fill: 'backwards' }
      );
    }
    if (sub) {
      sub.animate(
        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 560, delay: 240, easing: E, fill: 'backwards' }
      );
    }
    if (switcher) {
      switcher.animate(
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 540, delay: 300, easing: E, fill: 'backwards' }
      );
    }
  }

  /**
   * 2. Mount In-App Peeking Cat Duo on top of #amountCard (Tab Nhập)
   */
  function mountEntryPeekStage() {
    const peekHost = document.getElementById('pupiEntryPeek');
    if (!peekHost) return;

    peekHost.innerHTML = `
      <div class="pupi-peek-wrap" id="pupiEntryPeekWrap">
        <div class="pupi-speech pupi-speech-peek" id="pupiEntrySpeech">Pupi đang canh ví nè 🐾</div>
        <div class="pupi-peek-cats">
          ${buildCatDuoSVG('entry', 'peek')}
        </div>
      </div>
    `;

    registerStage(peekHost);

    peekHost.querySelectorAll('.pupi-cat').forEach((catEl) => {
      catEl.style.cursor = 'pointer';
      catEl.addEventListener('click', () => {
        catEl.classList.remove('is-booped');
        void catEl.offsetWidth;
        catEl.classList.add('is-booped');
        spawnBurst(peekHost, currentEntryType === 'income' ? 'income' : 'boop');
        showStageSpeech(peekHost, pickQuip('idle'), 2400);
      });
    });

    // React live to amount input & type switches!
    const amtInput = document.getElementById('txAmount');
    const syncEntryMood = (speak) => {
      const rawDigits = amtInput ? amtInput.value.replace(/[^\d]/g, '') : '';
      currentEntryAmount = rawDigits ? parseInt(rawDigits, 10) : 0;

      if (currentEntryType === 'income') {
        setStageMood(peekHost, 'income');
        if (speak) showStageSpeech(peekHost, pickQuip('income'), 2300);
      } else if (currentEntryType === 'transfer') {
        setStageMood(peekHost, 'transfer');
        if (speak) showStageSpeech(peekHost, pickQuip('transfer'), 2300);
      } else if (currentEntryAmount >= 2000000) {
        setStageMood(peekHost, 'expense-high');
        if (speak) showStageSpeech(peekHost, pickQuip('expenseHigh'), 2600);
      } else if (currentEntryAmount >= 500000) {
        setStageMood(peekHost, 'expense-mid');
        if (speak) showStageSpeech(peekHost, pickQuip('expenseMid'), 2200);
      } else {
        setStageMood(peekHost, 'idle');
      }
    };

    if (amtInput) {
      let lastTier = 0;
      amtInput.addEventListener('input', () => {
        const rawDigits = amtInput.value.replace(/[^\d]/g, '');
        const val = rawDigits ? parseInt(rawDigits, 10) : 0;
        const tier = val >= 2000000 ? 2 : val >= 500000 ? 1 : 0;
        const crossedUp = tier > lastTier;
        lastTier = tier;
        syncEntryMood(crossedUp);
      });
    }

    document.querySelectorAll('.type-segment .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentEntryType = btn.dataset.txType || 'expense';
        syncEntryMood(true);
      });
    });

    document.querySelectorAll('.chip-amount').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => syncEntryMood(false), 20);
      });
    });
  }

  /**
   * 3. Subtle 3D Magnetic Tilt & Specular Sheen on Hero & Lock Cards (Pulse 3D / Orbis feel)
   */
  function bind3DTiltCards() {
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    const attachTilt = (el, maxDeg) => {
      if (!el || el._pupiTiltBound) return;
      el._pupiTiltBound = true;
      el.classList.add('pupi-tilt-surface');

      el.addEventListener('pointermove', (e) => {
        if (isReduced() || e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rotY = (px - 0.5) * maxDeg * 2;
        const rotX = (0.5 - py) * maxDeg * 2;
        el.style.setProperty('--tilt-rx', rotX.toFixed(2) + 'deg');
        el.style.setProperty('--tilt-ry', rotY.toFixed(2) + 'deg');
        el.style.setProperty('--shine-x', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--shine-y', (py * 100).toFixed(1) + '%');
        el.classList.add('is-tilting');
      });

      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilting');
        el.style.setProperty('--tilt-rx', '0deg');
        el.style.setProperty('--tilt-ry', '0deg');
      });
    };

    attachTilt(document.querySelector('.balance-hero'), 3.4);
    attachTilt(document.getElementById('pupiLockDeck'), 5.5);
  }

  /**
   * 4. Smooth Staggered Tab Reveal Animations
   */
  function bindTabMotion() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isReduced() || !Element.prototype.animate) return;
        const targetId = 'tab-' + btn.dataset.target;
        requestAnimationFrame(() => {
          const panel = document.getElementById(targetId);
          if (!panel) return;
          const cards = panel.querySelectorAll(':scope > form > .card, :scope > .stack-md > .card, :scope > .stack-md > .dash-grid > .dash-widget');
          cards.forEach((card, i) => {
            if (i > 6) return;
            card.animate(
              [{ opacity: 0, transform: 'translateY(14px) scale(0.985)' }, { opacity: 1, transform: 'none' }],
              {
                duration: 360,
                delay: i * 42,
                easing: 'cubic-bezier(.2,.8,.2,1)',
                fill: 'backwards'
              }
            );
          });
          if (window.PupiMotion && window.PupiMotion.refreshScrolly) {
            window.PupiMotion.refreshScrolly();
          }
        });
      });
    });
  }

  /**
   * 4B. 60fps Scrollytelling Depth Engine (Scroll Progress Beam, Layered Parallax, Card Story Reveals)
   */
  let scrollyObserver = null;
  let focusObserver = null;

  function observeScrollyTargets() {
    if (!scrollyObserver || isReduced()) return;
    const targets = document.querySelectorAll(
      '#appMain .card, #appMain .kpi-card, #appMain .dash-widget-card, #appMain .deferred-ch-card, #appMain .schedule-row, #appMain .tx-item'
    );
    targets.forEach((el, idx) => {
      if (!el.dataset.pupiStoryBound) {
        el.dataset.pupiStoryBound = '1';
        el.classList.add('pupi-story-card');
        el.style.setProperty('--story-delay', Math.min((idx % 4) * 40, 120) + 'ms');
        scrollyObserver.observe(el);
        if (focusObserver && (el.classList.contains('card') || el.classList.contains('dash-widget-card'))) {
          focusObserver.observe(el);
        }
      }
      // Guarantee elements already inside the active viewport become visible immediately
      if (!el.classList.contains('is-visible') && el.offsetParent !== null) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
          el.classList.add('is-visible');
        }
      }
    });
  }

  function initScrollytelling() {
    const appHeader = document.getElementById('appHeader');
    const progressEl = document.getElementById('pupiScrollProgress');
    const depthBg = document.getElementById('pupiAppDepthBg');
    const appMain = document.getElementById('appMain');

    if ('IntersectionObserver' in window) {
      scrollyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px -10px 0px' }
      );

      focusObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-story-focus', entry.isIntersecting);
          });
        },
        { threshold: 0.35, rootMargin: '-12% 0px -22% 0px' }
      );
    }

    let scrollTicking = false;
    const updateScrollDepth = () => {
      scrollTicking = false;
      const scrollY = window.scrollY || document.documentElement.scrollTop || (appMain ? appMain.scrollTop : 0) || 0;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, scrollY / docHeight));

      if (appHeader) {
        appHeader.classList.toggle('is-scrolled', scrollY > 12);
      }

      if (progressEl) {
        progressEl.style.transform = 'scaleX(' + (isReduced() ? 0 : progress.toFixed(4)) + ')';
      }

      if (isReduced()) return;

      // Ambient parallax depth blobs drift gently at distinct speeds
      if (depthBg) {
        const b1 = depthBg.querySelector('.depth-blob-1');
        const b2 = depthBg.querySelector('.depth-blob-2');
        if (b1) b1.style.transform = 'translate3d(' + (progress * 26).toFixed(1) + 'px,' + (-scrollY * 0.14).toFixed(1) + 'px,0)';
        if (b2) b2.style.transform = 'translate3d(' + (-progress * 28).toFixed(1) + 'px,' + (-scrollY * 0.09).toFixed(1) + 'px,0)';
      }

      // Entry peeking cats subtle parallax depth ride
      const peekWrap = document.getElementById('pupiEntryPeekWrap');
      if (peekWrap && peekWrap.offsetParent !== null) {
        const pClamp = Math.max(0, Math.min(1, scrollY / 150));
        peekWrap.style.transform =
          'translate3d(0,' + (pClamp * 14).toFixed(1) + 'px,0) scale(' + (1 - pClamp * 0.07).toFixed(3) + ')';
      }

      // Overview hero card subtle spatial depth recede as cards glide over it
      const balanceHero = document.querySelector('#tab-overview.active .balance-hero');
      if (balanceHero) {
        const bClamp = Math.max(0, Math.min(1, scrollY / 240));
        balanceHero.style.setProperty('--scroll-depth-y', (bClamp * 10).toFixed(1) + 'px');
        balanceHero.style.setProperty('--scroll-depth-scale', (1 - bClamp * 0.032).toFixed(4));
      }
    };

    const onScroll = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollDepth);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    if (appMain) {
      appMain.addEventListener('scroll', onScroll, { passive: true });
      if ('MutationObserver' in window) {
        let mutTimer = null;
        new MutationObserver(() => {
          clearTimeout(mutTimer);
          mutTimer = setTimeout(observeScrollyTargets, 80);
        }).observe(appMain, { childList: true, subtree: true });
      }
    }

    observeScrollyTargets();
    updateScrollDepth();
  }

  /**
   * 5. Global 60fps Animation Loop (Pointer Gaze Tracking + Idle Drift + Custom Cursor)
   */
  function startGazeLoop() {
    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.nx = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1));
      pointer.ny = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1));
      pointer.lastMove = performance.now();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const lockScreen = document.getElementById('lockScreen');
    const tick = (now) => {
      if (!isReduced()) {
        // Idle gentle gaze drift after 3.2s of inactivity (exact Skyranger feel!)
        let targetX = pointer.nx;
        let targetY = pointer.ny;
        if (now - pointer.lastMove > 3200) {
          targetX = Math.sin((now - pointer.lastMove) / 1500) * 0.62;
          targetY = Math.cos((now - pointer.lastMove) / 2100) * 0.25;
        }

        pointer.sx += (targetX - pointer.sx) * 0.14;
        pointer.sy += (targetY - pointer.sy) * 0.14;

        // Move pupils & subtle head tilt on all visible registered stages
        for (let i = 0; i < trackedStages.length; i++) {
          const st = trackedStages[i];
          if (!st.el || st.el.offsetParent === null) continue;

          const px = (pointer.sx * 3.1).toFixed(2);
          const py = (pointer.sy * 2.2).toFixed(2);
          for (let j = 0; j < st.pupils.length; j++) {
            st.pupils[j].style.transform = 'translate(' + px + 'px,' + py + 'px)';
          }

          const hx = (pointer.sx * 2.6).toFixed(2);
          const hy = (pointer.sy * 1.6).toFixed(2);
          const hrot = (pointer.sx * 3.4).toFixed(2);
          for (let j = 0; j < st.heads.length; j++) {
            st.heads[j].style.transform =
              'translate(' + hx + 'px,' + hy + 'px) rotate(' + hrot + 'deg)';
          }
        }

        // Smooth Skyranger trailing cursor ring on lock screen
        if (lockScreen && pointer.isMouseOnLock && !lockScreen.classList.contains('hidden')) {
          pointer.rx += (pointer.cx - pointer.rx) * 0.42;
          pointer.ry += (pointer.cy - pointer.ry) * 0.42;
          const ring = lockScreen.querySelector('.pupi-cursor-ring');
          const dot = lockScreen.querySelector('.pupi-cursor-dot');
          if (ring) ring.style.transform = 'translate(' + pointer.rx.toFixed(1) + 'px,' + pointer.ry.toFixed(1) + 'px)';
          if (dot) dot.style.transform = 'translate(' + pointer.cx.toFixed(1) + 'px,' + pointer.cy.toFixed(1) + 'px)';
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  /**
   * 6. Public Hook API for app.js (celebrate on transaction save, react to overview mood, lock entrance)
   */
  window.PupiMotion = {
    celebrate(txType, amount) {
      const peekHost = document.getElementById('pupiEntryPeek');
      const saveBtn = document.getElementById('btnSaveTx');
      if (peekHost) {
        peekHost.querySelectorAll('.pupi-cat').forEach((c) => {
          c.classList.remove('is-booped');
          void c.offsetWidth;
          c.classList.add('is-booped');
        });
        spawnBurst(peekHost, txType || 'boop');
        const msg =
          txType === 'income'
            ? pickQuip('income')
            : txType === 'transfer'
              ? pickQuip('transfer')
              : Number(amount) >= 2000000
                ? 'Đã ghi! Nhớ giữ bụng cho cuối tháng nha sen 🙀'
                : 'Đã lưu gọn gàng vào sổ rồi nè 🐾';
        showStageSpeech(peekHost, msg, 2500);
      }
      if (saveBtn && !isReduced() && Element.prototype.animate) {
        saveBtn.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(0.95)', offset: 0.35 }, { transform: 'scale(1.02)', offset: 0.72 }, { transform: 'scale(1)' }],
          { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }
        );
      }
    },

    updateOverviewMood(status) {
      const pill = document.getElementById('pupiOverviewMood');
      if (!pill) return;
      if (status === 'danger') {
        pill.innerHTML = '<span class="pupi-mood-ico">🙀</span><span>2 boss hơi lo — ví đang âm hoặc cảnh báo chi cao!</span>';
        pill.className = 'pupi-overview-mood mood-danger';
      } else if (status === 'warn') {
        pill.innerHTML = '<span class="pupi-mood-ico">👀</span><span>2 boss nhắc nhẹ — tháng này chi khá căng rồi đó</span>';
        pill.className = 'pupi-overview-mood mood-warn';
      } else {
        pill.innerHTML = '<span class="pupi-mood-ico">😺</span><span>2 boss đang chill — tài chính ổn áp nè!</span>';
        pill.className = 'pupi-overview-mood mood-good';
      }
    },

    onLockOpen() {
      const lockStageHost = document.getElementById('pupiLockStage');
      setStageMood(lockStageHost, 'idle');
      runLockEntrance();
    },

    setEnabled(val) {
      setMotionEnabled(val, true);
    },

    refreshScrolly() {
      observeScrollyTargets();
    }
  };

  function initMotion() {
    setMotionEnabled(getSavedMotionPref(), false);
    mountLockStage();
    mountEntryPeekStage();
    bind3DTiltCards();
    bindTabMotion();
    initScrollytelling();
    startGazeLoop();

    const toggleBtn = document.getElementById('btnToggleMotion');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        setMotionEnabled(!motionEnabled, true);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotion);
  } else {
    initMotion();
  }
})();
