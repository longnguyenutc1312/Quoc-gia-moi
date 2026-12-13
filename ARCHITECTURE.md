# Kiến trúc Hệ thống — Game Mô phỏng Chính trị & Kiến tạo Quốc gia (*Quốc gia mới*)

## 1. Tổng quan

**Quốc gia mới** là web game 2D mô phỏng quản trị quốc gia và chính trị học, lấy cảm hứng từ sự kết hợp giữa *Suzerain* (đọc hồ sơ, lựa chọn chính trị – pháp lý, tương tác phe phái), *Democracy 4* (phản hồi số liệu vĩ mô tức thì, cây chính sách, tác động chéo) và *NationStates* (tự định hình bản sắc hiến pháp). Giao diện được thiết kế theo phong cách **Bàn làm việc của Nguyên thủ (Executive Desk)** với bố cục 3 cột trên desktop và thanh điều hướng dưới cùng trên mobile.

- **Nhịp thời gian:** 1 lượt chơi = **1 Quý** (3 tháng), chu kỳ 4 Quý/năm, nhiệm kỳ chuẩn 4 năm (16 lượt), ván chơi chuẩn tối đa 8 năm (32 lượt).
- **Thiết kế độ khó theo đánh đổi (Trade-off):** Thay vì chọn Dễ/Trung bình/Khó, người chơi tự thiết lập **"bản Hiến pháp"** lúc khởi tạo quốc gia; mỗi lựa chọn cấu trúc nhà nước, chính thể, bầu cử, bảo hiến và hệ thống pháp luật mang lại lợi thế (Buff) và ràng buộc (Debuff) xuyên suốt ván chơi.
- **Tài liệu nguồn (28 file trong `/docs`):**
  1. *Tổng quan & Kỹ thuật:* `Game Design Doc.txt`, `kHUNG CƠ BẢN.txt`, `Đề xuất Công nghệ.txt`, `Phong cách Thể hiện (UXUI).txt`.
  2. *Lõi Gameplay:* `Vòng lặp Gameplay.txt`, `Các Chỉ số Cốt lõi (Core Stats).txt`, `Hệ thống phân bổ Ngân sách & Cây Chính sách.txt`, `Giải quyết Thẻ Sự kiện.txt`, `Sự kiện Khủng hoảng.txt`.
  3. *Hệ thống Thể chế & Chuyên sâu:* `Cấu trúc nhà nước.txt`, `Hình thức chính thể.txt`, `Hệ thống bầu cử.txt`, `Cơ chế Bảo hiến.txt`, `Bộ máy hành chính & Quan liêu.txt`, `Quân đội, Cảnh sát & Tình báo.txt`, `Kinh tế, Thuế khóa & Nhóm lợi ích.txt`, `Truyền thông, Dư luận & Tuyên truyền.txt`, `Ngoại giao & Tổ chức quốc tế.txt`, `Chế độ mới nổi.txt`.
  4. *Tài liệu tham chiếu gốc về thuật ngữ & cơ chế pháp lý:* `1 quốc gia.txt` — đây là nguồn chuẩn cho **Bách khoa Pháp lý (In-game Codex)**, bao gồm: Công ước Montevideo 1933 (4 yếu tố cấu thành quốc gia), 3 nhóm dân cư (công dân, người nước ngoài, người không quốc tịch), 4 bộ phận lãnh thổ (vùng đất, vùng nước, vùng lòng đất, vùng trời), Thuyết cấu thành vs. Thuyết tuyên bố, công nhận *de jure* / *de facto* / *ad hoc*, công nhận quốc gia vs. công nhận chính phủ, Học thuyết Estrada, Kế thừa quốc gia (Công ước Viên 1978 về điều ước, Công ước Viên 1983 về tài sản và nợ công; hiệp ước biên giới bắt buộc kế thừa; nguyên tắc "tờ giấy trắng"; tư cách thành viên tổ chức quốc tế không tự động kế thừa; ví dụ Liên Xô 1991 và Tiệp Khắc 1993 tỷ lệ 2:1), quyền tự quyết bên trong/bên ngoài, học thuyết ly khai khắc phục, Nghị quyết 2625 (1970), phân biệt Quốc gia / Dân tộc / Đất nước, Tam quyền phân lập & Kiềm chế – Đối trọng, Tòa án Hiến pháp, Thông luật (Common Law) vs. Dân luật (Civil Law), Khế ước xã hội (Hobbes / Locke / Rousseau), 5 đặc trưng của Nhà nước pháp quyền, phân biệt Bộ / Cơ quan ngang bộ / Cơ quan thuộc Chính phủ, chính quyền địa phương 2 cấp (tỉnh – xã), quan hệ Bộ – Sở – Phòng, hệ thống cơ quan ngành dọc (Công an, Quân đội, Thuế, Hải quan, Kho bạc, BHXH), và 4 nhóm nhiệm vụ của Nguyên thủ quốc gia.
  5. *Mở rộng Vĩ mô, Nội các, Di sản & Chế độ chơi nâng cao (8 file cho Phase 6–8):* `Chỉ số kinh tế.txt`, `Chiến lược công nghiệp.txt`, `Nhân khẩu học.txt`, `Tài nguyên Chiến lược, Biến đổi Khí hậu & An ninh Năng lượng.txt`, `Hệ thống Cố vấn & Nhân vật Nội các có Cái tôi (Cabinet AI).txt`, `Hệ thống Di sản Hậu nhiệm kỳ.txt`, `Chế độ Chơi nối tiếp hoặc Đa cực (Asymmetric Scenarios).txt`, `Chế độ chơi Ngược Nhà Lãnh đạo Lưu vong  Phe Đối lập (Government-in-Exile).txt`.

> **Lưu ý về quy tắc dự án:** File quy tắc dự án là `AGENTS.md`. Mọi nguyên tắc trong file này đều được tuân thủ nghiêm ngặt: toàn bộ UI và dữ liệu bằng **tiếng Việt** chuẩn thuật ngữ luật học/chính trị học, không dùng dữ liệu giả sơ sài, tách biệt hoàn toàn Game Engine thuần TypeScript khỏi UI, tách nội dung tĩnh vào `src/data`, và đáp ứng Definition of Done ở mỗi giai đoạn (build 0 lỗi + unit test công thức cốt lõi + kiểm tra trực quan trên trình duyệt).

---

## 2. Tech Stack

Theo `docs/Đề xuất Công nghệ.txt` và yêu cầu trải nghiệm offline-first, toàn bộ hệ thống chạy hoàn toàn phía client:

| Công nghệ | Vai trò | Lý do lựa chọn |
| :--- | :--- | :--- |
| **Vite + React 18 + TypeScript (strict)** | Nền tảng ứng dụng & build | HMR cực nhanh khi chỉnh sửa JSON kịch bản; TypeScript strict bắt lỗi kiểu chỉ số và điều kiện ngay lúc biên dịch. |
| **Tailwind CSS v3.4 + shadcn/ui (Radix)** | Hệ thống giao diện & component | Xây dựng nhanh Dashboard 3 cột, Dialog, Tabs, Slider, Tooltip chuẩn accessibility và hỗ trợ biến CSS đổi theme theo chế độ. |
| **Zustand + `persist` + `immer`** | Quản lý state & lưu tự động | Nhẹ, tích hợp sẵn `persist` lưu vào `localStorage`; `immer` giúp cập nhật cấu trúc `GameState` lồng nhau sạch và an toàn. |
| **Zod** | Kiểm tra schema dữ liệu | Khóa chặt cấu trúc JSON của thẻ sự kiện, cây chính sách, codex, tít báo để phát hiện lỗi gõ sai trường ngay khi tải hoặc chạy test. |
| **Recharts** | Biểu đồ lịch sử chỉ số | Vẽ biểu đồ xu hướng GDP, Ổn định, Pháp quyền, Lạm phát qua từng Quý gọn nhẹ, tương thích React. |
| **Inline SVG** | Bản đồ & Quốc hội | Tô màu trực tiếp 6 vùng + vùng biển EEZ và các ghế Hemicycle theo state bằng CSS/React mà không cần thư viện nặng. |
| **Vitest (+ Testing Library)** | Kiểm thử tự động | Chạy unit test cực nhanh cho toàn bộ công thức kinh tế, bầu cử, bảo hiến, endTurn và validate dữ liệu JSON. |
| **`@fontsource/be-vietnam-pro` & `@fontsource/noto-serif`** | Typography tiếng Việt | Đóng gói font offline (không phụ thuộc CDN): Be Vietnam Pro cho UI Dashboard, Noto Serif cho văn bản hồ sơ hành chính/luật. |
| **Web Audio API** | Âm thanh phản hồi | Tổng hợp trực tiếp tiếng đóng dấu "cộp" dứt khoát bằng oscillator/noise mà không cần tải file âm thanh rời. |

---

## 3. Nguyên tắc kiến trúc

1. **Engine thuần TypeScript (`src/engine/`):** Không import React, DOM hay Zustand. Mọi hàm xử lý là pure function dạng `(state, input, rng) => newState` hoặc selector thuần, đảm bảo chạy được cả trong Vitest lẫn script mô phỏng Node (`scripts/simulate.ts`).
2. **RNG có seed (`mulberry32`):** Mọi yếu tố ngẫu nhiên (rút thẻ sự kiện, kiểm tra vi hiến, kết quả trưng cầu dân ý, nhiễu thông tin) dùng bộ sinh số giả ngẫu nhiên có seed và lưu `rngState` trong `GameState` để tái lập chính xác ván chơi và viết test xác định.
3. **Data-driven + khóa kiểu:** Nội dung kịch bản (sự kiện, chính sách, codex, mẫu tít báo) đặt dưới dạng JSON trong `src/data/` và được validate qua Zod schema (`src/data/schemas.ts`) cả khi khởi động lẫn trong `data.test.ts`. Cấu hình thể chế dùng file `.ts` với `satisfies` để khóa chặt kiểu.
4. **Tập trung hằng số cân bằng:** Toàn bộ ngưỡng kích hoạt, hệ số Laffer, trọng số chỉ số, chi phí cơ bản được tập trung tại `src/data/balance.ts`, tuyệt đối không rải "số ma thuật" trong code engine.
5. **Tương thích Save xuyên suốt 5 Phase:** Mọi slice của `GameState` đều tồn tại ngay từ Phase 1 với giá trị mặc định hợp lý; trường `version` kết hợp `migrations.ts` (Phase 5) bảo đảm nâng cấp save an toàn.
6. **Store chỉ điều phối — Preview chạy thử không commit:** `useGameStore` chỉ gọi hàm engine và lưu state; UI chỉ đọc qua selectors. Tính năng **Preview Impact** (dự báo tác động khi rê chuột vào phương án) chạy engine thử trên một bản sao state (bỏ qua bước ngẫu nhiên phá hủy) mà không làm thay đổi state thật.
7. **Lớp nhận thức (`engine/perception.ts`):** UI không bao giờ đọc trực tiếp giá trị thật của các chỉ số dễ bị che giấu (Ổn định, Bất mãn vùng, Tham nhũng, Hài lòng phe phái). Mọi số liệu hiển thị đi qua `perceive(state)` để áp dụng Độ chính xác thông tin (`intelAccuracy`: nhiễu $\pm$, gắn dấu `~`) và **Bẫy Ảo giác Ổn định**.

---

## 4. Cấu trúc thư mục dự án

Ký hiệu `[P1]`–`[P5]` chỉ giai đoạn tạo file lần đầu:

```text
d:\QUỐC GIA MỚI\
├─ docs\                                  # 20 tài liệu thiết kế gốc (giữ nguyên)
├─ AGENTS.md.txt                          # Quy tắc dự án
├─ ARCHITECTURE.md                        # Tài liệu kiến trúc (file này)
├─ IMPLEMENTATION_PLAN.md                 # Kế hoạch triển khai 5 giai đoạn
├─ index.html                             [P1]
├─ package.json                           [P1]
├─ vite.config.ts                         [P1] # Cấu hình Vite + Vitest
├─ tsconfig.json                          [P1]
├─ tsconfig.app.json                      [P1]
├─ tsconfig.node.json                     [P1]
├─ tailwind.config.ts                     [P1]
├─ postcss.config.js                      [P1]
├─ components.json                        [P1] # Cấu hình shadcn/ui
├─ .gitignore                             [P1]
├─ scripts\
│  └─ simulate.ts                         [P5] # Mô phỏng hàng loạt ván để cân bằng số liệu
└─ src\
   ├─ main.tsx                            [P1]
   ├─ App.tsx                             [P1]
   ├─ index.css                           [P1] # Tailwind + CSS variables cho 3 theme
   ├─ types\
   │  ├─ game.ts                          [P1] # GameState gốc, Calendar, Resources, Outcome
   │  ├─ setup.ts                         [P1] # NationSetup, FlagConfig, enum thể chế
   │  ├─ stats.ts                         [P1] # CoreStats, Macro, Hidden, PopGroup, Territory, RegionState
   │  ├─ modifiers.ts                     [P1] # ModifierKey, Capability, Modifier, DerivedModifiers
   │  ├─ events.ts                        [P1] # StatPath, Condition, Effect, EventCard, CodexEntry
   │  ├─ economy.ts                       [P1] # TaxRates, FiscalReport, Economy, PolicyNode
   │  ├─ politics.ts                      [P1] # Party, ParliamentState, Bill, Judiciary, Bureaucracy, Media
   │  ├─ security.ts                      [P1] # MilitaryState, PoliceState, IntelState, WarState
   │  ├─ diplomacy.ts                     [P1] # NationRelation, OrgMembership, Sanction, DiplomacyState
   │  └─ newborn.ts                       [P1] # NewbornState (Montevideo, kế thừa, công nhận)
   ├─ data\
   │  ├─ institutions\
   │  │  ├─ stateStructures.ts            [P1] # 5 cấu trúc nhà nước
   │  │  ├─ regimes.ts                    [P1] # 9 hình thức chính thể
   │  │  ├─ electoralSystems.ts           [P1] # 6 hệ thống bầu cử + none
   │  │  ├─ constitutionalReview.ts       [P1] # 4 mô hình bảo hiến
   │  │  ├─ legalSystems.ts               [P1] # Thông luật & Dân luật
   │  │  └─ gameModes.ts                  [P1] # Chế độ Tiêu chuẩn & Quốc gia mới nổi
   │  ├─ scenarios.ts                     [P1 khung, P5 đầy đủ] # 3 kịch bản Newborn State
   │  ├─ regions.ts                       [P1] # 6 vùng lãnh thổ + vùng biển EEZ
   │  ├─ factions.ts                      [P1] # 6 nhóm lợi ích
   │  ├─ codex.json                       [P1 ≥25 mục, P4 ≥45 mục]
   │  ├─ balance.ts                       [P1, tinh chỉnh P5] # Toàn bộ hằng số cân bằng
   │  ├─ schemas.ts                       [P1] # Zod schemas cho dữ liệu JSON
   │  ├─ index.ts                         [P1] # Loader + validate dữ liệu
   │  ├─ data.test.ts                     [P1, mở rộng mỗi phase]
   │  ├─ ministries.ts                    [P2] # 5 Bộ ngành trọng yếu
   │  ├─ policies.json                    [P2] # Cây chính sách 30 ô (5 Bộ × 2 nhánh × 3 cấp)
   │  ├─ parties.ts                       [P3] # Hệ thống đảng phái theo hệ thống bầu cử
   │  ├─ headlines.json                   [P3] # Mẫu tít báo theo quyết định × tông truyền thông
   │  ├─ nations.ts                       [P4] # 6 quốc gia giả tưởng
   │  ├─ organizations.ts                 [P4] # Các tổ chức quốc tế (LHQ, IMF, WB, WTO, FIFA...)
   │  └─ events\
   │     ├─ conflictMemos.json            [P2] # ≥6 Tờ trình Xung đột (Song trùng vs Ngành dọc)
   │     ├─ dilemmas.json                 [P4] # ≥20 Thẻ sự kiện tiến thoái lưỡng nan
   │     ├─ crises.json                   [P4] # 5 Sự kiện Khủng hoảng lớn
   │     ├─ diplomacy.json                [P4] # Sự kiện đối ngoại
   │     └─ newborn.json                  [P5] # ≥8 Sự kiện đặc thù Quốc gia mới nổi
   ├─ engine\                                  # Mỗi module đi kèm file *.test.ts cạnh bên
   │  ├─ core\
   │  │  ├─ rng.ts                        [P1]
   │  │  ├─ math.ts                       [P1]
   │  │  └─ calendar.ts                   [P1]
   │  ├─ setup\
   │  │  ├─ createInitialState.ts         [P1]
   │  │  └─ validateSetup.ts              [P1]
   │  ├─ modifiers.ts                     [P1]
   │  ├─ turn\
   │  │  ├─ turnMachine.ts                [P1 tối giản → P2 đầy đủ 5 phase]
   │  │  └─ endTurn.ts                    [P1 tối giản → P2–P5 mở rộng theo pipeline]
   │  ├─ stats\
   │  │  ├─ coreStats.ts                  [P1]
   │  │  └─ drift.ts                      [P2]
   │  ├─ economy\
   │  │  ├─ budget.ts                     [P2]
   │  │  ├─ taxes.ts                      [P2]
   │  │  ├─ debt.ts                       [P2]
   │  │  ├─ inflation.ts                  [P2]
   │  │  └─ gdp.ts                        [P2]
   │  ├─ policies\
   │  │  ├─ policyTree.ts                 [P2]
   │  │  └─ implementation.ts             [P2]
   │  ├─ events\
   │  │  ├─ conditions.ts                 [P2]
   │  │  ├─ effects.ts                    [P2]
   │  │  ├─ deck.ts                       [P2]
   │  │  └─ crises.ts                     [P4]
   │  ├─ legislature\
   │  │  ├─ parliament.ts                 [P3]
   │  │  ├─ bills.ts                      [P3]
   │  │  ├─ court.ts                      [P3]
   │  │  ├─ coalition.ts                  [P3]
   │  │  ├─ constitution.ts               [P3]
   │  │  └─ elections\
   │  │     ├─ fptp.ts                    [P3]
   │  │     ├─ pr.ts                      [P3]
   │  │     ├─ twoRound.ts                [P3]
   │  │     ├─ rcv.ts                     [P3]
   │  │     ├─ mmp.ts                     [P3]
   │  │     ├─ electoralCollege.ts        [P3]
   │  │     └─ index.ts                   [P3]
   │  ├─ bureaucracy.ts                   [P3]
   │  ├─ factions.ts                      [P3]
   │  ├─ media.ts                         [P3]
   │  ├─ perception.ts                    [P3]
   │  ├─ regions.ts                       [P2 cơ bản, P4 ly khai]
   │  ├─ security\
   │  │  ├─ military.ts                   [P4]
   │  │  ├─ police.ts                     [P4]
   │  │  ├─ intelligence.ts               [P4]
   │  │  └─ war.ts                        [P4]
   │  ├─ diplomacy\
   │  │  ├─ relations.ts                  [P4]
   │  │  ├─ recognition.ts                [P4]
   │  │  ├─ organizations.ts              [P4]
   │  │  └─ sanctions.ts                  [P4]
   │  ├─ newborn\
   │  │  ├─ montevideo.ts                 [P5]
   │  │  ├─ succession.ts                 [P5]
   │  │  ├─ currency.ts                   [P5]
   │  │  ├─ citizenship.ts                [P5]
   │  │  └─ motherState.ts                [P5]
   │  ├─ victory.ts                       [P2 cơ bản → mở rộng P3–P5]
   │  └─ save\
   │     ├─ serialize.ts                  [P5]
   │     └─ migrations.ts                 [P5]
   ├─ store\
   │  ├─ useGameStore.ts                  [P1]
   │  ├─ selectors.ts                     [P1]
   │  └─ useUiStore.ts                    [P1]
   ├─ components\
   │  ├─ ui\                              [P1] # shadcn/ui primitives
   │  ├─ layout\
   │  │  ├─ DashboardLayout.tsx           [P1]
   │  │  ├─ TopBar.tsx                    [P1]
   │  │  └─ MobileTabBar.tsx              [P1]
   │  ├─ setup\
   │  │  ├─ SetupWizard.tsx               [P1]
   │  │  ├─ OptionCard.tsx                [P1]
   │  │  ├─ ModifierList.tsx              [P1]
   │  │  ├─ FlagPicker.tsx                [P1]
   │  │  └─ ConstitutionSummary.tsx       [P1]
   │  ├─ left\
   │  │  ├─ NationMap.tsx                 [P1]
   │  │  ├─ CoreStatsPanel.tsx            [P1]
   │  │  ├─ StatBar.tsx                   [P1]
   │  │  ├─ MacroPanel.tsx                [P1]
   │  │  └─ HistoryChart.tsx              [P2]
   │  ├─ desk\
   │  │  ├─ Desk.tsx                      [P1]
   │  │  ├─ DossierFrame.tsx              [P1]
   │  │  ├─ StampOverlay.tsx              [P1]
   │  │  ├─ BriefingReport.tsx            [P1]
   │  │  ├─ BudgetPanel.tsx               [P2]
   │  │  ├─ TaxPanel.tsx                  [P2]
   │  │  ├─ PolicyTree.tsx                [P2]
   │  │  ├─ ConflictMemo.tsx              [P2]
   │  │  ├─ AnnualReport.tsx              [P2]
   │  │  ├─ BillCard.tsx                  [P3]
   │  │  ├─ LobbyDialog.tsx               [P3]
   │  │  ├─ CourtRulingDialog.tsx         [P3]
   │  │  ├─ MediaSpinPanel.tsx            [P3]
   │  │  ├─ EventCard.tsx                 [P4]
   │  │  ├─ CrisisCard.tsx                [P4]
   │  │  ├─ SecurityPanel.tsx             [P4]
   │  │  ├─ DiplomacyPanel.tsx            [P4]
   │  │  ├─ NewbornPanel.tsx              [P5]
   │  │  └─ SuccessionDialog.tsx          [P5]
   │  ├─ right\
   │  │  ├─ InstitutionSummary.tsx        [P1]
   │  │  ├─ ParliamentChart.tsx           [P3]
   │  │  ├─ CourtPanel.tsx                [P3]
   │  │  ├─ FactionsPanel.tsx             [P3]
   │  │  └─ NewsTicker.tsx                [P3]
   │  ├─ codex\
   │  │  ├─ CodexText.tsx                 [P1]
   │  │  ├─ CodexTerm.tsx                 [P1]
   │  │  └─ CodexBrowser.tsx              [P4]
   │  └─ screens\
   │     ├─ TitleScreen.tsx               [P1]
   │     ├─ GameOverScreen.tsx            [P2]
   │     ├─ VictoryScreen.tsx             [P3]
   │     ├─ SaveLoadDialog.tsx            [P5]
   │     ├─ SettingsDialog.tsx            [P5]
   │     └─ TutorialOverlay.tsx           [P5]
   ├─ hooks\
   │  ├─ usePreviewImpact.ts              [P2]
   │  └─ useStampSound.ts                 [P5]
   ├─ lib\
   │  ├─ utils.ts                         [P1]
   │  ├─ format.ts                        [P1]
   │  └─ sound.ts                         [P1]
   └─ theme\
      └─ themes.ts                        [P1]
```

---

## 5. Thiết kế `GameState` (TypeScript)

Toàn bộ cấu trúc `GameState` và schema nội dung data-driven được khóa chặt bằng TypeScript:

```ts
// ===== Định danh =====
export type StatKey = 'population' | 'territory' | 'ruleOfLaw' | 'diplomacy' | 'treasury';
export type Quarter = 1 | 2 | 3 | 4;
export type TurnPhase = 'briefing' | 'cabinet' | 'legislature' | 'world' | 'resolution';
export type GameStatus = 'title' | 'setup' | 'playing' | 'gameOver' | 'victory';
export type StateStructureId = 'unitary' | 'devolved' | 'federal' | 'asymmetricFederal' | 'confederation';
export type RegimeId = 'presidential' | 'parliamentary' | 'constitutionalMonarchy' | 'semiPresidential'
  | 'absoluteMonarchy' | 'oneParty' | 'militaryJunta' | 'directorial' | 'theocracy';
export type ElectoralSystemId = 'fptp' | 'pr' | 'twoRound' | 'rcv' | 'mmp' | 'electoralCollege' | 'none';
export type ReviewModelId = 'independentCourt' | 'constitutionalCouncil' | 'parliamentarySovereignty' | 'dependentCourt';
export type LegalSystemId = 'commonLaw' | 'civilLaw';
export type GameModeId = 'standard' | 'newborn';
export type NewbornScenarioId = 'velvetDivorce' | 'ashesOfIndependence' | 'namelessIsland';
export type VictoryGoalId = 'greatReformer' | 'hegemon' | 'survival';
export type MinistryId = 'finance' | 'interior' | 'defense' | 'justice' | 'foreign';
export type FactionId = 'military' | 'bureaucracy' | 'oligarchs' | 'labor' | 'middleClass' | 'international';
export type PopGroupId = 'citizens' | 'foreigners' | 'stateless';
export type RecognitionLevel = 'unrecognized' | 'adHoc' | 'deFacto' | 'deJure';
export type MediaModelId = 'free' | 'stateCensorship' | 'oligarchic' | 'socialMediaWar';
export type SpinId = 'transparent' | 'framing' | 'distraction' | 'scapegoat' | 'botNetwork';
export type CreditRating = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'D';
export type GameOverReason = 'electionLost' | 'noConfidence' | 'coalitionCollapse' | 'impeachment' | 'coup'
  | 'palaceCoup' | 'partyPurge' | 'revolution' | 'default' | 'reannexation' | 'secessionCollapse';

export interface FlagConfig { layout: 'horizontal' | 'vertical' | 'canton' | 'diagonal'; colors: [string, string, string]; emblem: 'star' | 'sun' | 'lotus' | 'eagle' | 'none'; }
export interface NationSetup {
  name: string; capital: string; flag: FlagConfig;
  stateStructure: StateStructureId; regime: RegimeId; electoralSystem: ElectoralSystemId;
  constitutionalReview: ReviewModelId; legalSystem: LegalSystemId;
  gameMode: GameModeId; scenario: NewbornScenarioId | null; victoryGoal: VictoryGoalId; seed: number;
}

// ===== Modifier (tổng hợp từ setup + chính sách + hiệu ứng tạm thời; là selector, không lưu) =====
export type ModifierKey = 'lawPassSpeed' | 'regionalUnrestMult' | 'secessionRiskMult' | 'taxCollectionEff'
  | 'amendmentDifficulty' | 'fdiMult' | 'courtStrikeMult' | 'corruptionDrift' | 'pcIncomeMult' | 'coupRiskMult'
  | 'gridlockChance' | 'polarizationDrift' | 'stabilityDrift' | 'crisisReactionDelay' | 'adminCostMult' | 'approvalVolatility';
export type Capability = 'executiveOrder' | 'veto' | 'snapElection' | 'noConfidenceVote' | 'impeachment' | 'lawfare'
  | 'courtPacking' | 'stateOfEmergency' | 'printMoney' | 'gerrymandering' | 'succession' | 'cohabitation'
  | 'internalCouncil' | 'clericalCouncil' | 'termLimits';
export interface Modifier { key: ModifierKey; value: number; op: 'add' | 'mul'; source: string; }
export interface DerivedModifiers { values: Record<ModifierKey, number>; capabilities: Set<Capability>; }

// ===== Các slice =====
export interface Calendar { turn: number; year: number; quarter: Quarter; phase: TurnPhase; termNumber: number; turnsUntilElection: number | null; maxTurns: number; }
export interface Resources { politicalCapital: number; treasury: number /* tỷ */; intelAccuracy: number /* 0–100, ẩn */; }
export interface CoreStats { population: number; territory: number; ruleOfLaw: number; diplomacy: number; } // 0–100; 'treasury' hiển thị qua fiscalHealth dẫn xuất
export interface Macro { stability: number; approval: number; gdp: number /* tỷ/năm */; gdpGrowth: number /* %/năm */; gdpIndex: number /* 0–100 */;
  inflation: number; corruption: number; publicDebt: number /* tỷ */; creditRating: CreditRating; investmentSafety: number; polarization: number; nationalSpirit: number; }
export interface Hidden { undergroundPressure: number; trueUnrest: number; scandalHeat: number; chillingEffectTurns: number; }
export interface PopGroup { size: number /* nghìn người */; satisfaction: number; }
export interface Territory { land: number /* gồm lòng đất */; waters: number /* lãnh hải & EEZ */; airspace: number; }
export interface RegionState { id: string; name: string; hasIdentity: boolean; control: number; discontent: number;
  autonomy: 'none' | 'devolved' | 'autonomous'; taxShare: number; population: number; insurgency: number; }
export interface TaxRates { corporate: number; income: number; vat: number; property: number; } // 0–0.6
export interface FiscalReport { turn: number; revenue: Record<keyof TaxRates, number>; lafferLoss: number; corruptionLeak: number;
  spending: Record<MinistryId | 'payroll' | 'interest', number>; balance: number; borrowed: number; printed: number; }
export interface Economy { taxes: TaxRates; budget: Record<MinistryId, number /* % nhu cầu 0–150 */>; lastReport: FiscalReport | null;
  annualRevenueBaseline: number; centralBankIndependent: boolean; currency: 'national' | 'motherCurrency' | 'dollarized' | 'newCurrency';
  deficitStreak: number; highInflationStreak: number; imfProgram: { active: boolean; turnsLeft: number } | null; }
export interface EnactedPolicy { id: string; enactedTurn: number; strength: number /* 0–1 */; lagRemaining: number; active: boolean; }
export interface Policies { enacted: Record<string, EnactedPolicy>; locked: string[]; }
export interface Party { id: string; name: string; color: string; ideology: 'left' | 'centerLeft' | 'center' | 'centerRight' | 'right' | 'nationalist' | 'regional' | 'proMother';
  seats: number; voteShare: number; inGovernment: boolean; isPlayer: boolean; loyalty: number; }
export interface ParliamentState { totalSeats: number; parties: Party[]; coalition: string[]; majorityThreshold: number; lastElectionTurn: number | null;
  upperHouse: { seats: number; supportiveSeats: number } | null /* thượng viện các bang khi liên bang */; cohabitation: boolean; }
export type BillStage = 'drafting' | 'preReview' | 'parliament' | 'court' | 'implementing' | 'enacted' | 'struckDown' | 'failed' | 'withdrawn';
export interface Bill { id: string; policyId: string; stage: BillStage; projectedSupport: number; required: number; pcSpent: number;
  strength: number; concessions: number; sensitive: boolean; viaExecutiveOrder: boolean; amendedCount: number; introducedTurn: number; }
export interface BudgetPromise { id: string; target: MinistryId | string /* regionId */; amount: number; dueTurn: number; partyId: string; kept: boolean | null; }
export interface Legislature { parliament: ParliamentState; bills: Bill[]; promises: BudgetPromise[]; billsThisTurn: number; termLimit: number | null; termLimitRemoved: boolean; }
export interface CourtRuling { billId: string; turn: number; verdict: 'constitutional' | 'unconstitutional'; response: 'accept' | 'amend' | 'pressure' | null; }
export interface Judiciary { courtIndependence: number; judgesLoyal: number; judgesTotal: number; rulings: CourtRuling[]; emergencyActive: boolean; emergencyTurns: number; }
export interface Bureaucracy { efficiency: number; size: number; recruitment: 'meritocracy' | 'patronage'; redTape: number; payrollShare: number; eGov: boolean; }
export interface FactionState { approval: number; power: number; punishmentCooldown: number; }
export interface Headline { id: string; outlet: string; text: string; tone: 'praise' | 'neutral' | 'critical'; turn: number; }
export interface MediaState { model: MediaModelId; trust: number; censorship: number; lastSpin: SpinId | null; headlines: Headline[]; }
export interface MilitaryState { loyalty: number; combatPower: number; doctrine: 'civilianControl' | 'counterweightGuard' | 'divideRule' | 'economicPrivileges'; professional: boolean; coupRisk: number; }
export interface PoliceState { model: 'ruleOfLaw' | 'secretPolice'; strength: number; }
export interface IntelState { power: number; directorLoyalty: number; deepStateRisk: number; }
export interface WarState { enemy: string; front: number /* -100 thua…+100 thắng */; turns: number; rallyTurnsLeft: number; allyIntervened: boolean; }
export interface SecurityState { military: MilitaryState; police: PoliceState; intelligence: IntelState; war: WarState | null; }
export interface NationRelation { id: string; relation: number /* -100..100 */; tension: number; recognition: RecognitionLevel; tradeOpen: boolean; embassy: boolean; }
export interface OrgMembership { id: string; status: 'none' | 'applied' | 'member' | 'suspended' | 'vetoed'; }
export interface Sanction { id: string; from: string; type: 'targeted' | 'economic' | 'technology' | 'swiftCutoff'; turnsLeft: number | null; }
export interface DiplomacyState { nations: Record<string, NationRelation>; organizations: Record<string, OrgMembership>; sanctions: Sanction[];
  alliance: string | null; patron: string | null; hedging: boolean; recognitionLevel: RecognitionLevel; }
export interface NewbornState { scenario: NewbornScenarioId; motherStateId: string;
  montevideo: { population: number; territory: number; government: number; capacity: number }; effectiveControl: number;
  succession: { debtShareAccepted: number | null; assetsReceived: number; embassiesRecovered: number; borderTreatyHonored: boolean; treatiesRenegotiated: string[] };
  citizenship: 'undecided' | 'zeroOption' | 'screening'; hallsteinActive: boolean; motherHostility: number;
  softRecognitionOrgs: string[]; unBidAttempts: number; clientStateRisk: number; }
export type FlagValue = boolean | number | string;
export interface TimedEffect { id: string; source: string; effects: Effect[]; turnsLeft: number; }
export interface PendingEvent { eventId: string; drawnTurn: number; targetRegionId?: string; targetNationId?: string; stage?: number; }
export interface ResolvedEvent { eventId: string; optionId: string; turn: number; }
export interface ActiveCrisis { crisisId: string; startedTurn: number; stage: number; turnsActive: number; }
export interface EventsState { hand: PendingEvent[]; resolvedLog: ResolvedEvent[]; cooldowns: Record<string, number>; flags: Record<string, FlagValue>;
  timedEffects: TimedEffect[]; activeCrises: ActiveCrisis[]; }
export interface TurnSnapshot { turn: number; core: CoreStats; stability: number; approval: number; gdpGrowth: number; inflation: number; treasury: number; corruption: number; }
export interface LogEntry { turn: number; category: 'policy' | 'event' | 'election' | 'court' | 'economy' | 'security' | 'diplomacy' | 'media'; text: string; }
export interface Outcome { kind: 'gameOver' | 'victory'; reason: GameOverReason | VictoryGoalId; turn: number; summary: string; }

// ===== GameState gốc =====
export interface GameState {
  version: number; status: GameStatus; setup: NationSetup; calendar: Calendar; rngState: number;
  resources: Resources; core: CoreStats; macro: Macro; hidden: Hidden;
  population: Record<PopGroupId, PopGroup>; territory: Territory; regions: Record<string, RegionState>;
  economy: Economy; policies: Policies; legislature: Legislature; judiciary: Judiciary; bureaucracy: Bureaucracy;
  factions: Record<FactionId, FactionState>; media: MediaState; security: SecurityState; diplomacy: DiplomacyState;
  newborn: NewbornState | null; events: EventsState; history: TurnSnapshot[]; log: LogEntry[]; outcome: Outcome | null;
}
```

### Schema nội dung Data-Driven (`src/types/events.ts` & `src/types/economy.ts`)

```ts
export type StatPath = `core.${keyof CoreStats}` | `macro.${'stability'|'approval'|'gdpGrowth'|'inflation'|'corruption'|'investmentSafety'|'polarization'|'nationalSpirit'}`
  | 'resources.politicalCapital' | 'resources.intelAccuracy' | `hidden.${'undergroundPressure'|'scandalHeat'}` | `territory.${keyof Territory}`
  | 'judiciary.courtIndependence' | 'bureaucracy.efficiency' | 'media.trust' | `security.military.${'loyalty'|'combatPower'}`;
export type Condition =
  | { kind: 'stat'; path: StatPath; op: '<' | '<=' | '>' | '>='; value: number }
  | { kind: 'setup'; field: keyof NationSetup; in: string[] }
  | { kind: 'flag'; flag: string; equals: FlagValue }
  | { kind: 'policy'; policyId: string; enacted: boolean }
  | { kind: 'faction'; id: FactionId; field: 'approval' | 'power'; op: '<' | '>'; value: number }
  | { kind: 'recognition'; atLeast: RecognitionLevel } | { kind: 'minYear'; value: number }
  | { kind: 'budget'; ministry: MinistryId; op: '<' | '>'; value: number } | { kind: 'capability'; cap: Capability }
  | { kind: 'mediaModel'; in: MediaModelId[] } | { kind: 'region'; anyIdentityDiscontentAbove: number };
export type Effect =
  | { kind: 'stat'; path: StatPath; delta: number }
  | { kind: 'treasury'; pctAnnualRevenue: number }        // "Ngân sách -15%" = -15% doanh thu năm cơ sở
  | { kind: 'gdpGrowth'; delta: number } | { kind: 'debt'; pctGdp: number }
  | { kind: 'faction'; id: FactionId; approval?: number; power?: number }
  | { kind: 'popGroup'; id: PopGroupId; satisfaction?: number; sizePct?: number }
  | { kind: 'region'; target: string | 'event'; control?: number; discontent?: number; autonomy?: RegionState['autonomy'] }
  | { kind: 'relation'; nation: string | 'event' | 'allDemocracies'; delta: number; recognition?: RecognitionLevel }
  | { kind: 'flag'; flag: string; value: FlagValue; turns?: number }
  | { kind: 'timed'; turns: number; effects: Effect[] }
  | { kind: 'sanction'; from: string; type: Sanction['type']; turns: number | null }
  | { kind: 'startCrisis'; crisisId: string } | { kind: 'queueEvent'; eventId: string; delay: number }
  | { kind: 'gameOver'; reason: GameOverReason };
export interface EventOption { id: string; label: string; tag: 'lawful' | 'hardline' | 'pragmatic' | 'concession'; description: string;
  requires?: Condition[]; cost?: { politicalCapital?: number; pctAnnualRevenue?: number };
  effects: Effect[]; setupModifiers?: { when: Condition[]; effects: Effect[]; note: string }[];
  chance?: { p: number; scaledBy?: StatPath; success: Effect[]; failure: Effect[] }; stamp: 'ĐÃ PHÊ DUYỆT' | 'PHỦ QUYẾT' | 'VI HIẾN' | 'TỐI MẬT' | 'KHẨN'; }
export interface EventCard { id: string; deck: 'conflictMemo' | 'dilemma' | 'crisis' | 'diplomacy' | 'newborn'; title: string; dossierPrefix: string;
  body: string /* hỗ trợ cú pháp [[codexId|chữ hiển thị]] */; conditions: Condition[]; weight: number; cooldown: number; once: boolean;
  systemNotes?: { when: Condition[]; text: string }[]; options: EventOption[]; }
export interface PolicyNode { id: string; ministry: MinistryId; branch: 1 | 2; tier: 1 | 2 | 3; name: string; description: string;
  pcCost: number; budgetCost: number; upkeep: number; baseLag: number /* 2–4 lượt */; sensitive: boolean; constitutional: boolean /* cần sửa Hiến pháp */;
  requires: string[]; excludes: string[] /* khóa chéo */; minFunding: number /* % nhu cầu Bộ để mở tier */;
  effects: Effect[]; ongoing: Effect[]; factionReactions: Partial<Record<FactionId, number>>; newbornOnly?: boolean; }
export interface CodexEntry { id: string; term: string; short: string /* ≤ 2 dòng */; source: string; category: 'quocTe' | 'hienPhap' | 'chinhTri' | 'kinhTe' | 'hanhChinh'; }
```

### 5.2. Schema dự kiến & Điểm mở rộng tương lai (Phase 6 – Phase 8)

Để giữ nguyên tính tương thích ngược (backward compatibility) của Phase 1–5, toàn bộ 8 hệ thống mở rộng được thiết kế dưới dạng các slice **optional** gắn thêm vào `GameState` (kèm `version` tăng dần trong `src/engine/save/migrations.ts`) và quy chuẩn hóa thang đo nội bộ với engine hiện tại (`ruleOfLaw`, `corruption`, `redTape` thang `0–100`; `gdpGrowth`, `inflation` thang `%`; 4 loại thuế + Đường cong Laffer Phase 2 giữ nguyên làm trục thu ngân sách chính):

```ts
// ===== Phase 6: Kinh tế Vĩ mô, Công nghiệp, Nhân khẩu học & Tài nguyên/Khí hậu =====
export interface MacroPolicyLevers {
  interestRate: number;      // R: lãi suất cơ bản NHTW (0.01–0.25)
  exchangeRate: number;      // E: tỷ giá hối đoái so với USD (1.0 chuẩn; <1.0 phá giá)
  programSpending: {         // % GDP hoặc ánh xạ từ 5 Bộ (tách rõ để tránh tính trùng chi tiêu)
    rd: number;              // G_rd: R&D & đổi mới sáng tạo
    green: number;           // G_green: chuyển dịch năng lượng xanh
    natalBonus: number;      // Natal_Bonus: trợ cấp khuyến sinh
    eduShare: number;        // phần chi giáo dục trong Bộ Nội vụ & An sinh
    healthShare: number;     // phần chi y tế trong Bộ Nội vụ & An sinh
  };
}

// Mở rộng Macro (Phase 6): gdpPpp, unemployment (0.02–0.40), gini (20–80)
export interface IndustrialState {
  fdiStock: number;          // tỷ
  unicorns: number;          // số lượng kỳ lân (>= 0)
  coreTech: number;          // 0–100 (>= 75 kích hoạt Lá chắn Silicon)
  siliconShieldActive: boolean;
  techTransfer: 0 | 1;       // ép FDI chuyển giao công nghệ
  antitrust: number;         // 0–1 siết chống độc quyền
}

export type DemographicStage = 'youthBulge' | 'demographicDividend' | 'middleIncomeAging' | 'superAged';
export interface DemographicsState {
  young: number;             // triệu người (0–17)
  working: number;           // triệu người (18–64)
  elderly: number;           // triệu người (65+)
  tfr: number;               // tỷ suất sinh (0.8–5.0)
  eduQuality: number;        // 0–100 (quy chuẩn từ 0.1–1.0)
  retireAge: number;         // 60–68
  immigrationPolicy: number; // -1.0..+1.0 (đồng bộ netMigration sang state.population)
  stage: DemographicStage;
}

export type EnergyMixId = 'fossil' | 'renewable' | 'nuclear';
export interface ResourcesClimateState {
  resStock: number;          // 0–100 trữ lượng tài nguyên chiến lược
  resExploit: number;        // 0–1 tốc độ khai thác xuất khẩu
  energyMix: EnergyMixId;
  energyDemand: number;
  energySupply: number;
  energyImport: number;      // 0–1 tỷ lệ nhập khẩu
  greenRatio: number;        // 0–100 (% năng lượng sạch)
  climateRisk: number;       // 0–100 (CBAM nếu greenRatio < 30; thiên tai khi > 40)
  nuclearBuildTurnsLeft: number;
}

// ===== Phase 7: Nội các Có Cái tôi (Cabinet AI) & Di sản Hậu nhiệm kỳ =====
export type MinisterIdeology = 'MARKET' | 'WELFARE' | 'HAWK' | 'REFORM' | 'CRONY';
export interface Minister {
  id: string; ministry: MinistryId; name: string; title: string;
  competence: number;        // 1–10 -> Eff_M = 0.5 + comp/10 - 0.3*(corrupt/100)
  loyalty: number;           // 0–100
  ambition: number;          // 1–10
  corrupt: number;           // 0–100
  ideology: MinisterIdeology;
  partyId?: string;          // gắn đảng nhỏ trong liên minh Đại nghị
  tenureTurns: number; ultimatumCooldown: number;
}
export interface CabinetState {
  ministers: Record<MinistryId, Minister>;
  recentScapegoatPenaltyTurns: number;
}

export type ExitType = 'TERM_END' | 'LOST_ELECTION' | 'COUP_OR_REVOLT';
export type FutureOutcome = 'GOLDEN_AGE' | 'STAGNATION' | 'COLLAPSE';
export interface LegacyRecord {
  leaderName: string; yearsInPower: number; exitType: ExitType;
  foundationScore: number; futureOutcome: FutureOutcome;
  historianBias: number; finalLegacyScore: number;
  archetypeId: string; textbookExcerpt: string;
  endSnapshot: {
    gdpPppPerCapita: number; ruleOfLaw: number; debtToGdp: number;
    coreTech: number; eduQuality: number; dependencyRatio: number; corruption: number;
  };
}

// ===== Phase 8: Thế giới Đa cực, Chơi nối tiếp (Dynasty) & Chế độ Lưu vong =====
export type WorldOrderId = 'rulesBased' | 'coldWar' | 'anarchy';
export type AsymmetricScenarioId = 'debtCrisis' | 'rentierState' | 'bufferState' | 'sinkingArchipelago';
export interface GlobalOrderState {
  enabled: boolean; worldOrder: WorldOrderId; globalTension: number; // 0–100
  nextShiftInTurns: number;
}
export interface DynastyState {
  generation: number; totalYearsElapsed: number;
  previousLeaders: LegacyRecord[];
  inheritedBuffs: string[];  // vd: 'siliconShield', 'debtBurden', 'agingBomb'
}

// Mở rộng GameStatus thêm 'exile'
export type ExileRestorationPath = 'velvetRevolution' | 'counterCoup' | 'internationalMediation';
export interface ExileState {
  active: boolean; triggerReason: GameOverReason;
  exileFund: number;         // tỷ
  legitimacy: number;        // 0–100 (<= 0 -> Game Over)
  network: number;           // 0–100
  enemyInstability: number;  // 0–100
  allocations: { diplomacy: number; media: number; sabotage: number; rebel: number };
  turnsInExile: number;
}

// Điểm mở rộng trên GameState (optional để giữ tương thích Phase 1–5):
// macroLevers?: MacroPolicyLevers; industrial?: IndustrialState;
// demographics?: DemographicsState; resourcesClimate?: ResourcesClimateState;
// cabinet?: CabinetState; globalOrder?: GlobalOrderState;
// dynasty?: DynastyState; exile?: ExileState | null;
// asymmetricScenario?: AsymmetricScenarioId | null;
```

---

## 6. Định nghĩa chỉ số & công thức lõi

### 6.1. 5 Chỉ số Cốt lõi (Cột trái Dashboard)

| Chỉ số (`StatKey`) | Công thức tổng hợp | Ngưỡng & Hệ quả |
| :--- | :--- | :--- |
| **Lòng dân & Khế ước xã hội** (`population`) | Trung bình có trọng số độ hài lòng 3 nhóm dân cư (`citizens` trọng số $\times 1.5$, `foreigners` và `stateless` $\times 1.0$). | Nếu `citizens.satisfaction < 25`: **Vỡ Khế ước** (đình công, trốn/không đóng thuế, tụt thu trực tiếp). |
| **Toàn vẹn lãnh thổ & Kiểm soát** (`territory`) | $0.60 \times \text{land} + 0.25 \times \text{waters} + 0.15 \times \text{airspace}$. | `land < 60`: xuất hiện vùng vô chính phủ/phiến quân; `waters` yếu: xâm phạm EEZ giảm thu biển; mất `airspace`: cắt dòng `foreigners`. |
| **Tính hợp pháp & Pháp quyền** (`ruleOfLaw`) | Giá trị 0–100 chịu tác động của Bảo hiến, Bộ máy, Sắc lệnh, Khẩn cấp. | `> 75`: thu hút FDI mạnh, lãi suất nợ thấp, chính sách mạnh tay tốn PC hơn. `< 35`: ra sắc lệnh nhanh nhưng kích hoạt Tòa bác luật, luận tội, tham nhũng tăng tốc và cấm vận. |
| **Vị thế Quốc tế** (`diplomacy`) | Giá trị 0–100 gắn với bậc công nhận: `0–25` Unrecognized, `26–50` Ad hoc, `51–75` De facto, `76–100` De jure / Cường quốc khu vực. | Quyết định hạn mức vay nợ, tỷ lệ ký FTA/WTO; tụt mạnh khi vi phạm Pháp quyền hoặc đàn áp người tị nạn → kích hoạt Cấm vận. |
| **Ngân sách Quốc gia** (`treasury`) | Số dư tiền mặt (`tỷ`) + thanh **Sức khỏe tài khóa** (0–100) dẫn xuất từ tỷ lệ `balance / annualRevenueBaseline` và `publicDebt / gdp`. | Âm kéo dài buộc vay nợ công (tăng lãi suất theo `creditRating`) hoặc in tiền (nếu có quyền → lạm phát). |

### 6.2. Các công thức kinh tế & cơ chế ẩn

- **Tham nhũng (Thuế ngầm):**
  - Thất thoát ngân sách mỗi lượt: $\text{corruptionLeak} = \text{totalSpending} \times (\text{corruption} \times 0.005)$ (cứ 10% tham nhũng thất thoát 5% ngân sách).
  - Hiệu quả thực thi chính sách: $\text{effectiveStrength} = \text{strength} \times \frac{\text{efficiency}}{100} \times \left(1 - \frac{\text{corruption}}{100}\right)$.
- **Đường cong Laffer (áp dụng cho Thuế Doanh nghiệp & Thuế Tài sản):**
  - $\text{revenueFactor}(t) = t \cdot \max\bigl(0,\; 1 - 7.02 \cdot \max(0, t - 0.25)^2\bigr)$
  - Đỉnh thu thuế nằm tại $t \approx 0.40$ (40%). Tăng từ 15% lên 30% làm tăng thu thực tế, nhưng vượt ngưỡng 40% khiến tổng thu giảm do trốn thuế và **Chảy máu vốn (Capital Flight)**.
- **Nghịch lý Chống đảo chính (Coup-proofing Paradox):**
  - Khi áp dụng học thuyết `counterweightGuard` hoặc `divideRule`: $\text{coupRisk} \times 0.5$, nhưng $\text{combatPower} \times 0.6$ (giảm 40% sức chiến đấu thực tế) và chi phí Quốc phòng $\times 2$.
- **Bẫy Ảo giác Ổn định (Information Trap):**
  - Khi kết hợp Kiểm duyệt báo chí (`stateCensorship`) + Cảnh sát mật (`secretPolice`): chỉ số bất mãn hiển thị bị nén thấp giả tạo, trong khi `hidden.undergroundPressure` tăng mỗi lượt. Chạm `100` → **Cách mạng bùng nổ** (Game Over không báo trước).
- **Hiệu ứng Streisand:**
  - Nếu người chơi cố che giấu bê bối khi `media.trust < 40`, tốc độ lan truyền bê bối `scandalHeat` tăng $\times 3$.
- **Độ chính xác thông tin (`intelAccuracy`):**
  - Giảm khi kiểm duyệt báo chí, lạm dụng cảnh sát mật hoặc bộ máy `patronage` (bệnh thành tích báo cáo láo).
  - Giá trị hiển thị qua `perceive(state)`: $\text{displayed} = \text{true} \pm \text{noise}$ với biên độ tỷ lệ $(100 - \text{intelAccuracy}) \times 0.3$; khi `intelAccuracy < 70` giao diện gắn dấu `~` (ước lượng).
- **Ngân sách 5 Bộ ngành (3 ngưỡng theo `% nhu cầu`):**
  - `< 60%` (Cắt giảm): tiết kiệm tiền mặt nhưng kích hoạt suy thoái ngành (Quốc phòng → giảm `territory`; Tư pháp → giảm `ruleOfLaw` & tăng `corruption`; Ngoại giao → đứng/tụt `diplomacy`; Nội vụ & An sinh → lung lay Khế ước xã hội).
  - `60% – 100%` (Duy trì): giữ nguyên trạng.
  - `> 100%` (Đầu tư mạnh): tạo Buff tăng trưởng và mở khóa Tier cao trên Cây Chính sách, nhưng tăng thâm hụt.
  - Chi thường xuyên (`payrollShare`): phình to khi `patronage` hoặc tham nhũng cao (tối đa chiếm 80% ngân sách, bóp nghẹt chi cải cách).
- **Nhóm lợi ích (6 phe) & Đòn trừng phạt:** Kích hoạt khi `approval < 25` và `power > 60`:

| Nhóm lợi ích | Quan tâm chính | Đòn trừng phạt khi bất mãn |
| :--- | :--- | :--- |
| **Quân đội & Tình báo** | Ngân sách quốc phòng, đặc quyền | Đảo chính quân sự hoặc "Đảo chính êm ái" (Nhà nước ngầm) |
| **Bộ máy Quan liêu** | Biên chế, quyền lợi, không bị soi mói | "Cù nhầy" làm tắc chính sách, báo cáo láo, tâm lý "sợ sai" |
| **Tài phiệt & Doanh nghiệp** | Thuế doanh nghiệp thấp, luật lao động thoáng | Chảy máu vốn, đình công đầu tư, dùng báo chí tấn công |
| **Công đoàn & Lao động** | Phúc lợi xã hội, lương tối thiểu, VAT thấp | Tổng đình công (tê liệt GDP & giao thông), biểu tình |
| **Trung lưu & Công chúng** | Lạm phát thấp, ít thủ tục (Red tape), tự do | Bỏ phiếu lật đổ ở kỳ bầu cử tiếp theo |
| **Quốc tế / Siêu cường** | FTA, Pháp quyền, chọn phe ngoại giao | Cấm vận kinh tế/mục tiêu, cắt viện trợ, hạ tín nhiệm |

- **Vốn chính trị (PC):** Thu nhập mỗi lượt $= (2 + \text{approval} / 20) \times \text{pcIncomeMult}$, cộng thưởng khi thắng cử; trần tối đa `100`.

---

## 7. Ma trận cấu hình khởi tạo (Modifiers & Capabilities)

Mọi cấu hình từ `NationSetup` được tổng hợp thành `DerivedModifiers` (chỉ số nhân/cộng và tập `Capability` mở khóa chức năng):

| Trụ cột | Lựa chọn | Buff & Lợi thế | Debuff & Ràng buộc | Modifiers / Capabilities chính |
| :--- | :--- | :--- | :--- | :--- |
| **Cấu trúc nhà nước** | **Đơn nhất** | Ra luật nhanh +30%, dễ điều tiết ngân sách vùng | Nguy cơ ly khai cao ở vùng có bản sắc | `lawPassSpeed ×1.3`, `secessionRiskMult ×1.5` |
| | **Đơn nhất phi tập trung** | Giảm ly khai, vẫn giữ quyền thu hồi tự trị | Khó áp chuẩn đồng nhất | `secessionRiskMult ×0.8`, `regionalUnrestMult ×0.85` |
| | **Liên bang** | Giảm 50% bất ổn vùng miền; bang thử nghiệm chính sách | Khó thu thuế/sửa luật toàn quốc; có Thượng viện bang | `regionalUnrestMult ×0.5`, `taxCollectionEff ×0.9`, `amendmentDifficulty +` |
| | **Liên bang bất đối xứng** | Ổn định cao ở vùng đặc thù | Vùng khác dễ ganh tị đòi đặc quyền | `secessionRiskMult ×0.6`, `adminCostMult ×1.1` |
| | **Liên minh** *(Thử thách)* | Tự chủ thành viên tối đa | Rất khó ra luật, chi phí hành chính cao, nguy cơ rút khỏi liên minh | `lawPassSpeed ×0.6`, `adminCostMult ×1.35`, `secessionRiskMult ×1.4` |
| **Hình thức chính thể** | **Cộng hòa Tổng thống** | Miễn nhiễm bất tín nhiệm; sắc lệnh & phủ quyết | Dễ bế tắc Quốc hội (Gridlock); giới hạn 2 nhiệm kỳ; nguy cơ Luận tội | `executiveOrder`, `veto`, `impeachment`, `termLimits`, `gridlockChance +` |
| | **Cộng hòa Đại nghị / Quân chủ Lập hiến** | Dễ thông qua luật; không giới hạn nhiệm kỳ; bầu cử sớm | Tan liên minh / bất tín nhiệm → Game Over ngay | `snapElection`, `noConfidenceVote`, `lawPassSpeed ×1.2` |
| | **Bán tổng thống** | Linh hoạt hành pháp – lập pháp | Đối lập thắng QH → *Cohabitation* (chia quyền với Thủ tướng) | `executiveOrder`, `cohabitation`, `snapElection` |
| | **Quân chủ chuyên chế** | Toàn quyền quyết định, không lo bầu cử | Đảo chính cung đình, Cách mạng; quản lý Kế vị | `succession`, `lawPassSpeed ×1.5`, `coupRiskMult +` |
| | **Độc đảng / Quân sự** | Ít rào cản lập pháp | Quản lý phe nội bộ / Tướng lĩnh; thanh trừng & đảo chính | `internalCouncil`, `coupRiskMult ++` |
| | **Hội đồng (Tập thể)** | Ổn định cực cao, gần như không thể độc tài | Phản ứng khủng hoảng chậm 1 lượt | `stabilityDrift +`, `crisisReactionDelay +1` |
| | **Thần quyền** | Chính danh tôn giáo vững nếu hợp giáo lý | Hội đồng giáo sĩ phê chuẩn; trái giáo lý mất chính danh | `clericalCouncil`, `amendmentDifficulty ++` |
| **Hệ thống bầu cử** | **Đa số (FPTP)** | Dễ tạo 2 đảng, thắng đa số tuyệt đối | Phân cực xã hội; thắng ghế nhưng thua tổng phiếu → biểu tình | `gerrymandering`, `polarizationDrift +` |
| | **Tỷ lệ (PR)** | Ít phân cực, phản ánh đúng tỷ lệ phiếu | Đảng nhỏ làm giá (*Kingmaker*), treo chính phủ | Ngưỡng 5%, D'Hondt |
| | **Hai vòng / Xếp hạng (RCV) / Hỗn hợp (MMP)** | Hai vòng: đi đêm vòng 2; RCV: ôn hòa thắng; MMP: cân bằng | RCV khó đột phá cực đoan; Hai vòng dễ bị vây đánh | Cơ chế bầu cử tương ứng ở `elections/` |
| | **Cử tri đoàn** | Tập trung nguồn lực vào Bang chiến địa | Bỏ bê bang không chiến địa | Áp dụng cho Tổng thống/Bán tổng thống |
| | **Không bầu cử (`none`)** | Không tốn nguồn lực tranh cử | Áp lực Quốc tế & Dân chủ thấp | Dành cho chính thể chuyên chế |
| **Cơ chế Bảo hiến** | **Tòa độc lập (Hậu kiểm)** | Uy tín & FDI +40%, môi trường đầu tư an toàn | Sắc lệnh mạnh tay dễ bị tuyên vi hiến | `fdiMult ×1.4`, `courtStrikeMult ×1.3`, `courtPacking` |
| | **Hội đồng Bảo hiến (Tiền kiểm)** | Chặn sớm luật lỗi trước khi gây sốc xã hội | Nút cổ chai trước khi ra Quốc hội | `lawPassSpeed ×0.85` |
| | **Chủ quyền Nghị viện** | Tốc độ ra luật tối đa, không bị Tòa cản | Chuyên chế số đông → bất mãn nhóm thiểu số | `courtStrikeMult = 0`, `regionalUnrestMult ×1.2` |
| | **Tư pháp lệ thuộc** | Toàn quyền điều hành, dùng công cụ *Lawfare* | Tham nhũng tăng, tụt FDI, dễ bị cấm vận | `lawfare`, `corruptionDrift +`, `fdiMult ×0.75` |
| **Hệ thống pháp luật** | **Thông luật (Common Law)** | Linh hoạt, thích nghi nhanh kinh tế/công nghệ | Thẩm phán quyền lực lớn (dễ tuýt còi hơn) | `courtStrikeMult ×1.1`, `gdp` thích nghi tốt |
| | **Dân luật (Civil Law)** | Dễ kiểm soát qua luật thành văn | Luật lạc hậu hơn, độ trễ triển khai tăng nhẹ | `lawPassSpeed ×1.1`, `lag +` |

### Quy tắc tương thích (`validateSetup`) & Mặc định suy ra
- Chính thể chuyên chế (`absoluteMonarchy`, `oneParty`, `militaryJunta`, `theocracy`) $\Rightarrow$ bắt buộc `electoralSystem = 'none'` (Quốc hội đóng vai trò "con dấu cao su") và mặc định `constitutionalReview = 'dependentCourt'` (cho phép người chơi đổi nhưng hiện cảnh báo).
- `electoralCollege` chỉ hợp lệ với `presidential` hoặc `semiPresidential`.
- `confederation` không kết hợp được với `absoluteMonarchy`.
- `victoryGoal = 'survival'` chỉ khả dụng khi `gameMode = 'newborn'`.
- **Mặc định khởi tạo theo chính thể:** Nhóm dân chủ khởi đầu với `media.model = 'free'`, `military.doctrine = 'civilianControl'`, `police.model = 'ruleOfLaw'`, `bureaucracy.recruitment = 'meritocracy'`. Nhóm chuyên chế khởi đầu với `stateCensorship`, `counterweightGuard`, `secretPolice`, `patronage`.

---

## 8. Vòng lặp lượt (Turn State Machine)

Mỗi Quý vận hành qua 5 pha tuần tự; đồng thời 4 Quý trong năm tạo nhịp điệu chiến lược riêng:

```mermaid
stateDiagram-v2
    [*] --> briefing : "Bat dau Quy moi"
    briefing --> cabinet : "Da doc bao cao (Q1 mo khoa o chinh sach)"
    cabinet --> legislature : "Chot Ngan sach, Thue & To trinh Xung dot"
    legislature --> world : "Xong toi da 1-2 Du luat qua QH & Toa"
    world --> resolution : "Xu ly Su kien & Dong khung Truyen thong"
    resolution --> endTurn : "Bam Ket thuc Quy"
    endTurn --> briefing : "Tang lich (Q4 quyet toan, bau cu, dao chinh)"
    endTurn --> gameOver : "Kich hoat dieu kien Thua"
    endTurn --> victory : "Dat dieu kien Thang"
```

- **Quý 1 (Khởi động):** Nhận báo cáo thường niên, mở khóa các ô mới trên Cây Chính sách.
- **Quý 2 & Quý 3 (Vận hành):** Tập trung thông qua dự luật, xử lý Tờ trình Xung đột và Khủng hoảng.
- **Quý 4 (Kỳ họp Cuối năm — Milestone):** Quyết toán Ngân sách thực tế (áp dụng Laffer & trừ thất thoát tham nhũng), trả lãi nợ công, cập nhật `creditRating`, xét thăng hạng công nhận quốc tế, kiểm tra rủi ro Đảo chính và tổ chức Bầu cử (nếu đến chu kỳ 4 năm).

---

## 9. Pipeline `endTurn` (15 bước thuần túy)

Hàm `endTurn(state)` thực thi cố định theo đúng thứ tự sau để tránh sai lệch nhân quả:

1. **Timed Effects:** Áp dụng và giảm `turnsLeft` các hiệu ứng hẹn giờ; giải phóng flag hết hạn.
2. **Bureaucracy (Hành chính):** Giảm `lagRemaining` của chính sách đang triển khai; kích hoạt chính sách hoàn tất với hiệu lực $\text{strength} \times \frac{\text{efficiency}}{100} \times (1 - \frac{\text{corruption}}{100})$; áp dụng hiệu ứng sợ sai (`chillingEffectTurns`) và chi phí `redTape`.
3. **Economy (Kinh tế):** Tính thu thuế (nhân `taxCollectionEff` và Đường cong Laffer cho thuế DN/tài sản), trừ chi 5 Bộ + `payroll` + chi Quốc phòng (nhân 2 nếu dùng cận vệ/chia rẽ tướng lĩnh) + lãi nợ công + thất thoát tham nhũng; nếu thâm hụt → vay nợ công (lãi suất theo `ruleOfLaw`, `diplomacy`, nợ/GDP, `creditRating`) hoặc in tiền (chỉ khi có `printMoney` & NHTW không độc lập → tăng `inflation`); cập nhật `gdpGrowth` từ FDI, `investmentSafety`, thuế, chiến tranh và cấm vận.
4. **Tác động ngân sách Bộ:** Áp dụng thưởng/phạt theo ngưỡng `< 60%`, `60–100%`, `> 100%` của từng Bộ lên `territory`, `ruleOfLaw`, `diplomacy`, `population`.
5. **Factions (Nhóm lợi ích):** Cập nhật `approval` & `power` của 6 phe; kiểm tra ngưỡng trừng phạt (`approval < 25` & `power > 60`).
6. **Population & Regions (Dân cư & Vùng miền):** Cập nhật hài lòng 3 nhóm dân cư, bất mãn vùng miền theo thuế/cấu trúc/tự trị (`regionalUnrestMult`, `secessionRiskMult`).
7. **Media (Truyền thông):** Áp dụng `lastSpin`, cập nhật `media.trust`, `polarization`, sinh tít báo mới theo các quyết định trong Quý.
8. **Security (An ninh):** Tính `undergroundPressure` (Bẫy Ảo giác Ổn định), cập nhật `coupRisk` (áp dụng Nghịch lý Coup-proofing), xử lý diễn biến Chiến tranh biên giới (`war.front`, `rallyTurnsLeft`).
9. **Diplomacy (Ngoại giao):** Cập nhật quan hệ song phương, kiểm tra kích hoạt Cấm vận khi `ruleOfLaw < 35` hoặc cờ đàn áp, xử lý đơn gia nhập tổ chức quốc tế.
10. **Newborn State (nếu `gameMode === 'newborn'`):** Tính lại 4 trụ cột Montevideo, `effectiveControl`, mức độ thù địch của Quốc gia cũ, tiến trình công nhận.
11. **Tổng hợp chỉ số lõi & PC:** Tính lại `core` (`population`, `territory`, `ruleOfLaw`, `diplomacy`), `stability`, `approval`, và thu nhập `politicalCapital` cho lượt mới.
12. **Mốc Quý 4:** Nếu `quarter === 4`, chạy quyết toán năm, cập nhật `creditRating`, xét thăng hạng công nhận, kiểm tra bầu cử định kỳ.
13. **Kích hoạt Khủng hoảng:** Kiểm tra điều kiện kích hoạt 5 Khủng hoảng lớn và xếp thẻ vào `events.hand` cho `briefing` lượt sau.
14. **Kiểm tra Thắng / Thua:** Gọi `checkOutcome(state)` để chuyển sang `victory` hoặc `gameOver` nếu đạt ngưỡng.
15. **Snapshot & Lịch:** Ghi `TurnSnapshot` vào `history`, tăng `turn`, cập nhật `year`/`quarter`, đặt `phase = 'briefing'`.

> **Mở rộng Pipeline `endTurn` cho Phase 6–8:**
> - *Phase 6:* Chèn **Vĩ mô mở rộng (PPP, Phillips/Okun, Gini)**, **Công nghiệp (FDI, Kỳ lân, Công nghệ lõi)**, **Nhân khẩu học (TFR, chuyển dịch 3 nhóm tuổi, di cư ròng)** và **Tài nguyên – Năng lượng – Khí hậu (Bệnh Hà Lan, thiếu điện, CBAM, thiên tai)** vào các bước 3–6, sau khi `Cabinet` (nếu bật ở Phase 7) cung cấp hệ số hiệu suất `Eff_M`.
> - *Phase 7:* Chèn bước **Cabinet AI** (tính `Eff_M`, cập nhật `Loyalty_i`, kiểm tra rò rỉ/từ chức/đảo chính nội các) trước bước Economy; kích hoạt **Legacy Fast-Forward 30 năm** khi `checkOutcome` kết thúc nhiệm kỳ hoặc bị lật đổ.
> - *Phase 8:* Áp dụng hệ số **Global Order (`World_Order`)** vào Ngoại giao/FDI/Quân sự; khi `state.status === 'exile'`, `endTurn` rẽ nhánh sang `endExileTurn(state)` để cập nhật `Exile_Fund`, `Legitimacy`, `Network`, `Enemy_Instab` và kiểm tra 3 điều kiện Phục quốc.

---

## 10. Tương tác chéo giữa các hệ thống

```mermaid
flowchart LR
    Setup["Khoi tao Hien phap (Cau truc, Chinh the, Bau cu, Bao hien)"] --> Mod["Modifiers & Capabilities"]
    Mod --> Parl["Bau cu & Quoc hoi (Ghe, Lien minh, Kingmaker)"]
    Parl --> Bill["Du luat qua Quoc hoi (Van dong PC / Nhuong bo / Doi chac)"]
    Bill --> Court["Bao hien (Tien kiem / Hau kiem / Le thuoc)"]
    Court --> Bureau["Bo may Hanh chinh (Lag 2-4, Tham nhung, Cu nhay)"]
    Bureau --> Policy["Chinh sach co hieu luc"]
    Policy --> Factions["6 Nhom loi ich phan ung"]
    Factions --> Media["Truyen thong dong khung & Tin tuc"]
    Media --> Pop["Long dan, Approval & On dinh"]
    Pop --> Sec["An ninh & Quan doi (Dao chinh, Cach mang, Dan ap)"]
    Pop --> Dip["Ngoai giao (Cam van, Cong nhan, FDI)"]
    Sec --> Econ["Kinh te & Ngan sach"]
    Dip --> Econ
    Econ --> PC["Von chinh tri cho luot sau"]
    PC --> Bill
```

### Ma trận tương tác chéo tiêu biểu (20 liên kết từ tài liệu thiết kế)

1. **Tòa án độc lập $\rightarrow$ Kinh tế:** Tăng `investmentSafety` và `fdiMult +40%`, nhưng sắc lệnh mạnh tay dễ bị tuyên vi hiến.
2. **Tư pháp lệ thuộc $\rightarrow$ Quyền lực & Ngoại giao:** Mở khóa `lawfare` triệt hạ đối thủ, nhưng `corruption` tăng và dễ bị siêu cường áp đặt Cấm vận.
3. **Đại nghị + Sụp đổ tài chính $\rightarrow$ Tan liên minh:** `approval` tụt mạnh khiến đảng nhỏ rút khỏi liên minh $\rightarrow$ Game Over ngay lập tức.
4. **Tổng thống + Tòa độc lập + Rò rỉ hồ sơ $\rightarrow$ Luận tội:** Quốc hội đối lập phối hợp Tòa án kích hoạt tiến trình `impeachment`.
5. **Đại nghị + Rò rỉ hồ sơ $\rightarrow$ Bất tín nhiệm:** Phe đối lập kích hoạt bỏ phiếu bất tín nhiệm ngay trong lượt.
6. **Liên bang + Đại dịch X $\rightarrow$ Kháng lệnh:** Các bang có quyền từ chối lệnh phong tỏa trung ương, làm tốc độ lây lan tăng +30%.
7. **Kiểm duyệt mạnh + Đại dịch X $\rightarrow$ Bẫy Mù thông tin:** Quan chức báo cáo láo làm phát hiện dịch chậm 1 lượt.
8. **Tham nhũng > 40% + Gói cứu trợ $\rightarrow$ Thất thoát:** 1/3 gói cứu trợ bị quan chức ăn chặn.
9. **Ngân hàng Trung ương độc lập $\perp$ In tiền:** Bật NHTW độc lập sẽ khóa chéo hoàn toàn quyền tự ý in tiền cứu thâm hụt.
10. **Tư pháp Công cụ $\perp$ Trung tâm Tài chính Quốc tế:** Không thể mở khóa Trung tâm Tài chính Quốc tế nếu đang dùng Tư pháp Công cụ.
11. **Cận vệ đối trọng + Chiến tranh biên giới $\rightarrow$ Thua trận đầu:** Nghịch lý Coup-proofing trừ 40% sức chiến đấu thực tế khi giao tranh thật.
12. **Chiến tranh biên giới $\rightarrow$ "Tụ tập dưới lá cờ":** Ngay khi nổ ra chiến tranh, Ổn định và Approval tự động tăng +20% trong 2 lượt đầu.
13. **Quân đội chuyên nghiệp $\rightarrow$ Ràng buộc nội trị:** Không bao giờ đảo chính, nhưng từ chối lệnh điều quân đàn áp biểu tình trong nước.
14. **Cảnh sát mật $\rightarrow$ Ly khai & Áp suất ngầm:** Bắt sớm thủ lĩnh ly khai trước khi nổ biểu tình, nhưng làm tăng `undergroundPressure`.
15. **Truyền thông tài phiệt + Tăng thuế DN $\rightarrow$ Phản công:** Tập đoàn truyền thông tự động chạy chiến dịch bôi nhọ chính phủ.
16. **Chống tham nhũng cực đoan $\rightarrow$ Tâm lý "Sợ sai":** Quan chức đùn đẩy không dám ký duyệt, đóng băng tiến độ dự án trong 3 lượt.
17. **Bầu cử FPTP (Thắng ghế, thua tổng phiếu) $\rightarrow$ Bất mãn:** Hợp pháp nhưng thiếu chính danh, kích hoạt biểu tình diện rộng.
18. **Bầu cử Tỷ lệ (PR) $\rightarrow$ Kingmaker:** Đảng nhỏ 7–10% đòi giữ ghế Bộ Tài chính hoặc Ngoại giao mới chịu vào liên minh.
19. **Bán tổng thống + Đối lập thắng Quốc hội $\rightarrow$ Cohabitation:** Tổng thống buộc phải chia quyền kinh tế/nội vụ cho Thủ tướng đối lập.
20. **Đơn nhất + Thuế nặng lên vùng bản sắc $\rightarrow$ Ly khai:** Bất mãn vùng > 75% kích hoạt Khủng hoảng Phong trào Ly khai Vùng miền.

### Chuỗi tương tác mẫu: Vòng đời Dự luật "Tăng thuế tài sản"

```mermaid
sequenceDiagram
    participant Desk as Ban lam viec (Nguoi choi)
    participant Parl as Quoc hoi
    participant Court as Toa an Hien phap
    participant Bureau as Bo may Hanh chinh
    participant Factions as Nhom loi ich & Truyen thong
    participant Pop as Long dan

    Desk->>Parl: Trinh du luat "Tang thue tai san" (nhay cam)
    Note over Parl: Du kien 42% / 51% ghe
    Desk->>Parl: Chi Von chinh tri + Nhuong bo (-25% hieu luc) -> 54%
    Parl->>Court: Thong qua, chuyen xet duyet Vi hien
    Court-->>Desk: Tuyen VI HIEN (do Toa doc lap)
    Desk->>Court: Chon "Sua luat cho mem lai" (-30% hieu luc, tre 1 luot)
    Court->>Bureau: Chuyen thuc thi (lag 2 luot)
    Bureau->>Factions: Hieu luc giam do Tham nhung & Cu nhay
    Factions->>Pop: Tai phiet tan cong qua bao chi; Cong doan hai long
```

---

## 11. Quản lý State & Lưu game

- **`useGameStore` (`src/store/useGameStore.ts`):** Dùng Zustand + `immer` + `persist` (key `quoc-gia-moi:autosave`, `version: 1`, `partialize` chỉ lưu `GameState` thuần, loại bỏ trạng thái UI tạm).
  - *Actions chính:* `startNewGame(setup)`, `setBudget(ministry, pct)`, `setTax(key, rate)`, `proposePolicy(policyId)`, `lobbyBill(billId, method)`, `respondToRuling(billId, response)`, `resolveEvent(pendingIdx, optionId)`, `chooseSpin(spinId)`, `advancePhase()`, `endTurn()`, `saveToSlot(slot)`, `loadSlot(slot)`, `exportSave()`, `importSave(json)`.
- **`useUiStore` (`src/store/useUiStore.ts`):** Không persist; quản lý tab đang mở ở Desk (`urgent | memos | bills`), `hoveredOption` (cho Preview Impact), `activeStamp` (animation con dấu), `mobileTab` (`map | desk | institutions`).
- **Hệ thống Save/Load (Phase 5):** 3 slot lưu thủ công + 1 autosave trong `localStorage`, xuất/nhập file `.json` có kiểm tra qua Zod và hàm `migrateSave(raw)` trong `src/engine/save/migrations.ts`.

---

## 12. Design System UX/UI

Theo `docs/Phong cách Thể hiện (UXUI).txt`:

- **Bố cục Desktop 3 cột (25% / 50% / 25%):**
  - *Cột trái (Tình hình Quốc gia):* Bản đồ SVG tương tác gồm 6 vùng + vùng biển EEZ (tự đổi màu Xanh lá $\rightarrow$ Vàng $\rightarrow$ Đỏ rực theo mức Kiểm soát/Bất mãn); 5 thanh Chỉ số Cốt lõi có mũi tên xu hướng ($\uparrow$ xanh / $\downarrow$ đỏ) và con số dự báo *Preview Impact* khi rê chuột vào lựa chọn.
  - *Cột giữa (Bàn làm việc / Hồ sơ cần ký):* Thiết kế tập hồ sơ mật (Manila folder) có quốc huy, số hiệu văn bản (ví dụ `Số: 012/Q2-N3/TTr`), ngày tháng theo Quý/Năm. Tách rõ 3 tab: **Hồ sơ Khẩn** (Khủng hoảng & Sự kiện), **Tờ trình Nội các** (Ngân sách, Thuế, Xung đột Song trùng/Ngành dọc, Cây chính sách), **Dự luật** (Tam quyền & Truyền thông).
  - *Cột phải (Thể chế & Dư luận):* Biểu đồ Quốc hội hình bán nguyệt (*Hemicycle* SVG) làm sáng các chấm ghế ủng hộ khi vận động hành lang; trạng thái Tòa án; 6 Nhóm lợi ích; và Bản tin Báo chí (*News Ticker*) — khi bật kiểm duyệt toàn diện, toàn bộ tít báo chỉ hiện tin ca ngợi một màu.
- **Responsive Mobile:** Chuyển sang thanh **Bottom Tab Bar** 3 nút: *Bản đồ & Chỉ số* | *Hồ sơ cần ký* | *Quốc hội & Báo chí*.
- **3 Theme biến thiên theo chế độ (CSS Variables):**
  - `ruleOfLaw` (Pháp quyền $\ge 60$): nền sáng giấy hồ sơ, xanh navy trang nghiêm.
  - `neutral`: tông xám đá trung tính.
  - `martial` (Thiết quân luật / Tình trạng khẩn cấp / Pháp quyền $< 35$ / Chuyên chế): nền tối (dark mode), đỏ thẫm, viền sắc cạnh.
- **Hiệu ứng "Quyền lực" (Game Feel):**
  - *Con dấu phê duyệt (`StampOverlay`):* Animation scale + xoay góc đóng mạnh xuống tờ hồ sơ (`ĐÃ PHÊ DUYỆT`, `PHỦ QUYẾT`, `VI HIẾN`, `TỐI MẬT`, `KHẨN`) kèm âm thanh "cộp" từ Web Audio API.
  - *Bách khoa Pháp lý (`CodexText`):* Cú pháp `[[codexId|chữ hiển thị]]` render thành từ khóa gạch chân nét đứt; rê chuột hiện HoverCard giải thích $\le 2$ dòng kèm nguồn học thuyết.
  - *Cảnh báo Bẫy Mù thông tin:* Khi `intelAccuracy < 70`, các chỉ số bị nhiễu hiện dấu `~` và rung nhẹ để nhắc người chơi số liệu đang thiếu chính xác.

---

## 13. Dữ liệu nội dung tối thiểu

- **6 Vùng lãnh thổ + Biển:** *Vùng Thủ đô*, *Đồng bằng Phương Nam*, *Duyên hải Đông Hải* (cảng biển, kinh tế biển), *Cao nguyên Tây Lĩnh* (vùng bản sắc dân tộc thiểu số), *Miền núi Bắc Sơn* (vùng bản sắc), *Thung lũng Kim Khê* (tài nguyên khoáng sản), và *Vùng biển & EEZ*.
- **5 Bộ ngành & Cây Chính sách 30 ô** (5 Bộ $\times$ 2 nhánh tư tưởng đối lập $\times$ 3 cấp, bám sát `Hệ thống phân bổ Ngân sách & Cây Chính sách.txt`):
  - *Tài chính & Kinh tế:* Nhánh 1 (Thị trường tự do & Hút vốn: Đặc khu $\rightarrow$ NHTW độc lập $\rightarrow$ Trung tâm Tài chính Quốc tế) vs. Nhánh 2 (Tự chủ & Kinh tế nhà nước: Bảo hộ nội địa $\rightarrow$ Quốc hữu hóa ngành lõi $\rightarrow$ Kinh tế xám/Đô la hóa).
  - *Nội vụ & An sinh:* Nhánh 1 (Phúc lợi & Mở rộng: Quốc tịch Mở rộng $\rightarrow$ Y tế/Giáo dục miễn phí $\rightarrow$ E-Gov toàn diện) vs. Nhánh 2 (Kiểm soát & Bản địa: Quốc tịch Sàng lọc $\rightarrow$ Quản lý Báo chí & MXH $\rightarrow$ An sinh có điều kiện).
  - *Quốc phòng & An ninh:* Nhánh 1 (Hiện đại hóa & Dân sự: Tuần duyên/Hải quân $\rightarrow$ Phòng không/Không phận $\rightarrow$ Quân đội Chuyên nghiệp) vs. Nhánh 2 (An ninh nội địa: Cận vệ đối trọng $\rightarrow$ Cảnh sát mật & Phản gián $\rightarrow$ Thiết quân luật Thường trực).
  - *Tư pháp & Bảo hiến:* Nhánh 1 (Pháp quyền độc lập: Minh bạch tài sản $\rightarrow$ Tòa Hiến pháp độc lập $\rightarrow$ Bảo vệ người tố cáo) vs. Nhánh 2 (Tư pháp công cụ: Bổ nhiệm thẩm phán $\rightarrow$ An ninh Quốc gia mở rộng $\rightarrow$ Bỏ giới hạn nhiệm kỳ).
  - *Ngoại giao & Hội nhập:* Nhánh 1 (Đa phương: Tổ chức phi chính trị FIFA/IOC/.xx $\rightarrow$ Kế thừa nợ & FTA $\rightarrow$ Liên minh quân sự) vs. Nhánh 2 (Thực dụng: Ngoại giao Séc $\rightarrow$ Cân bằng nước lớn Hedging $\rightarrow$ Siêu cường bảo trợ).
- **6 Quốc gia giả tưởng:** *Liên bang Atlantica* (siêu cường dân chủ), *Cộng hòa Nhân dân Borea* (siêu cường chuyên chế), *Vương quốc Calderra* (láng giềng dễ đảo chính), *Cộng hòa Meridia* (đối thủ tranh chấp biển), *Liên minh Đảo quốc Thái Bình* (khối nước nhỏ cho Ngoại giao Séc), *Cộng hòa Liên hiệp Austrava* (Quốc gia cũ trong chế độ Newborn State).
- **Tổ chức quốc tế:** LHQ (Hội đồng Bảo an, quyền Veto), IMF, Ngân hàng Thế giới (WB), WTO, ICAO, FIFA, IOC, UPU, ICANN (tên miền `.xx`), ICSID, và *Hiệp ước Phòng thủ Bắc Hải* (liên minh quân sự).
- **Bộ thẻ kịch bản:** $\ge 6$ Tờ trình Xung đột; $\ge 20$ Thẻ tiến thoái lưỡng nan (gồm 7 thẻ kinh điển từ `Giải quyết Thẻ Sự kiện.txt` + 13 thẻ mới); 5 Khủng hoảng lớn; $\ge 8$ Sự kiện Newborn State; $\ge 45$ mục Codex.

---

## 14. Điều kiện Thắng & Thua

| Kết cục | Mã (`Outcome`) | Điều kiện kích hoạt |
| :--- | :--- | :--- |
| **Thắng — Nhà cải cách vĩ đại** | `greatReformer` | Hoàn thành hết 32 lượt với `macro.gdpIndex > 80`, `macro.stability > 80` và `core.ruleOfLaw > 80`. |
| **Thắng — Bá chủ quyền lực** | `hegemon` | Sửa thành công Hiến pháp bỏ giới hạn nhiệm kỳ, không còn đảng đối lập $> 20\%$ ghế, và kiểm soát/hài lòng mọi phe phái đạt ngưỡng an toàn. |
| **Thắng — Sinh tồn (Newborn)** | `survival` | Đạt công nhận `deJure` và gia nhập thành công Liên Hợp Quốc. |
| **Thua — Thất cử** | `electionLost` | Thua trong kỳ bầu cử định kỳ hoặc bầu cử sớm. |
| **Thua — Bất tín nhiệm / Tan liên minh** | `noConfidence` / `coalitionCollapse` | Đảng nhỏ rút khỏi liên minh hoặc bị bỏ phiếu bất tín nhiệm (Đại nghị / Quân chủ lập hiến). |
| **Thua — Luận tội** | `impeachment` | Bị Quốc hội và Tòa án độc lập kết tội khi `scandalHeat` vượt ngưỡng hoặc vi phạm Hiến pháp (Tổng thống). |
| **Thua — Đảo chính / Cung đình / Thanh trừng** | `coup` / `palaceCoup` / `partyPurge` | `military.loyalty < 15` hoặc `intelligence.directorLoyalty < 15`; hoặc mất kiểm soát hoàng tộc/hội đồng nội bộ. |
| **Thua — Cách mạng lật đổ** | `revolution` | `macro.stability <= 0` hoặc `hidden.undergroundPressure >= 100` (nổ Bẫy Ảo giác Ổn định). |
| **Thua — Vỡ nợ quốc gia** | `default` | Ngân sách âm kéo dài (`deficitStreak >= 2`), hạng tín nhiệm `D` và không còn tổ chức quốc tế nào cho vay. |
| **Thua — Bị tái chiếm / Tan rã** | `reannexation` / `secessionCollapse` | Trong chế độ Newborn (đặc biệt kịch bản 3): `territory.land` tụt quá thấp khi không có Siêu cường bảo trợ. |

---

## 15. Chiến lược kiểm thử

- **Unit Test bằng Vitest (`src/**/*.test.ts`):**
  - Kinh tế: Đường cong Laffer (đạt đỉnh tại $t \approx 0.40$, giảm sau 40%), thất thoát tham nhũng, ngưỡng ngân sách 60%/100%, lãi suất & lạm phát.
  - Bầu cử & Tam quyền: D'Hondt + ngưỡng 5% (PR), hiệu ứng Duverger (FPTP), bầu cử 2 vòng, chuyển phiếu RCV, bù ghế MMP, tính phiếu Quốc hội + vận động hành lang, xác suất Tòa tuyên vi hiến, sửa Hiến pháp.
  - Cơ chế ẩn & Đối ngoại: Nghịch lý Coup-proofing, Bẫy Ảo giác Ổn định (`undergroundPressure`), Hiệu ứng Streisand, bậc công nhận Montevideo, kế thừa nợ, rút thẻ có seed, điều kiện/hiệu ứng sự kiện, `migrations.ts` của save.
  - Toàn vẹn dữ liệu (`data.test.ts`): Validate 100% file JSON qua Zod và kiểm tra mọi `[[codexId|...]]` đều tồn tại trong `codex.json`.
- **Kiểm tra mỗi Phase:** `npm run build` (`tsc -b && vite build`) đạt 0 lỗi, `npm run test` pass 100%, mở `npm run dev` trên trình duyệt kiểm tra layout Desktop + Mobile và đảm bảo Console không có lỗi.
