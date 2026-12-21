# Quy Tắc Thiết Kế — Thư Mời Lễ Tốt Nghiệp (Quiet Luxury & 35mm Film Editorial)

Tài liệu này định nghĩa bộ quy chuẩn thiết kế bắt buộc cho toàn bộ dự án web thiệp mời lễ tốt nghiệp theo tinh thần **trưởng thành, trầm tĩnh, sang trọng và có chiều sâu như ấn phẩm nhiếp ảnh film & thiệp giấy mỹ thuật cao cấp**.

## 1. Phong Cách Chủ Đạo
- **Tinh thần:** *Quiet Luxury Editorial* — nhiều khoảng thở, hình ảnh nhiếp ảnh film 35mm thực tế (tuyệt đối không dùng tranh hoạt hình), nhịp chuyển động chậm rãi, đằm chắc và có trọng lượng.
- **Nền ngoài desktop:** `#DDD7CE` (`--color-desk-linen` — đá linen trầm ấm).
- **Nền giấy mỹ thuật bên trong:** `#F6F4EF` (`--color-paper-stock` — giấy cotton trắng ngà thanh lịch) phủ vân giấy mịn (*subtle paper grain*) và lớp bóng nắng xuyên kẽ lá rất dịu.
- **Ưu tiên điện thoại (Mobile-first):** Khung nội dung chuẩn `max-w-[430px] mx-auto`, căn giữa trên màn hình máy tính với độ nổi mềm tự nhiên.

## 2. Bảng Màu Trầm Trưởng Thành (Bắt Buộc)
- **Nền ngoài desktop:** `#DDD7CE` (`--color-desk-linen`)
- **Nền giấy bên trong:** `#F6F4EF` (`--color-paper-stock`)
- **Mực đêm chủ đạo (Midnight Slate):** `#1B2029` (`--color-academic-navy`) — dùng cho đai giấy niêm phong, tiêu đề chính, tên riêng và nút xác nhận.
- **Đỏ rượu vang trầm (Deep Burgundy):** `#6E2B2A` (`--color-stamp-red`) — dùng tiết chế cho dấu sáp, nhãn dẫn đầu mục và dấu ấn xác nhận.
- **Đồng hun mờ (Muted Bronze):** `#9A835C` (`--color-antique-gold`) — dùng thật tinh tế cho đường chỉ mảnh.
- **Chữ mực chính:** `#1C1E22` (`--color-ink-primary`).
- **Chữ phụ:** `#63615C` (`--color-ink-muted`).

## 3. Typography (Đúng 2 Google Fonts Tiếng Việt)
- **Tiêu đề & Tên riêng (Display):** `Fraunces` (optical size mềm mại, chín chắn) — **ưu tiên viết Title Case** (hoa đầu chữ, ví dụ *"Lễ Tốt Nghiệp"*) thay vì viết HOA toàn bộ.
- **Nội dung & Chú thích (Body / UI):** `Be Vietnam Pro` — rõ ràng, tinh giản, tối ưu tiếng Việt trên điện thoại.
- **Cấm dùng** `Playfair Display`, `JetBrains Mono`, `Patrick Hand`.

## 4. Quy Tắc Anti-AI-Slop & Giữ Chất Trưởng Thành (Cấm Tuyệt Đối)
- **CẤM** hình vẽ hoạt hình, icon minh họa nhí nhảnh, sticker tự vẽ bằng SVG. Luôn sử dụng **ảnh chụp thực tế tông film 35mm** trong `public/assets/` (dễ dàng thay bằng ảnh cá nhân thật).
- **CẤM** pháo giấy confetti màu mè, hiệu ứng rung lắc mạnh, trò chơi mini-game nhí nhảnh hay nút bấm nảy quá đà.
- **CẤM** nhãn trang trí giả lập hồ sơ (`NO. 2026`, `FIG. 01`, `VOL.`, `ACADEMIC DISPATCH`, `HỒ SƠ`), dấu chấm tròn `•` lặp lại, hiệu ứng con trỏ gõ chữ.
- **CẤM** hoa hồng pastel, nút viên thuốc gradient phát sáng, emoji `✨`, màu đen thuần `#000000` và tím gradient SaaS.

## 5. Chuyển Động & Cảm Giác Vật Lý
- Toàn bộ chuyển động `framer-motion` theo nhịp **chậm, đằm, mượt (*cinematic ease*)**: tách đai giấy có độ nặng, ảnh film hiện dần êm ái (`scale` cực nhẹ), chuyển thẻ Polaroid mượt có độ nghiêng theo lực tay, không nhún nhảy quá đà.

## 6. Quy Trình Git & Triển Khai
- Sau mỗi lần hoàn thành chỉnh sửa code và chạy build không lỗi, luôn tự động `git add`, `git commit` (ghi chú ngắn gọn bằng tiếng Việt) và `git push` lên GitHub.
