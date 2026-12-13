# Kế hoạch Triển khai — *Quốc gia mới* (8 Giai đoạn)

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

## Phase 1: Khởi tạo dự án, Design System, Màn hình Khởi tạo Quốc gia & `GameState` lõi `[ĐÃ HOÀN THÀNH]`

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

## Phase 2: Vòng lặp Gameplay theo lượt, Dashboard chỉ số, Ngân sách, Bộ/Ngành & Cây Chính sách `[ĐÃ HOÀN THÀNH]`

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

## Phase 6: Kinh tế Vĩ mô Chuyên sâu, Chiến lược Công nghiệp, Nhân khẩu học & Tài nguyên – Năng lượng – Khí hậu

- **Mục tiêu:** Nâng cấp lớp kinh tế từ cân đối ngân sách cơ bản thành mô hình vĩ mô đa chiều: cặp GDP Danh nghĩa vs. GDP PPP, Đường cong Phillips & Định luật Okun (Lạm phát – Thất nghiệp), Hệ số Gini, Chiến lược Công nghiệp (FDI – Startup/Kỳ lân – Công nghệ lõi & Lá chắn Silicon), Tháp Dân số 3 nhóm tuổi và An ninh Năng lượng – Bệnh Hà Lan – Biến đổi Khí hậu (CBAM).
- **Phạm vi:** Tích hợp 4 tài liệu mở rộng (`Chỉ số kinh tế.txt`, `Chiến lược công nghiệp.txt`, `Nhân khẩu học.txt`, `Tài nguyên Chiến lược, Biến đổi Khí hậu & An ninh Năng lượng.txt`), gom toàn bộ điều khiển/biểu đồ vào một Hub chuyên biệt (`MacroHub`) để màn hình chính không bị ngộp số liệu, kèm Báo cáo Kiểm toán Cuối nhiệm kỳ.

### Danh sách file
- **`[NEW]` Dữ liệu:** `src/data/events/industrialDemographicsResources.json` (6 thẻ Lưỡng nan: 2 Công nghệ *Chuyển trụ sở Kỳ lân* / *Tối hậu thư Chip*, 2 Dân số *Thế hệ Bạc* / *Chảy máu chất xám*, 2 Tài nguyên & Khí hậu *Mỏ Đất hiếm* / *Đóng cửa Điện than*).
- **`[NEW]` Engine:**
  - `src/engine/economy/macroExtended.ts` + `macroExtended.test.ts` (GDP PPP, Lãi suất `R`, Tỷ giá `E`, Đường cong Phillips, Okun, Gini, Kiểm toán cuối nhiệm kỳ).
  - `src/engine/economy/industrial.ts` + `industrial.test.ts` (dòng vốn FDI, Startup $\rightarrow$ Kỳ lân, Công nghệ lõi `Core_Tech`, Lá chắn Silicon $\ge 75$).
  - `src/engine/economy/demographics.ts` + `demographics.test.ts` (TFR, 3 nhóm tuổi `young`/`working`/`elderly`, 4 giai đoạn Dân số, di cư ròng đồng bộ sang `state.population`).
  - `src/engine/economy/resourcesClimate.ts` + `resourcesClimate.test.ts` (Trữ lượng tài nguyên, Bệnh Hà Lan, Cung–Cầu năng lượng 3 nguồn, CBAM, xác suất thiên tai).
- **`[NEW]` UI:**
  - `src/components/desk/MacroHub.tsx` (Tab "Báo cáo Vĩ mô – Bộ Tài chính" gồm 4 sub-tab biểu đồ Recharts: *Vĩ mô & Tiền tệ*, *Công nghiệp & Công nghệ*, *Tháp Dân số*, *Tài nguyên & Khí hậu*).
  - `src/components/screens/AuditScorecard.tsx` (Bảng đối chiếu chỉ số bề nổi vs. thực chất cuối nhiệm kỳ).
- **`[MODIFY]`:** `src/types/{stats,economy,game}.ts` (thêm optional slices Phase 6 & nâng `version`), `src/data/{balance,codex.json,schemas,data.test}.ts` (bổ sung thuật ngữ Codex mới), `src/engine/economy/{gdp,inflation,debt}.ts` & `src/engine/turn/endTurn.ts` (tích hợp pipeline vĩ mô – công nghiệp – dân số – khí hậu mà vẫn giữ 4 loại thuế + Laffer Phase 2), `src/store/useGameStore.ts` (actions chỉnh `interestRate`, `exchangeRate`, `programSpending`, `energyMix`, `retireAge`, `immigrationPolicy`, `resExploit`, `techTransfer`, `antitrust`).

### Logic chính
1. **Đồng bộ thang đo & ngân sách:** Chuẩn hóa mọi tỷ lệ về cùng hệ quy chiếu (`ruleOfLaw`, `corruption`, `redTape`, `eduQuality`, `greenRatio` thang `0–100`; `gdpGrowth`, `inflation` thang `%/năm`). Các khoản chi chuyên sâu (`G_rd`, `G_green`, `Natal_Bonus`, `G_edu`, `G_health`) được tách minh bạch hoặc ánh xạ tỷ lệ từ 5 Bộ để không tính trùng chi tiêu.
2. **Đánh đổi Vĩ mô & Bẫy Kinh tế:** Phá giá tiền tệ (`E < 1`) kích thích `GDP_nom` nhưng bào mòn `GDP_ppp`; thuế DN thấp hút FDI nhưng đẩy `Gini > 50` gây đình công; Đình lạm xảy ra khi vừa in tiền vừa bị đứt chuỗi cung ứng/cấm vận.
3. **Lá chắn Silicon & Tháp Dân số:** Khi `Core_Tech >= 75`, giảm 60% thiệt hại cấm vận và tăng mạnh vị thế. Dân số chuyển dịch qua 4 giai đoạn (*Bùng nổ Trẻ* $\rightarrow$ *Dân số Vàng* $\rightarrow$ *Chưa giàu đã già* $\rightarrow$ *Siêu già hóa*), tạo độ trễ 20–60 Quý cho quyết sách khuyến sinh.
4. **Bệnh Hà Lan & Khí hậu:** Xuất khẩu tài nguyên vượt 15% GDP làm tăng giá nội tệ `E`, kìm hãm `Core_Tech` và tăng tham nhũng; `Climate_Risk > 40` kích hoạt thiên tai mất đất & ngân sách, `Green_Ratio < 30` bị đánh thuế CBAM khi có FTA.

### Unit Test
- `macroExtended.test.ts`: kiểm tra đánh đổi `GDP_nom` vs `GDP_ppp`, Phillips/Okun, Gini vượt 50 và phát hiện Đình lạm.
- `industrial.test.ts`: kiểm tra thu hút/rút chạy FDI, tiến hóa Kỳ lân, và kích hoạt Lá chắn Silicon tại `Core_Tech >= 75`.
- `demographics.test.ts`: kiểm tra TFR, chuyển dịch 3 nhóm tuổi, ngưỡng Dân số Vàng (`Dep_Ratio < 0.55`) và đồng bộ di cư.
- `resourcesClimate.test.ts`: kiểm tra Bệnh Hà Lan khi `Res_Rev / GDP > 0.15`, thiếu điện gây tụt GDP và thuế CBAM.

### Tiêu chí nghiệm thu
- [ ] Giao diện `MacroHub` hiển thị đầy đủ 4 sub-tab biểu đồ Recharts mượt mà, màn hình chính Dashboard vẫn giữ gọn gàng.
- [ ] Đạt `Core_Tech >= 75` kích hoạt huy hiệu *Lá chắn Silicon* và giảm 60% tác động cấm vận thực tế.
- [ ] Bảng `AuditScorecard` cuối nhiệm kỳ đối chiếu chính xác chỉ số bề nổi và chỉ số thực chất.

> **Trải nghiệm chơi thử sau Phase 6:** Điều hành một nền kinh tế vĩ mô thực thụ với đầy đủ cạm bẫy tỷ giá, bất bình đẳng, già hóa dân số, bệnh Hà Lan và cuộc đua công nghệ bán dẫn/năng lượng sạch.

---

## Phase 7: Nội các Có Cái tôi (Cabinet AI) & Hệ thống Di sản Hậu nhiệm kỳ (Legacy & Historiography)

- **Mục tiêu:** Thổi hồn nhân sự vào 5 Bộ ngành qua 5 Bộ trưởng có Năng lực, Trung thành, Tham vọng, Tham nhũng riêng và Hệ tư tưởng đối lập; đồng thời xây dựng màn hình kết thúc giàu chiều sâu lịch sử với mô phỏng 30 năm hậu nhiệm kỳ và hiệu ứng "Viết lại Lịch sử".
- **Phạm vi:** Tích hợp `Hệ thống Cố vấn & Nhân vật Nội các có Cái tôi (Cabinet AI).txt` và `Hệ thống Di sản Hậu nhiệm kỳ.txt`.

### Danh sách file
- **`[NEW]` Dữ liệu:**
  - `src/data/ministers.ts` (pool 15–20 nhân vật Bộ trưởng cho 5 Bộ với đủ 5 hệ tư tưởng `MARKET`, `WELFARE`, `HAWK`, `REFORM`, `CRONY`).
  - `src/data/legacyArchetypes.ts` (12–16 danh hiệu sử học tiêu biểu như *Người Kiến Tạo Pháp Quyền*, *Kiến Trúc Sư Thần Kỳ Kinh Tế*, *Bạo Chúa Thực Dụng*, *Kẻ Dân Túy Phá Sản*, *Cha Đẻ Lập Quốc*, *Kẻ Đào Mồ Thể Chế* kèm mẫu trích dẫn Sách Giáo khoa).
  - `src/data/events/cabinetEvents.json` (tối hậu thư ngân sách Bộ, rò rỉ hồ sơ mật, từ chức công khai, bê bối Bộ trưởng).
- **`[NEW]` Engine:**
  - `src/engine/cabinet/{cabinetAi,efficiency,appoint}.ts` + `cabinetAi.test.ts` (tính `Eff_M`, biến động `Loyalty_i`, 4 trigger phản bội/từ chức/đảo chính, bổ nhiệm & sa thải "Vật tế thần", ràng buộc ghế liên minh ở Đại nghị).
  - `src/engine/legacy/{fastForward,historiography,archetypes}.ts` + `legacy.test.ts` (tính `Foundation_Score`, kết cục 30 năm `GOLDEN_AGE | STAGNATION | COLLAPSE`, `Historian_Bias`, `Final_Legacy_Score`, mở khóa danh hiệu).
- **`[NEW]` UI:**
  - `src/components/desk/CabinetPanel.tsx` (xem hồ sơ 5 Bộ trưởng, thanh Trung thành/Tham vọng, nút Bổ nhiệm thay thế hoặc Sa thải Vật tế thần).
  - `src/components/screens/{LegacyScreen,HallOfFameDialog}.tsx` (màn hình Sách Giáo khoa Lịch sử 30 năm sau & phòng trưng bày danh hiệu sưu tầm).
- **`[MODIFY]`:** `src/engine/economy/budget.ts`, `src/engine/policies/implementation.ts`, `src/engine/security/military.ts`, `src/engine/turn/endTurn.ts` (nhân `Eff_M` vào hiệu suất Bộ và chạy `cabinetAi` mỗi Quý), `src/engine/victory.ts` (kích hoạt tính Di sản & lưu Hall of Fame vào `localStorage` `quoc-gia-moi:legacy`).

### Logic chính
1. **Nghịch lý Nhân sự & Hiệu suất `Eff_M`:** `Eff_M = 0.5 + Comp/10 - 0.3*(Corrupt/100)` nhân trực tiếp vào thu thuế (Tài chính), sức chiến đấu (Quốc phòng), pháp quyền (Tư pháp). Ở chính thể Đại nghị, sa thải Bộ trưởng thuộc đảng liên minh nhỏ sẽ làm tan vỡ liên minh ngay lập tức.
2. **Hành vi Cabinet AI:** Bộ trưởng có `Loyalty < 35` & `Ambition >= 6` có xác suất rò rỉ hồ sơ mật; `Loyalty < 20` tự ý họp báo từ chức (`Approval -15`, `PC -10`); `Loyalty < 15` & `Ambition >= 7–8` kích hoạt Đảo chính hoặc Bất tín nhiệm. Dùng chiêu *Vật tế thần* dập 50% thiệt hại bê bối nhưng trừ `-12` Loyalty của 4 Bộ trưởng còn lại.
3. **Bức Màn Thời Gian 30 năm & Viết lại Lịch sử:** Tính `Foundation_Score` từ Pháp quyền, Công nghệ lõi, Nhân lực, Nợ công, Già hóa và Tham nhũng để xác định quốc gia hóa rồng hay sụp đổ sau 30 năm; sau đó nhân `Historian_Bias` (`+1.25` đến `-1.50`) theo cách rời ghế (`TERM_END`, `LOST_ELECTION`, `COUP_OR_REVOLT`) để sinh đoạn nhận định Sách Giáo khoa.

### Unit Test
- `cabinetAi.test.ts`: kiểm tra công thức `Eff_M`, giảm `Loyalty` theo thời gian khi `Ambition` cao, trigger rò rỉ/từ chức/đảo chính, và phạt `-12` Loyalty toàn nội các khi sa thải Vật tế thần.
- `legacy.test.ts`: kiểm tra `Foundation_Score`, phân loại `GOLDEN_AGE | STAGNATION | COLLAPSE`, `Historian_Bias` theo 3 `Exit_Type` và khớp điều kiện 12–16 danh hiệu sử học.

### Tiêu chí nghiệm thu
- [ ] Quản lý, bổ nhiệm và sa thải được 5 Bộ trưởng trên `CabinetPanel`; thông số `Eff_M` tác động rõ lên ngân sách và chính sách.
- [ ] Kết thúc ván chơi hiển thị `LegacyScreen` dạng trang Sách Giáo khoa Lịch sử kèm danh hiệu sưu tầm được lưu bền vững.

> **Trải nghiệm chơi thử sau Phase 7:** Đấu trí nhân sự với những Bộ trưởng tài năng nhưng tham vọng ngay trong Nội các, và đón nhận phán quyết của lịch sử 30 năm sau khi rời nhiệm sở.

---

## Phase 8: Thế giới Đa cực, Chơi Nối tiếp (Dynasty), 4 Kịch bản Bất đối xứng & Chế độ Lưu vong (Government-in-Exile)

- **Mục tiêu:** Hoàn thiện lớp giá trị chơi lại tối đa với trật tự thế giới biến động theo chu kỳ, chế độ chơi nối tiếp nhiều thế hệ (Dynasty), 4 kịch bản thử thách bất đối xứng và chế độ chơi ngược *Chính phủ Lưu vong* khi bị lật đổ hoặc thua bầu cử.
- **Phạm vi:** Tích hợp `Chế độ Chơi nối tiếp hoặc Đa cực (Asymmetric Scenarios).txt` và `Chế độ chơi Ngược Nhà Lãnh đạo Lưu vong  Phe Đối lập (Government-in-Exile).txt`.

### Danh sách file
- **`[NEW]` Dữ liệu:**
  - `src/data/asymmetricScenarios.ts` (4 kịch bản: *Con Bệnh Của Khu Vực*, *Lời Nguyền Vàng Đen*, *Tiền Đồn Giữa Hai Làn Đạn*, *Cuộc Di Tản Khí Hậu*).
  - `src/data/events/exileEvents.json` ($\ge 8$ sự kiện đặc thù lưu vong: kiện tụng tài sản đóng băng, kiều hối hải ngoại, thương lượng nội gián quân đội, đàm phán LHQ).
  - `src/data/events/multipolarEvents.json` (sự kiện dịch chuyển trật tự thế giới giữa *Rules-Based*, *Cold War* và *Anarchy*).
- **`[NEW]` Engine:**
  - `src/engine/world/globalOrder.ts` + `globalOrder.test.ts` (hệ số `RULES_BASED`, phạt đi dây `COLD_WAR`, giảm 60% sức mạnh Pháp quyền ở `ANARCHY`).
  - `src/engine/legacy/dynasty.ts` + `dynasty.test.ts` (đóng băng state +20 năm cho *Chuyển giao Hòa bình* hoặc +5 năm cho *Cú sốc Đổi chế độ*, thừa hưởng nợ/công nghệ/dân số, reset PC & Nội các).
  - `src/engine/exile/{exileTurn,exileInit,restoration}.ts` + `exile.test.ts` (tính `Exile_Fund`, suy giảm `Legitimacy`, tăng giảm `Network` & `Enemy_Instab`, kiểm tra 3 con đường Phục quốc).
- **`[NEW]` UI:**
  - `src/components/exile/{ExileDashboard,ExileAllocationPanel,RestorationDialog}.tsx` (giao diện 4 chỉ số Lưu vong & 4 thanh phân bổ mặt trận Ngoại giao / Truyền thông / Phá hoại / Vũ trang).
  - `src/components/right/WorldOrderBadge.tsx` (hiển thị Trật tự Thế giới hiện hành & mức căng thẳng toàn cầu).
- **`[MODIFY]`:** `src/components/setup/SetupWizard.tsx` (bổ sung chọn 4 Kịch bản Bất đối xứng & tùy chọn bật Thế giới Đa cực), `src/components/screens/LegacyScreen.tsx` (nút "Chơi nối tiếp — Thế hệ mới"), `src/components/screens/GameOverScreen.tsx` (nút "Tiếp tục với tư cách Chính phủ Lưu vong" khi bị đảo chính/tái chiếm/thua cử), `src/engine/turn/endTurn.ts` (rẽ nhánh `endExileTurn` khi `status === 'exile'`), `src/engine/save/migrations.ts` & `scripts/simulate.ts` (hỗ trợ save v8 và mô phỏng mở rộng).

### Logic chính
1. **Thế giới Đa cực (`World_Order`):** Tự động dịch chuyển theo chu kỳ hoặc sự kiện lớn: *Rules-Based* nhân `1.5x` hiệu quả hút FDI từ Pháp quyền; *Cold War* phạt đi dây trung lập (`|Hegemon_A - Hegemon_B| < 20`) và thưởng viện trợ `+3% GDP` kèm cấm vận từ phe kia nếu chọn phe; *Anarchy* giảm hiệu lực Pháp quyền còn `0.4x`, nhân đôi nguy cơ xâm phạm EEZ và nhân `1.5x` giá trị `Core_Tech`.
2. **Chơi Nối tiếp (`Dynasty`):** Giữ nguyên toàn bộ nền tảng vật chất (`GDP`, `Debt`, `Core_Tech`, `Res_Stock`, `Climate_Risk`, 3 nhóm tuổi dân số), chuyển giao sang lãnh đạo mới với `PC = 50`, `Pop = 60` ("tuần trăng mật"), Nội các mới và buff/debuff di sản (*Gánh nặng Nợ cũ*, *Lá chắn Silicon*).
3. **Chế độ Lưu vong (`status === 'exile'`):** Đổi bảng điều khiển sang 4 chỉ số (*Quỹ Lưu vong*, *Tính Chính danh*, *Mạng lưới Ngầm*, *Bất ổn Địch*). Mỗi Quý phân bổ quỹ vào 4 mặt trận; chạm `Legitimacy <= 0` hoặc phá sản là Game Over vĩnh viễn; đạt ngưỡng của 1 trong 3 con đường (*Cách mạng Nhung*, *Đảo chính Ngược*, *Hòa giải Quốc tế*) sẽ Phục quốc trở lại Dashboard cầm quyền.

### Unit Test
- `globalOrder.test.ts`: kiểm tra trọng số của 3 trạng thái `World_Order` và phạt đi dây trong `COLD_WAR`.
- `dynasty.test.ts`: kiểm tra bảo toàn chỉ số vật chất + reset đúng PC/Nội các khi sang thế hệ mới.
- `exile.test.ts`: kiểm tra công thức `Exile_Fund`, suy giảm `Legitimacy`, điều kiện thua và cả 3 điều kiện Phục quốc.

### Tiêu chí nghiệm thu
- [ ] Chơi và hoàn thành mục tiêu đặc thù của cả 4 Kịch bản Bất đối xứng.
- [ ] Sau khi thua cử/đảo chính có thể chuyển sang *Chính phủ Lưu vong*, điều hành 4 mặt trận và phục quốc thành công quay lại Dashboard chính.
- [ ] Chuyển giao sang thế hệ mới ở `Dynasty Mode` giữ nguyên di sản nợ/dân số/công nghệ từ ván trước; `npm run build` và `npm run test` pass 100%.

> **Trải nghiệm chơi thử sau Phase 8:** Phiên bản tối hậu của *Quốc gia mới* — từ kiến tạo Hiến pháp, xoay xở kinh tế vĩ mô – nhân khẩu học – khí hậu, đấu trí với Nội các, đến nối tiếp nhiều thế hệ hoặc phục quốc từ lưu vong trong một thế giới đa cực luôn biến động.

---

## Bảng tóm tắt 8 Giai đoạn

| Phase | Tính năng chính | Số file mới (ước tính) | Test chính | Có thể chơi gì sau Phase |
| :--- | :--- | :---: | :--- | :--- |
| **Phase 1** | `[ĐÃ XONG]` Khởi tạo dự án, Design System, Wizard Hiến pháp 7 bước, `GameState` lõi | ~58 | `rng`, `validateSetup`, `modifiers`, `createInitialState`, `data` | Thiết kế Hiến pháp, xem Dashboard 3 cột, qua các Quý |
| **Phase 2** | `[ĐÃ XONG]` Kinh tế, Thuế (Laffer), Ngân sách 5 Bộ, Cây Chính sách 30 ô, Tờ trình Xung đột | ~26 | `taxes`, `budget`, `debt`, `policyTree`, `conditions`, `effects`, `endTurn` | Điều hành kinh tế, mở chính sách, phân xử xung đột, báo cáo Q4 |
| **Phase 3** | Tam quyền (Quốc hội 6 hệ thống bầu cử, Bảo hiến), Hành chính, 6 Phe, Truyền thông | ~32 | 6 hệ thống bầu cử, `parliament`, `court`, `constitution`, `factions`, `media`, `perception` | Vận động dự luật, đối đầu Tòa án, bầu cử, kiểm duyệt/bẫy mù |
| **Phase 4** | 20+ Thẻ Lưỡng nan, 5 Khủng hoảng, Quân đội/Cảnh sát/Tình báo, Ngoại giao & Cấm vận | ~24 | `crises`, `military`, `war`, `police`, `recognition`, `sanctions`, `deck` | Chơi trọn vẹn ván chuẩn 32 lượt với đầy đủ khủng hoảng & đối ngoại |
| **Phase 5** | Chế độ Quốc gia mới nổi (3 kịch bản), Save/Load, Mô phỏng cân bằng, Hoàn thiện UX | ~17 | `montevideo`, `succession`, `currency`, `serialize`, `migrations` | Sinh tồn từ vùng ly khai lên LHQ, lưu/tải đa slot, bản chuẩn hoàn chỉnh |
| **Phase 6** | Vĩ mô chuyên sâu (PPP, Phillips, Gini), Công nghiệp & Lá chắn Silicon, Nhân khẩu học, Tài nguyên/Năng lượng/Khí hậu | ~14 | `macroExtended`, `industrial`, `demographics`, `resourcesClimate` | Cân bằng tỷ giá/lạm phát, đua công nghệ lõi, tránh bẫy già hóa & CBAM |
| **Phase 7** | Nội các Có Cái tôi (5 Bộ trưởng AI), Di sản Hậu nhiệm kỳ (Fast-Forward 30 năm & Viết lại Lịch sử) | ~13 | `cabinetAi`, `legacy` | Đấu trí nhân sự Bộ trưởng, xem Sách Giáo khoa Lịch sử & sưu tầm Danh hiệu |
| **Phase 8** | Thế giới Đa cực, Chơi Nối tiếp (Dynasty), 4 Kịch bản Bất đối xứng & Chế độ Chính phủ Lưu vong | ~14 | `globalOrder`, `dynasty`, `exile` | Chơi nối tiếp nhiều thế hệ, thử thách 4 kịch bản khó, phục quốc từ lưu vong |

---

## Rủi ro & Biện pháp giảm thiểu

1. **Khối lượng nội dung tiếng Việt lớn (30+ thẻ, 30 ô chính sách, 60+ Codex, 15+ Bộ trưởng):** Tách hoàn toàn sang JSON/TS có kiểu chặt + kiểm tra schema tự động bằng Zod (`data.test.ts`) để tránh lỗi chính tả khóa/chỉ số khi nhập liệu.
2. **Cân bằng số liệu giữa nhiều hệ thống chéo:** Gom toàn bộ hệ số vào `src/data/balance.ts` và dùng `scripts/simulate.ts` chạy 200+ ván tự động ở Phase 5 (và cập nhật lại ở Phase 8) để tinh chỉnh thay vì đoán bằng tay.
3. **Đứt gãy cấu trúc Save qua các Phase:** Giữ các slice Phase 6–8 ở dạng optional trên `GameState` kết hợp nâng `version` + `migrations.ts` để save từ Phase 1–5 vẫn nạp sạch ở Phase 6–8.
4. **Ngộp giao diện (UI Bloat) khi thêm Vĩ mô, Dân số, Khí hậu:** Gom toàn bộ 4 hệ thống Phase 6 vào `MacroHub` (tab chuyên biệt trong Desk) và giữ cột trái Dashboard tối giản với 5 chỉ số cốt lõi.
5. **Xung đột công thức kinh tế giữa Phase 2 và Phase 6:** Giữ 4 loại thuế + Laffer Phase 2 làm trục thu ngân sách; chuẩn hóa toàn bộ thang đo (`0–100` vs `0–1`, `%/năm` vs `%/quý`) tại lớp adapter trong engine Phase 6 và tách riêng chi chương trình (`G_rd`, `G_green`, `Natal_Bonus`) để không tính trùng chi 5 Bộ.
6. **Hiệu năng tính *Preview Impact* khi rê chuột:** Chạy engine trên bản sao nông các slice cần thiết (bỏ qua RNG nặng) và memoize theo `(turn, optionId)`.

---

## Các điểm cần thống nhất trước khi bắt đầu Phase 3

1. **Giữ gọn Phase 3–5:** Toàn bộ 8 tài liệu mới được dồn sang Phase 6–8 (không chèn vào Phase 3–5) để giữ đúng nhịp độ và độ ổn định của lõi Tam quyền, Khủng hoảng và Quốc gia mới nổi.
2. **Quy ước chuẩn hóa công thức Kinh tế (Phase 2 vs. Phase 6):**
   - Giữ nguyên 4 loại thuế (DN, Thu nhập, VAT, Tài sản) và đường cong Laffer đạt đỉnh tại ~40% đã làm ở Phase 2.
   - Quy chuẩn toàn bộ chỉ số về hệ quy chiếu chung của codebase (`ruleOfLaw`, `corruption`, `redTape` thang `0–100`, engine tự chia `/100` khi tính; `gdpGrowth` và `inflation` hiển thị theo `%/năm` và chia `/4` khi tính theo Quý).
   - Các khoản chi chuyên sâu mới (`G_rd`, `G_green`, `Natal_Bonus`) sẽ được cấu hình tách bạch hoặc ánh xạ phần trăm từ ngân sách Bộ tương ứng để không bị trừ tiền 2 lần.
3. **Song hành 2 lớp Dân số:** Giữ `state.population` (3 nhóm pháp lý: `citizens`, `foreigners`, `stateless`) để tính Khế ước xã hội & Quốc tịch (Newborn), và bổ sung `state.demographics` (3 nhóm tuổi: `young`, `working`, `elderly`) ở Phase 6; dòng di cư ròng `netMigration` đồng bộ sang cả hai.
4. **Tính tương thích Save:** Các slice của Phase 6–8 đều là optional trên `GameState` và được cấp giá trị mặc định qua `migrateSave` khi nâng phiên bản.
5. **Mốc tiếp theo:** Sau khi anh/chị duyệt bản kế hoạch 8 Phase này, bước kế tiếp sẽ bắt tay ngay vào triển khai **Phase 3 (Tam quyền phân lập, 6 hệ thống bầu cử, Hành chính, 6 Nhóm lợi ích & Truyền thông)**.
