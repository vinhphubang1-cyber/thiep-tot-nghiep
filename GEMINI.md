# Quy Tắc Thiết Kế — Thiệp Mời Lễ Tốt Nghiệp (Modern Editorial — Cảm Hứng CineLove)

Tài liệu này định nghĩa bộ quy chuẩn thiết kế hiện đại, sắc nét và thời thượng theo tinh thần các mẫu thiệp biên tập tạp chí trên **CineLove** (*Editorial Magazine & Analog Film Lookbook*).

## 1. Phong Cách Chủ Đạo
- **Tinh thần:** Hiện đại, tươi sáng, sang trọng như ấn phẩm tạp chí thời trang & nhiếp ảnh (*Vogue / Kinfolk / CineLove*). Tuyệt đối tránh cảm giác giấy cũ, hoài cổ nặng nề hay hoạt hình.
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

## 3. Typography (3 Lớp Biên Tập Chuẩn Tạp Chí)
- **Calligraphy nhấn tiếng Anh:** `Great Vibes` — chỉ dùng cho các từ nhấn ngắn tiếng Anh (`Graduation`, `Memories`, `Save the Date`, `Thank you`) để giữ nét mềm mại mà không lỗi dấu tiếng Việt.
- **Editorial Serif tiếng Việt:** `Cormorant Garamond` — thanh mảnh, cao ráo cho tiêu đề tiếng Việt, tên riêng, câu chúc và chữ nền mờ cỡ đại (*watermark*).
- **Geometric Sans & Body tiếng Việt:** `Montserrat` (nhãn in hoa tracking rộng, ngày tháng, lịch, đếm ngược) & `Be Vietnam Pro` (đoạn văn tiếng Việt mượt mà).

## 4. Các Thủ Pháp Thiết Kế Bắt Buộc
- **Ảnh tràn viền tan mượt vào nền trắng (*Gradient Photo-to-White Bleed*):** Không đóng khung viền thô cứng cho ảnh Hero và ảnh kết.
- **Chữ nền mờ cỡ đại (*Oversized Watermark*):** Đặt các từ tiếng Anh cỡ lớn độ mờ 5–8% phía sau tiêu đề để tạo chiều sâu.
- **Dải phim Analog KODAK 400:** Khung đen nhám có lỗ kéo phim 2 bên và số khung hình cho bộ ảnh kỷ niệm.
- **Tờ lịch tháng khoanh ngày + Bản đồ nhúng trực tiếp:** Hiển thị lịch tháng 08/2027 khoanh tròn ngày `15` và khung Google Maps nhúng trực tiếp.
- **Thanh tương tác kính mờ nổi cạnh dưới (*Floating Glassmorphic Bar*):** Mở modal RSVP/Lời chúc, xuất ảnh vé mời Story `.png`, thả hiệu ứng chúc mừng và lưu lịch `.ics` ngay một chạm mà không phá vỡ bố cục tạp chí.

## 5. Quy Trình Git & Triển Khai
- Sau mỗi lần hoàn thành chỉnh sửa code và chạy build không lỗi, luôn tự động `git add`, `git commit` (ghi chú ngắn gọn bằng tiếng Việt) và `git push` lên GitHub.
