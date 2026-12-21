# Quy Tắc Thiết Kế — Thiệp Mời Lễ Tốt Nghiệp (Modern Editorial — Cảm Hứng CineLove)

Tài liệu này định nghĩa bộ quy chuẩn thiết kế hiện đại, sắc nét và thời thượng theo tinh thần ấn phẩm tạp chí thời trang (*Vogue / Harper's Bazaar / CineLove*).

## 1. Phong Cách Chủ Đạo
- **Tinh thần:** Hiện đại, tươi sáng, sắc nét như tạp chí thời trang & nhiếp ảnh. Tuyệt đối tránh cảm giác giấy cũ, hoài cổ nặng nề hay hoạt hình.
- **Khung điện thoại chuẩn (Mobile Artboard):** `max-w-[430px] mx-auto` trên nền ngoài sáng trung tính `#EFECE8`.
- **Nền thiệp chính:** Trắng tinh khôi `#FFFFFF` kết hợp các mảng tương phản mềm `#F8F6F3` và điểm nhấn đen nhám hiện đại `#1A1B1E` (dải phim Kodak 400, thẻ ngày giờ).

## 2. Bảng Màu Hiện Đại
- **Nền chính:** `#FFFFFF` (Pure Editorial White) & `#F8F6F3` (Soft Alabaster)
- **Nền ngoài desktop:** `#EFECE8`
- **Mực chính:** `#1E1F23` (Crisp Charcoal)
- **Chữ phụ:** `#6E7076` (Neutral Slate)
- **Điểm nhấn Champagne:** `#B89768` & `#E8D9BF` (Champagne Gold thanh mảnh)
- **Điểm nhấn dấu ngày / xác nhận:** `#8C3B3A` (Muted Editorial Rose-Wine)
- **Mảng tương phản đậm:** `#1A1B1E` (Analog Film Obsidian)

## 3. Typography (3 Lớp Cân Bằng Chuẩn Tạp Chí & CineLove)
- **Calligraphy nét uốn lượn (`Great Vibes`):** Chỉ dùng làm điểm nhấn mềm mại cho các cụm từ tiếng Anh ngắn (`Graduation`, `Our Story`, `Save the Date`, `Thank you`) để giữ nét bay bổng chuẩn CineLove mà không bị lỗi dấu tiếng Việt.
- **Editorial Didone Serif (`Prata`):** Tiêu đề lớn tiếng Việt, tên riêng, ngày tháng, tháng lịch và chữ nền mờ cỡ đại (*watermark*) — nét đứng sắc nét chuẩn tạp chí thời trang, **số thẳng hàng đều tăm tắp** (không dùng in nghiêng giả trên `Prata`).
- **Modern Geometric Sans (`Manrope`):** Toàn bộ nội dung tiếng Việt, nhãn in hoa tracking rộng, đồng hồ đếm ngược, mốc số liệu và nút bấm — sạch sẽ, sắc gọn, dùng `lining-nums tabular-nums`.
- **Nghiêm cấm:** Cấm `Cormorant Garamond` (lỗi số nhảy dòng *oldstyle* không đều).

## 4. Các Thủ Pháp Thiết Kế Bắt Buộc
- **Ảnh tràn viền tan mượt vào nền trắng (*Gradient Photo-to-White Bleed*):** Không đóng khung viền thô cứng cho ảnh Hero và ảnh kết.
- **Chữ nền mờ cỡ đại (*Oversized Watermark*):** Đặt các từ tiếng Anh cỡ lớn độ mờ 4–6% phía sau tiêu đề để tạo chiều sâu.
- **Dải phim Analog KODAK 400:** Khung đen nhám có lỗ kéo phim 2 bên và số khung hình cho bộ ảnh kỷ niệm.
- **Tờ lịch tháng khoanh ngày + Bản đồ nhúng trực tiếp:** Hiển thị lịch tháng 08/2027 khoanh tròn ngày `15` và khung Google Maps nhúng trực tiếp.
- **Thanh tương tác kính mờ nổi cạnh dưới (*Floating Glassmorphic Bar*):** Mở modal RSVP/Lời chúc, xuất ảnh vé mời Story `.png`, thả hiệu ứng chúc mừng và lưu lịch `.ics` ngay một chạm mà không phá vỡ bố cục tạp chí.

## 5. Quy Trình Git & Triển Khai
- Sau mỗi lần hoàn thành chỉnh sửa code và chạy build không lỗi, luôn tự động `git add`, `git commit` (ghi chú ngắn gọn bằng tiếng Việt) và `git push` lên GitHub.
