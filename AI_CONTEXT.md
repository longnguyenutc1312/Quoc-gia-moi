# AI_CONTEXT.md — Tài liệu Ngữ cảnh Tổng hợp Dự án *Quốc Thư* (`quoc-gia-moi`)

> **Mục đích:** Tài liệu chuẩn duy nhất (Single Source of Truth) giúp bất kỳ AI/Developer nào ở phiên làm việc mới nắm bắt toàn bộ kiến trúc, dữ liệu, luồng mô phỏng, quy ước và các điểm lệch giữa tài liệu với mã nguồn thực tế để có thể debug, cân bằng hoặc mở rộng tính năng ngay lập tức.

---

## 1. Tổng quan Dự án (Project Overview)

- **Tên hiển thị:** *Quốc Thư — Mô phỏng Chính trị & Kiến tạo Quốc gia* (`index.html`), tên package `quoc-gia-moi`.
- **Thể loại & Cơ chế cốt lõi:** Web game 2D mô phỏng quản trị quốc gia, chính trị – hiến pháp, kinh tế vĩ mô và địa chính trị theo lượt (**1 lượt = 1 Quý**, 4 Quý/năm, 1 nhiệm kỳ chuẩn = **16 Quý** = 4 năm, ván chơi chuẩn = **32 Quý** = 8 năm; hỗ trợ chế độ vô tận `endlessMode` và Chơi nối tiếp nhiều thế hệ `Dynasty`).
- **Triết lý độ khó:** Không chọn Dễ/Trung bình/Khó theo kiểu truyền thống; độ khó hình thành từ **đánh đổi hiến pháp (Trade-off)** khi tự thiết kế quốc gia lúc khởi tạo (chính thể, cấu trúc nhà nước, hệ thống bầu cử, bảo hiến, hệ pháp luật) hoặc chọn các kịch bản bất đối xứng / Quốc gia mới nổi.
- **Góc nhìn & Trải nghiệm người chơi (`HUONG_DAN_CHOI.md` & `src/`):**
  - Giao diện theo phong cách **Bàn làm việc của Nguyên thủ (Executive Desk)**:
    - **Desktop (3 cột, `DashboardLayout.tsx`):** Cột Trái (Bản đồ 6 vùng miền + Pixel Art diorama + 5 Chỉ số lõi + Biểu đồ lịch sử/vĩ mô), Cột Giữa (`Desk.tsx` với 8 tab chuẩn: `urgent` Hồ sơ, `economy` Kinh tế, `macroHub` Vĩ mô, `cabinet` Nội các, `policies` Chính sách, `legislature` Tam quyền, `security` An ninh, `diplomacy` Đối ngoại + tab thứ 9 `newborn` khi chơi chế độ Quốc gia mới nổi), Cột Phải (Quốc hội, Tòa án Hiến pháp, 6 Nhóm lợi ích, World Order, News Ticker).
    - **Mobile (`MobileTabBar.tsx`):** 3 tab điều hướng dưới cùng (`map`, `desk`, `institutions`).
  - **Các màn hình chính (`src/App.tsx`):** `DisclaimerScreen` (bắt buộc đợi 5 giây trước khi vào game, hiển thị đủ 3 mục: *Dự án cá nhân phi lợi nhuận*, *Tính hư cấu tuyệt đối*, *Cảnh báo nội dung*) → `TitleScreen` (có footer kèm nút mở Dialog *Giới thiệu / Miễn trừ trách nhiệm & Ghi nguồn (Credits)*) → `SetupWizard` → `DashboardLayout` (`playing`) / `ExileDashboard` (`exile`) → `GameOverScreen` / `VictoryScreen`, kèm `HallOfFameDialog` và `StampOverlay` (hiệu ứng đóng dấu Đỏ/Xanh).
- **Trạng thái hoàn thiện hiện tại:**
  - Codebase đã triển khai đầy đủ 8 Phase theo `IMPLEMENTATION_PLAN.md` và mở rộng tiếp đến **`v4.1`** (`src/data/changelog.ts`), gồm **251 file source** (không tính test), **64 file test** trong `src/`, và **0** marker `TODO`/`FIXME`/`HACK`/`@ts-ignore` trong mã nguồn.
  - **Kết quả kiểm thử thực tế (`npx vitest run`):** `61/64` file test pass (**260/265 test case pass**); **5 test case fail do timeout** khi render SSR/jsdom trong 3 file: `src/components/desk/MacroHub.render.test.tsx` (1 test timeout 15000ms), `src/components/desk/uxRefinements.render.test.tsx` (2 tests timeout 5000ms), `src/components/desk/v28Panels.render.test.tsx` (2 tests timeout 5000ms). `[CHƯA KHỚP / CẦN KIỂM TRA]`: `package.json` vẫn ghi `"version": "0.1.0"`, trong khi `changelog.ts` ghi `v4.1`.

---

## 2. Tech Stack & Môi trường chạy

### 2.1. Stack chính (`package.json`)

| Thành phần | Công nghệ / Thư viện | Phiên bản (`package.json`) | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Framework UI** | React + React DOM | `^18.3.1` | SPA client-side, entry `src/main.tsx` |
| **Ngôn ngữ** | TypeScript | `~5.6.2` | `strict: true`, `noUnusedLocals`, `noUnusedParameters` |
| **Build Tool** | Vite | `^5.4.10` | Alias `@` → `./src` (`vite.config.ts`) |
| **State Management** | Zustand + Immer | `^5.0.0` + `^10.1.1` | `persist` middleware cho autosave |
| **Styling & UI** | Tailwind CSS + Radix UI (shadcn) + `lucide-react` | `^3.4.14` | Theme động qua CSS variables (`data-theme`) + `darkMode: ['class']` |
| **Biểu đồ & Thông báo** | Recharts + Sonner | `^3.11.3` + `^1.5.0` | Biểu đồ Quốc hội, Lịch sử, Vĩ mô |
| **Validation** | Zod | `^3.23.8` | Kiểm định dữ liệu JSON (`src/data/schemas.ts`) & file lưu (`serialize.ts`) |
| **Typography** | `@fontsource/be-vietnam-pro` + `@fontsource/noto-serif` | `^5.1.1` | Hỗ trợ đầy đủ dấu tiếng Việt |
| **Testing** | Vitest + Testing Library + jsdom | `^2.1.4` + `^16.0.1` + `^25.0.1` | `globals: true`, `environment: 'jsdom'` (`vite.config.ts`) |

### 2.2. Cấu hình TypeScript & Build
- `tsconfig.json`: Dùng project references trỏ tới `tsconfig.app.json` (include `src`) và `tsconfig.node.json`.
- `tsconfig.app.json`: Target `ES2022`, `moduleResolution: "bundler"`, `resolveJsonModule: true`, `noEmit: true`, `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`.
- `tailwind.config.ts`: Hỗ trợ biến CSS động cho theme (`dossier`, `seal-red`, `seal-blue`) và plugin `tailwindcss-animate`. `components.json` cấu hình shadcn (`style: "default"`, `rsc: false`, `tsx: true`).

### 2.3. Các lệnh `npm run` & Script phụ trợ

| Lệnh | Script thực tế (`package.json`) | Mục đích |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Chạy dev server cục bộ |
| `npm run build` | `tsc -b && vite build` | Kiểm tra type toàn bộ project & đóng gói production vào `dist/` |
| `npm run preview` | `vite preview` | Xem trước bản build production |
| `npm run test` | `vitest run` | Chạy toàn bộ unit & render test một lần |
| `npm run test:watch` | `vitest` | Chạy test ở chế độ watch |

- `[CHƯA KHỚP / CẦN KIỂM TRA]`: `IMPLEMENTATION_PLAN.md` có nhắc lệnh `npm run lint`, nhưng `package.json` **không có** script `lint` và project không cài ESLint. Ngoài ra `scripts/simulate.ts` không có npm script riêng (cần chạy bằng TypeScript runner như `npx tsx scripts/simulate.ts` nếu cần mô phỏng cân bằng).

---

## 3. Cấu trúc Thư mục & Bản đồ Module

*(Bỏ qua `node_modules/` và `dist/` sinh tự động)*

```text
d:\Quoc_gia_moi\
├── AGENTS.md                 # Quy tắc bắt buộc cho AI/Dev (tiếng Việt, kiến trúc, DoD)
├── ARCHITECTURE.md           # Tài liệu kiến trúc hệ thống (dừng ở mốc v3.4)
├── CODEBASE_GUIDE.md         # Hướng dẫn tra cứu từng file (dừng ở mốc v3.0)
├── IMPLEMENTATION_PLAN.md    # Kế hoạch triển khai 8 Phase
├── HUONG_DAN_CHOI.md         # Cẩm nang chơi cho tân thủ
├── AI_CONTEXT.md             # File tổng hợp ngữ cảnh hiện tại
├── index.html                # HTML gốc, lang="vi", mount #root
├── package.json / vite.config.ts / tsconfig*.json / tailwind.config.ts / components.json
├── docs/                     # 37 file .txt tư liệu luật học, chính trị, kinh tế, AI, UX/UI
├── public/audio/             # 6 file MP3 nhạc nền thích ứng (peace, tension, exile x 2)
├── scripts/
│   └── simulate.ts           # Headless simulator chạy 3 chiến lược để kiểm tra cân bằng
└── src/
    ├── main.tsx              # Entry point: nạp font, index.css, render <App />
    ├── App.tsx               # Điều phối màn hình, theme động, BGM & global dialogs
    ├── index.css             # CSS variables cho 3 theme (ruleOfLaw, neutral, martial)
    ├── types/                # 16 file định nghĩa interface/type cốt lõi (+ index.ts)
    ├── data/                 # 24 file dữ liệu gốc + 23 file events/*.json + 6 file institutions/*.ts
    ├── engine/               # Toàn bộ logic mô phỏng thuần TS (15 thư mục domain + 8 module gốc)
    ├── store/                # Zustand stores: useGameStore.ts, useUiStore.ts, selectors.ts
    ├── hooks/                # usePreviewImpact.ts, useStampSound.ts
    ├── lib/                  # audioEngine.ts, sound.ts, format.ts, policyFormat.ts, utils.ts, pixelArt/
    ├── theme/                # themes.ts (resolveTheme, applyTheme)
    └── components/           # React UI theo vùng màn hình & chức năng
        ├── codex/            # CodexBrowser, CodexTerm, CodexText
        ├── desk/             # 25 component bảng điều hành trung tâm (Desk, MacroHub, SummitDialog...)
        ├── exile/            # ExileDashboard, ExileAllocationPanel, RestorationDialog
        ├── layout/           # DashboardLayout, TopBar, MobileTabBar
        ├── left/             # NationMap, CoreStatsPanel, MacroPanel, HistoryChart, StatBar
        ├── pixel/            # NationDioramaCanvas, PixelBadgeCanvas
        ├── right/            # ParliamentChart, CourtPanel, FactionsPanel, InstitutionSummary, NewsTicker, WorldOrderBadge
        ├── screens/          # 11 màn hình/dialog hệ thống (Disclaimer, Title, SaveLoad, Legacy, HallOfFame...)
        ├── setup/            # SetupWizard, FlagPicker, FlagSvg, ConstitutionSummary...
        ├── ui/               # 15 primitives của shadcn/Radix UI
        └── warfare/          # PeaceConferenceModal
```

---

## 4. Kiến trúc Hệ thống & Luồng Dữ liệu (Core Architecture & Data Flow)

### 4.1. Khởi tạo ứng dụng & Điều phối màn hình
1. `index.html` nạp `/src/main.tsx`.
2. `src/main.tsx` nạp font `@fontsource/be-vietnam-pro` (400–700) và `@fontsource/noto-serif` (400, 600, 700), import `src/index.css` và render `<App />`.
3. `src/App.tsx`:
   - Mở khóa autoplay âm thanh (`bgmPlayer.initAutoplayUnlock()`), đồng bộ `bgmEnabled`, `bgmVolume` từ `useUiStore`, và tính tâm trạng nhạc nền qua `deriveAudioMood(activeState)` (`peace` | `tension` | `exile`).
   - Áp dụng theme động qua `applyTheme(resolveTheme(game))` hoặc `resolveThemeFromSetup(setup)` khi ở màn hình `setup`.
   - Bắt buộc người chơi qua `DisclaimerScreen` (`disclaimerAccepted`) trước khi vào luồng màn hình theo `useGameStore((s) => s.screen)`: `'title'` | `'setup'` | `'playing'` | `'exile'` | `'gameOver'` | `'victory'`. Luôn mount sẵn `<HallOfFameDialog />`, `<StampOverlay />`, `<Toaster />`.

### 4.2. Quản lý State & Lưu trữ (`src/store/`, `src/engine/save/`)
- **`src/store/useGameStore.ts` (~58 KB):** Store trung tâm dùng `zustand` + `immer` + `persist` (lưu tự động tại `localStorage` key `'quoc-gia-moi:autosave'`). Chứa `screen`, `game: GameState | null`, `turnStartEconomy` (baseline tính delta trong quý), `lastElectionResult`, và **hơn 100 actions** gọi thẳng vào các pure functions trong `src/engine/`.
- **`src/store/useUiStore.ts`:** Quản lý `deskTab` (`DeskTab` gồm 9 tab), `mobileTab`, `activeStamp`, `lastTurnSummary`, `quarterlyBriefing`, và các tùy chọn người dùng lưu riêng trong `localStorage`:
  - `quoc-gia-moi:tutorial-dismissed`, `quoc-gia-moi:onboarding-checklist-hidden`, `quoc-gia-moi:sound-enabled`, `quoc-gia-moi:bgm-enabled`, `quoc-gia-moi:bgm-volume`, `quoc-gia-moi:sfx-volume`, `quoc-gia-moi:reduced-motion`, `quoc-gia-moi:auto-quarterly-briefing`.
- **Hệ thống Save/Load & Di sản:**
  - `src/engine/save/serialize.ts`: Định nghĩa `GameStateCoreSchema` (Zod) và quản lý 4 slot (`quoc-gia-moi:autosave`, `quoc-gia-moi:save-slot-1..3`).
  - `src/engine/save/migrations.ts`: Khai báo `CURRENT_SAVE_VERSION = 6`, hàm `migrateSaveData(raw)` nâng cấp an toàn các save cũ và bổ sung mặc định cho các hệ thống mới (Cabinet, Phase 6, Foreign Doctrines, v.v.).
  - `src/engine/legacy/archetypes.ts`: Lưu bảng vàng thành tích tại `quoc-gia-moi:legacy`.

### 4.3. Vòng lặp Mô phỏng Mỗi Quý (`src/engine/turn/endTurn.ts`)
Khi người chơi bấm **Kết thúc Quý**, `useGameStore.endTurn()` gọi hàm thuần `endTurn(state: GameState): GameState` chạy tuần tự **11 bước**:
1. **Tài khóa:** Tính thuế theo đường cong Laffer (`economy/taxes.ts`) & chi 5 Bộ + các chương trình Phase 6 (tránh tính trùng).
   - **1b. Vĩ mô mở rộng:** Cập nhật Tài nguyên & Khí hậu (`economy/resourcesClimate.ts`), Nhân khẩu học (`economy/demographics.ts`), Chiến lược Công nghiệp / AI / Kỳ lân / Hạ tầng PPP (`economy/industrial.ts`, `unicorns.ts`, `infrastructure.ts`).
2. **Lạm phát, GDP & Vĩ mô:** Tính lạm phát, tăng trưởng GDP, PPP, Phillips/Okun, Gini, nguy cơ đình lạm (`economy/inflation.ts`, `gdp.ts`, `macroExtended.ts`).
3. **Hành chính, Chính sách & Timed Effects:** Cập nhật hiệu quả bộ máy, tiến độ thực thi cây chính sách (`policies/implementation.ts`) và các hiệu ứng hẹn giờ.
4. **Lời hứa, Liên minh & Khẩn cấp:** Kiểm tra lời hứa ngân sách, độ bền liên minh cầm quyền (`legislature/coalition.ts`) và trạng thái tình trạng khẩn cấp.
5. **Drift Thể chế & Dư luận:** Drift 5 Bộ, tương tác Nội các AI có cái tôi (`cabinet/cabinetAi.ts`), 6 Nhóm lợi ích (`factions.ts`), Truyền thông & Định hướng dư luận (`media.ts`).
6. **Lãnh thổ, An ninh & Đối ngoại & Chỉ số lõi:** Cập nhật 6 vùng miền (`regions.ts`), Quân đội/Cảnh sát/Tình báo/Mạng/Chiến tranh (`security/*`, `warfare/*`), Quan hệ quốc tế/Tổ chức/Học thuyết/Hiệp ước/Trừng phạt/Quyền lực mềm (`diplomacy/*`), và tổng hợp 5 Chỉ số lõi (`stats/coreStats.ts`, `stats/drift.ts`).
7. **Vốn chính trị (PC):** Cộng/trừ PC dựa trên tín nhiệm (`PC_BASE_INCOME`, `PC_APPROVAL_DIVISOR`).
8. **Quyết toán Q4 & Bầu cử:** Cuối năm (Q4) lập báo cáo tài khóa (`FiscalReport`), tổ chức bầu cử định kỳ nếu đến kỳ (`legislature/elections/index.ts`).
9. **Kiểm tra Thắng / Thua:** Đánh giá các điều kiện `GameOverReason` hoặc `VictoryGoalId` (`victory.ts`).
10. **Chuyển lịch & Sự kiện Quý mới:** Tăng quý/năm, cập nhật khủng hoảng (`events/crises.ts`), rút thẻ sự kiện mới cho Quý tiếp theo (`events/deck.ts`).
11. **Ghi Snapshot:** Đẩy `TurnSnapshot` mới vào `state.history`.

- `[CHƯA KHỚP / CẦN KIỂM TRA]`: File `src/engine/turn/turnMachine.ts` định nghĩa `PHASE_ORDER` (`'briefing' | 'cabinet' | 'legislature' | 'world' | 'resolution'`) và `getNextPhase()`, nhưng **không được import ở bất kỳ đâu**. Trong thực tế, người chơi thao tác tự do trên các tab rồi kết thúc quý trong một lần gọi `endTurn()`.

### 4.4. Các Hệ thống Domain chính

| Domain | Thư mục Engine chính | Dữ liệu (`src/data/`) | Chức năng cốt lõi |
| :--- | :--- | :--- | :--- |
| **Khởi tạo & Thể chế** | `engine/setup/` (`createInitialState`, `validateSetup`, `nameGenerator`), `engine/legislature/regimeTransition.ts` | `institutions/` (5 chính thể công khai / 9 tổng trong type — ẩn 4 chính thể nhạy cảm qua cờ `hidden: true` & fallback trong `migrations.ts`, 5 cấu trúc nhà nước, 7 hệ bầu cử, 4 bảo hiến, 2 hệ pháp luật, 5 chế độ chơi), `presets.ts` (4), `asymmetricScenarios.ts` (4), `scenarios.ts` (3) | Khởi tạo quốc gia, sinh tên đảng/địa danh tất định theo seed, chuyển hóa thể chế nhiều bước. |
| **Kinh tế & Vĩ mô** | `engine/economy/` (12 file: `budget`, `taxes`, `debt`, `gdp`, `inflation`, `macroExtended`, `industrial`, `unicorns`, `demographics`, `resourcesClimate`, `infrastructure`, `phase6Defaults`) | `balance.ts`, `ministries.ts` (5 Bộ), `infrastructure.ts` (5 dự án + 3 mô hình PPP) | Thuế Laffer, QDMTT, kinh tế ngầm, in tiền/nợ công, AI/Tiền tệ số, Kỳ lân, nhà ở, quỹ hưu trí PAYG, năng lượng/khí hậu/SWF, PPP BOT/BT. |
| **Tam quyền & Nội các** | `engine/legislature/` (`bills`, `coalition`, `constitution`, `court`, `parliament`, `elections/` 6 hệ bầu cử), `engine/cabinet/`, `engine/bureaucracy.ts`, `engine/factions.ts`, `engine/media.ts` | `parties.ts`, `ministers.ts` (20 Bộ trưởng), `factions.ts` (6 nhóm), `headlines.json` (4 tòa soạn, 18 mẫu) | Đệ trình/vận động/bỏ phiếu dự luật, Tòa án Hiến pháp & Lawfare, Nội các có cái tôi, chống tham nhũng, 6 nhóm lợi ích, Media Spin. |
| **Sự kiện, Chính sách & Cố vấn** | `engine/events/` (`deck`, `conditions`, `effects`, `crises`, `dynamicOptions`, `cabinetDebate`), `engine/policies/`, `engine/advisor/` | `events/` (**23 file JSON, 243 thẻ** — đã loại bỏ 2 thẻ sòng bạc khỏi `societyCulturePack.json`), `policies.json` (**30 chính sách**), `advisors.ts` (9 cố vấn), `codex.json` (**157 thuật ngữ**) | Rút thẻ có điều kiện & cooldown, lựa chọn đa tầng theo chỉ số, tranh luận nội các, tham mưu cố vấn, cây chính sách. |
| **An ninh & Chiến tranh** | `engine/security/` (`military`, `police`, `intelligence`, `cyberDefense`, `war`), `engine/warfare/` (`warfareEngine`, `peaceConference`), `engine/regions.ts` | `regions.ts` (6 vùng) | Học thuyết quân sự, mô hình cảnh sát, tình báo, phòng thủ mạng, chiến tranh cục bộ, hậu cần, hòa đàm & chính sách chiếm đóng, ly khai vùng. |
| **Đối ngoại & Mới nổi** | `engine/diplomacy/` (`relations`, `organizations`, `recognition`, `sanctions`, `softPower`, `doctrines`, `summits`), `engine/newborn/` (5 file) | `nations.ts` (6 nước), `organizations.ts` (6 tổ chức), `foreignDoctrines.ts` (10 học thuyết), `treaties.ts` (8 hiệp ước) | Công du 4 bước (`SummitDialog`), học thuyết đối ngoại, trừng phạt, quyền lực mềm, Montevideo 1933, kế thừa quốc gia & mẫu quốc. |
| **Đa cực, Lưu vong & Di sản** | `engine/world/globalOrder.ts`, `engine/exile/` (3 file), `engine/legacy/` (4 file) | `legacyArchetypes.ts` (14 nguyên mẫu), `asymmetricScenarios.ts` | Trật tự đa cực, Chính phủ lưu vong & Phục quốc, Tổng kết di sản 30 năm (`fastForward`, `historiography`) & Chơi nối tiếp `Dynasty`. |
| **Trình diễn (UX/Audio/Pixel)** | `theme/themes.ts`, `lib/audioEngine.ts`, `lib/sound.ts`, `lib/pixelArt/` (`renderer.ts`, `sceneState.ts`, `badges.ts`) | `public/audio/*.mp3` (6 tracks) | 3 theme động (`ruleOfLaw`, `neutral`, `martial`), nhạc nền thích ứng, SFX Web Audio, diorama 16-bit Pixel Art phản ánh tình hình đất nước. |

### 4.5. Interfaces / Types & Validation Cốt lõi
- **`GameState` (`src/types/game.ts`):** State gốc gồm `version`, `status`, `setup`, `calendar`, `rngState`, `resources` (`politicalCapital`, `treasury`, `intelAccuracy`), `core` (`CoreStats`), `macro`, `hidden`, `population`, `territory`, `regions`, `economy`, các khối mở rộng (`macroLevers`, `industrial`, `demographics`, `resourcesClimate`, `cabinet`, `legacy`, `globalOrder`, `dynasty`, `exile`, `asymmetricScenario`, `regimeTransition`), `policies`, `legislature`, `judiciary`, `bureaucracy`, `factions`, `media`, `security`, `diplomacy`, `newborn`, `events`, `history`, `log`, `outcome`.
- **16 file type trong `src/types/`:** `advisor.ts`, `cabinet.ts`, `diplomacy.ts`, `economy.ts`, `events.ts`, `game.ts`, `index.ts`, `legacy.ts`, `modifiers.ts`, `newborn.ts`, `politics.ts`, `regimeTransition.ts`, `security.ts`, `setup.ts`, `stats.ts`, `world.ts`.
- **Schema kiểm định (`src/data/schemas.ts` & `src/data/data.test.ts`):** Toàn bộ `codex.json`, `policies.json`, `headlines.json` và 23 file `events/*.json` đều có Zod schema riêng và được `data.test.ts` kiểm tra tính hợp lệ + kiểm tra chéo mã Codex.

---

## 5. Quy ước & Hướng dẫn dành cho AI/Dev (`AGENTS.md` & Conventions)

1. **Ngôn ngữ & Thuật ngữ (`AGENTS.md`):**
   - 100% giao diện, tên chỉ số, sự kiện, nút bấm, log và văn bản phải viết bằng **Tiếng Việt** chuẩn xác theo thuật ngữ luật học và khoa học chính trị trong `docs/`.
   - **Cấm dữ liệu giả:** Không tạo placeholder như `"Event 1"`, `"Lorem ipsum"`, `"TODO"`.
2. **Kiến trúc tách biệt (Pure Engine vs. UI):**
   - `src/engine/` phải là **pure TypeScript functions**, không phụ thuộc React, DOM hay Zustand.
   - `src/data/` chứa toàn bộ dữ liệu tĩnh và hằng số cân bằng (`balance.ts`).
   - `src/components/` chỉ lo hiển thị và gọi action từ `useGameStore` / `useUiStore`.
3. **Tính tất định & Tương thích ngược:**
   - Mọi ngẫu nhiên trong engine bắt buộc dùng PRNG tất định (`src/engine/core/rng.ts` với `state.rngState`), **tuyệt đối không** dùng `Math.random()` trong `src/engine/`.
   - Khi thêm trường mới vào `GameState`, bắt buộc cập nhật giá trị khởi tạo trong `src/engine/setup/createInitialState.ts` (hoặc `phase6Defaults.ts`) **và** bổ sung logic fallback trong `src/engine/save/migrations.ts` + test trong `migrations.test.ts`.
4. **Definition of Done (`AGENTS.md`):**
   - Chạy `npm run build` (`tsc -b && vite build`) đạt 0 lỗi TypeScript/build.
   - Viết và chạy `npm run test` (`vitest run`) cho công thức/cơ chế mới.
   - Mở ứng dụng trên trình duyệt kiểm tra layout Desktop/Mobile và Console sạch lỗi.

---

## 6. Tiến độ, Phần đã làm & Điểm còn dang dở / Rủi ro

### 6.1. Đối chiếu Tài liệu vs. Code thực tế `[CHƯA KHỚP / CẦN KIỂM TRA]`

| Hạng mục | Tài liệu mô tả | Thực tế trong Codebase | Đánh giá / Hành động |
| :--- | :--- | :--- | :--- |
| **Tiến độ Phase (`IMPLEMENTATION_PLAN.md`)** | Chỉ đánh dấu Phase 1–2 `[ĐÃ HOÀN THÀNH]`, còn mục *"trước khi bắt đầu Phase 3"* | Đã code xong toàn bộ Phase 1–8 và mở rộng tới `v4.1` (`changelog.ts`) | `[CHƯA KHỚP / CẦN KIỂM TRA]` — Tài liệu kế hoạch đã lỗi thời, không phản ánh code hiện tại. |
| **Lệnh `lint` (`IMPLEMENTATION_PLAN.md`)** | Ghi `npm run lint` là lệnh chuẩn | `package.json` không có script `lint` | `[CHƯA KHỚP / CẦN KIỂM TRA]` — Không chạy được `npm run lint`. |
| **Phiên bản (`package.json` vs `changelog.ts` vs `balance.ts` vs `migrations.ts`)** | `package.json`: `0.1.0`; `CODEBASE_GUIDE.md`: dừng ở `v3.0`; `ARCHITECTURE.md`: dừng ở `v3.4` | `changelog.ts`: **`v4.1`**; `BALANCE.GAME_VERSION`: `3`; `CURRENT_SAVE_VERSION`: `6` | `[CHƯA KHỚP / CẦN KIỂM TRA]` — Cần phân biệt rõ version hiển thị (`v4.1`) với version schema save (`6`). |
| **Số lượng file trong `/docs` (`ARCHITECTURE.md`)** | Ghi `28 file trong /docs` | Thư mục `docs/` có **37 file `.txt`** | `[CHƯA KHỚP / CẦN KIỂM TRA]` |
| **Số file test (`CODEBASE_GUIDE.md`)** | Ghi `40 file` kiểm thử | `src/` hiện có **64 file `*.test.ts(x)`** | `[CHƯA KHỚP / CẦN KIỂM TRA]` |
| **Bách khoa & Tab (`HUONG_DAN_CHOI.md`)** | Ghi `69 thuật ngữ` và `8 tab` | `codex.json` có **157 thuật ngữ**; `Desk.tsx` có 8 tab chuẩn + 1 tab `newborn` | `[CHƯA KHỚP / CẦN KIỂM TRA]` |
| **Turn Phases (`src/engine/turn/turnMachine.ts`)** | Định nghĩa 5 `TurnPhase` tuần tự (`briefing` → `resolution`) | `turnMachine.ts` không được import ở đâu; `endTurn.ts` chạy 1 lần mỗi quý | `[CHƯA KHỚP / CẦN KIỂM TRA]` — Dead/unused state machine hoặc giữ cho tham chiếu. |

### 6.2. Gotchas, Rủi ro kỹ thuật & Trạng thái Test hiện tại
- **5 test render bị timeout khi chạy toàn bộ suite (`npx vitest run`):**
  - `src/components/desk/MacroHub.render.test.tsx` (1/3 failed — timeout 15000ms ở test tab Demography).
  - `src/components/desk/uxRefinements.render.test.tsx` (2 failed — timeout 5000ms).
  - `src/components/desk/v28Panels.render.test.tsx` (2 failed — timeout 5000ms).
  - *Nguyên nhân có thể:* Render SSR (`renderToStaticMarkup`) các component lớn kèm Radix UI (`Slider`, `Tabs`) bị nghẽn CPU khi Vitest chạy song song nhiều file trên `jsdom`. Cần kiểm tra lại bằng cách chạy lẻ từng file test hoặc tăng `testTimeout` / tối ưu render.
- **Lệch `version` khi khởi tạo state mới:** `src/engine/setup/createInitialState.ts` gán `version: BALANCE.GAME_VERSION` (`3`), trong khi `CURRENT_SAVE_VERSION` ở `src/engine/save/migrations.ts` là `6`. Mọi state mới tạo sau khi lưu và tải lại sẽ luôn kích hoạt đường dẫn migration v3 → v6.
- **Rủi ro "God File" & Re-render:** Các file `src/components/desk/MacroHub.tsx` (~72 KB), `src/store/useGameStore.ts` (~58 KB), `src/components/desk/SummitDialog.tsx` (~40 KB) và `src/lib/pixelArt/renderer.ts` (~31 KB) rất lớn. Khi sửa UI, luôn dùng Zustand selector hẹp (ví dụ `useGameStore((s) => s.game?.economy)`) thay vì subscribe toàn bộ `game`.
- **Ràng buộc chặt từ `data.test.ts`:** Thêm/sửa thẻ sự kiện JSON mà thiếu trường trong `src/data/schemas.ts` hoặc gắn `codexIds` không có trong `src/data/codex.json` sẽ làm fail `src/data/data.test.ts`.
- **Cảnh báo Node `localStorage`:** Khi chạy Vitest trên Node 22+, xuất hiện `ExperimentalWarning: localStorage is not available because --localstorage-file was not provided`. Code store/UI đã bọc check `typeof window !== 'undefined'`, nhưng khi viết helper mới vẫn phải giữ guard này.
- **Quy tắc hư cấu hóa bối cảnh:** Toàn bộ tên quốc gia, vùng miền, nhân vật, tổ chức quốc tế (`Hội đồng Liên quốc gia / HĐLQG`, `Tổ chức Giao thương Toàn cầu / GTO`, `Quỹ Ổn định Tiền tệ Quốc tế / ISF`, `Ngân hàng Tái thiết Toàn cầu / GRB`), hệ thống thanh toán liên ngân hàng (`IBN`), học thuyết đối ngoại, tên Kỳ lân và mục `codex.json` đều phải giữ tính hư cấu/học thuật trung lập (không dùng tên Việt Nam, chính trị gia thật, quốc gia/khối đương đại thật hay nhãn hiệu thật như `SWIFT`). Thư mục `docs/` và `COMPLIANCE_AUDIT.md` được loại trừ khỏi Git qua `.gitignore`.

---

## 7. Hướng dẫn Nạp ngữ cảnh nhanh cho AI ở Phiên mới

Tùy theo loại tác vụ, hãy đọc theo đúng 3–5 bước sau để không lãng phí context window:

| Loại Task | Thứ tự file nên mở & đọc ngay |
| :--- | :--- |
| **1. Sửa bug gameplay / Cân bằng số liệu** | 1. `src/data/balance.ts` (hằng số) → 2. `src/engine/turn/endTurn.ts` (luồng xử lý quý) → 3. Module domain liên quan trong `src/engine/<domain>/` + file `*.test.ts` cùng thư mục → 4. `scripts/simulate.ts` (nếu cần test dài hạn). |
| **2. Thêm sự kiện, chính sách hoặc nội dung chữ** | 1. `src/data/schemas.ts` (cấu trúc Zod bắt buộc) → 2. File JSON đích trong `src/data/events/` hoặc `src/data/policies.json` → 3. `src/data/codex.json` (nếu thêm thuật ngữ mới) → 4. `src/data/index.ts` (export) & `src/data/data.test.ts`. |
| **3. Thêm tính năng mới có thay đổi `GameState`** | 1. `src/types/game.ts` & file type domain → 2. `src/engine/setup/createInitialState.ts` & `src/engine/save/migrations.ts` → 3. Pure logic trong `src/engine/` → 4. Action trong `src/store/useGameStore.ts` → 5. Component UI trong `src/components/`. |
| **4. Chỉnh sửa UI/UX, Theme, Pixel Art hoặc Âm thanh** | 1. `src/components/layout/DashboardLayout.tsx` & `src/components/desk/Desk.tsx` → 2. Component đích (`MacroHub.tsx`, `EventCard.tsx`, `SummitDialog.tsx`...) → 3. `src/store/useUiStore.ts` & `src/theme/themes.ts` → 4. `src/lib/pixelArt/sceneState.ts` hoặc `src/lib/audioEngine.ts`. |
| **5. Tối ưu hiệu năng / Sửa test timeout** | 1. `vite.config.ts` → 2. Các file render test đang timeout (`MacroHub.render.test.tsx`, `uxRefinements.render.test.tsx`, `v28Panels.render.test.tsx`) → 3. `src/components/desk/MacroHub.tsx` & `src/store/selectors.ts`. |

---

## 8. Nhật ký thay đổi (Change Log)

### 2026-12-16 (Vòng cuối) — Gia cố An toàn & Chuẩn hóa Dữ liệu (Final Hardening)
- **Phi quốc tịch hóa toàn bộ 29 nhân sự (`src/data/ministers.ts`, `src/data/advisors.ts`):**
  - Giữ nguyên toàn bộ `id` nội bộ để tương thích 100% với `GameState` và save cũ; đổi toàn bộ 20 Bộ trưởng (`TS. Arthur Vance`, `Bà Claire Moreau`, `Bà Elena Rostova`, `Ông Kenji Sato`, ...) và 9 Cố vấn (`Daniel Kovacs`, `Quân sư Alistair Crowe`, `Cựu Giám đốc Gideon Cross`, ...) sang tên hư cấu mang âm hưởng quốc tế / trung tính.
  - Cập nhật đồng bộ test tham chiếu tên trong `src/engine/advisor/advisorEngine.test.tsx`.
- **Chuẩn hóa văn phong học thuật 6 gói sự kiện & 2 panel UI:**
  - Tinh chỉnh câu chữ ở `src/data/events/constitutionalCrises.json`, `exileEvents.json`, `newborn.json`, `crises.json`, `politicsScandalPack.json`, `borderGlobalLifePack.json` cùng `src/components/desk/NewbornPanel.tsx` và `src/components/exile/ExileDashboard.tsx` sang văn phong phân tích thể chế / khoa học chính trị trung lập, giữ nguyên 100% cơ chế gameplay, `id`, `codexIds` và chỉ số tác động.
- **Gia cố Quốc kỳ (`FlagSvg.tsx` / `FlagPicker.tsx`) & Miễn trừ Quốc kỳ:**
  - Giữ nguyên key `emblem: 'star'` để tương thích save cũ, thay hình vẽ SVG ngôi sao 5 cánh bằng **sao la bàn 8 cánh cách điệu** và bổ sung vòng đồng tâm cho biểu tượng mặt trời trong `src/components/setup/FlagSvg.tsx`; cập nhật nhãn `'Sao la bàn 8 cánh'` trong `src/components/setup/FlagPicker.tsx`.
  - Bổ sung tuyên bố miễn trừ về quốc kỳ và tên gọi do người chơi tự thiết kế vào `src/components/screens/DisclaimerScreen.tsx`, `src/components/screens/TitleScreen.tsx` (Dialog Credits) và `src/components/screens/DisclaimerScreen.test.tsx`.
- **Kiểm thử & Build:** `npm run build` đạt 0 lỗi; 9 bộ test liên quan (`data.test.ts`, `migrations.test.ts`, `DisclaimerScreen.test.tsx`, `advisorEngine.test.tsx`, `cabinetAi.test.ts`, `cabinetDebate.test.ts`, `dynamicOptions.test.ts`, `dynasty.test.ts`, `uxRefinements.render.test.tsx` — tổng 56 tests) pass 100%.

### 2026-12-16 — Tuân thủ pháp lý & Hư cấu hóa toàn diện (`COMPLIANCE_AUDIT.md`)
- **Xóa / Hư cấu hóa yếu tố Việt Nam:**
  - `src/data/ministers.ts`: Đổi `'Ông Huỳnh Tấn Phát'` → `'Ông Phan Gia Huy'`.
  - Học thuyết `'bamboo'` (`src/data/foreignDoctrines.ts`, `src/data/events/summitDiplomacy.json`, `src/data/events/doctrineEvents.json`, `src/engine/events/dynamicOptions.ts`, `src/components/desk/SummitDialog.tsx`, `src/engine/diplomacy/doctrines.ts`, `src/engine/diplomacy/summits.ts`, các test liên quan): Giữ nguyên ID nội bộ `'bamboo'` & `'ngoai_giao_cay_tre'`, đổi tên hiển thị sang `'Học thuyết Cân bằng Linh hoạt & Tự chủ Không liên kết'`, bỏ cụm `'Gốc vững, thân chắc...'` và `'4 Không'`.
  - `src/engine/economy/unicorns.ts`: Đổi 8/10 tên Kỳ lân (`Lạc Việt Semi`, `Hồng Hà AI`, `Sông Hồng Pay`, `Trường Sơn Silicon`, `Mê Kông Cloud`, `Vân Đồn Biotech`, `Cửu Long FinTech`, `Bạch Đằng Wind`) sang tên tập đoàn công nghệ hư cấu phi quốc tịch (`Aurelia Semi`, `Novaris AI`, `Veltro Pay`, `Kestrel Silicon`, `Solstice Cloud`, `Helixis Biotech`, `Meridian FinTech`, `Zephyra Wind`).
  - `src/data/events/pppInfraEvents.json`: Viết lại bối cảnh tranh chấp trạm thu phí BOT sang xung đột phí hạ tầng phổ quát (hiệp hội vận tải phong tỏa làn xe), bỏ chi tiết tiền lẻ.
  - `src/data/infrastructure.ts`: Đổi `'Trục huyết mạch Bắc – Nam'` → `'Trục Cao tốc Xuyên lục địa'`.
  - `src/data/events/conflictMemos.json` & `src/data/codex.json` (`nganh_doc`): Đổi `"Công an địa phương"` / `"Công an Địa bàn"` → `"Cảnh sát địa phương"` / `"Cảnh sát Địa bàn"`, `"Chủ tịch tỉnh"` → `"Thống đốc vùng"`, `"Quản lý theo Ngành dọc"` → `"Quản lý chuyên ngành trung ương"`.
  - `src/data/regions.ts`: Đổi `'Duyên hải Đông Hải'` → `'Duyên hải Vịnh Lam'`.
- **Ẩn thể chế nhạy cảm & Hư cấu hóa địa chính trị:**
  - `src/data/institutions/regimes.ts`, `src/components/setup/SetupWizard.tsx`, `src/components/screens/TitleScreen.tsx`, `src/data/presets.ts`, `src/engine/legislature/regimeTransition.ts`, `src/components/desk/RegimeTransitionPanel.tsx`: Thêm `hidden?: boolean` (`hidden: true` cho `oneParty`, `militaryJunta`, `theocracy`, `absoluteMonarchy`) và `VISIBLE_REGIMES`; giữ nguyên union type `RegimeId`; chuyển preset `martialRegime` sang `'presidential'` / `'twoRound'`.
  - `src/engine/save/migrations.ts` & `migrations.test.ts`: Bổ sung fallback tự chuyển các chính thể ẩn trong save cũ về `'presidential'` (và `electoralSystem: 'none'` → `'twoRound'`).
  - `src/data/foreignDoctrines.ts`, `src/components/desk/DiplomacyPanel.tsx`, `src/data/events/doctrineEvents.json`: Đổi tên hiển thị & mô tả 5 học thuyết (`bebasAktif`, `poisonShrimp`, `normativePower`, `pandaWolf`, `bigStick`) sang tên học thuật/hư cấu trung lập.
  - `src/data/organizations.ts` & toàn bộ `events/`, `engine/`, `components/`, `data/`, `lib/pixelArt/`: Đổi 4 tổ chức quốc tế (`un`, `wto`, `imf`, `wb`) sang *Hội đồng Liên quốc gia (`HĐLQG`)*, *Tổ chức Giao thương Toàn cầu (`GTO / FTA`)*, *Quỹ Ổn định Tiền tệ Quốc tế (`ISF`)*, *Ngân hàng Tái thiết Toàn cầu (`GRB`)*.
  - `src/components/desk/MacroHub.tsx`, `TaxPanel.tsx`, `src/data/institutions/legalSystems.ts`, `MacroHub.render.test.tsx`: Trung tính hóa nhãn `'Nhà ở công kiểu Singapore'`, `'Bắc Âu'`, `'Nghiêm ngặt kiểu EU'`.
  - `src/data/codex.json`: Viết lại 31 mục nhắc quốc gia/khối/chương trình đương đại thật theo hướng học thuật phổ quát/hư cấu, giữ nguyên toàn bộ `id`.
  - Thay nhãn hiệu `SWIFT` ở toàn bộ vị trí hiển thị (`DiplomacyPanel.tsx`, `NewbornPanel.tsx`, `nations.ts`, `policies.json`, `scenarios.ts`, `events/newborn.json`, `engine/newborn/currency.ts`, `sanctions.test.ts`, v.v.) sang *Hệ thống Thanh toán Liên ngân hàng Toàn cầu (IBN)*.
- **Loại bỏ thẻ sòng bạc:** Xóa `soc_casino_resort_1` và `soc_casino_resort_2` khỏi `src/data/events/societyCulturePack.json`; cập nhật `src/data/schemas.ts` (23 thẻ) và `src/data/data.test.ts`.
- **Disclaimer, Content Warning & Credits:**
  - `src/components/screens/DisclaimerScreen.tsx` & `DisclaimerScreen.test.tsx`: Cập nhật đủ 3 mục (dự án cá nhân phi lợi nhuận, tính hư cấu tuyệt đối, cảnh báo nội dung) cùng bộ đếm 5s.
  - `src/components/screens/TitleScreen.tsx`: Thêm footer và Dialog *Giới thiệu / Miễn trừ trách nhiệm & Ghi nguồn (Credits)* (6 track Suno AI, `@fontsource` SIL OFL 1.1, Lucide Icons ISC, `localStorage`).
- **Bảo vệ tài liệu thô:** Thêm `docs/` và `COMPLIANCE_AUDIT.md` vào `.gitignore`.
- **Kiểm thử & Build:** `npm run build` đạt 0 lỗi; `src/data/data.test.ts` (15/15), `src/engine/save/migrations.test.ts` (14/14), `src/components/screens/DisclaimerScreen.test.tsx` (1/1) và toàn bộ test engine liên quan (`modifiers`, `debt`, `doctrines`, `createInitialState`, `regimeTransition`, `sanctions`, `summits`) pass 100%; quét 10 từ khóa nhạy cảm trên `src/` đạt 0 hits.
