# Mâm An — Hướng Dẫn Sử Dụng Chi Tiết

**Mâm An** là sổ tay bữa ăn và đường huyết ưu tiên tiếng Việt: giúp bạn ghi lại món ăn, kiểm tra khẩu phần theo ý mình, đặt số đo đường huyết cạnh bữa ăn và xem tổng hợp 7 ngày — **không cần tạo tài khoản, toàn bộ nhật ký nằm riêng tư ngay trên thiết bị của bạn**.

- **Mở ứng dụng ngay trên trình duyệt:** **[https://mam-an.vercel.app](https://mam-an.vercel.app)** *(hoạt động trên cả điện thoại và máy tính)*
- **Dùng thử 10 giây không cần ảnh thật:** Bấm **`＋ Ghi bữa`** → chọn **`Dùng bữa ăn mẫu`** (không cần mạng vẫn dùng được).

> [!IMPORTANT]
> **Ba nguyên tắc dễ nhớ khi mới vào app:**
> 1. **Bạn luôn quyết định cuối cùng:** AI chỉ gợi ý tên món ban đầu — bạn sửa được tên món, thành phần và khẩu phần trước khi lưu.
> 2. **Không biết thì ghi là chưa biết:** Món nào chưa có số liệu chuẩn sẽ hiện **`Chưa có dữ liệu`** (không tự điền thành `0 g`).
> 3. **Dữ liệu ở trên máy bạn:** Nhật ký bữa ăn và đường huyết lưu tại trình duyệt của bạn, không tải lên máy chủ tài khoản. *(Xóa dữ liệu trình duyệt sẽ làm mất nhật ký — hãy xuất PDF khi muốn giữ bản sao.)*

---

## Mục lục nhanh

1. [Bản đồ tổng quan (1 phút là hiểu luồng dùng)](#1-bản-đồ-tổng-quan-1-phút-là-hiểu-luồng-dùng)
2. [Làm quen thanh menu & giải thích các nhãn chữ hay gặp](#2-làm-quen-thanh-menu--giải-thích-các-nhãn-chữ-hay-gặp)
3. [Hướng dẫn từng bước kèm màn hình thật](#3-hướng-dẫn-từng-bước-kèm-màn-hình-thật)
   - [Bước 1 — Bắt đầu ghi bữa ăn](#bước-1--bắt-đầu-ghi-bữa-ăn)
   - [Bước 2 — Xem lại, sửa món & xác nhận khẩu phần](#bước-2--xem-lại-sửa-món--xác-nhận-khẩu-phần)
   - [Bước 3 — Thử phương án khác (so sánh trước khi lưu)](#bước-3--thử-phương-án-khác-so-sánh-trước-khi-lưu)
   - [Bước 4 — Xem bữa đã lưu & thêm số đo đường huyết](#bước-4--xem-bữa-đã-lưu--thêm-số-đo-đường-huyết)
   - [Bước 5 — Tra cứu Nhật ký, Tuần của tôi & In Báo cáo PDF](#bước-5--tra-cứu-nhật-ký-tuần-của-tôi--in-báo-cáo-pdf)
   - [Bước 6 — Cài đặt tiện ích & Dữ liệu mẫu](#bước-6--cài-đặt-tiện-ích--dữ-liệu-mẫu)
4. [Cách đọc phần "Từ các lần đã ghi" & "Giải thích từ dữ liệu"](#4-cách-đọc-phần-từ-các-lần-đã-ghi--giải-thích-từ-dữ-liệu)
5. [Giải đáp thắc mắc thường gặp (FAQ)](#5-giải-đáp-thắc-mắc-thường-gặp-faq)
6. [Lưu ý về quyền riêng tư & giới hạn hỗ trợ](#6-lưu-ý-về-quyền-riêng-tư--giới-hạn-hỗ-trợ)
7. [Dành cho lập trình viên / vận hành](#7-dành-cho-lập-trình-viên--vận-hành)

---

## 1. Bản đồ tổng quan (1 phút là hiểu luồng dùng)

Nếu lần đầu mở app thấy hơi nhiều chữ, bạn chỉ cần đi theo **một mạch 5 bước** dưới đây:

```mermaid
flowchart TD
    Start["Bấm '＋ Ghi bữa' ở góc trên"] --> Choose{"Chọn 1 trong 3 cách"}
    Choose -->|"Có ảnh thật"| Photo["Chọn ảnh / Chụp ảnh → 'Phân tích trực tiếp'"]
    Choose -->|"Muốn bấm thử"| Sample["'Dùng bữa ăn mẫu' (không cần mạng)"]
    Choose -->|"Tự chọn nhanh"| Manual["'Nhập món thủ công'"]

    Photo --> Review["Màn hình 'Bữa ăn theo cách của bạn'"]
    Sample --> Review
    Manual --> Review

    Review --> CheckNeed{"Có thẻ ghi 'Cần xem lại'?"}
    CheckNeed -->|"Có"| Fix["Mở thẻ → Chỉnh tên / Chọn thực phẩm / Chọn khẩu phần → Bấm 'Xác nhận thành phần này'"]
    Fix --> SaveOrSim
    CheckNeed -->|"Không"| SaveOrSim{"Muốn so sánh đổi khẩu phần?"}

    SaveOrSim -->|"Có (tùy chọn)"| Sim["'Thử phương án khác' → So sánh g carb → 'Áp dụng phương án'"]
    Sim --> Save["Bấm 'Lưu bữa ăn'"]
    SaveOrSim -->|"Lưu luôn"| Save

    Save --> Detail["Trang 'Bữa ăn đã lưu'"]
    Detail --> Glucose["Bấm 'Thêm số đo' → Nhập mmol/L hoặc mg/dL → 'Lưu số đo'"]
    Detail --> Journal["Xem lại ở 'Nhật ký' hoặc 'Tuần của tôi' → 'Xem báo cáo' → 'In / Lưu PDF'"]
```

---

## 2. Làm quen thanh menu & giải thích các nhãn chữ hay gặp

### Thanh điều hướng phía trên màn hình

| Nút / Mục | Mở gì? | Dùng khi nào? |
| :--- | :--- | :--- |
| **`＋ Ghi bữa`** | Trang bắt đầu ghi bữa mới | Mỗi khi bạn chuẩn bị ghi 1 bữa ăn (chụp ảnh, dùng mẫu hoặc tự nhập) |
| **`Trang chủ`** | Màn hình giới thiệu & 3 bước nhanh | Khi muốn quay lại trang đầu |
| **`Nhật ký`** | Danh sách tất cả các bữa đã lưu | Khi cần tìm lại 1 bữa cũ, lọc bữa yêu thích hoặc dùng lại bữa cũ |
| **`Tuần của tôi`** | Tổng hợp 7 ngày gần nhất | Khi muốn xem bức tranh cả tuần và mở **Báo cáo tuần (PDF)** |
| **`Thiết lập`** | Đơn vị đường huyết, Chữ lớn, Giọng nói | Khi mới dùng lần đầu để chọn `mmol/L` hay `mg/dL`, bật chữ to hơn |

*(Ở cuối trang còn có link nhanh **`Dữ liệu mẫu`** để tạo 7 ngày minh họa tập bấm, và **`Nguồn tham chiếu`** để xem nguồn bảng thành phần dinh dưỡng.)*

### Giải mã các cụm chữ hay khiến người mới bối rối

| Bạn thấy chữ này trên app | Thực tế nghĩa là gì & bạn cần làm gì? |
| :--- | :--- |
| **`· Cần xem lại`** *(kèm khung vàng)* | AI vừa gợi ý món ăn hoặc bạn vừa chọn khung món mẫu nhiều thành phần nên app **nhờ bạn kiểm tra lại 1 lần** để chắc chắn không nhận nhầm. **Bắt buộc mở các thẻ có chữ này để sửa hoặc bấm `Xác nhận thành phần này`**, nếu không nút `Lưu bữa ăn` sẽ bị mờ (khóa). |
| **`Carb chưa biết`** / **`Chưa có dữ liệu`** | **Không đồng nghĩa với 0 g carb.** Nghĩa là món tự nhập hoặc món hỗn hợp (ví dụ thịt nướng, tô phở, nước chấm ngoài quán) chưa có số liệu chuẩn đã kiểm chứng trong danh mục. Bạn **vẫn lưu bữa bình thường**, hoặc mở `Chỉnh món này` → chọn món khớp trong `Chọn thực phẩm phù hợp` nếu biết chắc thành phần. |
| **`Tự nhập · dinh dưỡng chưa biết`** | Chế độ giữ nguyên tên món tiếng Việt bạn tự gõ mà không gán nhầm sang món khác. |
| **`Đủ dữ liệu`** / **`Dinh dưỡng chưa đầy đủ`** | Cho biết bữa ăn này đã có số carb cho mọi thành phần hay còn thành phần đang để `Chưa biết`. |
| **`Dữ liệu mẫu`** | Nhãn đánh dấu những bữa/số đo tạo sẵn để làm quen. App **tự tách riêng** dữ liệu mẫu khỏi dữ liệu thật của bạn khi đối chiếu. |

---

## 3. Hướng dẫn từng bước kèm màn hình thật

### Bước 1 — Bắt đầu ghi bữa ăn

Bấm nút **`＋ Ghi bữa`** ở góc trên bên phải màn hình để vào trang **Hôm nay bạn ăn gì?**:

<p align="center">
  <img src="verification/v0.2/screenshots/ux-new-1366.png" width="760" alt="Màn hình Hôm nay bạn ăn gì — Chọn ảnh, Chụp ảnh, Dùng bữa ăn mẫu hoặc Nhập món thủ công" />
</p>

Bạn có **3 cách bắt đầu**:

1. **Cách 1 — Chụp hoặc chọn ảnh món ăn:**
   - Bấm **`Chọn ảnh`** (chọn từ thư viện) hoặc **`Chụp ảnh`** (mở camera trên điện thoại). Hỗ trợ `JPEG`, `PNG`, `WebP` tối đa `20 MB`.
   - Ảnh được tự động thu nhỏ và xóa thông tin vị trí (EXIF) ngay trên máy bạn.
   - Bấm nút xanh **`Phân tích trực tiếp`** → chờ vài giây để AI gợi ý tên món và danh sách thành phần.
   - *Mẹo nhỏ:* Nên chụp rõ toàn cảnh mâm cơm/tô bún; cùng một ảnh đã xử lý nếu lỡ bấm lại trong cùng phiên trình duyệt sẽ trả kết quả ngay mà không gọi mạng lại.
2. **Cách 2 — Thử ngay không cần ảnh (`KHÔNG CẦN MẠNG`):**
   - Bấm **`Dùng bữa ăn mẫu`** để mở sẵn một bữa gồm *Cơm trắng, Trứng gà luộc, Dưa chuột* sang màn hình chỉnh sửa.
3. **Cách 3 — Nhập món thủ công:**
   - Bấm **`Nhập món thủ công`** để sang thẳng trang chỉnh sửa và tự chọn món trong danh mục hoặc tự gõ tên.
   - Nếu đổi ý giữa chừng, bấm **`Hủy phiên`**.

---

### Bước 2 — Xem lại, sửa món & xác nhận khẩu phần

Đây là màn hình quan trọng nhất — **“Bữa ăn theo cách của bạn”**:

<p align="center">
  <img src="verification/ux-correction/after/review-1366-false.png" width="760" alt="Màn hình Bữa ăn theo cách của bạn — chỉnh khẩu phần, xác nhận thành phần, tổng carb và Lưu bữa ăn" />
</p>

*(Lưu ý: Trên ảnh minh họa chụp màn hình test có nút "Diễn đạt lại bằng AI"; ở bản mặc định hiện tại phần giải thích dùng mẫu sẵn ngay trên thiết bị.)*

Hãy đi theo **3 việc đơn giản từ trên xuống dưới**:

#### 1) Kiểm tra các thẻ có chữ **`· Cần xem lại`** (nếu có)
Khi dùng AI phân tích ảnh hoặc thêm món cấu trúc (`Phở`, `Cơm phần`), một số thành phần sẽ có chữ **`· Cần xem lại`** và khung thông báo vàng ở đầu trang. Khi đó nút **`Lưu bữa ăn`** đang tạm khóa.

Mở thẻ thành phần đó ra, bạn làm 1 trong 3 cách:
- **Nếu tên món & khẩu phần đúng ý rồi:** bấm nút **`Xác nhận thành phần này`**.
- **Nếu muốn sửa tên hoặc ghép với danh mục chuẩn để tính carb:** mở **`Chỉnh món này`**:
  - Sửa ô **`Tên thành phần`** theo cách gọi quen của bạn (ví dụ đổi thành `Thịt nạc vai nướng`).
  - Trong ô **`Chọn thực phẩm phù hợp`**:
    - Chọn món khớp từ danh mục **34 thực phẩm** (ví dụ `Cơm trắng`, `Trứng gà luộc`, `Dưa chuột` từ ASEANFOODS 2014 hoặc 26 thực phẩm cơ bản từ USDA SR Legacy 2018) → app tự tính **g carb**, **kcal**, kèm nguồn tham khảo (GI/GL nếu có).
    - Hoặc để **`Tự nhập · dinh dưỡng chưa biết`** nếu món ngoài danh mục — app vẫn giữ nguyên tên bạn gõ.
- **Nếu AI nhận nhầm thêm món thừa không có trên đĩa:** bấm **`Xóa <tên thành phần>`**.

#### 2) Chỉnh khẩu phần
Trong phần **`Khẩu phần`** của từng thành phần:
- Bấm nhanh các nút chip: **`0,5 phần`**, **`1 phần`**, **`1,5 phần`**, **`2 phần`** (hoặc **`50 g`**, **`100 g`**, **`150 g`**, **`200 g`** nếu đang chọn đơn vị gram/ml).
- Muốn nhập cân nặng thật hoặc đổi đơn vị (`g`, `ml`, cốc, quả…): mở **`Nhập lượng cụ thể hoặc đổi đơn vị`** → đổi **`Đơn vị khẩu phần`** rồi gõ **`Số lượng`** (`> 0` và tối đa `10.000`).

#### 3) Thêm món còn thiếu & bấm **`Lưu bữa ăn`**
- Nếu thiếu món trong bữa, mở hộp **`Thêm món`** ở dưới cùng danh sách thành phần:
  - Chọn nhanh cấu trúc nhiều thành phần: **`＋ Phở gồm nhiều thành phần`** hoặc **`＋ Cơm phần gồm nhiều thành phần`**.
  - Gõ từ khóa vào **`Tìm món trong danh mục`** rồi bấm chip món muốn thêm.
  - Hoặc bấm **`＋ Món tự nhập`** để tự gõ món riêng.
- Cần thêm/bớt thành phần trong cùng 1 món: mở **`Thêm hoặc bỏ thành phần`** → bấm **`＋ Thành phần`** hoặc **`Xóa nhóm`**, hoặc mở **`Đổi tên món`** ở đầu card.
- Ở khung **`Ước tính bữa ăn`** *(bên phải trên máy tính / thanh dưới trên điện thoại)*:
  - Mở **`Thêm ghi chú`** nếu muốn ghi lại hoàn cảnh bữa ăn (ví dụ *"Ăn trưa ngoài quán"*).
  - Bấm **`Lưu bữa ăn`**. Nếu không muốn lưu nữa, bấm **`Hủy bữa chưa lưu`**.

---

### Bước 3 — Thử phương án khác (so sánh trước khi lưu)

Trên màn hình **Xem lại** (khi không còn mục nào `Cần xem lại`), bạn có thể bấm **`Thử phương án khác`** để thử nghiệm "nếu ăn bớt cơm / đổi món / thêm rau thì carb thay đổi bao nhiêu" **mà chưa làm thay đổi nhật ký**.

- Cột trái **`Bữa ban đầu`** giữ nguyên bữa đang chuẩn bị.
- Cột phải **`Phương án đang thử`** cập nhật tức thì tổng `g carb`, `kcal` và dòng **`Chênh lệch`** (`+` hoặc `-` bao nhiêu gam carb).
- Bạn có thể thử trên từng thành phần: bấm chip khẩu phần khác, chọn ở **`Thay thành phần`**, bấm **`Bỏ ...`**, hoặc **`Thêm thành phần`** → **`＋ Thêm vào phương án`**.
- Sau khi thử xong:
  - Muốn dùng phương án vừa thử: bấm **`Áp dụng phương án`** → quay về màn hình Xem lại → nhớ bấm **`Lưu bữa ăn`** để lưu thật.
  - Chỉ xem chơi rồi thôi: bấm **`Bỏ phương án`**.

<details>
<summary>🖼️ Xem ảnh màn hình "Thử phương án khác"</summary>
<br />
<p align="center">
  <img src="verification/ux-correction/after/simulation-1366-false.png" width="760" alt="Màn hình Thử phương án khác so sánh bữa ban đầu và phương án đang thử" />
</p>
</details>

---

### Bước 4 — Xem bữa đã lưu & thêm số đo đường huyết

Sau khi bấm **`Lưu bữa ăn`**, bạn được đưa tới trang **`Bữa ăn đã lưu`**:

- Bấm **`Dùng lại làm bữa mới`** nếu hôm sau ăn lại món quen — app mở ngay nháp mới y hệt bữa cũ để chỉnh nhanh khẩu phần rồi lưu.
- Bấm **`Đánh dấu yêu thích`** để ghim bữa thường ăn, giúp lọc nhanh ở Nhật ký.
- Ở mục **`Số đo liên kết`** phía dưới, bấm **`Thêm số đo`** để gắn kết quả đường huyết cho bữa này:
  1. Nhập **`Giá trị`**:
     - Đơn vị **`mmol/L`**: nhập từ `0,1` đến `99,9`, tối đa 1 chữ số sau dấu phẩy (ví dụ `6,7` hoặc `6.7`).
     - Đơn vị **`mg/dL`**: nhập số nguyên từ `1` đến `999` (ví dụ `120`).
  2. Kiểm tra **`Thời điểm đo`** (mặc định là giờ hiện tại).
  3. Mở **`Thêm thông tin (tùy chọn)`** nếu muốn đổi bữa liên kết, chọn **`Thời điểm so với bữa`** (`Trước bữa`, `Sau bữa`, `Khác`), hoặc thêm ghi chú.
  4. Bấm **`Lưu số đo`**.

<details>
<summary>🖼️ Xem ảnh màn hình "Bữa ăn đã lưu" và "Thêm số đo đường huyết"</summary>
<br />
<p align="center">
  <img src="verification/ux-correction/after/detail-1366-false.png" width="760" alt="Màn hình Bữa ăn đã lưu với tổng carb, các nút Dùng lại làm bữa mới, Đánh dấu yêu thích và Thêm số đo" />
</p>
<p align="center">
  <img src="verification/ux-correction/after/-glucose-new-1366-false.png" width="760" alt="Màn hình Thêm số đo đường huyết" />
</p>
</details>

---

### Bước 5 — Tra cứu Nhật ký, Tuần của tôi & In Báo cáo PDF

#### 1) **`Nhật ký`** (`/history`)
- Dùng ô **`Lọc nhật ký`** để xem: `Tất cả (mẫu được đánh dấu)`, `Bữa tự ghi`, `Yêu thích`, hoặc `Bữa mẫu`.
- Gõ tên món vào **`Tìm món / thành phần`** để tìm lại bữa cũ; bấm vào từng dòng để xem chi tiết hoặc thêm số đo bổ sung.

#### 2) **`Tuần của tôi`** (`/weekly`) & **`Báo cáo tuần · Mâm An`** (`/report/weekly`)
Từ **`Tuần của tôi`**, bấm **`Xem báo cáo ↗`** để mở bản tổng hợp 7 ngày đầy đủ:

<p align="center">
  <img src="verification/ux-correction/after/report-1366-false.png" width="760" alt="Màn hình Báo cáo tuần Mâm An gồm số bữa, carb theo ngày, bảng số đo, thành phần thường ghi" />
</p>

Báo cáo gồm:
- Chọn **`Ngày kết thúc khoảng 7 ngày`** nếu muốn xem lại các tuần trước.
- Thẻ đếm tổng số **bữa đã ghi**, **số đo đã nhập** và tách rõ bao nhiêu **bữa mẫu / bữa tự ghi**.
- Biểu đồ **`Carb ước tính theo ngày`** *(ngày hiện `Chưa ghi` nghĩa là không có dữ liệu nhập, không phải ăn 0 g)*.
- Bảng **`Các số đo đã nhập`** gắn link trực tiếp tới từng bữa ăn và độ lệch phút so với giờ ăn.
- Mục **`Thành phần thường ghi`** và **`Ghi nhận từ các bữa tương tự`**.
- Bấm **`In / Lưu PDF`** ở góc trên bên phải để in giấy hoặc lưu thành file PDF sao lưu / trao đổi cùng bác sĩ hoặc chuyên gia dinh dưỡng.

<details>
<summary>🖼️ Xem ảnh màn hình "Nhật ký của bạn"</summary>
<br />
<p align="center">
  <img src="verification/ux-correction/after/history-1366-false.png" width="760" alt="Màn hình Nhật ký của bạn với bộ lọc và tìm kiếm món" />
</p>
</details>

---

### Bước 6 — Cài đặt tiện ích & Dữ liệu mẫu

Vào mục **`Thiết lập`** trên thanh menu để tùy chỉnh theo thói quen của bạn:
- **`Đơn vị cho số đo mới`**: chọn mặc định `mmol/L` hoặc `mg/dL`. Các số đo cũ đã lưu **luôn giữ nguyên** giá trị và đơn vị lúc nhập.
- **`Chữ lớn`**: tích chọn để phóng to toàn bộ cỡ chữ trên màn hình cho dễ đọc trên điện thoại.
- **`Nhập bằng giọng nói`**: bật lên để hiện nút nói ở ô sửa tên thành phần, khẩu phần và ghi chú (chỉ xuất hiện nếu trình duyệt bạn đang dùng hỗ trợ; chỉ nghe khi bạn bấm **`Bắt đầu nói`**, luôn hiện **`Bản chép`** để bạn sửa lại và bấm **`Xác nhận áp dụng`** mới thay đổi dữ liệu).
- **`Khám phá dữ liệu mẫu →`** (`/demo`):
  - Bấm **`Tạo dữ liệu mẫu`** để thêm nhanh 7 bữa ăn + 7 số đo mẫu rải trong 7 ngày giúp xem ngay biểu đồ & báo cáo trông thế nào.
  - Bấm **`Đặt lại dữ liệu mẫu`** nếu muốn đưa dữ liệu mẫu về ban đầu — **các bữa ăn và số đo bạn tự ghi luôn được giữ nguyên**.

<details>
<summary>🖼️ Xem ảnh màn hình "Thiết lập"</summary>
<br />
<p align="center">
  <img src="verification/ux-correction/after/-settings-1366-false.png" width="760" alt="Màn hình Thiết lập chọn đơn vị đường huyết, chữ lớn và nhập giọng nói" />
</p>
</details>

---

## 4. Cách đọc phần "Từ các lần đã ghi" & "Giải thích từ dữ liệu"

Ở màn hình Xem lại, Thử phương án khác, Chi tiết bữa đã lưu và Báo cáo tuần, bạn sẽ thấy hai khung hỗ trợ đọc dữ liệu cá nhân:

1. **`Từ các lần đã ghi` / `Quan sát từ các bữa tương tự`**:
   - App tự tìm trong lịch sử **cùng loại** (bữa tự ghi chỉ so với bữa tự ghi; bữa mẫu chỉ so với bữa mẫu) những bữa có món/thành phần tương đồng.
   - Nếu có đủ số đo ở cùng nhóm thời điểm (chia theo từng mốc cách nhau 30 phút quanh giờ ăn), app hiển thị **khoảng số đo quan sát được** và **giá trị trung vị**, kèm nút **`Xem thời điểm ghi nhận`** để bạn tự mở từng bữa cũ đối chiếu.
   - Nếu số lượng bữa còn ít hoặc giờ đo không đồng đều, app sẽ báo rõ **chưa tổng hợp thành xu hướng** thay vì suy đoán.
2. **`Giải thích từ dữ liệu`**:
   - Tóm tắt lại mức carb hiện tại, chênh lệch nếu đang ở chế độ *Thử phương án khác*, và mở các mục kiến thức dinh dưỡng tham khảo ngắn gọn đi kèm nguồn.

---

## 5. Giải đáp thắc mắc thường gặp (FAQ)

<details>
<summary><strong>1. Tại sao nút "Lưu bữa ăn" bị mờ không bấm được?</strong></summary>

Có 2 nguyên nhân phổ biến:
- Trong danh sách vẫn còn ít nhất một thành phần gắn chữ **`· Cần xem lại`**. Hãy mở thẻ đó ra, chỉnh sửa nếu cần rồi bấm **`Xác nhận thành phần này`**.
- Bạn xóa trống tên món ăn chính hoặc tên thành phần. Hãy điền lại một tên bất kỳ (hoặc xóa thành phần thừa đó đi).

</details>

<details>
<summary><strong>2. Tại sao món tôi chụp (ví dụ Phở, Bún thịt nướng) lại hiện "Chưa có dữ liệu"?</strong></summary>

Để tránh bịa con số dinh dưỡng sai lệch cho các món Việt có khẩu phần và công thức thay đổi lớn theo từng quán, Mâm An **chỉ tính số carb/kcal cho 29 thực phẩm đơn đã kiểm chứng nguồn** (3 món ASEANFOODS 2014 + 26 thực phẩm USDA SR Legacy 2018).
- Khi ăn món hỗn hợp ngoài danh mục, app giữ trung thực tên món của bạn và để **`Carb chưa biết`**.
- Nếu bạn muốn ước tính cho phần tinh bột chính mà mình biết rõ lượng (ví dụ tự ước lượng khoảng `100 g` cơm trắng hay `1` quả trứng luộc), hãy mở **`Chỉnh món này`** → chọn món khớp ở **`Chọn thực phẩm phù hợp`**.

</details>

<details>
<summary><strong>3. Dữ liệu bữa ăn và ảnh chụp của tôi có bị gửi lên mạng không?</strong></summary>

- **Nhật ký bữa ăn, số đo đường huyết và ghi chú:** Lưu **100% trên trình duyệt thiết bị của bạn** (`IndexedDB`). Không có tài khoản đăng nhập hay máy chủ lưu trữ hồ sơ sức khỏe.
- **Khi bấm `Phân tích trực tiếp`:** Chỉ có **bức ảnh đã thu nhỏ (xóa EXIF)** được gửi tới dịch vụ AI qua API proxy trung gian không lưu trạng thái để nhận diện món ăn (có thể đi qua dịch vụ dự phòng nếu dịch vụ chính bận). Ở bản prototype hiện tại, nhà cung cấp dự phòng thứ 4 (OpenRouter miễn phí) có thể áp dụng chính sách của từng nhà cung cấp với ảnh gửi lên — **tránh chụp thông tin cá nhân/nhạy cảm dính trong ảnh**.
- Nếu bạn dùng **`Dùng bữa ăn mẫu`** hoặc **`Nhập món thủ công`**, ứng dụng **không gửi bất kỳ dữ liệu nào ra ngoài**.

</details>

<details>
<summary><strong>4. Làm sao không bị mất nhật ký khi đổi máy hoặc dọn trình duyệt?</strong></summary>

Hiện bản Prototype v0.2 **chưa có tính năng sao lưu/đồng bộ đám mây**. Xóa dữ liệu trang web trên trình duyệt sẽ xóa toàn bộ nhật ký. Bạn nên định kỳ vào **`Tuần của tôi`** → **`Xem báo cáo ↗`** → **`In / Lưu PDF`** để lưu lại báo cáo theo từng tuần.

</details>

<details>
<summary><strong>5. Thấy thông báo "Có phiên bản mới" ở đầu trang thì bấm ngay được không?</strong></summary>

Khi bạn đang chụp/chọn ảnh hoặc nhập bữa ăn/số đo chưa lưu, app sẽ **khóa nút `Tải phiên bản mới`** để tránh làm mất dữ liệu bạn đang gõ. Hãy bấm **Lưu** (hoặc **Hủy** nếu không cần nữa) rồi mới bấm **`Tải phiên bản mới`**.

</details>

---

## 6. Lưu ý về quyền riêng tư & giới hạn hỗ trợ

- Mâm An là **công cụ ghi nhận và đối chiếu cá nhân**, mọi con số carb/năng lượng/GI/GL chỉ là **ước tính tham khảo** dựa trên [ASEANFOODS 2014](https://inmu.mahidol.ac.th/aseanfoods/doc/OnlineASEAN_FCD_V1_2014.pdf) và [USDA FoodData Central SR Legacy 2018](https://fdc.nal.usda.gov/download-datasets/).
- Ứng dụng **không** chẩn đoán bệnh, **không** đưa ra khuyến nghị điều trị, **không** tính liều insulin/thuốc và **không** kết luận quan hệ nhân quả giữa một bữa ăn với một chỉ số đường huyết.
- Các con số dinh dưỡng không thay thế hướng dẫn của bác sĩ hoặc chuyên gia y tế.

---

## 7. Dành cho lập trình viên / vận hành

Phần hướng dẫn cài đặt môi trường phát triển, cấu hình AI provider/API keys, Vercel deployment, test gates và kiến trúc đã được tách riêng sang:
- **[Tài liệu kỹ thuật & vận hành (`docs/TECHNICAL.md`)](docs/TECHNICAL.md)**
- **[Bản đồ kiến trúc (`MAP.md`)](MAP.md)** · **[Trạng thái bàn giao (`IMPLEMENTATION_STATUS.md`)](IMPLEMENTATION_STATUS.md)**
