# DENHUB Business Workflows (V2.0)

Tài liệu mô tả các luồng nghiệp vụ liên thông đã triển khai trong mã nguồn demo (`localStorage` + domain event bus cục bộ). Các kết nối cơ sở dữ liệu thật, thanh toán HMAC và gửi Email/SMS ngoài chưa bật trong môi trường demo.

## 1. Luồng Đặt lịch -> Tiếp nhận -> Ghế điều trị -> Thu ngân
1. **Tìm kiếm & Đặt lịch (`/services`, `/clinics`, `/dentists`, `/map`, `/booking`)**:
   - Dùng chung `DentalAvailabilityService` và `AUTHORITATIVE_SLOTS` để kiểm tra trùng bác sĩ / ghế máy.
   - Bắt buộc đồng thuận xử lý thông tin đặt lịch trước khi xác nhận.
   - Sinh sự kiện `AppointmentCreated` và ghi nhật ký thông báo mô phỏng.
2. **Lễ tân & Hàng chờ (`/workspace/clinic`)**:
   - Hỗ trợ đầy đủ 11 trạng thái lịch hẹn: `pending`, `scheduled`, `confirmed`, `checked_in`, `waiting`, `in_consultation`, `in_chair`, `completed`, `cancelled`, `rescheduled`, `no_show`.
   - Check-in nhanh qua mã QR / mã BN mô phỏng; dời lịch có kiểm tra xung đột khung giờ (`excludeId`).
3. **Bệnh án điện tử (EHR) & Sơ đồ răng FDI (`/workspace/clinic`, `/workspace/odontogram`)**:
   - Tạo bản nháp EHR, ký khóa bất biến (`signed = true`), chỉ cho phép bổ sung phụ lục có dấu thời gian.
4. **Thu ngân & Sổ cái (`/workspace/finance`)**:
   - Ghi nhận thanh toán với các phương thức (`cash`, `bank_transfer`, `card`, `payos_sim`, `installment`).
   - Biểu đồ 12 tháng (`financialSeriesLive`) cập nhật động trực tiếp từ sổ hóa đơn.

## 2. Luồng Labo 10 công đoạn (Ẩn PII)
- Đường dẫn: `/workspace/lab`.
- 10 bước chuẩn hóa SMP02: `draft` -> `submitted` -> `accepted` -> `in_production` -> `quality_review` -> `ready_for_delivery` -> `delivered` -> `accepted_by_clinic` -> `remake_requested` -> `completed`.
- Tự động chuẩn hóa các nhãn cũ từ dữ liệu seed (`received`, `cad_design`, `milling`, `qc_glaze`, `in_delivery`, `remake`).
- Chỉ gửi mã bệnh nhân nội bộ, vị trí răng FDI, màu răng và tên tệp STL.

## 3. Luồng Kho vật tư FEFO & Điều chuyển chuỗi
- `/workspace/inventory`: tự động tính tổng giá trị tồn kho (giá vốn), số lô dưới định mức (PO), lô đang thu hồi (Recall), hạn dùng gần nhất (FEFO).
- `/workspace/chain`: so sánh hiệu suất đa chi nhánh và quản lý phiếu điều chuyển vật tư nội bộ (`requested` -> `in_transit` -> `received`).

## 4. Luồng Thông báo bảo vệ riêng tư
- `/workspace/communications`: lọc theo kênh (`in_app`, `email_sim`, `sms_sim`), đánh dấu đã đọc đồng bộ huy hiệu chuông trên sidebar.
- Hàm `sanitizeNotificationText()` ẩn mã ICD-10, chẩn đoán, dị ứng và đơn thuốc trước khi gửi qua email/SMS mô phỏng.

## 5. Quản trị & Kiểm duyệt
- `/workspace/admin`: kiểm duyệt đánh giá công khai (`approved` / `pending` / `hidden`), cờ tính năng, nhật ký kiểm toán và sổ đăng ký tính năng/route (`ROUTE_FEATURE_REGISTRY`).
- `/workspace/geo`: giám sát `domainEvents` trực tiếp kèm khóa chống trùng lặp (`idempotencyKey`).
