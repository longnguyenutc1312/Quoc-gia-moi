# Kế hoạch Triển khai — *Quốc gia mới* (5 Giai đoạn)

## Nguyên tắc thực hiện

1. **Mỗi giai đoạn đều chạy & chơi thử được trên trình duyệt:** Không có giai đoạn nào chỉ là code nền không có giao diện.
2. **Không dữ liệu giả sơ sài:** Mọi tên chỉ số, sự kiện, chính sách, thuật ngữ pháp lý phải dùng tiếng Việt chuẩn xác theo `/docs` (tuyệt đối không viết `"Event 1"`, `"Lorem ipsum"`, `"TODO"`).
3. **Definition of Done bắt buộc cho mỗi Phase:**
   - `npm run build` (`tsc -b && vite build`) thành công với 0 lỗi TypeScript/build.
   - `npm run test` (`vitest run`) vượt qua 100% unit test của phase đó và các phase trước.
   - Chạy `npm run dev`, mở trực tiếp trên trình duyệt để kiểm tra layout (Desktop 3 cột & Mobile), tương tác UI và đảm bảo Console sạch lỗi.
4. **Các lệnh chuẩn:**
   - Phát triển: `npm run dev`
   - Kiểm tra build: `npm run build`
   - Chạy unit test: `npm run test`
   - Kiểm tra lint (tùy chọn): `npm run lint`

---

## Phase 1: Khởi tạo dự án, Design System, Màn hình Khởi tạo Quốc gia & `GameState` lõi

- **Mục tiêu:** Dựng bộ khung Vite + React + TypeScript + Tailwind + shadcn/ui + Zustand, hoàn thiện toàn bộ schema `GameState`, hệ thống `Modifiers` và Wizard 7 bước tự thiết kế "bản Hiến pháp" quốc gia, bước vào Dashboard 3 cột chơi thử vòng lặp tối giản.
- **Phạm vi:** Cấu hình dự án, bộ type đầy đủ, dữ liệu 5 trụ cột thể chế, 25+ mục Codex nền tảng, engine khởi tạo + validate tương thích + RNG + tính modifier, giao diện Title Screen, Setup Wizard 7 bước, Dashboard 3 cột + Mobile Tab Bar, 3 Theme tự động, Con dấu phê duyệt + âm thanh Web Audio.

### Danh sách file tạo mới (`[NEW]`)
- **Cấu hình gốc:** `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tailwind.config.ts`, `postcss.config.js`, `components.json`, `index.html`, `.gitignore`.
- **Entry & Style:** `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/theme/themes.ts`, `src/lib/utils.ts`, `src/lib/format.ts`, `src/lib/sound.ts`.
- **Types (`src/types/`):** `game.ts`, `setup.ts`, `stats.ts`, `modifiers.ts`, `events.ts`, `economy.ts`, `politics.ts`, `security.ts`, `diplomacy.ts`, `newborn.ts`.
- **Dữ liệu (`src/data/`):**
  - `institutions/stateStructures.ts`, `institutions/regimes.ts`, `institutions/electoralSystems.ts`, `institutions/constitutionalReview.ts`, `institutions/legalSystems.ts`, `institutions/gameModes.ts`.
  - `scenarios.ts` (khung 3 kịch bản Newborn: chỉ số khởi đầu & bậc công nhận).
  - `regions.ts` (6 vùng + EEZ), `factions.ts` (6 nhóm lợi ích), `codex.json` ($\ge 25$ mục từ `1 quốc gia.txt`), `balance.ts`, `schemas.ts`, `index.ts`, `data.test.ts`.
- **Engine (`src/engine/`):**
  - `core/rng.ts`, `core/rng.test.ts`, `core/math.ts`, `core/calendar.ts`.
  - `setup/createInitialState.ts`, `setup/createInitialState.test.ts`, `setup/validateSetup.ts`, `setup/validateSetup.test.ts`.
  - `modifiers.ts`, `modifiers.test.ts`.
  - `turn/turnMachine.ts`, `turn/endTurn.ts` (bản tối giản: áp dụng drift từ modifiers & tăng lịch Quý/Năm).
  - `stats/coreStats.ts`.
- **Store (`src/store/`):** `useGameStore.ts`, `selectors.ts`, `useUiStore.ts`.
- **UI Components (`src/components/`):**
  - `ui/`: các primitive từ shadcn/ui (`button`, `card`, `dialog`, `alert-dialog`, `progress`, `slider`, `tabs`, `tooltip`, `hover-card`, `badge`, `separator`, `scroll-area`, `select`, `radio-group`, `sonner`).
  - `layout/DashboardLayout.tsx`, `layout/TopBar.tsx`, `layout/MobileTabBar.tsx`.
  - `setup/SetupWizard.tsx`, `setup/OptionCard.tsx`, `setup/ModifierList.tsx`, `setup/FlagPicker.tsx`, `setup/ConstitutionSummary.tsx`.
  - `left/NationMap.tsx`, `left/CoreStatsPanel.tsx`, `left/StatBar.tsx`, `left/MacroPanel.tsx`.
  - `desk/Desk.tsx`, `desk/DossierFrame.tsx`, `desk/StampOverlay.tsx`, `desk/BriefingReport.tsx`.
  - `right/InstitutionSummary.tsx`.
  - `codex/CodexText.tsx`, `codex/CodexTerm.tsx`.
  - `screens/TitleScreen.tsx`.

### Logic chính
1. **Setup Wizard 7 bước:** (1) Quốc hiệu, Thủ đô & Quốc kỳ → (2) Cấu trúc nhà nước (5 lựa chọn) → (3) Hình thức chính thể (9 lựa chọn) → (4) Hệ thống bầu cử (6 lựa chọn + `none`) → (5) Bảo hiến & Hệ thống pháp luật → (6) Chế độ chơi (Tiêu chuẩn / Quốc gia mới nổi + 3 kịch bản) & Mục tiêu thắng → (7) Tổng kết "Bản Hiến pháp" (`ModifierList` hiển thị toàn bộ Buff/Debuff và cảnh báo xung đột từ `validateSetup`).
2. Mỗi `OptionCard` có mô tả, ví dụ quốc gia thực tế, danh sách Buff/Debuff và từ khóa Codex gạch chân.
3. Khi bấm "Ban hành Hiến pháp": đóng con dấu `ĐÃ PHÊ DUYỆT` kèm tiếng "cộp", gọi `createInitialState(setup)` và chuyển vào Dashboard 3 cột.

### Unit Test
- `rng.test.ts`: tính xác định của `mulberry32` với cùng seed.
- `validateSetup.test.ts`: chặn tổ hợp vô lý (chuyên chế + bầu cử, `electoralCollege` + Đại nghị, `confederation` + Quân chủ chuyên chế, `survival` ngoài Newborn).
- `modifiers.test.ts`: kiểm tra tổng hợp đúng `DerivedModifiers` và `capabilities`.
- `createInitialState.test.ts`: kiểm tra chỉ số khởi tạo khác nhau đúng theo cấu hình và kịch bản.
- `data.test.ts`: validate `codex.json` bằng Zod.

### Tiêu chí nghiệm thu
- [ ] Tạo nước thành công với mọi tổ hợp hợp lệ; tổ hợp sai bị chặn kèm thông báo tiếng Việt rõ ràng.
- [ ] Dashboard 3 cột hiển thị chuẩn trên Desktop và chuyển sang Bottom Tab Bar mượt trên Mobile.
- [ ] Theme tự động đổi giữa `ruleOfLaw` / `neutral` / `martial` theo chính thể khởi tạo.
- [ ] Bấm "Kết thúc Quý" tăng Quý/Năm đúng nhịp và lưu tự động vào `localStorage`; tải lại trang vẫn giữ nguyên ván đang chơi.

> **Trải nghiệm chơi thử sau Phase 1:** Người chơi tự thiết kế Hiến pháp, xem bản đồ 6 vùng + 5 chỉ số khởi đầu thay đổi theo cấu hình đã chọn, rê chuột đọc thuật ngữ Codex, đóng dấu ban hành Hiến pháp và bấm qua các Quý.

---

## Phase 2: Vòng lặp Gameplay theo lượt, Dashboard chỉ số, Ngân sách, Bộ/Ngành & Cây Chính sách

- **Mục tiêu:** Biến Dashboard thành cỗ máy điều hành kinh tế – hành chính thực thụ: thu thuế (Đường cong Laffer), chia ngân sách 5 Bộ theo 3 ngưỡng, triển khai Cây Chính sách 30 ô, phân xử Tờ trình Xung đột và hoàn chỉnh vòng lặp 5 pha + quyết toán Quý 4.
- **Phạm vi:** Kinh tế vĩ mô, Ngân sách Bộ, Cây Chính sách 30 ô, Tờ trình Xung đột (Song trùng vs Ngành dọc), Preview Impact khi hover, Biểu đồ lịch sử, Điều kiện Thắng/Thua cơ bản (Vỡ nợ, Cách mạng do Ổn định 0, Hoàn thành 32 lượt).

### Danh sách file
- **`[NEW]` Dữ liệu:** `src/data/ministries.ts` (5 Bộ), `src/data/policies.json` (30 ô chính sách: 5 Bộ $\times$ 2 nhánh $\times$ 3 cấp), `src/data/events/conflictMemos.json` ($\ge 6$ Tờ trình: 3 Song trùng trực thuộc Y tế/Giáo dục/Xây dựng; 3 Ngành dọc Thuế/Hải quan/Công an).
- **`[NEW]` Engine:**
  - `src/engine/economy/taxes.ts`, `taxes.test.ts`
  - `src/engine/economy/budget.ts`, `budget.test.ts`
  - `src/engine/economy/debt.ts`, `debt.test.ts`
  - `src/engine/economy/inflation.ts`, `src/engine/economy/gdp.ts`
  - `src/engine/policies/policyTree.ts`, `policyTree.test.ts`, `src/engine/policies/implementation.ts`
  - `src/engine/events/conditions.ts`, `conditions.test.ts`, `src/engine/events/effects.ts`, `effects.test.ts`, `src/engine/events/deck.ts`
  - `src/engine/stats/drift.ts`, `src/engine/regions.ts` (cơ bản), `src/engine/victory.ts`
  - `src/engine/turn/endTurn.test.ts`
- **`[NEW]` UI & Hooks:** `src/components/desk/BudgetPanel.tsx`, `TaxPanel.tsx`, `PolicyTree.tsx`, `ConflictMemo.tsx`, `AnnualReport.tsx`; `src/components/left/HistoryChart.tsx`; `src/components/screens/GameOverScreen.tsx`; `src/hooks/usePreviewImpact.ts`.
- **`[MODIFY]`:** `src/engine/turn/endTurn.ts` (tích hợp các bước 1–4, 11–15), `src/engine/turn/turnMachine.ts` (đầy đủ 5 pha), `src/store/useGameStore.ts` (actions thuế, ngân sách, chính sách, tờ trình), `src/components/desk/Desk.tsx` (3 tab + điều hướng pha), `src/components/desk/BriefingReport.tsx`, `src/data/data.test.ts`.

### Logic chính
1. **Thuế & Ngân sách:** Kéo thanh trượt 4 loại thuế (DN, Thu nhập, VAT, Tài sản) và 5 Bộ (`0%–150%` nhu cầu). Áp dụng Đường cong Laffer cho thuế DN/Tài sản, tính thất thoát tham nhũng và chi thường xuyên `payrollShare`. Nếu thâm hụt: tự động vay nợ hoặc cho phép bấm In tiền (nếu có quyền).
2. **Cây Chính sách 30 ô (Phase 2):** Ở phase này, ban hành chính sách chỉ cần đủ PC + Ngân sách + điều kiện `minFunding` của Bộ và không bị khóa chéo (`excludes`), sau đó đi thẳng vào `lagRemaining` (2–4 lượt). *(Phase 3 sẽ chèn cửa ải Quốc hội & Tòa án vào trước bước thực thi).*
3. **Tờ trình Xung đột:** Mỗi Quý rút 1–2 tờ trình Song trùng/Ngành dọc; khi rê chuột vào lựa chọn, `usePreviewImpact` chạy thử trên bản sao state để hiện mũi tên $\uparrow/\downarrow$ và số dự báo ở cột trái.

### Unit Test
- `taxes.test.ts`: Đường cong Laffer đạt đỉnh tại ~40%, vượt 40% tổng thu giảm.
- `budget.test.ts`: 3 ngưỡng `<60%`, `60–100%`, `>100%` và thất thoát `corruption * 0.5%`.
- `debt.test.ts`: hạ `creditRating`, tăng lãi suất khi nợ cao; in tiền làm tăng lạm phát.
- `policyTree.test.ts`: kiểm tra `requires`, `excludes` (khóa chéo NHTW độc lập $\perp$ In tiền) và `minFunding`.
- `conditions.test.ts` & `effects.test.ts` & `endTurn.test.ts`: kiểm tra quyết toán Q4.

### Tiêu chí nghiệm thu
- [ ] Điều chỉnh thuế/ngân sách cập nhật dự báo tài khóa tức thì; vượt 40% thuế DN thấy thu dự kiến giảm.
- [ ] Mở khóa và nâng cấp được chính sách trên Cây 5 Bộ; nhánh đối lập bị khóa chéo đúng thiết kế.
- [ ] Giải quyết Tờ trình Xung đột thấy con dấu đóng xuống và Preview Impact khớp với kết quả thực tế.
- [ ] Hết Quý 4 hiện Báo cáo Quyết toán năm (`AnnualReport`); âm ngân sách kéo dài dẫn đến Game Over (Vỡ nợ).

> **Trải nghiệm chơi thử sau Phase 2:** Người chơi điều hành nền kinh tế, cân đối ngân sách 5 Bộ, chọn hướng phát triển trên Cây Chính sách, phân xử xung đột trung ương – địa phương và đối mặt nguy cơ vỡ nợ hoặc bạo loạn.

---

## Phase 3: Cơ chế Tam quyền phân lập, Bộ máy hành chính, Nhóm lợi ích & Truyền thông

- **Mục tiêu:** Kích hoạt trọn vẹn hệ thống chính trị nội bộ: Dự luật đi qua Quốc hội (6 hệ thống bầu cử) $\rightarrow$ Tòa án Hiến pháp/Bảo hiến $\rightarrow$ Bộ máy Hành chính; phản ứng của 6 Nhóm lợi ích; Truyền thông, Đóng khung dư luận và Bẫy Mù thông tin.
- **Phạm vi:** 6 hệ thống bầu cử, Hemicycle SVG tương tác, Pipeline lập pháp 2 cửa, Tòa án & Sửa Hiến pháp, Hành chính (Thực tài/Thân hữu, Rừng thủ tục, Cù nhầy, Sợ sai, E-Gov), 6 Nhóm lợi ích + đòn trừng phạt, 4 mô hình Truyền thông + 5 kiểu Spin + Streisand, lớp `perception`.

### Danh sách file
- **`[NEW]` Dữ liệu:** `src/data/parties.ts` (đảng phái mẫu theo hệ thống bầu cử), `src/data/headlines.json` (tít báo theo quyết định $\times$ tông).
- **`[NEW]` Engine:**
  - `src/engine/legislature/elections/{fptp,pr,twoRound,rcv,mmp,electoralCollege,index}.ts` + `*.test.ts` cho từng hệ thống.
  - `src/engine/legislature/{parliament,bills,court,coalition,constitution}.ts` + `parliament.test.ts`, `court.test.ts`, `constitution.test.ts`.
  - `src/engine/{bureaucracy,factions,media,perception}.ts` + `factions.test.ts`, `media.test.ts`, `perception.test.ts`.
- **`[NEW]` UI:**
  - `src/components/right/{ParliamentChart,CourtPanel,FactionsPanel,NewsTicker}.tsx`.
  - `src/components/desk/{BillCard,LobbyDialog,CourtRulingDialog,MediaSpinPanel}.tsx`.
  - `src/components/screens/VictoryScreen.tsx`.
- **`[MODIFY]`:** `src/engine/policies/policyTree.ts` & `src/store/useGameStore.ts` (đưa dự luật qua `bills` pipeline thay vì hiệu lực thẳng), `src/engine/turn/endTurn.ts` (bổ sung bước 5–7), `src/engine/victory.ts` (thất cử, bất tín nhiệm, tan liên minh, luận tội, thắng Bá chủ quyền lực), các component cột trái/phải đọc qua `perceive(state)`.

### Logic chính
1. **Pipeline Dự luật (tối đa 1–2 dự luật/Quý):**
   - Nếu mô hình là *Hội đồng Bảo hiến (Tiền kiểm)*: kiểm tra hợp hiến **trước** khi ra Quốc hội.
   - *Cửa Quốc hội:* Hiển thị tỷ lệ phiếu dự kiến (VD `42% / 51%`). Người chơi vận động bằng 3 cách: Chi PC; Nhượng bộ điều khoản (giảm 25% `strength` của luật); hoặc Đổi chác hứa tăng ngân sách Bộ/vùng vào Quý sau (`BudgetPromise`).
   - *Cửa Tòa án (Hậu kiểm / Lệ thuộc):* Dự luật gắn `sensitive` có xác suất bị tuyên Vi hiến (con dấu `VI HIẾN`). Người chơi chọn: *Chấp nhận* (+5 Pháp quyền, hủy luật), *Sửa luật mềm lại* (trễ 1 lượt, hiệu lực $-30\%$), hoặc *Gây sức ép / Nhồi thẩm phán* (có hiệu lực ngay, Pháp quyền $-20$, Vị thế $-15$). *Chủ quyền Nghị viện* bỏ qua cửa này.
   - *Năng lực đặc thù theo Chính thể:* Sắc lệnh hành pháp, Phủ quyết, Giải tán Quốc hội bầu cử sớm, *Cohabitation* (Bán tổng thống), Hội đồng nội bộ (Chuyên chế), Hội đồng giáo sĩ (Thần quyền), nút **Tình trạng khẩn cấp**, và **Sửa Hiến pháp** (bỏ giới hạn nhiệm kỳ).
2. **Bầu cử (Quý 4 năm thứ 4 hoặc bầu cử sớm):** Chạy đúng thuật toán của hệ thống đã chọn; hỗ trợ *Gerrymandering* (FPTP) và thương lượng chia ghế *Kingmaker* (PR).
3. **Hành chính, Nhóm lợi ích & Truyền thông:** Xử lý *Cù nhầy*, *Sợ sai*, *E-Gov*; đòn trừng phạt của 6 phe; chọn *Media Spin* cuối Quý, kích hoạt *Streisand* nếu `media.trust < 40`, và che/làm nhiễu số liệu qua `perception.ts` khi kiểm duyệt cao.

### Unit Test
- Test độc lập 6 thuật toán bầu cử (`pr.test.ts` kiểm tra D'Hondt + ngưỡng 5%; `fptp.test.ts` thắng ghế thua phiếu; `rcv.test.ts` chuyển phiếu; `twoRound.test.ts`; `mmp.test.ts`; `electoralCollege.test.ts`).
- `parliament.test.ts`, `court.test.ts`, `constitution.test.ts`, `factions.test.ts`, `media.test.ts`, `perception.test.ts`.

### Tiêu chí nghiệm thu
- [ ] Biểu đồ Hemicycle ở cột phải làm sáng các chấm ghế ủng hộ theo thời gian thực khi vận động hành lang.
- [ ] Dự luật nhạy cảm có thể bị Tòa tuyên `VI HIẾN` kèm lựa chọn phản ứng 3 hướng.
- [ ] Bầu cử Q4 năm thứ 4 chia lại ghế Quốc hội; mất đa số ở Đại nghị dẫn đến tan liên minh hoặc Game Over.
- [ ] Bật Kiểm duyệt + Cảnh sát mật làm cột trái hiện dấu `~` và tít báo chỉ còn tin ca ngợi một màu.

> **Trải nghiệm chơi thử sau Phase 3:** Đấu trí Tam quyền phân lập hoàn chỉnh: vận động Quốc hội, đối đầu hoặc thao túng Tòa án, chạy đua bầu cử, đối phó đình công/chảy máu vốn và định hướng dư luận.

---

## Phase 4: Thẻ Sự kiện, Khủng hoảng, Quân đội/Cảnh sát/Tình báo & Ngoại giao/Tổ chức quốc tế

- **Mục tiêu:** Đưa toàn bộ bộ bài Tiến thoái lưỡng nan (Luật Quốc tế), 5 Sự kiện Khủng hoảng lớn, hệ thống Lực lượng vũ trang (Nghịch lý Coup-proofing, Chiến tranh biên giới, Nhà nước ngầm) và Ngoại giao/Cấm vận vào vận hành hoàn chỉnh.
- **Phạm vi:** 20+ Thẻ Lưỡng nan, 5 Khủng hoảng đa giai đoạn, 45+ mục Codex + Codex Browser, Quân đội/Cảnh sát/Tình báo/Chiến tranh, Ngoại giao 6 nước giả tưởng + các tổ chức quốc tế + Cấm vận, Ly khai vùng miền trên bản đồ.

### Danh sách file
- **`[NEW]` Dữ liệu:** `src/data/events/dilemmas.json` ($\ge 20$ thẻ gồm 7 thẻ từ `Giải quyết Thẻ Sự kiện.txt` + 13 thẻ mới), `src/data/events/crises.json` (5 khủng hoảng), `src/data/events/diplomacy.json`, `src/data/nations.ts` (6 nước), `src/data/organizations.ts`.
- **`[NEW]` Engine:**
  - `src/engine/events/crises.ts`, `crises.test.ts`, `deck.test.ts`.
  - `src/engine/security/{military,police,intelligence,war}.ts` + `military.test.ts`, `police.test.ts`, `war.test.ts`.
  - `src/engine/diplomacy/{relations,recognition,organizations,sanctions}.ts` + `recognition.test.ts`, `sanctions.test.ts`.
- **`[NEW]` UI:** `src/components/desk/{EventCard,CrisisCard,SecurityPanel,DiplomacyPanel}.tsx`, `src/components/codex/CodexBrowser.tsx`.
- **`[MODIFY]`:** `src/engine/regions.ts` (xử lý ly khai: đàn áp / trao tự trị / trưng cầu dân ý 30% rủi ro tách), `src/data/codex.json` ($\ge 45$ mục), `src/engine/turn/endTurn.ts` (bổ sung bước 8–9 & 13), `src/engine/victory.ts` (đảo chính, đảo chính cung đình, thanh trừng, cách mạng từ `undergroundPressure >= 100`), `src/data/data.test.ts`.

### Logic chính
1. **Thẻ Sự kiện & Khủng hoảng:** Rút 2–3 thẻ/Quý theo điều kiện & cooldown. 5 Khủng hoảng (*Đại dịch X*, *Sụp đổ Tài chính & Lạm phát*, *Phong trào Ly khai*, *Xung đột Biên giới*, *Hồ sơ Mật bị Rò rỉ*) đọc `systemNotes` để hiển thị tác động riêng của Cấu trúc/Chính thể/Bảo hiến đang chơi.
2. **An ninh & Chiến tranh:** Chọn 1 trong 4 chiến lược Quân đội (*Dân sự chuyên nghiệp*, *Cận vệ đối trọng*, *Chia để trị*, *Đặc quyền kinh tế*) áp dụng đúng Nghịch lý Coup-proofing ($-40\%$ sức chiến đấu, $\times 2$ chi phí). Quản lý Cảnh sát pháp quyền/mật và Giám đốc Tình báo (nguy cơ Nhà nước ngầm). Chiến tranh biên giới kích hoạt hiệu ứng *Tụ tập dưới lá cờ* ($+20\%$ Ổn định & Approval trong 2 lượt đầu).
3. **Ngoại giao & Cấm vận:** Đàm phán FTA/WTO, vay cứu trợ IMF (kèm điều kiện Thắt lưng buộc bụng), gia nhập Liên minh quân sự (rủi ro *Entanglement*), chiến lược *Hedging*, và đối phó Cấm vận mục tiêu / ngắt SWIFT.

### Unit Test
- `crises.test.ts`: điều kiện kích hoạt chính xác 5 khủng hoảng và hiệu ứng theo cấu hình nhà nước.
- `military.test.ts` & `war.test.ts`: kiểm tra Nghịch lý Coup-proofing và diễn biến mặt trận.
- `police.test.ts`: kiểm tra `undergroundPressure` chạm 100 kích hoạt Cách mạng.
- `recognition.test.ts` & `sanctions.test.ts` & `deck.test.ts`.

### Tiêu chí nghiệm thu
- [ ] Mọi thẻ sự kiện đều có từ khóa Codex gạch chân, rê chuột xem giải thích và mở được Codex Browser tra cứu 45+ thuật ngữ.
- [ ] 5 Khủng hoảng kích hoạt đúng điều kiện và áp dụng đúng hệ số sửa đổi theo Hiến pháp đã chọn.
- [ ] Đảo chính, Chiến tranh biên giới, Ly khai vùng miền (đổi màu đỏ trên bản đồ SVG) và Cấm vận hoạt động thông suốt.

> **Trải nghiệm chơi thử sau Phase 4:** Trải nghiệm đầy đủ một ván chơi chuẩn 32 lượt: đối mặt các bài toán Luật Quốc tế, xử lý khủng hoảng quốc gia, giữ ghế trước tướng lĩnh và siêu cường.

---

## Phase 5: Chế độ Quốc gia mới nổi, Lưu/Tải game, Cân bằng số liệu & Hoàn thiện UI/UX

- **Mục tiêu:** Hoàn thiện chế độ chơi đặc sắc **Quốc gia mới nổi (Newborn State)** với 3 kịch bản khởi đầu, hoàn chỉnh hệ thống Save/Load đa slot + xuất/nhập file, chạy mô phỏng cân bằng số liệu bằng script tự động và trau chuốt trải nghiệm.
- **Phạm vi:** Montevideo 1933, Thang công nhận 4 bậc, Kế thừa quốc gia (nợ/tài sản/đại sứ quán/hiệp ước), 3 ngã rẽ tiền tệ, Quốc tịch (*Zero Option* vs *Sàng lọc*), Học thuyết Hallstein & Ngoại giao Séc/Mềm, 3 kịch bản Newborn, Save/Load 3 slot + Export/Import + Migrations, Cân bằng số liệu, Hướng dẫn tân thủ & Tối ưu UI/UX.

### Danh sách file
- **`[NEW]` Dữ liệu & Script:** `src/data/events/newborn.json` ($\ge 8$ sự kiện đặc thù Newborn State), `scripts/simulate.ts` (chạy mô phỏng hàng loạt ván bằng TSX/Node).
- **`[NEW]` Engine:**
  - `src/engine/newborn/{montevideo,succession,currency,citizenship,motherState}.ts` + `montevideo.test.ts`, `succession.test.ts`, `currency.test.ts`.
  - `src/engine/save/{serialize,migrations}.ts` + `serialize.test.ts`, `migrations.test.ts`.
- **`[NEW]` UI & Hooks:** `src/components/desk/{NewbornPanel,SuccessionDialog}.tsx`, `src/components/screens/{SaveLoadDialog,SettingsDialog,TutorialOverlay}.tsx`, `src/hooks/useStampSound.ts`.
- **`[MODIFY]`:** `src/data/scenarios.ts` (hoàn thiện thông số 3 kịch bản: *Cuộc Ly Hôn Nhung*, *Tro Tàn Độc Lập*, *Hòn Đảo Không Tên*), `src/data/balance.ts` (tinh chỉnh sau mô phỏng), `src/store/useGameStore.ts` (slot save, export/import, migration), `src/engine/turn/endTurn.ts` (bước 10 Newborn), `src/engine/victory.ts` (thắng `survival`, thua `reannexation`), `src/theme/themes.ts` & layout responsive/accessibility.

### Logic chính
1. **Lộ trình Newborn State:**
   - Theo dõi 4 trụ cột *Công ước Montevideo 1933* và thanh `effectiveControl`.
   - Thăng hạng công nhận từng bậc (`unrecognized` $\rightarrow$ `adHoc` $\rightarrow$ `deFacto` $\rightarrow$ `deJure`), mở khóa dần giao thương chính ngạch, FIFA/IOC/UPU/tên miền `.xx`, SWIFT, IMF/WB và bỏ phiếu vào LHQ (vượt quyền Veto).
   - *Kế thừa quốc gia:* Đàm phán % gánh nợ công của Quốc gia cũ (*Cộng hòa Liên hiệp Austrava*) để đổi lấy đại sứ quán/tài sản và đường xuất khẩu; hiệp ước biên giới bắt buộc kế thừa; FTA cũ tự động hết hiệu lực.
   - *3 Kịch bản:* Ly Hôn Nhung (De facto, kiểm soát 90%), Tro Tàn Độc Lập (Ad hoc, approval 85%, tham nhũng cao, dân quân cát cứ), Hòn Đảo Không Tên (Unrecognized, Hallstein, áp lực tái chiếm thường trực, phải dùng Kinh tế xám & Ngoại giao Séc/Siêu cường bảo trợ).
2. **Cân bằng số liệu (`scripts/simulate.ts`):** Chạy $\ge 200$ ván tự động theo 3 chiến lược mẫu (*Cải cách dân chủ*, *Chuyên chế kiểm soát*, *Cân bằng thực dụng*), thống kê tỷ lệ thắng/thua và lượt trung bình, điều chỉnh `balance.ts` sao cho không chiến lược nào thắng $> 60\%$ hoặc thua sớm trước lượt 8 quá $30\%$.

### Unit Test
- `montevideo.test.ts`, `succession.test.ts`, `currency.test.ts`.
- `serialize.test.ts` & `migrations.test.ts`: đảm bảo file save từ các phiên bản cũ hơn được migrate sạch và validate bằng Zod.

### Tiêu chí nghiệm thu
- [ ] Chơi trọn vẹn cả 3 kịch bản *Quốc gia mới nổi* từ lúc tuyên bố độc lập đến khi gia nhập LHQ (hoặc bị tái chiếm).
- [ ] Lưu/Tải 3 slot, Xuất/Nhập file `.json` hoạt động chính xác; file save lỗi định dạng bị từ chối an toàn.
- [ ] Kết quả `scripts/simulate.ts` đạt ngưỡng cân bằng; `npm run build` và `npm run test` pass 100%; UI mượt trên cả Desktop lẫn Mobile.

> **Trải nghiệm chơi thử sau Phase 5:** Phiên bản hoàn chỉnh toàn bộ 8 trụ cột chính trị, 2 chế độ chơi, 3 kịch bản Quốc gia mới nổi, đầy đủ hiệu ứng âm thanh – con dấu – chuyển tông màu và lưu trữ đa slot.

---

## Bảng tóm tắt 5 Giai đoạn

| Phase | Tính năng chính | Số file mới (ước tính) | Test chính | Có thể chơi gì sau Phase |
| :--- | :--- | :---: | :--- | :--- |
| **Phase 1** | Khởi tạo dự án, Design System, Wizard Hiến pháp 7 bước, `GameState` lõi | ~58 | `rng`, `validateSetup`, `modifiers`, `createInitialState`, `data` | Thiết kế Hiến pháp, xem Dashboard 3 cột, qua các Quý |
| **Phase 2** | Kinh tế, Thuế (Laffer), Ngân sách 5 Bộ, Cây Chính sách 30 ô, Tờ trình Xung đột | ~26 | `taxes`, `budget`, `debt`, `policyTree`, `conditions`, `effects`, `endTurn` | Điều hành kinh tế, mở chính sách, phân xử xung đột, báo cáo Q4 |
| **Phase 3** | Tam quyền (Quốc hội 6 hệ thống bầu cử, Bảo hiến), Hành chính, 6 Phe, Truyền thông | ~32 | 6 hệ thống bầu cử, `parliament`, `court`, `constitution`, `factions`, `media`, `perception` | Vận động dự luật, đối đầu Tòa án, bầu cử, kiểm duyệt/bẫy mù |
| **Phase 4** | 20+ Thẻ Lưỡng nan, 5 Khủng hoảng, Quân đội/Cảnh sát/Tình báo, Ngoại giao & Cấm vận | ~24 | `crises`, `military`, `war`, `police`, `recognition`, `sanctions`, `deck` | Chơi trọn vẹn ván chuẩn 32 lượt với đầy đủ khủng hoảng & đối ngoại |
| **Phase 5** | Chế độ Quốc gia mới nổi (3 kịch bản), Save/Load, Mô phỏng cân bằng, Hoàn thiện UX | ~17 | `montevideo`, `succession`, `currency`, `serialize`, `migrations` | Sinh tồn từ vùng ly khai lên LHQ, lưu/tải đa slot, bản hoàn chỉnh |

---

## Rủi ro & Biện pháp giảm thiểu

1. **Khối lượng nội dung tiếng Việt lớn (20+ thẻ, 30 ô chính sách, 45+ Codex):** Tách hoàn toàn sang JSON + kiểm tra schema tự động bằng Zod (`data.test.ts`) để tránh lỗi chính tả khóa/chỉ số khi nhập liệu.
2. **Cân bằng số liệu giữa nhiều hệ thống chéo:** Gom toàn bộ hệ số vào `src/data/balance.ts` và dùng `scripts/simulate.ts` chạy 200+ ván tự động ở Phase 5 để tinh chỉnh thay vì đoán bằng tay.
3. **Đứt gãy cấu trúc Save qua các Phase:** Định nghĩa đầy đủ các slice của `GameState` ngay từ Phase 1 với giá trị mặc định, kết hợp `version` + `migrations.ts`.
4. **Hiệu năng tính *Preview Impact* khi rê chuột:** Chạy engine trên bản sao nông các slice cần thiết (bỏ qua RNG nặng) và memoize theo `(turn, optionId)`.

---

## Quyết định cần người dùng duyệt trước khi bắt đầu Phase 1

1. **Tailwind CSS v3.4 + shadcn/ui:** Dùng Tailwind v3.4 (ổn định nhất với shadcn/ui) thay vì v4.
2. **Định dạng dữ liệu:** Nội dung sự kiện, cây chính sách, codex, tít báo lưu dạng `.json` (validate bằng Zod); cấu hình thể chế/vùng/quốc gia lưu dạng `.ts` có kiểu chặt.
3. **Phạm vi lựa chọn Khởi tạo Quốc gia:** 5 cấu trúc nhà nước, 9 hình thức chính thể, 6 hệ thống bầu cử (+ `none`), 4 mô hình bảo hiến, 2 hệ thống pháp luật (đầy đủ như các tài liệu mở rộng trong `/docs`).
4. **Đơn vị Ngân sách:** Dùng đơn vị **"tỷ"** (tiền tệ giả tưởng); các hiệu ứng ghi `"Ngân sách -X%"` trong tài liệu được quy đổi thành `-X%` doanh thu năm cơ sở (`annualRevenueBaseline`).
5. **Độ dài ván chơi chuẩn:** Tối đa 32 lượt (8 năm), mỗi nhiệm kỳ bầu cử dài 4 năm (16 lượt).
6. **Hệ thống tên giả tưởng:** Sử dụng 6 vùng lãnh thổ và 6 quốc gia giả tưởng đã đề xuất ở Mục 13 của `ARCHITECTURE.md` (hoặc anh/chị có thể yêu cầu đổi tên).
7. **File quy tắc `AGENTS.md.txt`:** Hiện file đang có đuôi `.txt`; anh/chị có đồng ý đổi tên thành `AGENTS.md` ở Phase 1 để công cụ tự động nhận diện quy tắc không (tạm thời trong bước này vẫn giữ nguyên).
