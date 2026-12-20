# Quy Tắc Thiết Kế — "CHƯƠNG CUỐI: CLASS OF 2026" (Editorial Risograph)

Tài liệu này định nghĩa bộ quy chuẩn thiết kế bắt buộc cho toàn bộ dự án web thiệp mời lễ tốt nghiệp theo phong cách **Bìa tạp chí kỷ yếu & Thư mời học thuật (*Editorial Risograph*)**. Mọi thành phần giao diện, bố cục và hiệu ứng phải tuân thủ nghiêm ngặt các nguyên tắc dưới đây.

## 1. Phong Cách Chủ Đạo
- **Chủ đề:** *"CHƯƠNG CUỐI: CLASS OF 2026"* — Bìa tạp chí kỷ yếu học thuật kết hợp ấn phẩm in Risograph thủ công, sắc nét, có chiều sâu biên tập và cảm giác cầm trên tay như hồ sơ/tạp chí in thật.
- **Nền ngoài desktop:** `#E5DDD0` (`--color-desk-linen`).
- **Nền giấy báo / mỹ thuật bên trong:** `#F4EFE6` (`--color-paper-stock`) phủ lớp vân giấy nhẹ (*subtle paper grain*).
- **Ưu tiên điện thoại (Mobile-first):** Khung nội dung chuẩn `max-w-[430px] mx-auto`, căn giữa trên màn hình máy tính với độ nổi mềm như tờ ấn phẩm in thật.

## 2. Bảng Màu Bắt Buộc
- **Nền ngoài desktop:** `#E5DDD0` (`--color-desk-linen`)
- **Nền giấy bên trong:** `#F4EFE6` (`--color-paper-stock`)
- **Xanh Navy học thuật:** `#1B2A4A` (`--color-academic-navy`) — màu chủ đạo cho phong bì, tiêu đề tạp chí, đường kẻ biên tập, icon chức năng.
- **Đỏ dấu mộc:** `#B83B2A` (`--color-stamp-red`) — dùng cho dấu sáp, con dấu mộc cao su, nhãn nhấn biên tập.
- **Vàng đồng cổ:** `#C89B3C` (`--color-antique-gold`) — dùng tiết chế cho chi tiết tem bưu chính, dấu nhấn kim loại cổ điển.
- **Chữ mực chính:** `#1F242D` (`--color-ink-primary`).
- **Chữ phụ:** `#5A6270` (`--color-ink-muted`).

## 3. Typography (Google Fonts Tiếng Việt)
- **Tiêu đề tạp chí (Editorial Display):** `Playfair Display` — sắc sảo, đậm chất ấn phẩm biên tập.
- **Nội dung (Body / UI):** `Be Vietnam Pro` — rõ ràng, hiện đại, tối ưu hiển thị tiếng Việt trên điện thoại.
- **Mã hồ sơ, ngày giờ, nhãn máy đánh chữ (Monospace):** `JetBrains Mono` — tạo cảm giác hồ sơ lưu trữ học thuật.
- **Ghi chú viết tay (Handwritten Notes):** `Patrick Hand` — dùng cho chú thích bên lề tự nhiên, gần gũi.

## 4. Quy Tắc Anti-AI-Slop (Nghiêm Cấm)
- **CẤM** hoa hồng pastel, họa tiết thiệp cưới lãng mạn sến súa.
- **CẤM** bố cục căn giữa thẳng tắp đơn điệu kiểu thiệp cưới truyền thống — phải sử dụng lưới biên tập bất đối xứng có nhịp điệu (đường kẻ ngang/dọc mảnh, khối tiêu đề căn trái, mục lục 2 cột).
- **CẤM** nút viên thuốc gradient phát sáng (*glowing gradient pill buttons*).
- **CẤM** emoji `✨` và các trang trí lấp lánh giả tạo.
- **CẤM** dùng màu đen thuần `#000000` (dùng `#1F242D` hoặc `#1B2A4A`) và tím gradient kiểu SaaS.

## 5. Tài Nguyên Hình Ảnh & Chuyển Động
- Ảnh biên tập nằm trong `public/assets/` (ví dụ `/assets/hero-editorial.png`, `/assets/polaroid-1.png`...) được đặt trong khung có cấu trúc sạch, dễ thay thế bằng ảnh thật của tân cử nhân.
- Chuyển động `framer-motion` mang tính vật lý chân thực (mở nắp phong bì, trượt thẻ giấy, cú dập dấu cao su đầm chắc có độ rung nhẹ), tránh hiệu ứng bay bổng vô nghĩa.

## 6. Quy Trình Git & Triển Khai
- Sau mỗi lần hoàn thành chỉnh sửa code và chạy build không lỗi, luôn tự động `git add`, `git commit` (ghi chú ngắn gọn bằng tiếng Việt) và `git push` lên GitHub.
