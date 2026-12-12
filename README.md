# PKS Enrollment API

REST API viết bằng Node.js và Express, dùng MySQL. API phục vụ [giao diện học viên](../UI_Enrollment/README.md) và [giao diện Admin](../ADMIN_Enrollment/README.md).

## Yêu cầu

- Node.js từ `22.13.0` và npm.
- MySQL đang chạy. Tài khoản kết nối cần quyền truy cập database và quyền tạo, sửa bảng khi chạy migration.
- Các lệnh bên dưới dùng PowerShell và bắt đầu từ thư mục gốc của dự án.

## 1. Cài đặt và cấu hình

```powershell
cd API_Enrollment
npm.cmd i
```

Điền các biến trong `.env` theo cấu hình MySQL và giao diện học viên. Có thể dùng [.env.example](.env.example) làm mẫu.

| Biến | Giá trị mặc định hoặc cách dùng |
| --- | --- |
| `PORT` | `5000`. API lắng nghe trên `127.0.0.1`. |
| `DB_HOST`, `DB_PORT` | `127.0.0.1`, `3306`. |
| `DB_USER`, `DB_PASSWORD` | Tài khoản và mật khẩu MySQL của bạn. |
| `DB_NAME` | `PKS_Enrollment`. | Hoặc tên database (nếu đổi)
| `APP_URL` | `http://127.0.0.1:3040`. Đây là địa chỉ UI người dùng mà liên kết xác thực email sẽ mở. |
| `JWT_SECRET` | Khi chạy local, để trống để API tự tạo và lưu khóa ký trong `data/jwt-secret`. Nếu tự đặt, dùng ít nhất 32 byte. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM` | Cấu hình máy chủ gửi thư. Cổng SMTP mặc định là `587`. Để trống `SMTP_HOST` khi chạy local để nhận liên kết xác thực trong terminal API. |
| `SMTP_USER`, `SMTP_PASS` | Điền cả hai nếu máy chủ SMTP yêu cầu đăng nhập. |

Cách lấy `SMTP_USER`: là email của bạn muốn dùng để gửi xác thực
Cách lấy `SMTP_PASS`:
- Đăng nhập vào Gmail mà bạn muốn dùng để gửi email xác thực.
- Tại ô App name (Tên ứng dụng), nhập PKS Enrollment.
- Nhấn Create (Tạo).
- Google sẽ cung cấp mật khẩu gồm 16 ký tự.
- Sao chép mật khẩu và bỏ các khoảng trắng khi đưa vào `SMTP_PAS` trong file .env.

## 2. Tạo database và chạy migration

Copy file API_Enrollment\databases\PKS_Enrollment_database.sql để chạy database

Nếu chưa có database, chạy câu lệnh dưới đây trong MySQL. Thay tên database nếu bạn dùng giá trị `DB_NAME` khác.

```sql
CREATE DATABASE IF NOT EXISTS PKS_Enrollment
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Từ thư mục `API_Enrollment`, chạy migration lần đầu hoặc khi cần cập nhật schema.

```powershell
npm.cmd run migrate
```

Migration dùng [schema.sql](src/schema.sql) để tạo các bảng `info`, `users`, `subject`, `teacher`, `courses` và `enrollments`. Với các cấu trúc cũ được hỗ trợ, migration cập nhật bảng hồ sơ và bổ sung các cột còn thiếu của khóa học.

## 3. Khởi động API

```powershell
npm start
```

API mặc định chạy tại `http://127.0.0.1:5000/api/auth`. Lệnh `npm.cmd start` chạy server ở chế độ thông thường. Dùng endpoint phiên học viên để kiểm tra kết nối từ một terminal khác.


## API chính

Các đường dẫn bên dưới dùng chung tiền tố `/api/auth`. Gửi dữ liệu cho `POST`, `PUT` và `PATCH` với `Content-Type: application/json`.

| Phương thức | Đường dẫn | Chức năng |
| --- | --- | --- |
| `POST` | `/register` | Tạo tài khoản học viên. |
| `POST` | `/verify-email`, `/verify-email/resend` | Xác thực email hoặc gửi lại liên kết. |
| `POST` | `/login`, `/logout` | Đăng nhập hoặc đăng xuất học viên. |
| `GET` | `/me` | Đọc phiên học viên hiện tại. |
| `GET` | `/courses`, `/courses/mine`, `/courses/mine/:enrollmentId` | Xem khóa học có thể ghi danh, các lượt ghi danh và chi tiết lượt ghi danh của mình. |
| `POST` | `/courses/:id/enrollments` | Ghi danh khóa học bằng phiên học viên. |
| `POST` | `/admin/login`, `/admin/logout` | Đăng nhập hoặc đăng xuất quản trị. |
| `GET` | `/admin/me` | Đọc phiên quản trị hiện tại. |
| `GET` | `/admin/courses`, `/admin/courses/options` | Xem danh sách khóa học và danh mục phục vụ form. Danh sách hỗ trợ tham số `q` và `subjectId`. |
| `POST` | `/admin/courses` | Tạo khóa học. |
| `PUT` | `/admin/courses/:id` | Cập nhật khóa học. |
| `DELETE` | `/admin/courses/:id` | Xóa mềm khóa học. |
| `PATCH` | `/admin/courses/:id/visibility` | Ẩn hoặc hiện khóa học bằng trường `hidden` kiểu boolean. |
| `GET` | `/admin/courses/:id/enrollments` | Xem danh sách học viên ghi danh theo khóa học. |
| `GET`, `POST` | `/admin/subjects`, `/admin/teachers` | Xem danh sách hoặc thêm môn học và giảng viên. |

JWT có hạn 24 giờ. API lưu phiên học viên và phiên quản trị trong hai cookie `HttpOnly` là `enrollment_session` và `enrollment_admin_session`. API quản trị kiểm tra role `admin` hoặc `staff`. Có thể xem cách tạo tài khoản quản trị local trong [README của Admin](../ADMIN_Enrollment/README.md).


## Kiểm thử bằng Postman

1. Import (postman_collection.json) và kiểm tra `baseUrl`. Giá trị mặc định là `http://127.0.0.1:5000`.
2. Chọn một Environment và điền giá trị cục bộ cho `learnerName`, `learnerEmail`, `learnerPassword`, `adminEmail` và `adminPassword`, `raceCourseId`, `raceLearnerEmail`, `raceLearnerPassword`.
3. Gửi request đăng ký, chép tham số `token` trong liên kết xác thực vào biến `verifyToken` của Environment, rồi xác thực email và đăng nhập. Postman dùng cookie jar cho các request sau khi đăng nhập.
4. Dùng phiên Admin/Staff để lấy mã môn học và giảng viên, rồi tạo khóa học đang mở. Dùng phiên học viên để ghi danh và xem **Khóa học của tôi**.