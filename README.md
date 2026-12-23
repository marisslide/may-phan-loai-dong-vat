# MÁY PHÂN LOẠI ĐỘNG VẬT – AI BUDDY

Ứng dụng học tập mobile-first dành cho học sinh lớp 2. Học sinh có thể mở camera hoặc tải ảnh từ điện thoại, sau đó mô hình Teachable Machine phân loại ảnh vào các nhóm Chó, Mèo, Gà, Vịt. Ứng dụng cũng có bước để học sinh kiểm tra lại dự đoán của máy.

## 1. Chạy dự án trong Antigravity

Yêu cầu: Node.js 20 trở lên.

```bash
npm install
npm run dev
```

Mở địa chỉ local mà Vite hiển thị. Trên điện thoại, camera yêu cầu trang web được phục vụ qua HTTPS hoặc localhost. Để thử camera từ điện thoại thật, nên deploy bản xem trước lên Vercel.

## 2. Kết nối mô hình AI thật

Dự án dùng `@teachablemachine/image`, chạy TensorFlow.js trong trình duyệt. Chưa có mô hình đi kèm vì mô hình phải được huấn luyện bằng bộ ảnh chó, mèo, gà, vịt phù hợp với học liệu của giáo viên.

### Huấn luyện mô hình

1. Mở [Google Teachable Machine](https://teachablemachine.withgoogle.com/).
2. Chọn **Image Project** → **Standard image model**.
3. Tạo các lớp với tên dễ nhận diện, khuyến nghị đặt đúng: `Chó`, `Mèo`, `Gà`, `Vịt`, `Khác`.
4. Với mỗi lớp, thêm nhiều ảnh đa dạng: ảnh thẻ trong SGK, ảnh chụp thật, nhiều góc nhìn, tư thế, ánh sáng và phông nền. Tránh chỉ dùng một vài ảnh gần giống nhau.
5. Nên có tối thiểu vài chục ảnh mỗi lớp; càng đa dạng và được kiểm thử độc lập thì mô hình càng đáng tin cậy.
6. Nhấn **Train Model**, thử mô hình với các ảnh chưa dùng để huấn luyện.
7. Chọn **Export Model** → **Upload my model** và sao chép URL thư mục mô hình. URL thường có dạng `https://teachablemachine.withgoogle.com/models/XXXXX/`.

### Cách kết nối

**Cách A – qua giao diện ứng dụng:**

- Mở ứng dụng → nhấn biểu tượng bánh răng ở góc trên.
- Dán URL mô hình vào ô **URL mô hình Teachable Machine**.
- Nhấn **Lưu và kết nối**.
- Ứng dụng sẽ tải `model.json` và `metadata.json` từ URL đó.

URL được lưu trong localStorage của trình duyệt trên thiết bị đang dùng. Cách này tiện cho thử nghiệm tại lớp.

**Cách B – cấu hình khi deploy Vercel:**

- Tạo biến môi trường `VITE_TM_MODEL_URL` với URL thư mục mô hình, ví dụ `https://teachablemachine.withgoogle.com/models/XXXXX/`.
- Tạo biến `VITE_CONFIDENCE_THRESHOLD` với giá trị mặc định `0.70` (không bắt buộc).
- Deploy hoặc redeploy dự án sau khi thêm biến môi trường.

Lưu ý: Biến Vite có tiền tố `VITE_` được nhúng vào mã phía trình duyệt, vì vậy chỉ đặt URL mô hình công khai ở đây, không đặt API key hoặc bí mật.

## 3. Deploy lên Vercel

1. Đưa toàn bộ thư mục dự án lên GitHub.
2. Vào [Vercel](https://vercel.com/) → **Add New → Project** → import repository.
3. Vercel tự nhận diện Vite. Build command: `npm run build`; Output directory: `dist`.
4. (Khuyến nghị) Thêm Environment Variables:
   - `VITE_TM_MODEL_URL` = URL mô hình Teachable Machine.
   - `VITE_CONFIDENCE_THRESHOLD` = `0.70`.
5. Nhấn Deploy.

Dự án đã có `vercel.json` rewrite các đường dẫn về `index.html` để SPA hoạt động ổn định.

## 4. Các tính năng hiện có

- Giao diện tiếng Việt, thiết kế ưu tiên điện thoại.
- Màn hình trang chủ và nhân vật AI Buddy.
- Mở camera trực tiếp, ưu tiên camera sau; có nút đổi camera.
- Chụp ảnh từ camera và xem trước.
- Chọn ảnh JPG, PNG, WEBP từ thiết bị (giới hạn 12 MB).
- Tải mô hình Teachable Machine từ URL cấu hình.
- Phân tích dự đoán thật bằng `model.predict()`; không tạo kết quả giả nếu chưa có mô hình.
- Ánh xạ tên lớp tiếng Việt/tiếng Anh về 4 nhóm con vật.
- Ngưỡng tin cậy điều chỉnh được trong phần cài đặt.
- Hỗ trợ lớp `Khác` và trạng thái dự đoán chưa chắc chắn.
- Hiển thị xác suất dự đoán của các lớp.
- Học sinh tự xác nhận máy đoán đúng hay chưa đúng.
- Thư viện đặc điểm 4 loài vật.
- Cài đặt URL mô hình và ngưỡng tin cậy.
- PWA manifest cơ bản để có thể thêm ứng dụng vào màn hình chính.

## 5. Kiểm thử trước khi dạy

Chạy thử với tối thiểu các trường hợp:

- Ảnh chó, mèo, gà và vịt trong SGK.
- Ảnh chụp động vật thật ngoài đời.
- Ảnh con vật ở xa, nghiêng, thiếu sáng.
- Ảnh cá hoặc con vật khác.
- Ảnh không có động vật.

Không nên coi ngưỡng 70% là bảo đảm chính xác. Xác suất mô hình là điểm tin cậy tương đối, không phải xác suất đúng được hiệu chuẩn. Nếu dùng trong tiết học, giáo viên nên thử trước với chính bộ ảnh sẽ trình chiếu và điều chỉnh dữ liệu huấn luyện/ngưỡng.

## 6. Giới hạn và quyền riêng tư

- Camera yêu cầu HTTPS trên môi trường deploy và cần người dùng cấp quyền.
- Ảnh tải lên hoặc chụp từ camera được giữ trong bộ nhớ trang để chạy dự đoán; mã ứng dụng không gửi ảnh đến máy chủ riêng.
- Khi tải mô hình từ Teachable Machine, trình duyệt cần kết nối mạng để lấy model và metadata. Sau khi tải mô hình, việc dự đoán được chạy trong trình duyệt.
- Mô hình Teachable Machine là bộ phân loại theo các lớp đã huấn luyện, không phải hệ thống nhận diện mọi vật thể. Cần thêm lớp `Khác` và bộ ảnh đa dạng để giảm việc ép ảnh lạ vào một trong bốn nhóm.
- Không đưa ảnh có thông tin cá nhân hoặc hình ảnh nhạy cảm của học sinh vào mô hình/lớp học.

## 7. Cấu trúc chính

```text
src/
  App.jsx             Luồng màn hình, camera, tải ảnh và dự đoán
  ModelSettings.jsx   Cấu hình URL mô hình/ngưỡng tin cậy
  RobotBuddy.jsx      Nhân vật robot AI Buddy dạng CSS
  animalUtils.js      Ánh xạ lớp, phân tích kết quả và tiện ích
  styles.css          Giao diện responsive
public/
  favicon.svg
  manifest.webmanifest
```

## 8. Lệnh kiểm tra

```bash
npm run build
npm run preview
```
