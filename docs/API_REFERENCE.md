# Tài liệu Tham chiếu API — Hệ thống Theo dõi Sức khỏe Doanh nghiệp

Tài liệu này tổng hợp toàn bộ **20 đầu API** được trích xuất trực tiếp từ bundle frontend của trang gốc `https://testskdn.dkkd.gov.vn/dashboard/business-reports`, bao gồm phương thức, tham số, tác dụng và cấu trúc dữ liệu trả về.

---

## 1. Lưu ý kỹ thuật khi gọi trực tiếp từ bên ngoài

- **Base URL gốc:** `https://testskdn.dkkd.gov.vn`
- **Cookie phiên của `nginx` (`BPC`):** Ở request đầu tiên chưa có cookie, `nginx` trả về `307 Temporary Redirect` kèm `Set-Cookie: BPC=<token>; path=/`. Client/script cần bật cookie jar và follow redirect (hoặc gọi qua BFF proxy tại `src/lib/proxy-client.ts`).
- **Chứng chỉ SSL:** Domain `testskdn.dkkd.gov.vn` là môi trường test nên cần bỏ qua kiểm tra trust CA trên môi trường dev (`curl -k` hoặc `rejectUnauthorized: false`).

---

## 2. Nhóm API Danh mục & Phương pháp luận (`/api/business-reports/*`)

| Endpoint | Method | Tham số chính | Tác dụng & Dữ liệu trả về |
|---|---|---|---|
| `/api/business-reports/latest-data-year` | `GET` | Không có | Trả về năm dữ liệu mới nhất (`year: 2025`, `radarYear: 2024`) và danh sách các năm khả dụng (`availableYears: [2021..2025]`). |
| `/api/business-reports/provinces-list` | `GET` | Không có | Danh sách **34 tỉnh/thành phố** dạng `{ value, label }` (VD: `"83": "Thành phố Hà Nội"`, `"87": "Thành phố Hồ Chí Minh"`). |
| `/api/business-reports/business-lines-l1` | `GET` | Không có | Danh mục **20 ngành kinh tế cấp 1** từ `A` đến `U` dạng `{ value, label }`. |
| `/api/business-reports/methodology` | `GET` | Không có | Danh sách phương pháp luận (`items[]`): `id`, `indexName`, `definition`, `formula`, `dataSource`, `category` (`overview`, `financial`, `non-financial`). |

---

## 3. Nhóm API Tổng quan, Bản đồ & Xếp hạng (`/api/business-reports/*`)

| Endpoint | Method | Tham số chính | Tác dụng & Dữ liệu trả về |
|---|---|---|---|
| `/api/business-reports/realtime-kpis` | `GET` | Không có | Số liệu KPI trong ngày phạm vi **toàn quốc**: `date`, `numberNew` (DN mới), `capitalNew` (vốn ĐK mới), `numberActive` (DN đang hoạt động), `activeAgeBuckets` (cơ cấu tuổi đời DN), `numberResumed` (DN quay lại), `householdConvertedRatio` (tỷ lệ chuyển đổi từ HKD). FE mặc định poll mỗi 30s. |
| `/api/business-reports/overview-panel` | `GET` | `year`, `period`, `month?`, `quarter?`, `province?`, `businessLine?` | Trả về 2 khối `overview` (Radar 5 chỉ tiêu tổng quan so với trung bình 34 địa phương) và `growth` (% tăng trưởng 5 chỉ tiêu so với năm trước & cả nước). |
| `/api/business-reports/financial-panel` | `GET` | `year`, `period`, `month?`, `quarter?`, `province?` | Trả về 2 khối `overview` và `growth` cho 5 chỉ tiêu tài chính vĩ mô (`Lợi nhuận sau thuế`, `Doanh thu`, `Giá trị xuất khẩu`, `Tổng tài sản`, `Vốn chủ sở hữu`). |
| `/api/business-reports/density-map` | `GET` | `year` | Dữ liệu mật độ DN/1.000 dân cho 34 tỉnh (`provinces[]` theo `siteId`, `population`, `metrics.{new, resumed, active}.{count, density}`) và mốc `national`. |
| `/api/business-reports/industry-ranking` | `GET` | `year`, `indicator`, `province?` | Xếp hạng ngành kinh tế cấp 1 (`items[]`: `industryCode`, `industryName`, `value`, `growthPercent`). Các `indicator` phổ biến: `new`, `profitable`, `exporter`, `tax`. |
| `/api/business-reports/custom-radar` | `GET` | `refs` (danh sách ID cách nhau dấu `,`), `year`, `province?` | Dữ liệu biểu đồ Radar tùy biến (FE chỉ kích hoạt khi có tối thiểu 3 `refs`). |

---

## 4. Nhóm API Chỉ số Chuyên sâu & Xuất dữ liệu (`/api/business-reports/*`)

| Endpoint | Method | Tham số chính | Tác dụng & Dữ liệu trả về |
|---|---|---|---|
| `/api/business-reports/financial-indices` | `GET` | `group`, `fromYear`, `toYear`, `indicator?`, `province?`, `businessLine?`, `capitalSource?`, `scale?` | Dữ liệu chuỗi thời gian cho tab **Chỉ số tài chính**. Các `group`: `profitability`, `growth`, `efficiency`, `capital-structure`. Trả về `indicators[]`, `localVsNational`, `byCapitalSource`, `byScale`, `cagr`, `isPlaceholder`, `placeholderReason`. |
| `/api/business-reports/non-financial-indices` | `GET` | `group?`, `indicator?`, `fromYear`, `toYear`, `granularity` (`year`\|`quarter`\|`month`), `province?`, `provinces?` (lặp nhiều lần), `businessLine?`, `capitalSource?`, `scale?`, `fromPeriod?`, `toPeriod?` | Dữ liệu chuỗi thời gian cho tab **Chỉ số phi tài chính**. Các `group`: `enterprise-count`, `labor`, `tax`, `trade`, `investment`, `credit`. Trả về `indicators[]`, `byProvince`, `byCapitalSource`, `byScale`, `national`, `isPlaceholder`, `placeholderReason`. |
| `/api/business-reports/growth-streak` | `GET` | `group`, `indicator`, `fromYear`, `toYear`, `province?`, `businessLine?`, `capitalSource?`, `scale?` | Thống kê tỷ lệ DN tăng trưởng dương/âm liên tiếp (`positiveStreakRatio`, `negativeStreakRatio`, `strongGrowthRatio` >20%, `fullDataCount`). Trả `null` với các chỉ tiêu công thức nhiều mã (như `roe`). |
| `/api/business-reports/enterprise-ranking` | `GET` | `group`, `fromYear`, `toYear`, `indicator?`, `province?`, `businessLine?`, `capitalSource?`, `scale?` | Xếp hạng Top 10 doanh nghiệp (`rank`, `enterpriseName`, `taxId`, `cityName`, `value`, `trend[]`). Hoạt động với chỉ tiêu đơn cột thuộc nhóm `growth` (`revenue`, `total_assets`, `equity`, `pretax_profit`); trả `items: []` kèm `emptyReason` với chỉ tiêu công thức. |
| `/api/business-reports/export` | `GET` | Các tham số bộ lọc tương ứng của tab đang xem | Xuất file Excel (`.xlsx`, mặc định `bao-cao.xlsx` qua `Content-Disposition`). Trên FE gốc gắn quyền `SPECIALIST`. |

---

## 5. Nhóm API Cấu hình Dashboard (`/api/dashboard/*`)

| Endpoint | Method | Tác dụng & Dữ liệu trả về |
|---|---|---|
| `/api/dashboard/visibility` | `GET` | Trả về `settings` quy định card, nhóm hoặc chỉ tiêu nào đang bị ẩn (`hiddenOverviewCards`, `hiddenGroups`, `hiddenIndicators`, `hiddenIndicatorCards`). |
| `/api/dashboard/labels` | `GET` | Trả về `labels` (từ điển nhãn hiển thị tùy biến trên UI cho role `LEADER`). |
| `/api/dashboard/custom-cards` | `GET` | Trả về `settings` cấu hình các thẻ biểu đồ tùy biến (`CustomRadarCard` / `CustomComboCard`). |

---

## 6. Nhóm API Xác thực (`/api/auth/*`)

| Endpoint | Tác dụng |
|---|---|
| `/api/auth` | Base endpoint của **NextAuth.js** (quản lý session/CSRF/callback). |
| `/api/auth/signin` | Trang/endpoint đăng nhập để lấy phiên phân quyền (`SPECIALIST`, `LEADER`, `ADMIN`). |

---

## 7. Cách sử dụng trong dự án Clone (`d:\Clone_PoC`)

Trong dự án hiện tại, toàn bộ nhóm `/api/business-reports/*` và `/api/dashboard/*` đã được ánh xạ qua BFF Proxy nội bộ:
- [src/app/api/business-reports/[...slug]/route.ts](../src/app/api/business-reports/%5B...slug%5D/route.ts)
- [src/app/api/dashboard/[...slug]/route.ts](../src/app/api/dashboard/%5B...slug%5D/route.ts)
- [src/lib/api.ts](../src/lib/api.ts) (các hàm client fetch đã typed sẵn trong `src/lib/types.ts`).
