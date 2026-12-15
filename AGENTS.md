# Project Rules: Political & Statecraft Web Game

## 1. Ngôn ngữ & Trải nghiệm
- Toàn bộ giao diện (UI), tên chỉ số, sự kiện, nút bấm và văn bản trong game phải viết bằng **Tiếng Việt** chuẩn xác theo thuật ngữ luật học và khoa học chính trị trong thư mục `/docs`.
- Không được viết dữ liệu giả sơ sài (như "Event 1", "Lorem ipsum", "TODO"). Mọi dữ liệu mẫu phải có nội dung thực tế bám sát tài liệu `/docs`.

## 2. Nguyên tắc Kiến trúc (Data-Driven & Modular)
- Tách biệt hoàn toàn **Game Engine / Logic tính toán** (pure TypeScript functions) khỏi **Giao diện (UI Components)**.
- Tách toàn bộ nội dung tĩnh (Thẻ sự kiện, Cây chính sách, Danh sách Bộ/Ngành, Cấu hình Chính thể, Nhóm lợi ích, Quốc gia láng giềng) ra các file dữ liệu riêng (`src/data/...`) để dễ mở rộng.
- Luôn tuân thủ Tech Stack đã ghi trong `docs/Đề xuất Công nghệ.txt` và phong cách giao diện trong `docs/Phong cách Thể hiện (UXUI).txt`.

## 3. Quy trình kiểm chứng bắt buộc (Definition of Done)
- Trước khi báo hoàn thành bất kỳ tính năng hay giai đoạn nào, Agent bắt buộc phải:
  1. Chạy kiểm tra lỗi biên dịch TypeScript & build (`npm run build` hoặc tương đương) đảm bảo 0 lỗi.
  2. Viết và chạy unit test cho các công thức tính toán cốt lõi (ngân sách, bầu cử, chỉ số, kiểm tra hợp hiến).
  3. Mở ứng dụng trên trình duyệt để kiểm tra trực quan giao diện không bị vỡ layout, không có lỗi Console.
  4. Mọi phiên làm việc sau khi chỉnh sửa code/dữ liệu và chạy test pass bắt buộc phải cập nhật lại `AI_CONTEXT.md` (các phần kiến trúc/số liệu bị ảnh hưởng và mục Nhật ký thay đổi) để tài liệu luôn đồng bộ 100% với codebase.