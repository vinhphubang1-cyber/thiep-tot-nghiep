# Quy Tắc Thiết Kế — Thiệp Mời Lễ Tốt Nghiệp (Romantic Watercolor)

Tài liệu này định nghĩa bộ quy chuẩn thiết kế bắt buộc cho toàn bộ dự án web thiệp mời lễ tốt nghiệp. Mọi thành phần giao diện, bố cục và hiệu ứng phải tuân thủ nghiêm ngặt các nguyên tắc dưới đây.

## 1. Phong Cách Chủ Đạo
- **Chủ đề:** Màu nước lãng mạn (*Romantic Watercolor*), tinh tế, nhẹ nhàng như một tấm thiệp giấy mỹ thuật in màu nước thật.
- **Nền chính:** Giấy kem `#FAF6F0` kết hợp hiệu ứng vân giấy nhẹ (*subtle paper grain / paper texture*).
- **Màu chữ chính:** Nâu trầm ấm `#4A3F35`.
- **Nghiêm cấm (Anti-patterns):**
  - Cấm dùng màu đen thuần `#000000` (hoặc `#000`).
  - Cấm dùng tím gradient (purple/indigo SaaS gradients).
  - Cấm bố cục SaaS/dashboard nhàm chán (card hộp cứng nhắc, shadow gắt, nút bấm kiểu phần mềm doanh nghiệp).

## 2. Bảng Màu Điểm Nhấn
- **Nền giấy kem:** `#FAF6F0` (`--color-cream-paper`)
- **Chữ nâu trầm:** `#4A3F35` (`--color-espresso`)
- **Vàng đồng (Antique Gold):** `#C8A96E` (`--color-antique-gold`) — dùng cho viền mảnh, điểm nhấn sang trọng, nút/chi tiết trang trí.
- **Xanh Sage:** `#8FA38B` (`--color-sage`) — dùng cho sắc lá, chi tiết phụ dịu mắt, nhãn/thông tin phụ.
- **Hồng phấn (Blush Pink):** `#F2D7D5` (`--color-blush`) — dùng cho mảng màu nước nhấn nhẹ, nền phụ dịu dàng.

## 3. Typography (Font Tiếng Việt — Google Fonts)
- **Tiêu đề (Display / Heading):** `Cormorant Garamond` — thanh lịch, cổ điển, lãng mạn, hỗ trợ đầy đủ dấu tiếng Việt.
- **Nội dung (Body / UI):** `Be Vietnam Pro` — hiện đại, dễ đọc trên màn hình điện thoại, tối ưu hiển thị tiếng Việt.

## 4. Bố Cục & Tài Nguyên Hình Ảnh
- **Ưu tiên điện thoại (Mobile-first):** Khung nội dung chuẩn `max-w-[430px]`, căn giữa đẹp mắt trên màn hình lớn giống một tấm thiệp cầm tay.
- **Ưu tiên ảnh màu nước thật:** Sử dụng trực tiếp các ảnh vẽ màu nước chất lượng cao trong `public/assets/` thay vì tự vẽ minh họa bằng SVG hay nhồi nhét các icon công nghiệp vô hồn.
  - `/assets/corner-floral-top.png` — Hoa lá màu nước trang trí góc trên.
  - `/assets/corner-floral-bottom.png` — Hoa lá màu nước trang trí góc dưới.
  - `/assets/hero-cap-scroll.png` — Hình minh họa mũ cử nhân & bằng tốt nghiệp màu nước (Hero).
  - `/assets/watercolor-wash.png` — Mảng loang màu nước làm nền nhấn mềm mại.
- Chỉ sử dụng icon từ `lucide-react` với nét mảnh, tiết chế tối đa cho các thao tác chức năng thực sự cần thiết (như bật/tắt nhạc, mở bản đồ, lịch).

## 5. Công Nghệ & Hiệu Ứng
- **Stack:** React + Vite + TypeScript + Tailwind CSS.
- **Chuyển động:** `framer-motion` với nhịp điệu chậm rãi, mượt mà, tự nhiên (không giật gắt).
- **Hiệu ứng chúc mừng:** `canvas-confetti` phối theo bảng màu vàng đồng, hồng phấn, xanh sage (tránh màu neon sặc sỡ lạc tông).

## 6. Quy Trình Git & Triển Khai
- Sau mỗi lần hoàn thành chỉnh sửa code và chạy build không lỗi, luôn tự động `git add`, `git commit` (ghi chú ngắn gọn bằng tiếng Việt) và `git push` lên GitHub.

