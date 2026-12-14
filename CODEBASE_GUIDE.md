# HƯỚNG DẪN ĐỌC HIỂU & CHỈNH SỬA MÃ NGUỒN (`CODEBASE_GUIDE.md`)

Tài liệu này giúp bạn tra cứu nhanh cấu trúc toàn bộ thư mục `src/` và `scripts/` của dự án **Quốc Gia Mới**, biết chính xác cần mở file nào để chỉnh sửa nội dung, cân bằng game, công thức tính toán hoặc giao diện — kèm các ràng buộc cần lưu ý để không làm hỏng game.

## Phụ lục — Tệp bổ sung theo các bản cập nhật v2.4–v3.0

Danh sách dưới đây ghi lại các tệp dữ liệu, engine, kiểu dữ liệu và giao diện được thêm hoặc mở rộng cho từng bản. Tệp kiểm thử đi kèm cũng được liệt kê để dễ tìm bằng chứng kiểm chứng. Những tệp cấu hình và kiểm thử sinh tự động như `tsconfig*.json`, `*.tsbuildinfo` không phải nội dung tính năng nên không liệt kê.

| Phiên bản | Tệp / nhóm tệp | Phạm vi nội dung |
|---|---|---|
| **v2.4 — Kỳ tích kinh tế & Quỹ Tài sản Quốc gia** | `docs/Quản Trị Kỹ Nguyên AI.txt`; `src/data/events/economicMiraclesTraps.json`; `src/data/codex.json`, `src/data/index.ts`, `src/data/schemas.ts`, `src/data/data.test.ts`; `src/types/economy.ts`, `src/types/events.ts`; `src/engine/economy/phase6Defaults.ts`, `src/engine/economy/resourcesClimate.ts`, `src/engine/economy/resourcesClimate.test.ts`, `src/engine/events/deck.ts`, `src/engine/events/effects.ts`, `src/engine/save/migrations.ts`, `src/engine/setup/createInitialState.ts`, `src/engine/turn/endTurn.ts`, `src/engine/turn/endTurn.test.ts`; `src/store/useGameStore.ts`; `src/components/desk/MacroHub.tsx`; `src/components/screens/setupScreens.render.test.tsx` | Bộ thẻ Kỳ tích/Bẫy kinh tế và thuật ngữ Codex liên quan; Quỹ Tài sản Quốc gia, khai thác tài nguyên, cập nhật trạng thái theo quý và tương thích bản lưu; giao diện điều hành tài nguyên/khí hậu. |
| **v2.5 — Chuyển hóa thể chế & khủng hoảng hiến pháp** | `src/data/events/constitutionalCrises.json`; `src/data/codex.json`, `src/data/index.ts`, `src/data/schemas.ts`, `src/data/data.test.ts`; `src/types/events.ts`, `src/types/game.ts`, `src/types/index.ts`, `src/types/regimeTransition.ts`, `src/types/world.ts`; `src/engine/events/deck.ts`, `src/engine/events/effects.ts`, `src/engine/legislature/regimeTransition.ts`, `src/engine/legislature/regimeTransition.test.ts`, `src/engine/save/migrations.ts`, `src/engine/setup/createInitialState.ts`, `src/engine/turn/endTurn.ts`; `src/store/useGameStore.ts`; `src/components/desk/Desk.tsx`, `src/components/desk/EventCard.tsx`, `src/components/desk/RegimeTransitionPanel.tsx`, `src/components/screens/setupScreens.render.test.tsx` | Tám thẻ khủng hoảng hiến pháp và chuỗi chuyển hóa thể chế nhiều bước; trạng thái/type/action, xử lý sự kiện và panel điều hành tương ứng. |
| **v2.6 — Địa chính trị lai, chiến tranh mạng & quyền lực mềm** | `src/data/events/hybridGeopolitics.json`; `src/data/codex.json`, `src/data/index.ts`, `src/data/schemas.ts`, `src/data/data.test.ts`; `src/types/diplomacy.ts`, `src/types/events.ts`, `src/types/security.ts`; `src/engine/diplomacy/relations.ts`, `src/engine/diplomacy/sanctions.ts`, `src/engine/diplomacy/softPower.ts`, `src/engine/diplomacy/softPower.test.ts`, `src/engine/events/conditionsAndEffects.test.ts`, `src/engine/events/deck.ts`, `src/engine/events/effects.ts`, `src/engine/save/migrations.ts`, `src/engine/security/cyberDefense.ts`, `src/engine/security/cyberDefense.test.ts`, `src/engine/turn/endTurn.ts`; `src/store/useGameStore.ts`; `src/components/desk/DiplomacyPanel.tsx`, `src/components/desk/SecurityPanel.tsx`, `src/components/desk/geopoliticsPanels.render.test.tsx` | Sự kiện địa chính trị lai, cơ chế phòng thủ mạng và quyền lực mềm; lựa chọn ngoại giao, trạng thái an ninh và các panel hiển thị. |
| **v2.7 — Đô thị, nhà ở & an sinh PAYG** | `src/data/events/urbanHousingWelfare.json`; `src/data/codex.json`, `src/data/index.ts`, `src/data/schemas.ts`, `src/data/data.test.ts`; `src/types/economy.ts`; `src/engine/economy/budget.ts`, `src/engine/economy/demographics.ts`, `src/engine/economy/demographics.test.ts`, `src/engine/economy/phase6Defaults.ts`, `src/engine/save/migrations.test.ts`; `src/store/useGameStore.ts`; `src/components/desk/MacroHub.tsx`, `src/components/desk/MacroHub.render.test.tsx` | Thẻ sự kiện đô thị, khả năng chi trả nhà ở, lựa chọn chính sách nhà ở/an sinh và cân đối quỹ hưu trí PAYG; mở rộng MacroHub và kiểm thử render. |
| **v2.8 — Kinh tế ngầm, thâu tóm nhà nước & thuế tối thiểu** | `src/data/events/shadowStateCapture.json`; `src/data/codex.json`, `src/data/index.ts`, `src/data/schemas.ts`, `src/data/data.test.ts`; `src/types/economy.ts`, `src/types/politics.ts`; `src/engine/bureaucracy.ts`, `src/engine/bureaucracy.test.ts`, `src/engine/economy/budget.ts`, `src/engine/economy/industrial.ts`, `src/engine/economy/taxes.ts`, `src/engine/economy/taxes.test.ts`, `src/engine/events/deck.ts`, `src/engine/save/migrations.test.ts`, `src/engine/setup/createInitialState.ts`; `src/store/useGameStore.ts`; `src/components/desk/CabinetPanel.tsx`, `src/components/desk/TaxPanel.tsx`, `src/components/desk/v28Panels.render.test.tsx` | Sự kiện thâu tóm nhà nước, kinh tế phi chính thức, thuế tối thiểu toàn cầu QDMTT và cơ chế liên quan đến bộ máy/thuế; bổ sung panel và kiểm thử hiển thị. |
| **v3.0 — Quản trị AI, chuyển dịch lao động & tiền tệ số** | `src/data/events/aiDigitalEra.json`; `src/data/codex.json`, `src/data/index.ts`, `src/data/schemas.ts`, `src/data/data.test.ts`; `src/types/economy.ts`; `src/engine/economy/industrial.ts`, `src/engine/economy/industrial.test.ts`, `src/engine/economy/inflation.ts`, `src/engine/economy/phase6Defaults.ts`, `src/engine/economy/resourcesClimate.ts`, `src/engine/economy/resourcesClimate.test.ts`, `src/engine/diplomacy/sanctions.ts`, `src/engine/diplomacy/sanctions.test.ts`, `src/engine/events/deck.ts`, `src/engine/save/migrations.ts`, `src/engine/save/migrations.test.ts`, `src/engine/setup/createInitialState.ts`; `src/store/useGameStore.ts`; `src/components/desk/MacroHub.tsx`, `src/components/desk/MacroHub.render.test.tsx`, `src/components/screens/TitleScreen.tsx`, `src/components/screens/setupScreens.render.test.tsx` | Bộ lựa chọn quản lý AI (`aiRegulation`), chính sách lao động trước tự động hóa (`aiLaborPolicy`) và tiền tệ số (`digitalCurrency`); thẻ AI/thời đại số, xử lý engine và action trong store, bảng đánh đổi trong MacroHub, nhãn phiên bản v3.0 trên màn hình tiêu đề. |

> Khi một tính năng đã phát sinh thêm tệp mới sau khi hoàn tất tích hợp phiên bản, hãy bổ sung tệp vào đúng hàng phiên bản ở bảng này; không đưa các tệp thuộc thay đổi đang phát triển chưa được xác nhận vào danh sách phát hành.

---

## Phần 1 — "Muốn sửa cái gì thì vào file nào?" (Tra cứu nhanh theo nhu cầu)

### 1.1. Nội dung chữ, Sự kiện, Chính sách, Bộ trưởng & Bách khoa Pháp lý

| Bạn muốn làm gì? | Mở file nào? | Ghi chú nhanh |
|---|---|---|
| Thêm/sửa **tờ trình xung đột** (Conflict Memos) | `src/data/events/conflictMemos.json` | Phải giữ tối thiểu 6 mục, khớp `ConflictMemoListSchema` |
| Thêm/sửa **thẻ sự kiện thường** (Dilemmas) | `src/data/events/dilemmas.json` | Phải giữ tối thiểu 20 mục, khớp `DilemmaListSchema` |
| Thêm/sửa **khủng hoảng** (5 loại khủng hoảng) | `src/data/events/crises.json` | Test bắt buộc đúng 5 mục (`CrisisListSchema`) |
| Thêm/sửa **sự kiện ngoại giao / đa cực** | `src/data/events/diplomacy.json`, `src/data/events/multipolarEvents.json` | Tối thiểu 6 mục ngoại giao, 4 mục đa cực |
| Thêm/sửa **sự kiện Quốc gia Non trẻ / Lưu vong / Nội các** | `src/data/events/newborn.json`, `src/data/events/exileEvents.json`, `src/data/events/cabinetEvents.json` | Tương ứng tối thiểu 8, 8, 6 mục |
| Thêm/sửa **sự kiện Công nghiệp, Dân số, Tài nguyên** | `src/data/events/industrialDemographicsResources.json` | Tối thiểu 9 mục (`Phase6EventListSchema`) |
| Thêm/sửa chú thích **Bách khoa Pháp lý (Codex)** | `src/data/codex.json` | Tối thiểu 45 mục; mọi `[[codexId|nhãn]]` trong game phải có `id` ở đây |
| Chỉnh tên, giá PC, ngân sách, hiệu ứng của **30 Chính sách** | `src/data/policies.json` | Test bắt buộc đúng **30 chính sách** (`PolicyListSchema`) |
| Chỉnh tên, năng lực, tư tưởng của **Bộ trưởng** | `src/data/ministers.ts` | Mảng `MINISTER_POOL` (15–20 người) và `DEFAULT_MINISTER_IDS` |
| Chỉnh danh sách **6 Bộ/Ngành** | `src/data/ministries.ts` | Mảng `MINISTRIES` và `MINISTRY_MAP` |
| Chỉnh **báo chí / dòng tít tin tức** (News Ticker) | `src/data/headlines.json` | `outlets` và `templates` (tối thiểu 12 mẫu) |
| Chỉnh **Nhóm lợi ích, Đảng phái, Láng giềng, Tổ chức QT** | `src/data/factions.ts`, `src/data/parties.ts`, `src/data/nations.ts`, `src/data/organizations.ts` | `NATIONS` bắt buộc đúng 6 nước; `ORGANIZATIONS` tối thiểu 6 |
| Chỉnh **Vùng lãnh thổ & đường biển EEZ** trên bản đồ | `src/data/regions.ts` | Mảng `REGIONS` và hằng số `EEZ_SVG_PATH` |
| Chỉnh **4 Quốc gia mẫu (Presets)** & **Kịch bản bất đối xứng** | `src/data/presets.ts`, `src/data/scenarios.ts`, `src/data/asymmetricScenarios.ts` | `NATION_PRESETS` đúng 4 mẫu, `ASYMMETRIC_SCENARIOS` đúng 4 |
| Chỉnh **16 Nguyên mẫu Di sản (Legacy Archetypes)** | `src/data/legacyArchetypes.ts` | `LEGACY_ARCHETYPES` (12–16 mục) |
| Chỉnh **Lựa chọn Thiết lập Hiến pháp** (Chính thể, Bầu cử, Bảo hiến, Hệ thống luật, Chế độ chơi) | `src/data/institutions/*.ts` | 6 file: `regimes.ts`, `stateStructures.ts`, `electoralSystems.ts`, `constitutionalReview.ts`, `legalSystems.ts`, `gameModes.ts` |

### 1.2. Cân bằng độ khó, Hằng số & Công thức Engine

| Bạn muốn làm gì? | Mở file nào? | Ghi chú nhanh |
|---|---|---|
| Cân bằng lại **tiền khởi đầu, GDP, nợ, PC, đường cong Laffer, lãi suất tín dụng, tham nhũng** | `src/data/balance.ts` | Toàn bộ hằng số cân bằng nằm trong object `BALANCE` |
| Sửa **tỷ lệ đảo chính, thanh trừng, học thuyết quân sự** | `src/engine/security/military.ts`, `src/engine/security/intelligence.ts`, `src/engine/security/police.ts`, `src/engine/security/war.ts` | Hàm `tickMilitary`, `MILITARY_DOCTRINES`, `tickIntelligence`, `tickPolice`, `tickWar` |
| Sửa công thức **Thuế, Ngân sách, Nợ công, Lạm phát, GDP** | `src/engine/economy/taxes.ts`, `budget.ts`, `debt.ts`, `inflation.ts`, `gdp.ts` | `lafferFactor`, `calculateTaxRevenue`, `calculateBudgetSummary`, `evaluateCreditRating`, `executePrintMoney`, `computeNextGdp`, `computeNextInflation` |
| Sửa công thức **Kỳ lân (Unicorns), Công nghiệp, Dân số, Tài nguyên & Khí hậu** | `src/engine/economy/unicorns.ts`, `industrial.ts`, `demographics.ts`, `resourcesClimate.ts`, `macroExtended.ts` | `applyUnicornAction`, `tickIndustrial`, `tickDemographics`, `tickResourcesClimate`, `tickMacroExtended`, `computeAuditScorecard` |
| Sửa công thức **Bầu cử (6 hệ thống)** & **Quốc hội / Liên minh** | `src/engine/legislature/elections/*.ts`, `src/engine/legislature/parliament.ts`, `coalition.ts`, `bills.ts` | `fptp.ts`, `pr.ts`, `twoRound.ts`, `rcv.ts`, `mmp.ts`, `electoralCollege.ts`, `runElectionBySystem` |
| Sửa công thức **Bảo hiến / Tòa án / Tu chính án / Tình trạng khẩn cấp** | `src/engine/legislature/court.ts`, `src/engine/legislature/constitution.ts` | `computeStrikeProbability`, `reviewBillAtCourt`, `packCourt`, `useLawfare`, `amendConstitution` |
| Sửa cơ chế **Quốc gia Non trẻ (Montevideo, Tiền tệ, Kế thừa, Quốc gia cũ)** | `src/engine/newborn/montevideo.ts`, `currency.ts`, `succession.ts`, `motherState.ts`, `citizenship.ts` | `recalculateMontevideo`, `selectCurrencyRegime`, `negotiateSuccession`, `tickMotherState` |
| Sửa cơ chế **Lưu vong & Phục quốc** | `src/engine/exile/exileInit.ts`, `exileTurn.ts`, `restoration.ts` | `enterExileMode`, `endExileTurn`, `executeRestoration` |
| Sửa cơ chế **Di sản, Triều đại & Sử học** | `src/engine/legacy/archetypes.ts`, `dynasty.ts`, `fastForward.ts`, `historiography.ts` | `resolveLegacyArchetype`, `startNextGeneration`, `computeFoundationScore`, `computeFinalLegacyScore` |
| Sửa **điều kiện Thắng / Thua** (Game Over, Victory) | `src/engine/victory.ts` | Hàm `checkOutcome` |
| Sửa **trình tự xử lý mỗi quý (End Turn)** | `src/engine/turn/endTurn.ts` | Hàm `endTurn` điều phối toàn bộ engine theo thứ tự |
| Chạy mô phỏng cân bằng game hàng loạt bằng CLI | `scripts/simulate.ts` | Chạy kịch bản tự động cho nhiều chiến lược & preset |

### 1.3. Giao diện (UI), Màu sắc, Bố cục, Âm thanh & Lưu trữ

| Bạn muốn làm gì? | Mở file nào? | Ghi chú nhanh |
|---|---|---|
| Đổi **màu sắc, font chữ, biến CSS, giao diện Sáng/Pháp quyền/Thiết quân luật** | `src/index.css`, `src/theme/themes.ts` | Biến CSS theo theme `ruleOfLaw`, `martialLaw`, v.v. |
| Sửa **bố cục 3 cột Dashboard, thanh TopBar, thanh Mobile** | `src/components/layout/DashboardLayout.tsx`, `TopBar.tsx`, `MobileTabBar.tsx` | Quản lý khung hiển thị chính |
| Sửa **Bàn làm việc trung tâm (Desk)** & các tab | `src/components/desk/Desk.tsx` | Chứa các tab Hồ sơ khẩn, Thuế, Ngân sách, Chính sách, Ngoại giao, Vĩ mô... |
| Sửa **Trung tâm Vĩ mô (MacroHub)** (Công nghiệp, Kỳ lân, Dân số, Tài nguyên) | `src/components/desk/MacroHub.tsx` | Panel lớn nhất trong `desk/` |
| Sửa **Bản đồ quốc gia, Chỉ số cốt lõi, Biểu đồ lịch sử** (cột trái) | `src/components/left/NationMap.tsx`, `CoreStatsPanel.tsx`, `MacroPanel.tsx`, `HistoryChart.tsx` | Bản đồ SVG tương tác theo vùng |
| Sửa **Biểu đồ Quốc hội, Tòa án, Nhóm lợi ích, Dòng tin tức** (cột phải) | `src/components/right/ParliamentChart.tsx`, `CourtPanel.tsx`, `FactionsPanel.tsx`, `NewsTicker.tsx` | Hiển thị tình hình chính trị & dư luận |
| Sửa **Màn hình Tiêu đề, Thiết lập Hiến pháp, Thắng/Thua, Di sản, Lưu/Tải** | `src/components/screens/*.tsx`, `src/components/setup/*.tsx` | `TitleScreen.tsx`, `SetupWizard.tsx`, `LegacyScreen.tsx`, `SaveLoadDialog.tsx`... |
| Sửa **hành động Zustand Store** (nối UI với Engine) | `src/store/useGameStore.ts`, `src/store/useUiStore.ts` | `useGameStore` giữ `game` state & toàn bộ action |
| Sửa **âm thanh đóng dấu** | `src/lib/sound.ts`, `src/hooks/useStampSound.ts` | Web Audio API không cần file mp3 ngoài |

---

## Phần 2 — Giải thích chi tiết TỪNG FILE theo cây thư mục

### 2.1. Gốc `src/` & `scripts/`

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/main.tsx` | Điểm khởi chạy React, gắn `App` vào thẻ `#root` | Import CSS, cấu hình root render | Hiếm khi cần sửa |
| `src/App.tsx` | Điều phối màn hình hiện tại (`title`, `setup`, `playing`, `exile`, `gameOver`, `victory`) và áp dụng theme | `App`, danh sách màn hình & dialog toàn cục | Đồng bộ với `screen` trong `useGameStore.ts` |
| `src/index.css` | CSS toàn cục, Tailwind v4, biến màu cho từng theme | Biến màu CSS (`--background`, `--primary`, v.v.), style cuộn trang | Thay đổi màu ở đây ảnh hưởng toàn bộ UI |
| `scripts/simulate.ts` | Script chạy mô phỏng tự động hàng loạt ván chơi để test cân bằng | `buildSetupForStrategy`, `pickOption`, `STRATEGY_LABELS` | Dùng cho kiểm thử cân bằng CLI, không chạy trên trình duyệt |

### 2.2. Thư mục `src/data/` — Dữ liệu tĩnh & Cân bằng game

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/data/balance.ts` | Tập trung các hằng số cân bằng (tiền, GDP, Laffer, tham nhũng, lãi suất) | Object `BALANCE` | Sửa ở đây tác động trực tiếp đến mọi công thức kinh tế/lượt |
| `src/data/schemas.ts` | Bộ kiểm tra cấu trúc (Zod) cho toàn bộ file JSON | `PolicyNodeSchema`, `EventCardSchema`, `CodexEntrySchema`, `HeadlinesDataSchema` | Nếu thêm trường mới vào JSON, phải cập nhật schema tại đây |
| `src/data/index.ts` | Điểm gom và export toàn bộ dữ liệu + tạo các map tra cứu nhanh | `ALL_EVENTS`, `EVENT_MAP`, `CODEX_MAP`, `POLICY_MAP` | Nếu thêm file event JSON mới, phải import & ghép vào `ALL_EVENTS` ở đây |
| `src/data/codex.json` | 78 mục Bách khoa Pháp lý & Chính trị học | Mảng các object `{ id, term, short, source, category }` | Tối thiểu 45 mục; mọi `[[codexId|nhãn]]` trong toàn dự án phải khớp `id` ở đây |
| `src/data/policies.json` | Danh sách 30 chính sách thuộc 6 bộ ngành | `pcCost`, `budgetCost`, `implementationLag`, `effects`, `requires` | Test bắt buộc đúng **30 chính sách** và hợp lệ `PolicyListSchema` |
| `src/data/headlines.json` | Tên các tờ báo và mẫu tít tin tức chạy cuối màn hình | `outlets`, `templates` | Tối thiểu 12 `templates`, khớp `HeadlinesDataSchema` |
| `src/data/ministers.ts` | Kho ứng viên Bộ trưởng & danh sách mặc định đầu game | `MINISTER_POOL`, `DEFAULT_MINISTER_IDS`, `IDEOLOGY_LABELS` | `MINISTER_POOL` phải có từ 15–20 người (`data.test.ts`) |
| `src/data/ministries.ts` | Cấu hình 6 Bộ/Ngành chính phủ | `MINISTRIES`, `MINISTRY_MAP` | Khớp với `MinistryId` trong `src/types/economy.ts` |
| `src/data/factions.ts` | Cấu hình các Nhóm lợi ích trong xã hội | `FACTIONS`, `FACTION_MAP`, `createInitialFactions` | Khớp với `FactionId` trong `src/types/politics.ts` |
| `src/data/parties.ts` | Đảng phái chính trị, mô hình truyền thông & lựa chọn định hướng dư luận | `MEDIA_MODELS`, `SPIN_OPTIONS`, `createPartiesForSystem` | Ảnh hưởng trực tiếp đến Quốc hội & bầu cử |
| `src/data/nations.ts` | 6 quốc gia láng giềng / cường quốc trên bàn cờ ngoại giao | `NATIONS`, `NATION_MAP` | Test bắt buộc đúng **6 quốc gia** |
| `src/data/organizations.ts` | Các tổ chức quốc tế (IMF, WTO, v.v.) và điều kiện gia nhập | `ORGANIZATIONS`, `ORG_MAP` | Test bắt buộc tối thiểu 6 tổ chức |
| `src/data/regions.ts` | Các vùng lãnh thổ trên bản đồ và tọa độ SVG vùng đặc quyền kinh tế | `REGIONS`, `EEZ_SVG_PATH`, `createInitialRegions` | Sửa `svgPath` cẩn thận để không lệch bản đồ `NationMap.tsx` |
| `src/data/presets.ts` | 4 Quốc gia mẫu dựng sẵn ở màn hình bắt đầu | `NATION_PRESETS` | Test bắt buộc đúng **4 preset** và phải qua `validateSetup` |
| `src/data/scenarios.ts` | Cấu hình kịch bản Quốc gia Non trẻ (Velvet Divorce, Ashes, Nameless Island) | `NEWBORN_SCENARIOS`, `NEWBORN_SCENARIO_MAP` | Liên kết với `src/engine/newborn/*` |
| `src/data/asymmetricScenarios.ts` | 4 kịch bản khởi đầu bất đối xứng (Nợ công, Tài nguyên, Nước đệm, Chìm đảo) | `ASYMMETRIC_SCENARIOS`, `ASYMMETRIC_SCENARIO_MAP` | Test bắt buộc đúng **4 kịch bản** |
| `src/data/legacyArchetypes.ts` | Các danh hiệu Nguyên mẫu Di sản cuối ván chơi | `LEGACY_ARCHETYPES`, `LEGACY_ARCHETYPE_MAP` | Test bắt buộc từ **12 đến 16** mục |

#### Thư mục `src/data/events/` — Bộ thẻ sự kiện JSON

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/data/events/conflictMemos.json` | Tờ trình xung đột (khi có mâu thuẫn thiết chế hoặc bộ ngành) | `title`, `body`, `conditions`, `options` | Tối thiểu 6 mục (`ConflictMemoListSchema`) |
| `src/data/events/dilemmas.json` | 20+ tình huống tiến thoái lưỡng nan thường nhật | `title`, `body`, `weight`, `cooldown`, `options` | Tối thiểu 20 mục (`DilemmaListSchema`) |
| `src/data/events/crises.json` | 5 thẻ Khủng hoảng nghiêm trọng | `title`, `body`, `options` | Bắt buộc đúng **5 mục** (`CrisisListSchema`) |
| `src/data/events/diplomacy.json` | Sự kiện quan hệ quốc tế & ngoại giao | `title`, `body`, `conditions`, `options` | Tối thiểu 6 mục (`DiplomacyEventListSchema`) |
| `src/data/events/newborn.json` | Sự kiện riêng cho chế độ Quốc gia Non trẻ | `title`, `body`, `conditions`, `options` | Tối thiểu 8 mục (`NewbornEventListSchema`) |
| `src/data/events/industrialDemographicsResources.json` | Sự kiện về Công nghiệp, Dân số và Tài nguyên/Khí hậu | `title`, `body`, `conditions`, `options` | Tối thiểu 9 mục (`Phase6EventListSchema`) |
| `src/data/events/cabinetEvents.json` | Sự kiện nội bộ Nội các & Bộ trưởng | `title`, `body`, `conditions`, `options` | Tối thiểu 6 mục (`CabinetEventListSchema`) |
| `src/data/events/exileEvents.json` | Sự kiện khi đang ở chế độ Chính phủ Lưu vong | `title`, `body`, `conditions`, `options` | Tối thiểu 8 mục (`ExileEventListSchema`) |
| `src/data/events/multipolarEvents.json` | Sự kiện Trật tự Thế giới Đa cực | `title`, `body`, `conditions`, `options` | Tối thiểu 4 mục (`MultipolarEventListSchema`) |

#### Thư mục `src/data/institutions/` — Thiết lập Hiến pháp & Chế độ chơi

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/data/institutions/stateStructures.ts` | Cấu trúc nhà nước (Đơn nhất, Liên bang, Phi tập trung...) | `STATE_STRUCTURES`, `STATE_STRUCTURE_MAP` | Chứa `modifiers` & `capabilities` cộng vào đầu game |
| `src/data/institutions/regimes.ts` | Chính thể (Đại nghị, Tổng thống, Bán tổng thống, Độc tài...) | `REGIMES`, `REGIME_MAP` | Kiểm tra tương thích qua `validateSetup.ts` |
| `src/data/institutions/electoralSystems.ts` | 6 Hệ thống bầu cử (FPTP, PR, Two-Round, RCV, MMP, Đại cử tri) | `ELECTORAL_SYSTEMS`, `ELECTORAL_SYSTEM_MAP` | Khớp với engine trong `src/engine/legislature/elections/` |
| `src/data/institutions/constitutionalReview.ts` | Mô hình Bảo hiến (Tòa án Hiến pháp, Tòa tối cao, Quốc hội tối cao...) | `CONSTITUTIONAL_REVIEWS`, `CONSTITUTIONAL_REVIEW_MAP` | Khớp với `src/engine/legislature/court.ts` |
| `src/data/institutions/legalSystems.ts` | Hệ thống pháp luật (Dân luật, Thông luật, Tôn giáo, Hỗn hợp) | `LEGAL_SYSTEMS`, `LEGAL_SYSTEM_MAP` | Có thể gắn link `[[codexId|...]]` trong `description` |
| `src/data/institutions/gameModes.ts` | Chế độ chơi & Mục tiêu chiến thắng | `GAME_MODES`, `VICTORY_GOALS` | Khớp với `src/engine/victory.ts` |

---

### 2.3. Thư mục `src/types/` — Định nghĩa kiểu dữ liệu TypeScript

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/types/index.ts` | File gom re-export toàn bộ type | Danh sách `export * from ...` | Thêm file type mới thì phải export ở đây |
| `src/types/game.ts` | Kiểu `GameState` tổng thể, lịch, tài nguyên, kết quả ván | `GameState`, `Outcome`, `GameOverReason`, `TurnSnapshot` | Thay đổi `GameState` có thể cần thêm migration trong `migrations.ts` |
| `src/types/setup.ts` | Kiểu dữ liệu cho bước thiết lập quốc gia & cờ | `NationSetup`, `FlagConfig`, `NationPreset` | Đồng bộ với `SetupWizard.tsx` và `presets.ts` |
| `src/types/stats.ts` | Chỉ số cốt lõi, vĩ mô, chỉ số ẩn, dân cư & vùng lãnh thổ | `CoreStats`, `Macro`, `Hidden`, `RegionState`, `CreditRating` | Khớp với đường dẫn `StatPath` trong `events.ts` |
| `src/types/modifiers.ts` | Kiểu hệ số cộng/trừ & năng lực đặc biệt từ Hiến pháp | `ModifierKey`, `Capability`, `DerivedModifiers` | Khớp với `src/engine/modifiers.ts` |
| `src/types/economy.ts` | Thuế, ngân sách, vĩ mô mở rộng, kỳ lân, công nghiệp, dân số, năng lượng | `TaxRates`, `UnicornCompany`, `IndustrialState`, `DemographicsState` | Khớp với các module trong `src/engine/economy/` |
| `src/types/politics.ts` | Đảng, Quốc hội, Dự luật, Tòa án, Bộ máy, Truyền thông, Nhóm lợi ích | `Bill`, `Party`, `Judiciary`, `Bureaucracy`, `FactionState` | Khớp với `src/engine/legislature/` |
| `src/types/cabinet.ts` | Kiểu dữ liệu Bộ trưởng & Nội các | `Minister`, `MinisterIdeology`, `CabinetState` | Khớp với `src/data/ministers.ts` |
| `src/types/security.ts` | Quân đội, Cảnh sát, Tình báo, Chiến tranh biên giới | `MilitaryState`, `PoliceState`, `IntelState`, `WarState` | Khớp với `src/engine/security/` |
| `src/types/diplomacy.ts` | Quan hệ quốc gia, công nhận, tổ chức QT, cấm vận | `DiplomacyState`, `NationRelation`, `Sanction` | Khớp với `src/engine/diplomacy/` |
| `src/types/events.ts` | Cấu trúc thẻ sự kiện, điều kiện, hiệu ứng, Codex | `EventCard`, `Condition`, `Effect`, `CodexEntry` | Phải đồng bộ chặt với `src/data/schemas.ts` |
| `src/types/newborn.ts` | Trạng thái riêng của chế độ Quốc gia Non trẻ | `NewbornState` | Dùng khi `game.newborn !== null` |
| `src/types/world.ts` | Trật tự thế giới, kịch bản bất đối xứng, Triều đại, Lưu vong | `GlobalOrderState`, `DynastyState`, `ExileState` | Khớp với `world/`, `legacy/`, `exile/` |
| `src/types/legacy.ts` | Kiểu lưu trữ Di sản & Bảng vàng | `LegacyRecord`, `LegacyArchetype`, `LegacyArchive` | Khớp với `localStorage` của `HallOfFameDialog.tsx` |

---

### 2.4. Thư mục `src/engine/` — Toàn bộ logic & công thức tính toán thuần TypeScript

#### `src/engine/` (Gốc), `core/`, `turn/`, `stats/`, `setup/`, `save/`, `policies/`

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/engine/modifiers.ts` | Cộng dồn toàn bộ modifier & capability từ Hiến pháp/Chính sách | `DEFAULT_MODIFIER_VALUES`, `computeDerivedModifiers`, `MODIFIER_LABELS` | Dùng ở hầu hết các engine khác |
| `src/engine/perception.ts` | Tạo "sương mù thông tin" dựa vào độ chính xác tình báo | `perceive`, `PerceivedState` | Ngưỡng chính xác lấy từ `BALANCE.INTEL_ACCURACY_THRESHOLD` |
| `src/engine/factions.ts` | Tính toán thái độ & quyền lực các Nhóm lợi ích mỗi quý | `appeaseFaction`, `updateFactions` | Dùng hằng số `FACTION_PUNISH_*` từ `balance.ts` |
| `src/engine/bureaucracy.ts` | Mô hình tuyển dụng công chức, chống tham nhũng, đình trệ bộ máy | `setRecruitmentModel`, `launchAntiCorruptionCampaign`, `applyBureaucracyTick` | Liên kết chặt với `Cabinet` và `Macro` |
| `src/engine/media.ts` | Mô hình truyền thông & chiêu trò định hướng dư luận | `setMediaModel`, `chooseMediaSpin`, `applyMediaTick` | Ảnh hưởng tới sự ủng hộ & ổn định |
| `src/engine/regions.ts` | Cập nhật mức kiểm soát vùng lãnh thổ & xử lý ly khai | `updateRegions`, `handleRegionSecession` | Nếu mất >= 2 vùng sẽ thua (`victory.ts`) |
| `src/engine/victory.ts` | Kiểm tra toàn bộ điều kiện Thắng và Thua (đảo chính, cách mạng, vỡ nợ...) | `checkOutcome` | Được gọi ở cuối `endTurn.ts` |
| `src/engine/core/calendar.ts` | Tính toán Quý/Năm và chuyển lượt thời gian | `advanceCalendar`, `isElectionTurn` | Dựa trên `BALANCE.QUARTERS_PER_YEAR` |
| `src/engine/core/math.ts` | Các hàm toán học tiện ích (`clamp`, nội suy, làm tròn) | `clamp`, `roundTo` | Pure functions, dùng chung toàn engine |
| `src/engine/core/rng.ts` | Bộ sinh số ngẫu nhiên có hạt giống (`seed`) để tái lập ván chơi | `createRng`, `nextFloat`, `pickWeighted` | Không dùng `Math.random()` trực tiếp trong engine |
| `src/engine/turn/endTurn.ts` | Nhạc trưởng chạy toàn bộ logic khi bấm "Kết thúc quý" | `endTurn` | Thứ tự gọi các sub-engine rất quan trọng |
| `src/engine/turn/turnMachine.ts` | Nhãn và chuyển đổi các pha trong một lượt | `PHASE_LABELS`, `getNextPhase` | Khớp với `TurnPhase` |
| `src/engine/stats/coreStats.ts` | Tính lại Dân số tổng, Lãnh thổ tổng, Sức khỏe tài khóa | `computePopulationStat`, `computeTerritoryStat`, `computeFiscalHealth`, `refreshCoreStats` | Dùng trọng số trong `BALANCE` |
| `src/engine/stats/drift.ts` | Tính độ trôi chỉ số tự nhiên mỗi quý từ Bộ ngành & Vĩ mô | `applyMinistryAndMacroDrift` | Tác động đều đặn mỗi lượt |
| `src/engine/setup/createInitialState.ts` | Khởi tạo `GameState` ban đầu từ `NationSetup` | `createInitialState` | Khởi tạo toàn bộ nhánh (newborn, multipolar, asymmetric...) |
| `src/engine/setup/validateSetup.ts` | Kiểm tra tính hợp lệ & xung đột khi người chơi chọn Hiến pháp | `validateSetup`, `getCompatibilityMap`, `reconcileSetup` | Được test bởi `data.test.ts` với 4 presets |
| `src/engine/save/serialize.ts` | Lưu/Tải vào `localStorage`, xuất/nhập file JSON | `saveToSlot`, `loadFromSlot`, `exportSaveToJson`, `importSaveFromJson` | Gọi `migrateSaveData` khi tải bản lưu cũ |
| `src/engine/save/migrations.ts` | Nâng cấp cấu trúc file save cũ lên phiên bản mới nhất | `CURRENT_SAVE_VERSION`, `migrateSaveData` | Phải tăng `CURRENT_SAVE_VERSION` khi đổi `GameState` |
| `src/engine/policies/policyTree.ts` | Kiểm tra điều kiện, độ trễ và ban hành 30 chính sách | `canEnactPolicy`, `computeImplementationLag`, `enactPolicy` | Khớp với `policies.json` |
| `src/engine/policies/implementation.ts` | Tính hiệu lực thực tế của chính sách theo thời gian & hiệu ứng hẹn giờ | `computeEffectivePolicyStrength`, `tickPolicies`, `tickTimedEffects` | Chạy mỗi quý trong `endTurn.ts` |

#### `src/engine/economy/` — Kinh tế, Thuế, Ngân sách, Vĩ mô & Kỳ lân

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/engine/economy/taxes.ts` | Tính doanh thu 4 loại thuế và đường cong Laffer (thuế cao quá bị hụt thu) | `lafferFactor`, `calculateTaxRevenue` | Đọc ngưỡng từ `BALANCE.LAFFER_*` |
| `src/engine/economy/budget.ts` | Tính tổng chi 6 Bộ, bậc tài trợ (cắt giảm/bình thường/đầu tư), thâm hụt | `getFundingTier`, `computePayrollShare`, `calculateBudgetSummary` | Ảnh hưởng trực tiếp đến hiệu quả từng Bộ |
| `src/engine/economy/debt.ts` | Tính lãi suất nợ công, xếp hạng tín nhiệm (AAA -> D), in tiền | `getAnnualInterestRate`, `evaluateCreditRating`, `executePrintMoney` | In tiền gây tăng lạm phát mạnh |
| `src/engine/economy/gdp.ts` | Tính tăng trưởng GDP quý tiếp theo | `computeNextGdp` | Tổng hợp từ thuế, đầu tư, công nghiệp, ổn định |
| `src/engine/economy/inflation.ts` | Tính tỷ lệ lạm phát quý tiếp theo | `computeNextInflation` | Chịu ảnh hưởng từ in tiền & lãi suất |
| `src/engine/economy/unicorns.ts` | Quản lý các công ty Kỳ lân công nghệ (trợ cấp, đánh thuế đột xuất...) | `applyUnicornAction`, `computeUnicornMacroImpact`, `UNICORN_TIER_LABELS` | Đóng góp vào GDP & đổi mới sáng tạo |
| `src/engine/economy/industrial.ts` | Chỉ số công nghiệp, chuỗi cung ứng, tự chủ sản xuất | `tickIndustrial` | Khớp với tab Công nghiệp trong `MacroHub.tsx` |
| `src/engine/economy/demographics.ts` | Cơ cấu dân số, già hóa, lực lượng lao động | `tickDemographics` | Ảnh hưởng dài hạn tới tăng trưởng & quỹ hưu trí |
| `src/engine/economy/resourcesClimate.ts` | Trữ lượng tài nguyên, cơ cấu năng lượng & rủi ro khí hậu | `tickResourcesClimate` | Liên kết với kịch bản Đảo chìm / Quốc gia tài nguyên |
| `src/engine/economy/macroExtended.ts` | Tổng hợp vĩ mô mở rộng & Bảng điểm kiểm toán cuối ván | `tickMacroExtended`, `computeAuditScorecard` | Kết quả dùng cho `AuditScorecard.tsx` |
| `src/engine/economy/phase6Defaults.ts` | Khởi tạo dữ liệu mặc định cho Công nghiệp/Dân số/Tài nguyên | `createDefaultPhase6State`, `ensurePhase6State`, `classifyDemographicStage` | Đảm bảo tương thích ngược cho save cũ |

#### `src/engine/legislature/` — Quốc hội, Dự luật, Bầu cử & Tòa án Bảo hiến

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/engine/legislature/bills.ts` | Quy trình đưa dự luật, tiền thẩm, vận động hành lang, bỏ phiếu | `MAX_BILLS_PER_TURN`, `introduceBill`, `lobbyBill`, `voteOnBill` | Kết nối với `BillCard.tsx` và `LobbyDialog.tsx` |
| `src/engine/legislature/coalition.ts` | Đàm phán liên minh cầm quyền, lời hứa ngân sách & sụp đổ liên minh | `getCoalitionSeats`, `negotiateCoalition`, `evaluateBudgetPromises` | Liên minh tan vỡ có thể dẫn đến bầu cử sớm |
| `src/engine/legislature/parliament.ts` | Tính tỷ lệ ủng hộ dự luật, bầu cử bất thường, gerrymandering | `calculateBillSupport`, `triggerSnapElection`, `applyGerrymandering` | Chịu ảnh hưởng từ số ghế của các Đảng |
| `src/engine/legislature/constitution.ts` | Ban bố tình trạng khẩn cấp & sửa đổi Hiến pháp (Tu chính án) | `toggleStateOfEmergency`, `amendConstitution` | Cần đa số phiếu lớn hoặc điều kiện khắt khe |
| `src/engine/legislature/court.ts` | Tòa án kiểm tra hợp hiến, bác bỏ luật, nhồi nhét thẩm phán (pack court), lawfare | `computeStrikeProbability`, `reviewBillAtCourt`, `packCourt`, `useLawfare` | Tạo `CourtRuling` hiển thị ở `CourtRulingDialog.tsx` |
| `src/engine/legislature/elections/types.ts` | Kiểu dữ liệu chung & hàm chia ghế Largest Remainder cho bầu cử | `ElectionInput`, `ElectionResult`, `allocateByLargestRemainder` | Dùng chung cho 6 file bầu cử bên dưới |
| `src/engine/legislature/elections/index.ts` | Bộ điều phối chọn đúng thuật toán bầu cử theo Hiến pháp | `computeVoteShares`, `runElectionBySystem`, `runElection` | Gọi 1 trong 6 thuật toán dưới đây |
| `src/engine/legislature/elections/fptp.ts` | Bầu cử đa số tương đối (First-Past-The-Post) | `runFptpElection` | Dễ tạo đa số áp đảo cho đảng lớn |
| `src/engine/legislature/elections/pr.ts` | Bầu cử đại diện tỷ lệ (Proportional Representation) | `runPrElection` | Số ghế sát tỷ lệ phiếu bầu |
| `src/engine/legislature/elections/twoRound.ts` | Bầu cử 2 vòng | `runTwoRoundElection` | Lọc top 2 ứng viên vào vòng 2 |
| `src/engine/legislature/elections/rcv.ts` | Bầu cử xếp hạng lựa chọn (Ranked-Choice Voting) | `runRcvElection` | Loại dần ứng viên ít phiếu nhất |
| `src/engine/legislature/elections/mmp.ts` | Bầu cử hỗn hợp tỷ lệ (Mixed-Member Proportional) | `runMmpElection` | Kết hợp khu vực và danh sách đảng |
| `src/engine/legislature/elections/electoralCollege.ts` | Bầu cử Đại cử tri đoàn | `runElectoralCollegeElection` | Chia phiếu đại cử tri theo vùng |

#### `src/engine/events/`, `cabinet/`, `security/`, `diplomacy/`

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/engine/events/conditions.ts` | Đọc chỉ số theo đường dẫn (`getStatByPath`) và đánh giá điều kiện thẻ | `getStatByPath`, `evaluateCondition`, `evaluateConditions` | Nếu thêm chỉ số mới vào `StatPath`, phải hỗ trợ ở đây |
| `src/engine/events/effects.ts` | Thực thi hậu quả khi người chơi chọn phương án trên thẻ sự kiện | `applyStatDelta`, `applyEffect`, `applyEffects` | Hỗ trợ hiệu ứng tức thì và hiệu ứng kéo dài (`TimedEffect`) |
| `src/engine/events/deck.ts` | Bốc bài ngẫu nhiên có trọng số, kiểm tra cooldown & giải quyết thẻ | `drawConflictMemos`, `drawTurnEvents`, `drawExileEvents`, `resolveEventCard` | Dùng `rng.ts` để đảm bảo tính lặp lại theo seed |
| `src/engine/events/crises.ts` | Kích hoạt khủng hoảng khi chỉ số rơi vào ngưỡng nguy hiểm | `checkAndTriggerCrises`, `tickActiveCrises` | Gắn với 5 khủng hoảng trong `crises.json` |
| `src/engine/cabinet/appoint.ts` | Bổ nhiệm, miễn nhiệm Bộ trưởng từ `MINISTER_POOL` | `appointMinister`, `dismissMinister`, `getAvailableCandidates` | Có thể kích hoạt bất mãn hoặc chi phí PC |
| `src/engine/cabinet/efficiency.ts` | Tính hiệu suất từng Bộ dựa trên năng lực Bộ trưởng & tham nhũng | `computeMinisterEfficiency`, `getMinistryEfficiency`, `getCabinetCorruptionPressure` | Ảnh hưởng trực tiếp tới tốc độ thực thi chính sách |
| `src/engine/cabinet/cabinetAi.ts` | Hành vi tự động của Bộ trưởng mỗi quý (tham nhũng, bất đồng, từ chức) | `tickCabinet` | Có thể sinh ra `cabinetEvents` |
| `src/engine/security/military.ts` | Học thuyết quân sự, sức mạnh chiến đấu & nguy cơ đảo chính quân sự | `MILITARY_DOCTRINES`, `setMilitaryDoctrine`, `tickMilitary` | Khi bất mãn quân đội cao sẽ kích hoạt cờ `coupTriggered` |
| `src/engine/security/police.ts` | Mô hình cảnh sát (cộng đồng, bán quân sự, mật vụ) & kiểm soát bạo loạn | `setPoliceModel`, `tickPolice` | Ảnh hưởng tới trật tự & tự do dân sự |
| `src/engine/security/intelligence.ts` | Điều chỉnh quyền lực Tình báo, thay Giám đốc, nguy cơ đảo chính cung đình | `adjustIntelPower`, `replaceIntelDirector`, `tickIntelligence` | Tình báo quá mạnh & bất mãn có thể gây `deepStateCoup` |
| `src/engine/security/war.ts` | Phát động chiến tranh biên giới, diễn biến chiến sự, đàm phán ngừng bắn | `startBorderWar`, `tickWar`, `negotiateCeasefire` | Tiêu tốn ngân sách & nhân lực rất lớn |
| `src/engine/diplomacy/relations.ts` | Cải thiện quan hệ song phương, chính sách đu dây (hedging) | `improveNationRelation`, `toggleHedging`, `tickRelations` | Dựa trên 6 quốc gia trong `nations.ts` |
| `src/engine/diplomacy/recognition.ts` | Mức độ công nhận ngoại giao & xin công nhận | `recomputeRecognitionLevel`, `requestRecognition` | Quan trọng với chế độ Quốc gia Non trẻ |
| `src/engine/diplomacy/organizations.ts` | Nộp đơn gia nhập tổ chức quốc tế & xin gói cứu trợ IMF | `applyToOrganization`, `requestImfBailout` | Gói cứu trợ IMF đi kèm điều kiện thắt lưng buộc bụng |
| `src/engine/diplomacy/sanctions.ts` | Áp đặt/chịu lệnh cấm vận và đàm phán gỡ bỏ cấm vận | `imposeSanction`, `tickSanctions`, `negotiateSanctionRelief` | Gây thiệt hại mạnh lên GDP và thương mại |

#### `src/engine/newborn/`, `world/`, `exile/`, `legacy/`

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/engine/newborn/montevideo.ts` | Tính điểm tiêu chuẩn Montevideo, gia nhập tổ chức mềm, nộp đơn LHQ | `SOFT_RECOGNITION_ORGS`, `recalculateMontevideo`, `launchUnMembershipBid` | Cốt lõi của chế độ Quốc gia Non trẻ |
| `src/engine/newborn/currency.ts` | Chọn chế độ tiền tệ (dùng ngoại tệ, neo tỷ giá, tiền riêng) & kinh tế xám | `selectCurrencyRegime`, `toggleGrayEconomy`, `tickCurrencyEffects` | Ảnh hưởng tới lạm phát & chủ quyền tiền tệ |
| `src/engine/newborn/citizenship.ts` | Chính sách quốc tịch (huyết thống, nơi sinh, xét duyệt...) | `chooseCitizenshipPolicy`, `tickCitizenshipEffects` | Tác động đến phân bổ `citizens` / `stateless` |
| `src/engine/newborn/succession.ts` | Đàm phán hiệp ước kế thừa tài sản/nợ với quốc gia cũ | `SUCCESSION_TREATIES`, `negotiateSuccession`, `renegotiateTreaty` | Kết nối với `SuccessionDialog.tsx` |
| `src/engine/newborn/motherState.ts` | Đối phó quốc gia cũ (ngoại giao séc, tìm nước bảo trợ, chống học thuyết Hallstein) | `runCheckbookDiplomacy`, `seekSuperpowerPatron`, `tickMotherState` | Nếu kiểm soát sụp đổ sẽ bị tái chiếm (`reannexed`) |
| `src/engine/world/globalOrder.ts` | Trạng thái Trật tự Thế giới (Đơn cực / Lưỡng cực / Đa cực) & hệ số tác động | `WORLD_ORDER_META`, `getWorldOrderModifiers`, `tickGlobalOrder` | Hiển thị ở `WorldOrderBadge.tsx` |
| `src/engine/exile/exileInit.ts` | Kiểm tra điều kiện & chuyển sang chế độ Chính phủ Lưu vong khi mất nước | `canEnterExile`, `enterExileMode` | Chuyển `screen` sang `'exile'` |
| `src/engine/exile/exileTurn.ts` | Phân bổ nguồn lực lưu vong (vận động hành lang, kháng chiến, kiều bào) mỗi quý | `normalizeExileAllocations`, `endExileTurn` | Chạy thay cho `endTurn` khi đang lưu vong |
| `src/engine/exile/restoration.ts` | Các con đường Phục quốc để quay lại nắm quyền | `getAvailableRestorationPaths`, `executeRestoration` | Kết nối với `RestorationDialog.tsx` |
| `src/engine/legacy/archetypes.ts` | Xác định danh hiệu Di sản & lưu/đọc Bảng vàng từ `localStorage` | `resolveLegacyArchetype`, `buildLegacyRecord`, `saveLegacyRecord` | Khớp với `src/data/legacyArchetypes.ts` |
| `src/engine/legacy/dynasty.ts` | Chế độ Triều đại: truyền buff sang thế hệ lãnh đạo tiếp theo | `DYNASTY_BUFF_META`, `startNextGeneration` | Cho phép chơi nối tiếp nhiều đời |
| `src/engine/legacy/fastForward.ts` | Tính điểm nền tảng & phân loại tương lai quốc gia sau khi rời nhiệm sở | `computeFoundationScore`, `classifyFutureOutcome` | Hiển thị trên `LegacyScreen.tsx` |
| `src/engine/legacy/historiography.ts` | Tính góc nhìn sử gia & điểm Di sản chung cuộc | `computeHistorianBias`, `computeFinalLegacyScore`, `buildHistoriographyNote` | Tạo lời bình lịch sử cuối game |

---

### 2.5. Thư mục `src/store/`, `src/theme/`, `src/hooks/`, `src/lib/`

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/store/useGameStore.ts` | Kho trạng thái chính (Zustand): giữ `game`, `screen` và toàn bộ hàm hành động gọi engine | `useGameStore`, các action như `resolveEvent`, `enactPolicy`, `endTurn`, `startNewGame` | Mọi thao tác từ UI đều đi qua file này |
| `src/store/useUiStore.ts` | Trạng thái giao diện (tab đang mở, popup, thông báo cuối lượt, âm thanh) | `useUiStore`, `DeskTab`, `MobileTab`, `LastTurnSummary` | Không lưu vào file save game |
| `src/store/selectors.ts` | Các selector đọc nhanh giá trị suy dẫn từ `GameState` | `selectDerivedModifiers`, `selectFiscalHealth`, `selectTheme` | Giúp tránh tính toán lại thừa trên UI |
| `src/theme/themes.ts` | Ánh xạ trạng thái chính trị sang bộ màu CSS (`ruleOfLaw`, `martialLaw`...) | `resolveThemeFromSetup`, `resolveTheme`, `applyTheme`, `THEME_LABELS` | Gắn thuộc tính `data-theme` lên `<html>` |
| `src/hooks/usePreviewImpact.ts` | Hook dự báo trước thay đổi chỉ số trước khi bấm "Kết thúc quý" | `usePreviewImpact`, `PendingChangeItem` | Đọc các thay đổi tạm để hiển thị mũi tên tăng/giảm |
| `src/hooks/useStampSound.ts` | Hook kết hợp hiển thị con dấu (`StampOverlay`) và phát tiếng đóng dấu | `useStampSound` | Gọi `sound.ts` |
| `src/lib/format.ts` | Định dạng số tiền (tỷ), phần trăm, quý/năm, mã hồ sơ | `formatBillion`, `formatPercent`, `formatQuarterYear`, `formatDossierCode` | Dùng thống nhất khắp UI để đúng chuẩn Tiếng Việt |
| `src/lib/policyFormat.ts` | Chuyển đổi danh sách `effects` của chính sách thành các thẻ chip dễ đọc | `getPolicyImpactChips`, `formatEffectsSummary` | Dùng trong `PolicyTree.tsx` |
| `src/lib/sound.ts` | Tổng hợp âm thanh đóng dấu bằng Web Audio API | `playStampSound` | Bắt lỗi im lặng nếu trình duyệt chặn audio |
| `src/lib/utils.ts` | Hàm ghép class Tailwind (`cn`) | `cn` | Chuẩn của shadcn/ui, không cần sửa |

---

### 2.6. Thư mục `src/components/` — Giao diện người dùng (React + Tailwind)

#### `components/layout/`, `components/left/`, `components/right/`, `components/codex/`

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/components/layout/DashboardLayout.tsx` | Khung 3 cột (Trái: Chỉ số/Bản đồ, Giữa: Bàn làm việc, Phải: Quốc hội/Tin tức) | `DashboardLayout` | Tự động chuyển tab trên màn hình nhỏ (`MobileTabBar`) |
| `src/components/layout/TopBar.tsx` | Thanh trên cùng: Tên nước, Quốc kỳ, Quý/Năm, PC, Ngân khố, nút Lưu/Cài đặt/Codex | `TopBar` | Nơi đặt các nút truy cập nhanh hệ thống |
| `src/components/layout/MobileTabBar.tsx` | Thanh điều hướng dưới đáy cho màn hình điện thoại | `MobileTabBar` | Đồng bộ với `MobileTab` trong `useUiStore.ts` |
| `src/components/left/CoreStatsPanel.tsx` | Hiển thị 4–6 chỉ số cốt lõi của quốc gia | `CoreStatsPanel` | Dùng `StatBar` |
| `src/components/left/StatBar.tsx` | Thanh tiến trình hiển thị một chỉ số kèm nhãn & màu cảnh báo | `StatBar` | Tái sử dụng nhiều nơi |
| `src/components/left/MacroPanel.tsx` | Tóm tắt nhanh GDP, Lạm phát, Nợ công, Xếp hạng tín nhiệm | `MacroPanel` | Hiển thị bên cột trái |
| `src/components/left/NationMap.tsx` | Bản đồ SVG quốc gia tương tác theo từng vùng & vùng biển EEZ | `NationMap` | Lấy đường vẽ từ `src/data/regions.ts` |
| `src/components/left/HistoryChart.tsx` | Biểu đồ diễn biến chỉ số qua các quý | `HistoryChart` | Đọc dữ liệu từ `game.history` |
| `src/components/right/ParliamentChart.tsx` | Biểu đồ hình bán nguyệt số ghế các Đảng trong Quốc hội | `ParliamentChart` | Hiển thị phe cầm quyền vs đối lập |
| `src/components/right/CourtPanel.tsx` | Hiển thị cán cân Tòa án Bảo hiến & các án lệ đang chờ | `CourtPanel` | Kết nối hành động nhồi thẩm phán / lawfare |
| `src/components/right/FactionsPanel.tsx` | Danh sách Nhóm lợi ích, mức hài lòng & quyền lực | `FactionsPanel` | Có nút xoa dịu / trừng phạt |
| `src/components/right/InstitutionSummary.tsx` | Tóm tắt Hiến pháp, Học thuyết quân sự & Bộ máy hiện hành | `InstitutionSummary` | Chỉ đọc, tóm tắt thông tin |
| `src/components/right/NewsTicker.tsx` | Dòng chữ tin tức báo chí chạy liên tục | `NewsTicker` | Lấy mẫu từ `headlines.json` |
| `src/components/right/WorldOrderBadge.tsx` | Huy hiệu hiển thị Trật tự Thế giới hiện tại | `WorldOrderBadge` | Đọc `WORLD_ORDER_META` |
| `src/components/codex/CodexBrowser.tsx` | Cửa sổ tra cứu toàn bộ Bách khoa Pháp lý (có tìm kiếm & lọc) | `CodexBrowser` | Đọc từ `CODEX_LIST` |
| `src/components/codex/CodexTerm.tsx` | Hiển thị một thuật ngữ có gạch chân, bấm/di chuột để xem giải thích | `CodexTerm` | Tra cứu `CODEX_MAP[id]` |
| `src/components/codex/CodexText.tsx` | Bộ phân tích chuỗi `[[codexId|nhãn]]` thành văn bản có link tương tác | `CodexText` | Mọi `codexId` phải tồn tại trong `codex.json` |

#### `components/desk/` — Bàn làm việc trung tâm & Các bảng điều hành

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/components/desk/Desk.tsx` | Bộ chứa các Tab điều hành & nút "Kết thúc quý" | `Desk`, `handleEndTurn` | Cập nhật `TabsTrigger`/`TabsContent` nếu thêm tab mới |
| `src/components/desk/DossierFrame.tsx` | Khung trang trí dạng tập hồ sơ mật cho các thẻ sự kiện | `DossierFrame` | Tạo phong cách giấy tờ hành chính |
| `src/components/desk/BriefingReport.tsx` | Báo cáo tóm tắt đầu lượt (những thay đổi nổi bật của quý vừa qua) | `BriefingReport` | Đọc từ `lastTurnSummary` |
| `src/components/desk/AnnualReport.tsx` | Báo cáo tổng kết cuối mỗi năm (4 quý) | `AnnualReport` | Mở tự động khi `completedYear === true` |
| `src/components/desk/EventCard.tsx` | Giao diện thẻ Sự kiện thường (Dilemma) và các nút lựa chọn | `EventCard` | Hiển thị `CodexText` & kiểm tra đủ PC/điều kiện |
| `src/components/desk/ConflictMemo.tsx` | Giao diện Tờ trình Xung đột thiết chế | `ConflictMemo` | Tương tự `EventCard` nhưng định dạng tờ trình |
| `src/components/desk/CrisisCard.tsx` | Giao diện thẻ Khủng hoảng đang bùng phát | `CrisisCard` | Hiển thị mức độ nghiêm trọng & phương án xử lý |
| `src/components/desk/BillCard.tsx` | Thẻ Dự luật đang trình Quốc hội / Tòa án | `BillCard` | Cho phép tiền thẩm, vận động, bỏ phiếu |
| `src/components/desk/LobbyDialog.tsx` | Hộp thoại vận động hành lang các Đảng cho dự luật | `LobbyDialog` | Tốn PC hoặc hứa hẹn ngân sách |
| `src/components/desk/CourtRulingDialog.tsx` | Hộp thoại phán quyết của Tòa án khi dự luật bị kiện | `CourtRulingDialog` | Cho phép chấp nhận hoặc phớt lờ phán quyết |
| `src/components/desk/TaxPanel.tsx` | Bảng điều chỉnh 4 mức thuế suất & xem cảnh báo Laffer | `TaxPanel` | Gọi `lafferFactor` để preview doanh thu |
| `src/components/desk/BudgetPanel.tsx` | Bảng phân bổ % ngân sách cho 6 Bộ & nút In tiền | `BudgetPanel` | Hiển thị cảnh báo thâm hụt & lạm phát |
| `src/components/desk/PolicyTree.tsx` | Cây 30 Chính sách chia theo 6 Bộ ngành | `PolicyTree` | Dùng `policyFormat.ts` để hiển thị chip hiệu ứng |
| `src/components/desk/CabinetPanel.tsx` | Quản lý Nội các: bổ nhiệm, sa thải Bộ trưởng & xem hiệu suất | `CabinetPanel` | Kết nối với `src/engine/cabinet/*` |
| `src/components/desk/SecurityPanel.tsx` | Điều chỉnh Quân đội, Cảnh sát, Tình báo & Chiến tranh | `SecurityPanel` | Kết nối với `src/engine/security/*` |
| `src/components/desk/DiplomacyPanel.tsx` | Quan hệ 6 nước, gia nhập Tổ chức QT, Cấm vận, IMF | `DiplomacyPanel` | Kết nối với `src/engine/diplomacy/*` |
| `src/components/desk/MediaSpinPanel.tsx` | Chọn mô hình truyền thông & tung chiến dịch định hướng dư luận | `MediaSpinPanel` | Kết nối với `src/engine/media.ts` |
| `src/components/desk/MacroHub.tsx` | Trung tâm Vĩ mô: Kỳ lân, Công nghiệp, Dân số, Năng lượng/Khí hậu | `MacroHub` | File UI lớn nhất (`~38KB`), chia nhiều sub-tab |
| `src/components/desk/NewbornPanel.tsx` | Bảng điều khiển riêng cho Quốc gia Non trẻ (Montevideo, Tiền tệ, Quốc tịch...) | `NewbornPanel` | Chỉ hiện khi `game.newborn !== null` |
| `src/components/desk/SuccessionDialog.tsx` | Hộp thoại đàm phán hiệp ước kế thừa với quốc gia cũ | `SuccessionDialog` | Dùng trong `NewbornPanel` |
| `src/components/desk/StampOverlay.tsx` | Hiệu ứng con dấu đỏ/xanh đóng lên màn hình khi ra quyết định | `StampOverlay` | Điều khiển bởi `useUiStore` |

#### `components/exile/`, `components/setup/`, `components/screens/`, `components/ui/`

| Đường dẫn file | Vai trò / Ý nghĩa | Các phần hay chỉnh sửa nhất bên trong | Lưu ý / Ràng buộc |
|---|---|---|---|
| `src/components/exile/ExileDashboard.tsx` | Giao diện chính khi chơi ở chế độ Chính phủ Lưu vong | `ExileDashboard` | Hiển thị khi `screen === 'exile'` |
| `src/components/exile/ExileAllocationPanel.tsx` | Thanh trượt phân bổ % ngân sách lưu vong | `ExileAllocationPanel` | Tổng các mục được chuẩn hóa về 100% |
| `src/components/exile/RestorationDialog.tsx` | Hộp thoại chọn con đường Phục quốc | `RestorationDialog` | Gọi `executeRestoration` |
| `src/components/setup/SetupWizard.tsx` | Trình thiết lập Quốc gia mới từng bước (Tên, Cờ, Hiến pháp, Kịch bản) | `SetupWizard` | Chạy `validateSetup` theo thời gian thực |
| `src/components/setup/OptionCard.tsx` | Thẻ chọn một thiết chế trong `SetupWizard` | `OptionCard` | Hiển thị trạng thái bị khóa nếu xung đột |
| `src/components/setup/ConstitutionSummary.tsx` | Cột tóm tắt Hiến pháp đã chọn ở bước Setup | `ConstitutionSummary` | Hiện cảnh báo nếu có xung đột thiết chế |
| `src/components/setup/ModifierList.tsx` | Danh sách các chỉ số cộng/trừ của một lựa chọn Hiến pháp | `ModifierList` | Dùng `MODIFIER_LABELS` từ `modifiers.ts` |
| `src/components/setup/FlagPicker.tsx` | Bộ chọn mẫu cờ, màu sắc & biểu tượng Quốc kỳ | `FlagPicker` | Cập nhật `FlagConfig` |
| `src/components/setup/FlagSvg.tsx` | Vẽ Quốc kỳ bằng SVG từ `FlagConfig` | `FlagSvg` | Dùng lại ở `TopBar` và `TitleScreen` |
| `src/components/screens/TitleScreen.tsx` | Màn hình chính khi mới mở game (Chơi mới, Tiếp tục, Preset, Bảng vàng) | `TitleScreen` | Cho phép chọn nhanh 4 `NATION_PRESETS` |
| `src/components/screens/SaveLoadDialog.tsx` | Hộp thoại Lưu / Tải / Xuất / Nhập file JSON | `SaveLoadDialog` | Gọi `src/engine/save/serialize.ts` |
| `src/components/screens/SettingsDialog.tsx` | Cài đặt âm thanh, hướng dẫn & tùy chọn giao diện | `SettingsDialog` | Lưu vào `useUiStore` |
| `src/components/screens/TutorialOverlay.tsx` | Lớp phủ hướng dẫn người chơi mới | `TutorialOverlay` | Có thể bật/tắt lại trong Cài đặt |
| `src/components/screens/VictoryScreen.tsx` | Màn hình Chiến thắng cuối nhiệm kỳ / đạt mục tiêu | `VictoryScreen` | Dẫn sang `LegacyScreen` hoặc Triều đại mới |
| `src/components/screens/GameOverScreen.tsx` | Màn hình Thua cuộc (Đảo chính, Cách mạng, Vỡ nợ...) kèm nút Lưu vong | `GameOverScreen` | Kiểm tra `canEnterExile` |
| `src/components/screens/LegacyScreen.tsx` | Màn hình tổng kết Di sản, Sử học & Danh hiệu | `LegacyScreen` | Lưu kỷ lục vào Bảng vàng |
| `src/components/screens/AuditScorecard.tsx` | Bảng điểm kiểm toán chi tiết các chỉ số cuối ván | `AuditScorecard` | Gọi `computeAuditScorecard` |
| `src/components/screens/HallOfFameDialog.tsx` | Bảng vàng lưu danh các quốc gia đã chơi qua | `HallOfFameDialog` | Đọc từ `localStorage` |
| `src/components/ui/*.tsx` (15 file) | Bộ component nền tảng (Button, Card, Dialog, Tabs, Slider, Badge, Tooltip...) từ shadcn/ui | `button.tsx`, `dialog.tsx`, `tabs.tsx`, `badge.tsx`, `card.tsx`, `slider.tsx`, `select.tsx`, `alert-dialog.tsx`, `hover-card.tsx`, `progress.tsx`, `radio-group.tsx`, `scroll-area.tsx`, `separator.tsx`, `sonner.tsx`, `tooltip.tsx` | Component UI dùng chung, hiếm khi cần sửa trừ khi đổi style cơ bản |

---

### 2.7. Danh sách các file kiểm thử tự động (`*.test.ts` — 40 file)

Các file này không chạy trong game mà dùng để `vitest` kiểm tra tự động logic và dữ liệu. Bạn không cần sửa chúng trừ khi chủ động thay đổi quy tắc cốt lõi hoặc số lượng mục bắt buộc:

- **Kiểm tra dữ liệu & schema:** `src/data/data.test.ts` (kiểm tra Zod schema, số lượng chính sách/sự kiện/quốc gia/preset và mọi liên kết `[[codexId|...]]`).
- **Kiểm tra cốt lõi, setup, lưu trữ, lượt:** `src/engine/core/rng.test.ts`, `src/engine/setup/createInitialState.test.ts`, `src/engine/setup/validateSetup.test.ts`, `src/engine/save/migrations.test.ts`, `src/engine/save/serialize.test.ts`, `src/engine/turn/endTurn.test.ts`, `src/engine/modifiers.test.ts`, `src/engine/perception.test.ts`, `src/engine/factions.test.ts`, `src/engine/bureaucracy.test.ts`, `src/engine/media.test.ts`.
- **Kiểm tra Kinh tế:** `src/engine/economy/taxes.test.ts`, `budget.test.ts`, `debt.test.ts`, `industrial.test.ts`, `demographics.test.ts`, `resourcesClimate.test.ts`, `macroExtended.test.ts`.
- **Kiểm tra Chính trị, Chính sách, Sự kiện:** `src/engine/policies/policyTree.test.ts`, `src/engine/events/conditionsAndEffects.test.ts`, `crises.test.ts`, `deck.test.ts`, `src/engine/legislature/constitution.test.ts`, `court.test.ts`, `parliament.test.ts`, `src/engine/legislature/elections/elections.test.ts`, `src/engine/cabinet/cabinetAi.test.ts`.
- **Kiểm tra An ninh, Ngoại giao, Thế giới:** `src/engine/security/military.test.ts`, `police.test.ts`, `war.test.ts`, `src/engine/diplomacy/recognition.test.ts`, `sanctions.test.ts`, `src/engine/world/globalOrder.test.ts`.
- **Kiểm tra Non trẻ, Lưu vong, Di sản:** `src/engine/newborn/currency.test.ts`, `montevideo.test.ts`, `succession.test.ts`, `src/engine/exile/exile.test.ts`, `src/engine/legacy/dynasty.test.ts`, `legacy.test.ts`.

---

## Phần 3 — Quy trình tự sửa an toàn cho người mới

Sau khi bạn tự tay chỉnh sửa bất kỳ file nào trong `src/`, hãy mở terminal tại thư mục gốc của dự án (`d:\QUỐC GIA MỚI`) và thực hiện lần lượt **3 bước** sau:

### Bước 1: Chạy kiểm tra dữ liệu & logic (`vitest`)
```powershell
npx.cmd vitest run
```
- **Tác dụng:** Bắt ngay lập tức các lỗi sai cấu trúc JSON, thiếu trường bắt buộc (Zod schema), gắn sai hoặc thiếu ID trong `[[codexId|...]]`, sai số lượng mục bắt buộc (ví dụ xóa nhầm dưới 30 chính sách), hoặc làm sai lệch công thức tính toán.
- **Nếu báo đỏ (FAIL):** Đọc tên file test và dòng thông báo Tiếng Việt ở màn hình lỗi để sửa lại đúng chỗ.

### Bước 2: Chạy kiểm tra cú pháp & đóng gói (`build`)
```powershell
npm.cmd run build
```
- **Tác dụng:** Biên dịch toàn bộ TypeScript và giao diện React. Bắt các lỗi gõ thiếu dấu ngoặc, sai tên biến, sai kiểu dữ liệu hoặc import nhầm đường dẫn.
- **Kết quả đạt:** Lệnh chạy xong với 0 lỗi.

### Bước 3: Khôi phục lại file nếu lỡ sửa hỏng
Nếu bạn sửa một file nào đó và thấy lỗi rối quá không biết gỡ từ đâu, bạn có thể đưa riêng file đó quay về trạng thái sạch ban đầu bằng Git:
```powershell
# Xem những file nào đang bị thay đổi
git status

# Khôi phục duy nhất 1 file về nguyên bản (thay đường dẫn tương ứng)
git checkout -- src/data/policies.json
```
> **Lưu ý:** Lệnh `git checkout -- <file>` sẽ xóa toàn bộ thay đổi chưa commit của riêng file đó và trả về phiên bản gần nhất đã lưu trong Git.
