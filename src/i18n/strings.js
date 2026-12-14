// ============================================================================
//  UI 전역 텍스트 - 코드와 분리된 데이터 소스
//  실제 배포 시 이 파일만 수정하면 UI 전체 문구가 교체됩니다.
//
//  [내용수정] 표시가 있는 값의 따옴표 안 텍스트만 바꾸면 됩니다.
//    - ko: 한국어 문구 / en: 영어 문구 (KR·EN 토글에 각각 대응)
//    - 키 이름(예: label, body)이나 중괄호 구조는 건드리지 마세요.
//    - \n 은 줄바꿈입니다. (Hero 타이틀에서 사용)
// ============================================================================
export const strings = {
  // ── 이름 (상단바 좌측 로고 'PORTFOLIO / 이름') [내용수정] ─────────────
  profile: {
    name: '이재훈 (LEE JAEHOON)',
    // 상단바 짧은 이름 / 홈 대형 이름(줄마다 한 단어 — 영문 소문자 권장)
    short: { ko: '이재훈', en: 'Lee Jaehoon' },
    display: ['lee', 'jaehoon'],
  },

  // 한/영 버튼 설명 (화면낭독기용)
  lang: {
    label: { ko: 'Switch to English', en: '한국어로 보기' },
  },

  // ── 상단 내비게이션 메뉴 라벨 [내용수정] ──────────────────────────────
  //    메뉴 이름을 바꾸려면 아래 텍스트만 수정. (경로/라우팅은 App.jsx에서 관리)
  nav: {
    home: { ko: '홈', en: 'Home' },
    projects: { ko: '작업', en: 'Work' },
    about: { ko: '소개', en: 'About' },
    contact: { ko: '연락', en: 'Contact' },
  },

  // ── 상단바 라이트/다크 모드 버튼 [내용수정] ─────────────────────────
  theme: {
    toLight: { ko: '라이트 모드로 전환', en: 'Switch to light mode' },
    toDark: { ko: '다크 모드로 전환', en: 'Switch to dark mode' },
  },

  // ── 홈 상단 히어로 영역 [내용수정] ───────────────────────────────────
  hero: {
    // 직함/역할
    role: { ko: '미디어 아티스트, 테크니컬 아티스트', en: 'Media artist and technical artist' },
    // 메인 카피 [내용수정] — \n 위치에서 줄이 나뉩니다. 줄 수는 자유롭게 조절 가능.
    title: {
      ko: '공간을 감각하고,\n시스템으로 구현한다.',
      en: 'Sensing space,\nimplemented as system.',
    },
    // 히어로 하단 설명 문단 [내용수정]
    // 글자 속 영상 고르기 안내 / 영상 출처 링크
    footage: { ko: '글자 속 영상', en: 'Footage in the letters' },
    open: { ko: '프로젝트 보기', en: 'Open project' },
    works: { ko: '작업 보기', en: 'See the work' },
    description: {
      ko: 'Interior Design 기반의 공간적 사고를 바탕으로 Media Art와 기술 구현을 연결합니다.',
      en: 'Connecting media art and technical implementation, grounded in a spatial way of thinking from an interior design background.',
    },
  },

  // ── 프로젝트 상세 헤더의 메타 라벨 [내용수정] (값은 projects.js 의 year / category) ──
  projectMeta: {
    yearLabel: { ko: '연도', en: 'Year' },
    categoryLabel: { ko: '분류', en: 'Category' },
  },

  // ── About '05 CURRENTLY LEARNING' 섹션 항목 [내용수정] ─────────────────
  //    실제로 공부 중인 것만 넣어 주세요. 예: 'Projection Mapping', 'Media Server', 'Python for TouchDesigner'
  //    비워두면([]) 섹션이 숨겨지고, 뒤 섹션(WORKFLOW) 번호가 자동으로 당겨집니다.
  evolution: {
    exploring: ['Houdini', 'Unreal Engine'],
  },

  // ── About 페이지 [내용수정] ─────────────────────────────────────────
  about: {
    // 자기소개 본문 [내용수정]
    //  About 본문 3개(body / background / approach) 공통 표기법:
    //    \n = 줄바꿈,  **강조할 말** = 진한 글자로 강조 (문단당 1~2곳 권장)
    body: {
      ko: '공간에서 출발해 **실시간으로 반응하는 영상**을 만듭니다.\n소리와 움직임이 시각적 경험으로 바뀌는 과정을 설계하고,\n그 경험이 **실제 공간에서 안정적으로 작동하도록** 만드는 일에 관심을 두고 있습니다.',
      en: 'Starting from space, I make **visuals that respond in real time**.\nI design the process by which sound and movement turn into a visual experience,\nand I care about making that experience **run reliably in a real space**.',
    },
    // 6블록 구조 섹션 제목 [내용수정]
    title: { ko: '소개', en: 'About' },
    profileLabel: { ko: '프로필', en: 'Profile' },
    backgroundLabel: { ko: '배경', en: 'Background' },
    approachLabel: { ko: '일하는 방식', en: 'Approach' },
    skillsLabel: { ko: '할 수 있는 것', en: 'Skills' },
    currentlyLearningLabel: { ko: '지금 배우는 것', en: 'Currently learning' },
    workflowLabel: { ko: '작업 흐름', en: 'Workflow' },
    // BACKGROUND / APPROACH 본문 [내용수정]
    background: {
      ko: '실내디자인을 전공하며 공간과 동선, 도면으로 생각하는 법을 익혔습니다.\n이후 실시간 그래픽과 3D 툴을 스스로 익혀 **인터랙티브 설치와 오디오 리액티브 작업**으로 영역을 넓혀 왔습니다.\n현재는 도면 기반 실무를 하며 **반복 작업을 자동화하는 도구**를 만들고 있습니다.',
      en: 'Studying interior design taught me to think in space, circulation and drawings.\nI then taught myself real-time graphics and 3D tools, expanding into **interactive installations and audio-reactive work**.\nI currently work in drawing-based practice, building **tools that automate repetitive tasks**.',
    },
    approach: {
      ko: '좋은 결과물은 화면 안이 아니라 **현장에서 완성된다**고 생각합니다.\n공간의 조건과 관객의 움직임, 장비의 한계를 먼저 살피고, 그 안에서 가장 안정적으로 작동하는 방식을 찾습니다.\n테스트에서 무너지는 지점을 발견하면 방향을 바꾸는 것을 주저하지 않습니다.\n반복되는 과정은 **기준과 도구로 정리**해 누구나 같은 품질을 낼 수 있게 만듭니다.',
      en: 'I believe good work is **completed on site**, not on the screen.\nI first look at the conditions of the space, the movement of the audience and the limits of the equipment, and find the approach that runs most reliably within them.\nWhen testing reveals where things break, I do not hesitate to change direction.\nRepeated processes are **organized into standards and tools** so that anyone can deliver the same quality.',
    },
    // SKILLS — 역할별 그룹 (숙련도 % 표기 없음) [내용수정]
    skillGroups: [
      { label: { ko: '디자인', en: 'Design' }, items: ['Spatial Design', 'Visual Composition', 'Spatial Experience'] },
      { label: { ko: '3D · 비주얼', en: '3D and visual' }, items: ['Blender', '3D Modeling', 'Visual Development'] },
      { label: { ko: '실시간', en: 'Real-time' }, items: ['TouchDesigner', 'Generative Visual', 'Audio Reactive'] },
      { label: { ko: '기술', en: 'Technical' }, items: ['AutoCAD', 'AutoLISP Automation', 'Kinect Interaction'] },
    ],
    // WORKFLOW — 작업 흐름 단계 + 한 줄 설명 [내용수정]
    workflow: [
      { step: 'Idea', desc: { ko: '공간과 관객이 무엇을 느껴야 하는지부터 정합니다.', en: 'Define first what the space and the audience should feel.' } },
      { step: 'Research', desc: { ko: '설치 환경, 동선, 장비 조건을 확인합니다.', en: 'Check the installation environment, circulation and equipment conditions.' } },
      { step: 'Design', desc: { ko: '공간 안의 배치와 상호작용 방식을 설계합니다.', en: 'Design the layout within the space and how the interaction works.' } },
      { step: '3D and visual', desc: { ko: 'Blender로 오브젝트와 비주얼을 만듭니다.', en: 'Build objects and visuals in Blender.' } },
      { step: 'Real-time system', desc: { ko: 'TouchDesigner로 센서, 소리, 영상을 연결합니다.', en: 'Connect sensors, sound and video in TouchDesigner.' } },
      { step: 'Test', desc: { ko: '실제 조건에서 인원과 환경을 바꿔 가며 테스트합니다.', en: 'Test under real conditions, changing crowd size and environment.' } },
      { step: 'Iteration', desc: { ko: '무너지는 지점을 찾아 방식을 바꿉니다.', en: 'Find where it breaks and change the approach.' } },
      { step: 'Result', desc: { ko: '현장과 플랫폼 규격에 맞춰 완성합니다.', en: 'Finish to fit the site and platform specifications.' } },
    ],
  },

  // ── Contact 페이지 [내용수정] ────────────────────────────────────────
  contact: {
    title: { ko: '연락', en: 'Contact' },
    label: { ko: '메일', en: 'Email' },
    copy: { ko: '주소 복사', en: 'Copy address' },
    copied: { ko: '복사했습니다', en: 'Copied' },
    // 연락 안내 문단 [내용수정]
    body: {
      ko: '협업 및 채용 문의는 아래 채널로 연락 주세요.',
      en: 'For collaboration or hiring inquiries, please reach out via the channels below.',
    },
    // 실제 이메일 주소로 교체 [내용수정] — 화면 표시 + 메일 링크(mailto)에 함께 쓰입니다.
    email: 'acmnull@gmail.com',
    // SOCIAL / PORTFOLIO·VIDEO 링크 [내용수정][연락처 추가]
    //  label = 화면 표시 텍스트, href = 실제 주소. 줄을 추가/삭제하면 목록이 늘거나 줄어듭니다.
    linksLabel: { ko: '다른 곳에서', en: 'Elsewhere' },
    //  About 페이지 PROFILE 아래에도 같은 목록이 표시됩니다. handle = 주소 옆 짧은 표기
    links: [
      { label: 'Instagram', handle: '@acm._.abyss_', href: 'https://www.instagram.com/acm._.abyss_' },
      { label: 'YouTube', handle: '@aucalme9', href: 'https://www.youtube.com/@aucalme9' },
    ],
    // PDF 문서 바로가기 [내용수정] — 파일은 public/assets/docs/ (같은 이름으로 덮어쓰면 교체)
    docsLabel: { ko: '문서 (PDF)', en: 'Documents (PDF)' },
    docs: [
      { label: 'Portfolio', desc: { ko: '포트폴리오', en: 'Selected works' }, href: '/assets/docs/LEE_JAEHOON_PORTFOLIO.pdf' },
      { label: 'Resume', desc: { ko: '이력서 / 자기소개서', en: 'Resume / Cover letter' }, href: '/assets/docs/LEE_JAEHOON_RESUME.pdf' },
    ],
  },

  // ── 프로젝트 상세 페이지의 섹션 제목 [내용수정] ─────────────
  //    각 프로젝트 본문 내용은 여기가 아니라 src/data/projects.js 에서 입력합니다.
  project: {
    keyWork: { ko: '주요 작업', en: 'Key Work' },
    statement: { ko: '작품 설명', en: 'Statement' },
    flow: { ko: '노드를 끌어 옮길 수 있습니다.', en: 'Drag the nodes to rearrange them.' },
    concept: { ko: '콘셉트', en: 'Concept' },
    process: { ko: '진행 방식', en: 'Process' },
    result: { ko: '결과물', en: 'Deliverables' },
    role: { ko: '역할', en: 'Role' },
    tools: { ko: 'Tools', en: 'Tools' },
    // 상세 하단 "다음 프로젝트" 연결 블록
    nextProject: { ko: '다음 프로젝트', en: 'Next project' },
    view: { ko: '프로젝트 보기', en: 'View project' },
    back: { ko: '전체 작업', en: 'All work' },
    // 영상 칸 (src/components/ProjectVideo.jsx)
    video: {
      highlight: { ko: '하이라이트', en: 'Highlight' },
      full: { ko: '전체 영상 (YouTube)', en: 'Full version (YouTube)' },
      nowPlaying: { ko: '재생 중', en: 'Playing' },
      play: { ko: '재생', en: 'Play' },
      clip: { ko: '클립', en: 'Clip' },
      empty: { ko: '영상 링크를 준비하고 있습니다.', en: 'The video link is on its way.' },
    },
    mappingLoading: { ko: '맵핑 예시를 불러오는 중', en: 'Loading the mapping example' },
  },

  // ── 프로젝트 상세 '맵핑 예시' (3D 뷰어) [내용수정] — 컴포넌트는 src/components/MappingStage.jsx
  mapping: {
    label: { ko: '맵핑 예시', en: 'Mapping example' },
    intro: {
      ko: '이 영상을 실제 공간에 설치한다고 가정한 맵핑 예시입니다. 표면을 바꿔 가며 같은 영상이 어떻게 나뉘어 출력되는지 볼 수 있습니다.',
      en: 'A mapping example imagining this video installed in a real space. Switch surfaces to see how the same footage is split across screens.',
    },
    pixelMap: { ko: '픽셀맵: 원본의 어느 영역이 어느 화면으로 가는지', en: 'Pixel map: which part of the source goes to each screen' },
    surfaces: { ko: '표면', en: 'Surface' },
    hint: { ko: '드래그해서 돌려 보기', en: 'Drag to orbit' },
    reset: { ko: '시점 초기화', en: 'Reset view' },
    zoomIn: { ko: '확대', en: 'Zoom in' },
    zoomOut: { ko: '축소', en: 'Zoom out' },
    // DAY / NIGHT 전환 버튼 (우측 버튼 맨 아래)
    day: { ko: '낮', en: 'Day' },
    night: { ko: '밤', en: 'Night' },
    toDay: { ko: '낮 환경으로 전환', en: 'Switch to day' },
    toNight: { ko: '밤 환경으로 전환', en: 'Switch to night' },
    noWebgl: { ko: '이 브라우저에서는 3D 미리보기를 표시할 수 없습니다. 다른 브라우저에서 열어 보세요.', en: 'This browser can’t show the 3D preview. Try opening the page in another browser.' },
    sourceTest: { ko: '테스트 패턴', en: 'Test pattern' },
    sourceMedia: { ko: '프로젝트 영상', en: 'Project footage' },
    // 표면 3종 — 탭 이름 / 설명 / 고정 정보(미리보기 모델 기준)
    modes: {
      split: {
        tab: { ko: '분할 디스플레이', en: 'Split display' },
        name: { ko: 'Split LED Wall', en: 'Split LED Wall' },
        desc: {
          ko: '무대 백월 LED 4×2 패널과 좌우 세로 스크린. 한 장의 콘텐츠를 10개 화면으로 나눠 출력합니다.',
          en: 'A 4×2 LED back wall with two portrait side screens. One canvas is sliced across ten surfaces.',
        },
        facts: [
          { k: { ko: '화면 수', en: 'Surfaces' }, v: '10' },
          { k: { ko: '배치', en: 'Layout' }, v: 'L + 4×2 + R' },
          { k: { ko: '크기', en: 'Scale' }, v: '14.8 × 3.2 m' },
        ],
      },
      dome: {
        tab: { ko: '반구형 디스플레이', en: 'Spherical display' },
        name: { ko: 'Spherical Display', en: 'Spherical Display' },
        desc: {
          ko: '바깥 면 전체가 화면인 구형 구조물. 360° equirect 콘텐츠를 둘레를 따라 감싸 출력합니다.',
          en: 'A sphere whose entire exterior is a screen. 360° equirectangular content wraps around its surface.',
        },
        facts: [
          { k: { ko: '화면 수', en: 'Surfaces' }, v: '1' },
          { k: { ko: '투사 방식', en: 'Projection' }, v: 'Equirect 360°' },
          { k: { ko: '지름', en: 'Diameter' }, v: '13 m' },
        ],
      },
      walls: {
        tab: { ko: '3면 벽 맵핑', en: 'Three-wall room' },
        name: { ko: 'Three-Wall Room', en: 'Three-Wall Room' },
        desc: {
          ko: '정면과 좌·우 벽이 이어지는 몰입형 룸. 펼친 와이드 콘텐츠가 세 벽을 따라 끊김 없이 이어집니다.',
          en: 'An immersive room of front and side walls. One unfolded wide canvas runs seamlessly across all three.',
        },
        facts: [
          { k: { ko: '화면 수', en: 'Surfaces' }, v: '3' },
          { k: { ko: '배치', en: 'Layout' }, v: 'L + F + R' },
          { k: { ko: '펼친 크기', en: 'Unfolded' }, v: '30 × 4.5 m' },
        ],
      },
    },
  },

  // ── 프로젝트 상세 섹션 제목 [내용수정] ────────────────────
  projectSections: {
    mapping: { ko: '설치한다면', en: 'If it were installed' },
    notes: { ko: '작업 노트', en: 'Notes' },
    process: { ko: '작업 흐름', en: 'Process' },
  },

  // ── 작업 목록 제목 ──
  works: {
    title: { ko: '작업', en: 'Work' },
  },

  // ── 페이지 하단 푸터 문구 [내용수정] (연도는 자동 계산) ──────────────
  footer: {
    // 작업 분류 한 줄 — 푸터와 작업 목록 제목 아래에 같이 쓰임
    categories: { ko: '외주, 수상, 졸업전시, 오디오 리액티브 스터디, 업무 자동화', en: 'Client work, an award, a graduation show, an audio-reactive study and workflow automation' },
  },
}
