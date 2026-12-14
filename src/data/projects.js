// ============================================================================
//  프로젝트 데이터 (외주 / 수상 / 졸업전시 / 오디오 리액티브 스터디 / 자동화 5개 수록)
//  이 파일의 값만 교체하면 홈 · 목록 · 상세 페이지 전체에 자동 반영됩니다.
//
//  ── 무엇을 어디서 바꾸나 ──────────────────────────────────────────────
//   [내용수정]   title / subtitle / categoryLabel / fields.* 의 따옴표 안 텍스트 (ko·en 각각)
//   [분류값]     year / nextProject(다음 프로젝트 slug)
//   [미디어첨부] cover / gallery[] / video 의 경로·ID 값
//   [항목 추가]  { ... } 블록을 통째로 복사해 배열에 붙이면 프로젝트가 늘어납니다.
//   * year / role 처럼 비워둔('') 값은 화면에서 자동으로 숨겨집니다.
//
//  ── 상세 페이지 본문 (src/pages/ProjectDetail.jsx 가 이 순서로 렌더) ──
//     번호는 실제로 표시되는 섹션만 세서 자동으로 매겨집니다.
//       핵심 내용   fields.overview
//       주요 작업   fields.keyWork[]   (한 줄씩)
//       Tools       tools[]
//     ※ 넣으면 자동으로 추가 표시 (선택): fields.concept / fields.process / fields.result,
//        role ({ ko, en })
//
//  ── 이미지 / 영상 파일 넣는 위치 [미디어첨부] ────────────────────────
//   public/assets/projects/<폴더>/{cover|process|result}/파일명
//     폴더: outsourcing (외주) / award (수상) / graduation (졸업전시) / audio-study (스터디) / ald (자동화)
//   경로는 '/assets/projects/award/result/still-01.jpg' 처럼 public 다음부터 적습니다.
//     - cover          : 썸네일 · 영상 재생 전 이미지로 쓰는 대표 이미지 1장 (스틸컷 중 하나를 그대로 지정해도 됨)
//     - gallery[]      : 상세 페이지 스틸컷 (여러 장, 순서대로 표시)
//     - video.youtubeId: 유튜브 '보기' URL 의  v=  뒤 11자리 값만
//     - video.src      : 유튜브 대신 사이트에 직접 올린 mp4 (100MB 이하). poster = 재생 전 이미지
//     - mapping.media  : 상세 '맵핑 예시' 3D 뷰어에 씌울 mp4 (짧고 가볍게). mapping 줄을 지우면 섹션이 사라짐
//                        modes: ['split','walls','dome'] 로 표면 순서 지정 가능
//   * 파일이 없거나 경로가 틀리면 자동으로 NO_SIGNAL 플레이스홀더로 대체됩니다.
// ============================================================================

// 한 줄 텍스트 (ko/en) 줄임 헬퍼
const t = (ko, en) => ({ ko, en })


export const projects = [
  // ── 01 — OUTSOURCING PROJECT (아래 블록이 다른 프로젝트의 작성 템플릿) ──
  {
    slug: 'outsourcing-project',   // URL: /projects/outsourcing-project
    index: '01',                   // 화면에 보이는 번호 (P.01)
    year: '2024',                  // 제작 연도 (비우면 숨김)
    categoryLabel: t('Client Work / Audio Reactive Visual', 'Client Work / Audio Reactive Visual'),
    tools: ['TouchDesigner', 'Blender', 'Video Editing'],
    role: t(
      '비주얼 전담 — 오디오는 클라이언트가 작곡',
      'Sole visual artist — the audio was composed by the client',
    ),
    title: t('Outsourcing Project', 'Outsourcing Project'),
    subtitle: t(
      '음원 〈PERSONA〉를 위한 오디오 리액티브 비주얼',
      'Audio-reactive visuals for the track 〈PERSONA〉',
    ),
    nextProject: 'award-project',
    cover: '/assets/projects/outsourcing/result/still-02.jpg',
    gallery: [
      '/assets/projects/outsourcing/result/still-01.jpg',
      '/assets/projects/outsourcing/result/still-02.jpg',
      '/assets/projects/outsourcing/result/still-03.jpg',
      '/assets/projects/outsourcing/result/still-04.jpg',
    ],
    mapping: { media: '/assets/projects/outsourcing/result/mapping.mp4' },   // 맵핑 예시에 씌울 짧은 저용량 영상 (960px · 무음)
    video: {                 // 하이라이트(47초 mp4) / 전체 버전(5분 57초 유튜브)을 버튼으로 전환
      src: '/assets/projects/outsourcing/result/outsourcing-highlight.mp4',
      poster: '/assets/projects/outsourcing/result/still-02.jpg',
      youtubeId: 'qxnLMa3DgAw',   // https://youtu.be/qxnLMa3DgAw
    },
    // 프로세스 노드 그래프 (상세 FIG.C) — col: 가로 칸(0부터), row: 세로 줄(0부터)
    flow: {
      nodes: [
        { id: 'stem', label: 'STEM FILES', sub: t('클라이언트 음원 · 스템 분리 수령', 'Client track, received as stems'), col: 0, row: 0, type: 'source' },
        { id: 'scan', label: '3D SOURCE', sub: t('Blender 3D 오브젝트 제작', '3D objects built in Blender'), col: 0, row: 2, type: 'source' },
        { id: 'audio', label: 'AUDIO ANALYSIS', sub: t('스템별 레벨 · 주파수 → 반응 값', 'Per-stem level & frequency → drivers'), col: 1, row: 0, type: 'process' },
        { id: 'geo', label: 'FORM', sub: t('무형 → 인물 실루엣', 'Formless → human silhouette'), col: 1, row: 2, type: 'process' },
        { id: 'seq', label: 'SEQUENCE MAP', sub: t('시퀀스별 비주얼 전환 · TouchDesigner', 'Visual per sequence · TouchDesigner'), col: 2, row: 1, type: 'process' },
        { id: 'lofi', label: 'LO-FI RENDER', sub: t('의도적 저해상도 · 깨진 질감', 'Deliberately low-res, broken texture'), col: 3, row: 1, type: 'process' },
        { id: 'out', label: 'DELIVERY', sub: t('FHD / QHD · 1:1 · 16:9', 'FHD / QHD · 1:1 · 16:9'), col: 4, row: 1, type: 'output' },
      ],
      edges: [['stem', 'audio'], ['scan', 'geo'], ['audio', 'seq'], ['geo', 'seq'], ['seq', 'lofi'], ['lofi', 'out']],
    },
    fields: {
      overview: t(
        '클라이언트 음원 〈PERSONA〉를 위한 오디오 리액티브 비주얼. 음원 자체의 변화 폭이 크지 않아 스템 파일을 따로 받아, 여러 요소가 각각 반응하도록 설계해 더 다양한 움직임과 풍부한 볼거리를 만들었습니다.',
        'Audio-reactive visuals for the client’s track 〈PERSONA〉. Because the track itself has little dynamic variation, I worked from separate stem files so that multiple elements could each respond, producing more varied motion and a richer visual experience.',
      ),
      concept: t(
        '제목 〈PERSONA〉에 맞춰 형체 없는 상태에서 사람의 실루엣으로 변해 가는 흐름을 요청받았고, 직관적으로 읽히는 3D 소스로 이를 표현했습니다. 의도적으로 화질을 낮춰 깨진 듯한 질감의 렌더를 만들었습니다.',
        'Following the title 〈PERSONA〉, the brief asked for a shift from formlessness into a human silhouette, which I expressed with intuitive, readable 3D sources. The render was deliberately degraded to give it a broken, glitched texture.',
      ),
      result: t(
        '음원 길이와 같은 영상 · FHD / QHD 두 가지 해상도 · 인스타그램·스포티파이 썸네일용 1:1 · 유튜브용 16:9 납품.',
        'Delivered at the full length of the track · in FHD and QHD · as 1:1 for Instagram / Spotify thumbnails and 16:9 for YouTube.',
      ),
      keyWork: [
        t('클라이언트가 정한 시퀀스마다 서로 다른 비주얼 구성', 'A different visual for each sequence defined by the client'),
        t('스템 파일을 따로 받아 여러 요소가 각기 반응하도록 구성 — 다양한 반응과 움직임으로 풍부한 볼거리 연출', 'Separate stem files drive different elements independently — more varied reactions and motion for a richer visual'),
        t('무형에서 사람 실루엣으로 변하는 전개', 'A progression from formlessness into a human silhouette'),
        t('의도적으로 해상도를 낮춘 깨진 질감의 렌더', 'A deliberately low-resolution, broken-texture render'),
      ],
    },
  },

  // ── 02 — AWARD PROJECT ──────────────────────────────────────────────
  {
    slug: 'award-project',
    index: '02',
    year: '2024',
    categoryLabel: t('Competition / Award', 'Competition / Award'),
    tools: ['TouchDesigner', 'Polycam'],
    role: t('개인 작업 — 처음부터 끝까지 단독 제작', 'Solo work — made entirely by myself from start to finish'),
    title: t('Award Project', 'Award Project'),
    subtitle: t(
      'DREAM BIG ART GALLERY 제3회 미디어아트 어워드 창의상 수상작',
      'Creativity Award, 3rd DREAM BIG ART GALLERY Media Art Award',
    ),
    nextProject: 'graduation-exhibition',
    cover: '/assets/projects/award/result/still-03.jpg',
    gallery: [
      '/assets/projects/award/result/still-01.jpg',
      '/assets/projects/award/result/still-02.jpg',
      '/assets/projects/award/result/still-03.jpg',
      '/assets/projects/award/result/still-04.jpg',
      '/assets/projects/award/result/still-05.jpg',
    ],
    mapping: { media: '/assets/projects/award/result/mapping.mp4' },   // 맵핑 예시에 씌울 짧은 저용량 영상 (960px · 무음)
    video: {                 // 사이트에 올린 영상 파일 (1280×720 · 60fps · 1분). 유튜브 고화질 링크가 생기면 youtubeId 에 추가
      youtubeId: '',
      src: '/assets/projects/award/result/award.mp4',
      poster: '/assets/projects/award/result/still-03.jpg',
    },
    flow: {
      nodes: [
        { id: 'scan', label: 'POLYCAM SCAN', sub: t('3D 스캔 데이터 수집', 'Capturing 3D scan data'), col: 0, row: 1, type: 'source' },
        { id: 'pc', label: 'POINT CLOUD', sub: t('스캔 → 점 데이터 변환', 'Scan → point data'), col: 1, row: 1, type: 'process' },
        { id: 'inst', label: 'INSTANCING', sub: t('TouchDesigner 포인트 렌더', 'Point rendering in TouchDesigner'), col: 2, row: 0, type: 'process' },
        { id: 'gaze', label: 'GAZE CAMERA', sub: t('고흐의 시선을 빌린 시점 설계', 'Viewpoint borrowing Van Gogh’s gaze'), col: 2, row: 2, type: 'process' },
        { id: 'comp', label: 'COMPOSITE', sub: t('빛 · 움직임 · 장면 구성', 'Light, motion and scene'), col: 3, row: 1, type: 'process' },
        { id: 'film', label: 'FILM', sub: t('영상 출력 · 창의상 수상', 'Final film · Creativity Award'), col: 4, row: 1, type: 'output' },
      ],
      edges: [['scan', 'pc'], ['pc', 'inst'], ['pc', 'gaze'], ['inst', 'comp'], ['gaze', 'comp'], ['comp', 'film']],
    },
    fields: {
      // [내용수정] 주요 작업은 추후 작성 예정 — 받으면 교체
      overview: t(
        'DREAM BIG ART GALLERY 제3회 미디어아트 어워드 창의상 수상작(개인). 반 고흐의 시선을 빌려, TouchDesigner와 Polycam 3D 스캔 데이터로 제작한 포인트 클라우드 영상입니다.',
        'Winner of the Creativity Award (solo) at the 3rd DREAM BIG ART GALLERY Media Art Award — a point-cloud film made with TouchDesigner and Polycam 3D scan data, borrowing the gaze of Vincent van Gogh.',
      ),
      // 작품 설명 (공모전 출품 원문)
      statement: t(
        '어쩌면 존재했을지도 모를, 혹은 역사에 기록될 만한 사건이 되었을지도 모르는 시간대를 그의 시각을 빌려 표현한 작품이다. 그는 현재의 모습을 가장 찬란하게 바라볼 수 있는 눈을 지닌 존재라 생각된다. 만약 그가 조금 더 나은 세상에 태어났거나, 더 발전된 시간대에 살았다면 더욱 아름다운 시선으로 가장 찬란히 빛나는 작품을 만들어냈을지도 모른다. 본 작업은 감히 그의 시야를 모방하고 시선을 인용하여, 존재했을지도 모를 순간과 가능성의 장면을 표현하고자 하였다.',
        'A work that portrays, through his eyes, a time that may once have existed — or might have become an event worth recording in history. I believe he is someone with eyes that can see the present at its most radiant. Had he been born into a slightly better world, or lived in a more advanced time, he might have created even more radiant works through an even more beautiful gaze. This work dares to imitate his field of view and borrow his gaze, to depict moments that may have existed and scenes of possibility.',
      ),
      keyWork: [
        t('Polycam 3D 스캔 데이터를 포인트 클라우드로 변환', 'Converting Polycam 3D scan data into a point cloud'),
        t('TouchDesigner 기반 비주얼 제작', 'Building the visuals in TouchDesigner'),
        t('제3회 DREAM BIG ART GALLERY 미디어아트 어워드 출품 · 창의상 수상', 'Submitted to the 3rd DREAM BIG ART GALLERY Media Art Award — Creativity Award'),
      ],
    },
  },

  // ── 03 — GRADUATION EXHIBITION ──────────────────────────────────────
  {
    slug: 'graduation-exhibition',
    index: '03',
    year: '2025',
    categoryLabel: t('Exhibition Visual / Interactive Installation', 'Exhibition Visual / Interactive Installation'),
    tools: ['TouchDesigner', 'Kinect', 'Video Editing'],
    role: t(
      '전시 프로그램 중 영상 파트 전담',
      'Sole lead of the video part of the exhibition programme',
    ),
    title: t('Graduation Exhibition', 'Graduation Exhibition'),
    subtitle: t(
      '2025 협성대학교 실내디자인학과 졸업전시회 — 전시 영상',
      '2025 Hyupsung University Interior Design graduation exhibition — exhibition video',
    ),
    nextProject: 'audio-reactive-study',
    cover: '/assets/projects/graduation/result/still-02.jpg',
    gallery: [
      '/assets/projects/graduation/result/still-01.jpg',
      '/assets/projects/graduation/result/still-02.jpg',
      '/assets/projects/graduation/result/still-03.jpg',
      '/assets/projects/graduation/result/still-04.jpg',
      '/assets/projects/graduation/result/still-05.jpg',
    ],
    mapping: { media: '/assets/projects/graduation/result/mapping.mp4' },   // 맵핑 예시에 씌울 짧은 저용량 영상 (960px · 무음)
    video: {                 // 전시 영상 2편(각 15초, 1080p·60fps) — 썸네일 카드로 전환, 이어서 재생
      src: ['/assets/projects/graduation/result/graduation-1.mp4', '/assets/projects/graduation/result/graduation-2.mp4'],
      thumbs: ['/assets/projects/graduation/result/still-02.jpg', '/assets/projects/graduation/result/still-04.jpg'],   // 카드 썸네일
      poster: '/assets/projects/graduation/result/still-02.jpg',
    },
    flow: {
      nodes: [
        { id: 'visitor', label: 'VISITOR', sub: t('자유롭게 오가는 관람객 동선', 'Visitors moving freely through'), col: 0, row: 0, type: 'source' },
        { id: 'kinect', label: 'KINECT', sub: t('신체 · 움직임 인식', 'Body and motion tracking'), col: 1, row: 0, type: 'process' },
        { id: 'td', label: 'TOUCHDESIGNER', sub: t('노트북 · 움직임 → 영상 매핑', 'Laptop · motion → visual mapping'), col: 2, row: 0, type: 'process' },
        { id: 'visual', label: 'VISUAL', sub: t('움직임에 반응하는 영상', 'Visuals responding to movement'), col: 3, row: 0, type: 'process' },
        { id: 'proj', label: 'UST PROJECTOR', sub: t('초단초점 · 가림 최소화', 'Ultra-short-throw · minimal occlusion'), col: 4, row: 0, type: 'output' },
      ],
      // 마지막 → 처음: 투사된 영상을 보고 관람객이 다시 움직이는 순환
      edges: [['visitor', 'kinect'], ['kinect', 'td'], ['td', 'visual'], ['visual', 'proj'], ['proj', 'visitor']],
    },
    fields: {
      overview: t(
        '2025 협성대학교 실내디자인학과 졸업전시회의 전시 디자인 요소 중 영상 파트. 관람객이 자유롭게 오가는 공간에 맞춰 영상을 기획하고 설치·운영까지 전담했습니다.',
        'The video part of the exhibition design for the 2025 Hyupsung University Interior Design graduation show. I planned the video for a space where visitors move freely, and handled installation and operation myself.',
      ),
      process: t(
        '프로젝터 1대 · Kinect 센서 1대 · 노트북 1대로 구성. 사람들이 자유롭게 지나다니는 동선 위에 설치되기 때문에, 관람객이 화면을 가리지 않도록 초단초점 프로젝터를 선택했습니다.',
        'Set up with one projector, one Kinect sensor and one laptop. Because it sat on a route people walk through freely, I chose an ultra-short-throw projector so visitors would not block the image.',
      ),
      keyWork: [
        t('졸업전시 영상 기획 및 제작', 'Planning and producing the exhibition video'),
        t('Kinect 센서를 활용한 관람객 인식', 'Sensing visitors with a Kinect sensor'),
        t('통행이 자유로운 동선을 고려한 초단초점 프로젝션 설계', 'Ultra-short-throw projection designed around free-flowing foot traffic'),
        t('현장 설치 및 전시 기간 운영', 'On-site installation and operation during the exhibition'),
      ],
    },
  },
  // ── 04 — AUDIO REACTIVE STUDY (개인 스터디 · 영상 4편) ──────────────────
  //  [미디어첨부] 아래 경로에 파일 이름 그대로 넣으면 바로 표시됩니다.
  //     public/assets/projects/audio-study/result/td-01.mp4, td-02.mp4, ply-01.mp4, ply-02.mp4
  //     썸네일: 같은 폴더 td-01.jpg … ply-02.jpg / 대표 이미지(cover): ply-01.jpg
  {
    slug: 'audio-reactive-study',
    index: '04',
    year: '',                      // 제작 연도 입력 (비우면 숨김)
    categoryLabel: t('Personal Study / Audio Reactive', 'Personal Study / Audio Reactive'),
    tools: ['TouchDesigner', 'Point Cloud (PLY)', 'MIDI Controller'],
    role: t(
      '개인 스터디 — 비주얼 전담, 음악은 작곡하는 친구와 협업',
      'Personal study — visuals by me, music in collaboration with a composer friend',
    ),
    title: t('Audio Reactive Study', 'Audio Reactive Study'),
    subtitle: t(
      'TouchDesigner로 소리에 반응하는 법을 익혀 간 네 편의 기록',
      'Four pieces documenting how I learned to make visuals respond to sound in TouchDesigner',
    ),
    nextProject: 'ald-autolinedata',
    cover: '/assets/projects/audio-study/result/ply-01.jpg',
    video: {                 // 4편 — 플레이어 아래 카드로 전환, 끝나면 다음 편 자동 재생
      src: [
        '/assets/projects/audio-study/result/td-01.mp4',
        '/assets/projects/audio-study/result/td-02.mp4',
        '/assets/projects/audio-study/result/ply-01.mp4',
        '/assets/projects/audio-study/result/ply-02.mp4',
      ],
      thumbs: [
        '/assets/projects/audio-study/result/td-01.jpg',
        '/assets/projects/audio-study/result/td-02.jpg',
        '/assets/projects/audio-study/result/ply-01.jpg',
        '/assets/projects/audio-study/result/ply-02.jpg',
      ],
      poster: '/assets/projects/audio-study/result/td-01.jpg',
    },
    // 스터디 흐름 — 그래픽 → 반응 → 포인트 클라우드 → 손으로 연주 → 협업
    flow: {
      nodes: [
        { id: 'td', label: 'TD GRAPHICS', sub: t('TouchDesigner 안에서 그래픽부터 제작', 'Graphics built from scratch in TouchDesigner'), col: 0, row: 0, type: 'source' },
        { id: 'ply', label: 'PLY SCAN', sub: t('포인트 클라우드(.ply) 불러오기', 'Point clouds imported as .ply'), col: 0, row: 2, type: 'source' },
        { id: 'audio', label: 'AUDIO ANALYSIS', sub: t('레벨 · 주파수 대역 → 반응 값', 'Level & frequency bands → drivers'), col: 1, row: 0, type: 'process' },
        { id: 'react', label: 'REACT', sub: t('소리 → 형태 · 색 · 움직임 연결', 'Sound mapped to form, colour, motion'), col: 2, row: 1, type: 'process' },
        { id: 'midi', label: 'MIDI CONTROL', sub: t('컨트롤러로 실시간 조작', 'Live control from a MIDI controller'), col: 3, row: 0, type: 'process' },
        { id: 'music', label: 'COMPOSER', sub: t('작곡하는 친구의 음악', 'Music by a composer friend'), col: 3, row: 2, type: 'source' },
        { id: 'out', label: 'VIDEO ×4', sub: t('TD 2편 · PLY 2편', '2 TD-only · 2 with PLY'), col: 4, row: 1, type: 'output' },
      ],
      edges: [['td', 'audio'], ['ply', 'react'], ['audio', 'react'], ['react', 'midi'], ['midi', 'out'], ['music', 'out']],
    },
    fields: {
      overview: t(
        '외주나 공모전과 별개로, 오디오 리액티브 비주얼을 스스로 익히기 위해 진행한 스터디입니다. TouchDesigner 안에서 그래픽부터 반응까지 직접 만드는 것으로 시작해, 포인트 클라우드(PLY)를 접목하고, MIDI 컨트롤러로 비주얼을 손으로 조작하는 데까지 범위를 넓혔습니다. 마지막에는 작곡하는 친구와 함께 음악과 영상을 맞춰 보며 한 편의 작업으로 완성하는 경험을 했습니다.',
        'Separate from client work and competitions, this is a study I ran to teach myself audio-reactive visuals. It began with building everything — graphics and reactions — inside TouchDesigner, then grew to bring in point clouds (PLY) and to play the visuals by hand with a MIDI controller. Finally, I worked with a composer friend, matching music and image to finish pieces together.',
      ),
      process: t(
        '1단계 — TouchDesigner만으로 그래픽을 만들고, 소리의 레벨과 주파수 대역을 값으로 뽑아 형태 · 색 · 움직임에 하나씩 연결하며 반응의 기본을 익혔습니다(영상 01 · 02). 2단계 — 직접 만든 그래픽 대신 포인트 클라우드(.ply)를 불러와, 실재하는 형태가 소리에 따라 흩어지고 모이는 표현을 시도했습니다(영상 03 · 04). 3단계 — MIDI 컨트롤러를 연결해 미리 짠 반응 위에 손으로 강약과 전환을 더하며, 영상을 연주하듯 다루는 방법을 익혔습니다. 4단계 — 작곡하는 친구와 곡의 구조를 함께 보며, 어느 구간에서 무엇이 반응할지 맞춰 영상을 만들었습니다.',
        'Stage 1 — Built graphics in TouchDesigner alone, extracted level and frequency bands from the sound, and connected them one by one to form, colour and motion to learn the basics of reactivity (videos 01 · 02). Stage 2 — Swapped hand-built graphics for point clouds (.ply), trying out real-world forms that scatter and gather with the sound (videos 03 · 04). Stage 3 — Hooked up a MIDI controller to add dynamics and transitions by hand on top of the programmed reactions, learning to handle the visuals like an instrument. Stage 4 — Went through the song structure with a composer friend and matched which elements respond in which section.',
      ),
      result: t(
        '오디오 리액티브 영상 4편 — TouchDesigner 단독 작업 2편, PLY 포인트 클라우드 접목 2편. 이 스터디에서 익힌 스템별 반응 설계와 실시간 조작 방식은 이후 외주 작업의 바탕이 되었습니다.',
        'Four audio-reactive videos — two made entirely in TouchDesigner and two built on PLY point clouds. The per-element reaction design and live control learned here became the groundwork for later client work.',
      ),
      keyWork: [
        t('TouchDesigner만으로 그래픽 제작부터 오디오 반응까지 구성', 'Graphics through audio reaction, built entirely in TouchDesigner'),
        t('레벨 · 주파수 대역별 값을 형태 · 색 · 움직임에 나눠 연결', 'Level and frequency bands split across form, colour and motion'),
        t('PLY 포인트 클라우드를 불러와 소리에 반응하도록 접목', 'PLY point clouds brought in and made to react to sound'),
        t('MIDI 컨트롤러 연결 — 반응 위에 손으로 강약 · 전환을 더하는 실시간 조작', 'MIDI controller — live dynamics and transitions layered by hand'),
        t('작곡하는 친구와 곡 구조에 맞춘 협업 영상 제작', 'Collaborative videos matched to song structure with a composer friend'),
      ],
    },
  },

  // ── 05 — ALD (AutoLineData) — 업무 자동화 ─────────────────────────────
  //  도면 캡처는 쓰지 않음 (터널명 · 도면번호 · 발주처 노출 방지) — 대표 이미지는 단계 구성도
  {
    slug: 'ald-autolinedata',
    index: '05',
    year: '2026',
    categoryLabel: t('Automation / CAD Tooling', 'Automation / CAD Tooling'),
    tools: ['AutoLISP', 'AutoCAD LT 2027'],
    role: t(
      '로드텍 재직 중 자체 진행 — 기존 리습을 만들고 관리하던 대리의 리습과 직접 만든 리습을 통합해 설계 · 개발 · 검증 (2026.11 – 2026.12), 현재 전반 관리 · 개발 담당',
      'Self-initiated at Rodtech — merged the routines built and maintained by a senior colleague with my own, then designed, developed and verified the system (Nov – Dec 2026); I now lead its maintenance and development',
    ),
    title: t('ALD — AutoLineData', 'ALD — AutoLineData'),
    subtitle: t(
      '터널라이닝 손상도면 반자동화 시스템',
      'A semi-automated system for tunnel-lining damage drawings',
    ),
    nextProject: 'outsourcing-project', // 마지막 → 첫 프로젝트로 순환
    cover: '/assets/projects/ald/cover/ald-system.png',
    // 프로세스 노드 그래프 — 단계 명령 구성 (TEST KIT → ALD0 은 전 단계 무인 재실행)
    flow: {
      nodes: [
        { id: 'line', label: 'LINE DATA', sub: t('사진 대조로 새로 그린 손상 데이터', 'New damage data traced from photos'), col: 0, row: 0, type: 'source' },
        { id: 'orig', label: 'ORIGINAL DWG', sub: t('이전 연도 원본 도면', 'Previous year’s drawing'), col: 0, row: 2, type: 'source' },
        { id: 'a01', label: 'ALD0 · ALD1', sub: t('시트 인식 · 라인데이터 정리 (XDATA 저장)', 'Sheet setup · clean line data (XDATA)'), col: 1, row: 0, type: 'process' },
        { id: 'a2', label: 'ALD2', sub: t('원본 시트를 라인데이터 기준으로 정합', 'Fit the original sheet to the line data'), col: 1, row: 2, type: 'process' },
        { id: 'a3', label: 'ALD3 — MANUAL', sub: t('기존 · 신규 손상 비교판정은 사람이', 'Old vs. new damage — judged by a person'), col: 2, row: 1, type: 'source' },
        { id: 'a4', label: 'ALDDA · ALD4', sub: t('손상명 배치 · 물량표 · 도면번호 갱신', 'Label layout · quantity table · sheet no.'), col: 3, row: 1, type: 'process' },
        { id: 'a56', label: 'ALD5 · ALD6', sub: t('전체 점검 · 형태 복구 · 번호 정리', 'Full check · repair · renumbering'), col: 4, row: 0, type: 'output' },
        { id: 'kit', label: 'TEST KIT', sub: t('전 단계 무인 실행 · 기록 · 감지', 'Unattended run · logs · checks'), col: 4, row: 2, type: 'process' },
      ],
      edges: [['line', 'a01'], ['orig', 'a2'], ['a01', 'a3'], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'a56'], ['a4', 'kit'], ['kit', 'a01']],
    },
    fields: {
      overview: t(
        'ALD는 매년 손으로 하던 터널 점검 도면 갱신을 단계 명령으로 나눠 반자동으로 처리하는 AutoLISP 시스템입니다. 1km 구간에 약 10시간 걸리던 작업이 4시간가량으로 줄었고, 수작업을 병행할 때 정확도는 96%였습니다.',
        'ALD is an AutoLISP system that splits the yearly, hand-done update of tunnel inspection drawings into step commands and processes it semi-automatically. Work that took about 10 hours per 1 km now takes around 4, with 96% accuracy when combined with manual checks.',
      ),
      concept: t(
        '터널라이닝 정밀점검에서는 사진을 대조해 새로 그린 손상 데이터(라인데이터)를 이전 연도 원본 도면에 옮기는 작업을 해마다 반복합니다. 손상선 맞추기, 손상명 배치, 손상물량표 기입, 도면번호 갱신이 모두 수작업이었고, 도면마다 시트 양식이 달라 기존 개별 리습은 도면이 바뀔 때마다 실패했습니다. 그래서 기준부터 정했습니다. 가장 정확한 라인데이터는 스케일만 허용하고, 원본 도면을 라인데이터의 천단부 구간에 맞춰 변형합니다. 작업 환경이 AutoCAD LT라서 완전 자동화 대신 사람이 판단할 지점을 남기는 반자동 체계를 목표로 했고, 정확도 기준은 90%로 잡았습니다.',
        'In detailed tunnel-lining inspections, new damage data (line data) traced against photos is moved onto the previous year’s drawing every year. Aligning damage lines, placing labels, filling in the quantity table and updating sheet numbers were all manual, and because every drawing used a different sheet format, the existing one-off LISP routines broke whenever the drawing changed. So I set the rules first: the line data — the most accurate source — may only be scaled, and the original drawing is deformed to fit the line data’s crown section. Since the team works in AutoCAD LT, I aimed for a semi-automated system that leaves decision points to a person, with an accuracy target of 90%.',
      ),
      process: t(
        'ALD0 시트 인식 → ALD1 라인데이터 정리(분할 · 병합 · 손상명 · 해치, 손상마다 원래 값과 소속을 XDATA로 저장) → ALD2 원본 시트 정합 → ALDDA 손상명 겹침 없이 배치 → ALD4 손상물량표 표준 양식 기입 · 도면번호와 점검명 갱신 → ALD5 전체 점검과 형태 복구 → ALD6 삭제 · 보수된 손상 번호 정리. 오판이 가장 많은 기존 · 신규 손상 비교판정(ALD3)은 자동화에서 빼고 사람이 판단하도록 남겼습니다. 수정이 쌓이면서 이전에 고친 부분이 다시 깨지는 것을 잡기 위해, 전 단계를 무인으로 돌리고 단계별 시간 · 질문과 응답 · 레이어별 객체 수 변화를 기록하는 시험 키트를 만들었습니다.',
        'ALD0 sheet setup → ALD1 line-data cleanup (split, merge, labels, hatches; each damage keeps its original values and membership in XDATA) → ALD2 fitting the original sheet → ALDDA non-overlapping label layout → ALD4 standard quantity table, sheet numbers and inspection name → ALD5 full check and shape repair → ALD6 renumbering removed or repaired damage. Comparing old and new damage (ALD3) produced the most misjudgements, so it was taken out of the automation and left to a person. To catch earlier fixes breaking again as changes piled up, I built a test kit that runs every step unattended and logs time, prompts and answers, and object counts per layer.',
      ),
      result: t(
        '1km당 작업시간 약 10시간 → 4시간가량. 시험 도면 148건에서 무인 실행 정확도는 평균 70%, 수작업을 병행하면 96%로 목표 90%를 넘겼고, 두 수치의 차이는 반자동을 목표로 잡은 판단이 맞았다는 근거가 되었습니다. 이후 신규 인력을 위한 사용 매뉴얼을 쓰고, 흩어져 있던 리습을 리본 · 툴바가 있는 설치형 플러그인으로 묶었습니다. 이 성과로 11월에 끝날 예정이던 계약이 시스템의 완성과 보완을 맡는 조건으로 연장됐습니다.',
        'Around 10 hours per 1 km down to about 4. Across 148 test drawings, unattended accuracy averaged 70% and reached 96% with manual checks — above the 90% target — and the gap between the two confirmed that aiming for semi-automation was right. I then wrote a user manual for new staff and bundled the scattered routines into an installable plugin with a ribbon and toolbar. As a result, my contract — due to end in November — was extended on the condition that I complete and refine the system.',
      ),
      keyWork: [
        t('라인데이터 비율 고정 — 짧은 쪽을 늘려 맞추던 로직을 지우고, 원본만 변형하는 원칙으로 정합 로직을 다시 세움', 'Fixed line-data proportions — dropped the stretch-the-shorter-one logic and rebuilt fitting so only the original deforms'),
        t('확대 후 값 보존 — 약 300배 확대 시 값이 달라지는 문제를 첫 단계 XDATA 저장으로 해결', 'Value preservation — values drifted after ~300× scaling; stored originals in XDATA at the first step'),
        t('실행 순서 오류 — 불필요 레이어 삭제가 레이어 변환보다 먼저 실행돼 신규 손상이 지워지던 순서를 바로잡음', 'Execution order — layer cleanup ran before conversion and wiped new damage; reordered'),
        t('정리 범위 제한 — 연도가 다른 손상명이 섞여 번호가 사라지지 않게 같은 레이어끼리만 정리', 'Scoped cleanup — labels from different years mixed and lost numbers; limited to the same layer'),
        t('LT 2027 전용 오류 — 변수에 담은 함수 호출이 막히던 문제를 원래 함수 재정의 방식으로 해결', 'LT 2027-only error — calling functions stored in variables failed; redefined the original functions instead'),
        t('시험 키트 — 질문 함수 6개 자동 응답, 처리 안 된 단계 감지, 원본 보존 · 설정 복구', 'Test kit — auto-answers six prompt functions, flags steps that did nothing, never overwrites originals, restores settings'),
      ],
    },
  },
]

// slug(URL) 로 프로젝트 하나를 찾아 반환 — 상세 페이지에서 사용. (수정 불필요)
export function getProjectBySlug(slug) {
  return projects.find((p) => p.slug === slug)
}
