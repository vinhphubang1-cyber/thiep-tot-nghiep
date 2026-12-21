# Hướng Dẫn Thay Thông Tin Thật, Nối Google Sheets & Đưa Thiệp Lên Mạng Miễn Phí

## 1. Sửa tên, ngày giờ, địa điểm và thay ảnh thật
- Mở duy nhất file `src/data/invitation.ts` để sửa:
  - `graduateName`: tên của bạn
  - `university`, `degreeLine`, `dateDisplay`, `startIso`, `venueName`, `venueAddress`, `googleMapsUrl`
- Muốn thay ảnh thật của bạn, chỉ cần chép đè ảnh vào thư mục `public/assets/` giữ nguyên tên file (`hero-photo.jpg`, `freshman-2022.jpg`, `gallery-1.jpg`... `gallery-5.jpg`, `memory-1.jpg`... `memory-3.jpg`), và thả file nhạc nền `.mp3` vào `public/audio/bgm.mp3`.

## 2. Đưa web lên mạng miễn phí để lấy link gửi Zalo / Messenger (Vercel — mất 1 phút)
1. Truy cập https://vercel.com và đăng nhập bằng tài khoản GitHub (`vinhphubang1-cyber`).
2. Chọn **Add New → Project**, chọn kho **`thiep-tot-nghiep`** rồi bấm **Deploy**.
3. Sau khoảng 30 giây bạn sẽ có link web miễn phí dạng `https://thiep-tot-nghiep-xxx.vercel.app`.
4. Mỗi khi sửa thông tin và `git push` lên GitHub, Vercel tự cập nhật web mới hoàn toàn tự động!

## 3. Tạo hàng loạt link mời riêng theo tên bạn bè
- Thêm `?host=1` vào cuối link web (ví dụ: `https://thiep-tot-nghiep-xxx.vercel.app/?host=1`).
- Dán danh sách tên bạn bè vào (mỗi người 1 dòng) -> bấm **Copy tin Zalo** cho từng người để gửi ngay!

## 4. Kết nối Google Sheets để lưu lời chúc & RSVP từ mọi người
- Mở ngay tab **Google Sheets** trong trang chủ tiệc `?host=1` để copy sẵn đoạn mã Google Apps Script và làm theo 4 bước ngắn gọn trên màn hình.
- Sau khi có link Web App (`https://script.google.com/macros/s/.../exec`), dán cố định vào biến `DEFAULT_GOOGLE_SHEETS_WEBHOOK_URL` trong file `src/lib/rsvpApi.ts`.
