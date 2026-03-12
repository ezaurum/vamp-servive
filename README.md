# 🧛 Vamp Survive

뱀파이어 서바이버 류 로그라이트 게임. Three.js + Vue3 기반 탑뷰 2D 서바이벌 게임.

## 기술 스택

| 도구 | 역할 |
|------|------|
| [mise](https://mise.jdx.dev/) | Node/pnpm 버전 관리 |
| [pnpm](https://pnpm.io/) | 패키지 매니저 |
| [Vite](https://vitejs.dev/) | 빌드 도구 |
| [Three.js](https://threejs.org/) | 3D 렌더링 (OrthographicCamera로 2D 구현) |
| [Vue 3](https://vuejs.org/) | UI (메뉴, HUD, 레벨업, 게임오버) |

## 시작하기

```bash
# 의존성 설치 (mise로 node/pnpm 자동 관리)
mise install
pnpm install

# 개발 서버 실행
pnpm dev
# → http://localhost:5173

# 프로덕션 빌드
pnpm build
pnpm preview
```

## 조작 방법

| 키 | 동작 |
|----|------|
| `WASD` / `Arrow Keys` | 이동 |
| — | 무기는 자동 공격 |
| 마우스 클릭 | 레벨업 선택 |

## 게임플레이

- **목표**: 최대한 오래 생존하며 적을 처치
- **XP 젬**: 적을 처치하면 초록 다이아몬드 드랍, 가까이 가면 자동 흡수
- **레벨업**: XP가 가득 차면 자동으로 업그레이드 선택 화면 등장
- **세계 경계**: 파란 테두리 밖으로는 이동 불가

## 무기

| 아이콘 | 이름 | 설명 |
|--------|------|------|
| 🔮 | Magic Orb | 플레이어 주위를 도는 구체 (기본 무기) |
| 🗡️ | Knife | 이동 방향으로 단검 발사, 관통 가능 |
| 🧄 | Garlic | 플레이어 주변 원형 범위 지속 피해 |
| 🪓 | Holy Axe | 포물선 궤도 도끼, 고 데미지 |

모든 무기는 최대 **5레벨**까지 강화 가능.

## 적 종류

| 색상 | 이름 | 등장 시점 | 특징 |
|------|------|-----------|------|
| 🟥 빨강 | Basic | 처음부터 | 기본 적 |
| 🟧 주황 | Fast | 30초 | 이동 속도 빠름 |
| 🟪 보라 | Tank | 60초 | 높은 체력 |
| 🩷 분홍 | Elite | 120초 | 강력한 적 |

시간이 지날수록 스폰 속도와 수가 증가.

## 업그레이드

**무기 업그레이드**: 오브/칼/마늘/도끼 각 5레벨  
**스탯 업그레이드**: 최대 HP, 이동 속도, 공격력(Might), HP 회복, 방어, 범위(Area)

## 프로젝트 구조

```
src/
├── main.js              # Vue 앱 진입점
├── App.vue              # 화면 라우팅 (메뉴/게임/레벨업/게임오버)
├── style.css            # 전역 스타일
├── gameState.js         # Vue reactive 공유 상태
├── game/
│   ├── Game.js          # 메인 게임 클래스 (Three.js + 게임루프)
│   ├── Player.js        # 플레이어 (이동, 피격, 무기 관리)
│   ├── Enemy.js         # 단일 적 엔티티
│   ├── EnemyManager.js  # 적 배열 관리, 스폰
│   ├── GemManager.js    # XP 젬 관리
│   ├── Weapon.js        # 무기 클래스 (Orb, Knife, Garlic, Axe)
│   ├── upgrades.js      # 업그레이드 풀 정의
│   ├── constants.js     # 게임 상수
│   └── utils.js         # 수학 유틸리티
└── components/
    ├── MainMenu.vue     # 시작 화면
    ├── GameCanvas.vue   # Three.js 캔버스 마운트
    ├── HUD.vue          # HP바, XP바, 타이머, 킬수
    ├── LevelUpScreen.vue # 업그레이드 선택 UI
    └── GameOver.vue     # 게임오버 결과 화면
```

## 아키텍처

- `gameState.js`의 Vue `reactive()` 객체로 게임 엔진 ↔ UI 상태 공유
- Three.js `OrthographicCamera` + `PlaneGeometry`/`CircleGeometry` 메시로 2D 렌더링
- `ResizeObserver`로 캔버스 자동 리사이즈
- 무기는 각자 Three.js 메시를 직접 scene에 추가/제거하는 자기완결 클래스
