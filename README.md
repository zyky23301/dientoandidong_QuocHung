# Đồ án Môn Học: Ứng dụng nhắn tin thời gian thực (HungChat)

**Sinh viên thực hiện**: Lê Trần Quốc Hưng

## Khái quát về dự án
**HungChat** là một sản phẩm phần mềm trò chuyện theo kiến trúc Client-Server. Điểm nhấn mạnh mẽ nhất của đồ án này không nằm ở logic nội tại (vốn là các phương thức REST API cơ bản) mà là **sự lột xác về mặt thị giác (UI/UX)**.
Lấy cảm hứng từ hệ điều hành MacOS, HungChat cung cấp một "Cửa sổ làm việc nổi" tinh tế ngay giữa một màn nền chuyển động (Animated Mesh Gradient Background). Nó đập tan mọi khuôn mẫu thiết kế Web khô khan trước đây.

## Tính năng
- **Bảng điều khiển Admin/User riêng biệt**: 2 mode hoạt động độc lập (`data-mode="admin" / "user"`).
- **Giao diện Glassmorphism đỉnh cao**: Cửa sổ trong suốt một phần (mờ kính nhám), thanh điều hướng chuẩn thiết kế Window/MacOS.
- **Dữ liệu bền vững**: Database được thiết kế từ đầu (Bảng `ConversationLogs` bên trong DB `HungChatDB`), lưu log chi tiết từng đoạn chat.
- **Cơ chế Fallback thông minh**: Nếu lỡ tắt Backend Server, ứng dụng sẽ không sập mà sẽ âm thầm chuyển sang lưu tạm thời vào Local Storage (Hoạt động offline).

## Cấu trúc thư mục mới
Thay vì dùng `public` và `server` chung chung, mã nguồn được quy hoạch thành:
- `backend/`: Chứa `app.js`, quản lý cấu hình `database` và các API endpoints (`api/message-api.js`).
- `frontend/`: Chứa các HTML của người dùng, giao diện CSS cực chất ở `styles/` và logic hướng đối tượng ở `scripts/main.js`.
- `db-script.sql`: Chứa code T-SQL để khởi tạo Database.

## Hướng dẫn Run App

**1. Khởi chạy CSDL:**
Bật SSMS lên, mở file `db-script.sql` và chạy F5 để tạo cục CSDL `HungChatDB`.

**2. Config Database:**
Mở `backend/database/sql-config.js` ra. Thấy chữ `your_password` không? Sửa thành pass sa của bạn vào đó.

**3. Tải thư viện & Chạy:**
Mở terminal tại thư mục gốc:
```bash
npm install
npm start
```
Nếu terminal hiện:
`[SERVER] Đang chạy ngon ở port 3000 nha.`
`[DB] Kết nối ngon lành tới HungChatDB rồi nhe.`
Thì mở ngay trình duyệt lên địa chỉ `http://localhost:3000` và tận hưởng!
