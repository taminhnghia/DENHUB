# DENHUB GEO Architecture (Smart Map V1.0 + V2.0)

## 1. Engine & Nhà cung cấp bản đồ
- **Engine chính**: MapLibre GL JS (không cần API key) với vector styles OpenFreeMap (`liberty`, `positron`, `bright`).
- **Dự phòng tự động**: Leaflet + OpenStreetMap raster tiles (kích hoạt khi trình duyệt không hỗ trợ WebGL hoặc tải style vector lỗi).
- **Lớp dịch vụ tách biệt** (`src/services/geo/`):
  - `geoEngine.ts`: `MapProviderService`, `GeoLocationService`, `GeoSearchService`, `GeoBoundsService`, `GeoDistanceService`, `GeoClusteringService`, `GeocodingProvider`, `ReverseGeocodingProvider`, `RoutingProvider`, `MapDiagnosticsService`, `LocationPermissionService`, `SavedAreaService`.
  - `availabilityService.ts`: nguồn dữ liệu duy nhất cho khung giờ trống (`AUTHORITATIVE_SLOTS`), loại trừ cả lịch `cancelled` và `rescheduled` khỏi xung đột; dùng chung trên Trang chủ, Danh bạ phòng khám, Đặt lịch và Bản đồ.
  - `connectEngine.ts`: hợp đồng API v1 và hàng đợi sự kiện webhook có retry / idempotency.

## 2. An toàn dữ liệu vị trí & y tế
- Chỉ lập chỉ mục địa điểm tổ chức/phòng khám/labo/nhà cung cấp/cơ sở đào tạo công khai.
- Không hiển thị địa chỉ riêng hoặc hồ sơ lâm sàng của bệnh nhân trên bản đồ hoặc qua Connect API.
- Tọa độ GPS người dùng không được đưa lên URL công khai.

## 3. Hạn chế hiện tại (Trung thực)
- Geocoding đang dùng danh mục vùng đô thị nội bộ (10 đô thị Việt Nam), chưa gọi Nominatim/Photon trực tiếp.
- Routing API chưa cấu hình; khoảng cách hiển thị là ước tính đường chim bay (không bịa thời gian di chuyển thực tế).
- PostGIS SQL đã sẵn sàng trong `supabase/migrations/002_denhub_geo_postgis.sql` nhưng chưa kết nối cơ sở dữ liệu thật.
