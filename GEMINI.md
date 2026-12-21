# Quy Tắc Thiết Kế — Thiệp Mời Lễ Tốt Nghiệp (Modern Editorial — Cảm Hứng CineLove)

Tài liệu này định nghĩa bộ quy chuẩn thiết kế hiện đại, tươi sáng, sắc nét theo tinh thần các mẫu thiệp studio của **CineLove**.

## 1. Phong Cách Chủ Đạo
- **Tinh thần:** Sáng sủa, tinh khôi, hiện đại — tuyệt đối tránh phủ màn tối mù hay kiểu giấy cổ nặng nề.
- **Khung điện thoại chuẩn (Mobile Artboard):** `max-w-[430px] mx-auto` trên nền ngoài sáng trung tính `#EFECE8`.
- **Nền thiệp chính:** Trắng tinh khôi `#FFFFFF` kết hợp mảng mềm `#F8F6F3` và điểm nhấn đen nhám `#1A1B1E` (dải phim Kodak 400, thẻ ngày giờ).

## 2. Bảng Màu Hiện Đại
- **Nền chính:** `#FFFFFF` & `#F8F6F3`
- **Nền ngoài desktop:** `#EFECE8`
- **Mực chính:** `#1E1F23` | **Chữ phụ:** `#6E7076`
- **Điểm nhấn Champagne:** `#B89768` & `#E8D9BF`
- **Điểm nhấn dấu ngày / xác nhận:** `#8C3B3A`
- **Mảng tương phản đậm:** `#1A1B1E`

## 3. Typography (3 Lớp Tinh Tế, Không Font AI Thô)
- **Calligraphy nét uốn lượn (`Great Vibes`):** Chỉ dùng cho cụm tiếng Anh ngắn (`Graduation`, `Our Story`, `Save the Date`, `Thank you`).
- **Editorial Optical Serif mảnh (`Newsreader` 300/400 & Italic thật):** Dùng cho tên khách mời, tên tân cử nhân, ngày tháng và chú thích mềm mại — nét thanh thoát, có *optical size* và *italic* thật (không dùng `Cormorant Garamond` nhảy số, không dùng `Prata` thô kiểu Times New Roman).
- **Modern Geometric Sans (`Manrope` 200–600):** Dùng cho tiêu đề chính `LỄ TỐT NGHIỆP` (nét mảnh tracking rộng chuẩn tạp chí hiện đại), toàn bộ nội dung, đồng hồ đếm ngược và số liệu (`lining-nums tabular-nums`).

## 4. Trải Nghiệm Mở Thiệp Cá Nhân Hóa
- Màn mở đầu **sáng trong** (ảnh tràn trên tan trắng mượt vào nền `#FFFFFF`), dưới dòng `TRÂN TRỌNG KÍNH MỜI` có ô nhập tên khách mời (tự điền sẵn nếu có `?to=...`, khách bắt buộc nhập tên mới mở được thiệp) và tự động cá nhân hóa tên đó xuyên suốt toàn bộ thiệp + form RSVP + vé mời `.PNG`.

## 5. Quy Trình Git & Triển Khai
- Sau mỗi lần hoàn thành chỉnh sửa code và chạy build không lỗi, luôn tự động `git add`, `git commit` (ghi chú ngắn gọn bằng tiếng Việt) và `git push` lên GitHub.
