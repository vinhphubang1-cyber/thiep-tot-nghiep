# Quy Tắc Thiết Kế — Thư Mời Lễ Tốt Nghiệp (Minimal Editorial Print)

Tài liệu này định nghĩa bộ quy chuẩn thiết kế bắt buộc cho toàn bộ dự án web thiệp mời lễ tốt nghiệp theo tinh thần **tối giản, sang trọng, có hồn như ấn phẩm in từ studio thiết kế thực thụ**. Mọi thành phần giao diện, bố cục và chuyển động phải tuân thủ nghiêm ngặt các nguyên tắc dưới đây.

## 1. Phong Cách Chủ Đạo
- **Tinh thần:** Ấn phẩm in nghệ thuật tối giản trên giấy mỹ thuật — nhiều khoảng thở, bố cục mạch lạc, chữ ít nhưng đắt giá, cảm giác chạm giấy chân thực.
- **Nền ngoài desktop:** `#E5DDD0` (`--color-desk-linen`).
- **Nền giấy mỹ thuật bên trong:** `#F4EFE6` (`--color-paper-stock`) phủ vân giấy nhẹ (*subtle paper grain*) và độ sáng tối tự nhiên như tờ giấy thật dưới ánh sáng dịu.
- **Ưu tiên điện thoại (Mobile-first):** Khung nội dung chuẩn `max-w-[430px] mx-auto`, căn giữa trên màn hình máy tính với độ nổi mềm tự nhiên.

## 2. Bảng Màu Bắt Buộc
- **Nền ngoài desktop:** `#E5DDD0` (`--color-desk-linen`)
- **Nền giấy bên trong:** `#F4EFE6` (`--color-paper-stock`)
- **Xanh Navy học thuật:** `#1B2A4A` (`--color-academic-navy`) — màu chủ đạo cho đai giấy niêm phong, tiêu đề, tên riêng, nút chức năng tối giản.
- **Đỏ dấu mộc:** `#B83B2A` (`--color-stamp-red`) — dùng cho dấu sáp nóng chảy, con dấu mộc cao su và dòng dẫn ngắn.
- **Vàng đồng cổ:** `#C89B3C` (`--color-antique-gold`) — dùng thật tiết chế cho đường chỉ mảnh trên đai giấy.
- **Chữ mực chính:** `#1F242D` (`--color-ink-primary`).
- **Chữ phụ:** `#5A6270` (`--color-ink-muted`).

## 3. Typography (Đúng 2 Google Fonts Tiếng Việt)
- **Tiêu đề & Tên riêng (Display):** `Fraunces` (optical size mềm mại, thanh thoát) — **ưu tiên viết Title Case** (hoa đầu chữ, ví dụ *"Lễ Tốt Nghiệp"*) thay vì viết HOA toàn bộ.
- **Nội dung & Dấu mộc (Body / UI):** `Be Vietnam Pro` — rõ ràng, hiện đại, tối ưu tiếng Việt trên điện thoại.
- **Cấm dùng** `Playfair Display`, `JetBrains Mono`, `Patrick Hand`.

## 4. Quy Tắc Anti-AI-Slop (Cấm Tuyệt Đối)
- **CẤM** thêm các nhãn trang trí vô nghĩa hoặc giả lập hồ sơ như `NO. 2026`, `FIG. 01`, `VOL.`, `ACADEMIC DISPATCH`, `HỒ SƠ`.
- **CẤM** lạm dụng dấu chấm tròn `•` lặp lại nhiều lần để ngăn cách chữ.
- **CẤM** hiệu ứng gõ chữ con trỏ máy tính trên mặt giấy.
- **CẤM** hoa hồng pastel, họa tiết thiệp cưới lãng mạn sến súa, phong bì vẽ tam giác CSS cứng nhắc.
- **CẤM** nút viên thuốc gradient phát sáng (*glowing gradient pill buttons*) và khung viền rườm rà không cần thiết.
- **CẤM** emoji `✨`, màu đen thuần `#000000` (dùng `#1F242D` hoặc `#1B2A4A`) và tím gradient kiểu SaaS.

## 5. Tài Nguyên Hình Ảnh & Chuyển Động
- Tranh/ảnh biên tập trong `public/assets/` (như `/assets/hero-editorial.png`) được trình bày lớn, thoáng, sạch như tranh in nghệ thuật để dễ dàng thay ảnh thật sau này.
- Con dấu mộc dùng mực đỏ `#B83B2A` kết hợp `opacity: 0.85` và `mix-blend-multiply` để hòa tự nhiên như mực thật in lên mặt giấy.
- Chuyển động `framer-motion` tự nhiên, giàu cảm giác vật lý (tách đai giấy niêm phong sang hai bên, cú dập dấu đầm chắc có độ rung nhẹ).

## 6. Quy Trình Git & Triển Khai
- Sau mỗi lần hoàn thành chỉnh sửa code và chạy build không lỗi, luôn tự động `git add`, `git commit` (ghi chú ngắn gọn bằng tiếng Việt) và `git push` lên GitHub.
