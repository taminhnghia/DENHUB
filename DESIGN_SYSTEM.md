# DENHUB Design System (V3.0)

Hệ thống thiết kế thống nhất cho nền tảng hệ sinh thái nha khoa DENHUB: phẳng, tương phản dễ đọc, ưu tiên sự tin cậy lâm sàng và mật độ thông tin gọn gàng.

## 1. Bảng màu chuẩn (Brand Tokens — `src/index.css`)
- **Primary Brand (`--color-brand-teal`)**: `#0B4F54` (hover `#083B3F`, soft `#0F6A70`)
- **Surface & Mint**: Trắng y khoa `#FFFFFF`, nền canvas `#F7FAFA`, mint nhạt `#EFF7F6`, mint nhấn `#E6F3F1`
- **Typography**: Navy `#0F2233` (chính), Slate `#3E5163` (phụ), Muted `#5D6F80` (chú thích)
- **Borders**: `#D6E2E4` (1px crisp hairline)
- **Semantic Status**: Thành công `#117A54`, Cảnh báo `#A65C08`, Lỗi/Dị ứng `#B42318`, Thông tin `#175CD3`
- **Nguyên tắc**: Không dùng gradient trang trí, không lạm dụng đổ bóng nặng, không dùng badge bo tròn cho metadata tĩnh.

## 2. Kiểu chữ & Số liệu
- **Sans-serif**: `Plus Jakarta Sans` (trọng lượng 400 / 500 / 600 / 700)
- **Monospace**: `IBM Plex Mono` cho mã ICD, mã răng FDI, số lô, mã đơn Labo, mã hóa đơn và đơn giá VNĐ
- **Tabular numerals**: Luôn áp dụng `.tabular-nums` cho giá tiền, KPI, giờ hẹn và bảng số liệu.

## 3. Khả năng truy cập & Đa thiết bị
- `:focus-visible` ring 2px `#0B4F54` cho điều hướng bàn phím.
- Hỗ trợ `@media (prefers-reduced-motion: reduce)`.
- Header công khai cố định 3 vùng (`Logo`, `Navigation`, `Đặt lịch khám`).
- Thanh điều hướng đáy mobile (`h-14`) nhỏ gọn, không che nội dung thao tác chính.
- Biểu đồ răng FDI kết hợp màu sắc + ký hiệu chữ (`S`, `T`, `M`, `C`, `I`, `R`, `×`, `N`, `P`, `✓`) + nhãn văn bản.

## 4. Bộ nhận diện thương hiệu
- Favicon SVG: `/favicon.svg` & JPG `/brand/denhub-favicon.jpg`
- Logo: `/brand/denhub-logo.svg` (ngang) & `/brand/denhub-logo.jpg` (1:1)
- Avatar: `/brand/denhub-avatar.svg`
- Social Thumbnail OG (16:9): `/brand/denhub-thumbnail.jpg`
