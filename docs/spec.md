# Đặc tả yêu cầu kỹ thuật (spec.md)

## 1. Sản phẩm & người dùng

Hệ thống Quản lý Thư viện sách (Book Management) phục vụ 2 nhóm người dùng chính:
* **Bạn đọc (`MEMBER`)**: Độc giả, sinh viên có nhu cầu tra cứu và gửi yêu cầu mượn/trả sách.
* **Ban quản lý (`ADMIN`, `STAFF`)**: Cán bộ quản trị và nhân viên thủ thư phụ trách quản lý danh mục, kho sách, duyệt phiếu mượn/trả, quản lý bạn đọc và kiểm kê tài sản.

**Vấn đề giải quyết:** 
1. Màn hình đăng nhập cần phân tách rõ ràng cổng vào cho Bạn đọc và Ban quản lý.
2. Ban quản lý (Admin và Staff) chưa có nơi tập trung để tra cứu danh sách độc giả, xem hồ sơ cá nhân và theo dõi toàn bộ lịch sử mượn/trả sách của từng bạn đọc khi làm việc tại quầy thư viện.
3. Chuẩn hóa triệt để mô hình Bạn đọc (`Member`): Loại bỏ hoàn toàn sự tồn tại song song của các trường `borrowerName`, `borrowerCode` trong cơ sở dữ liệu. Thống nhất một khái niệm duy nhất là Bạn đọc (`Member`), liên kết trực tiếp qua khóa ngoại `memberId` bắt buộc.
4. Giao diện hiện tại hiển thị cố định nhận diện "Book Management" (Quản lý sách) ở mọi nơi, không phù hợp với trải nghiệm của Bạn đọc (`MEMBER`) - những người cần một cổng thư viện để tra cứu và mượn sách thay vì phần mềm quản lý nội bộ. Đồng thời, toàn bộ menu điều hướng đang dùng tiếng Anh nên tên thương hiệu và tiêu đề cần đồng bộ bằng tiếng Anh.
5. Nút chuông thông báo trên Header hiện chỉ hiển thị dữ liệu giả lập (mock), chưa được kết nối với cơ sở dữ liệu và chưa tự động thông báo các sự kiện quan trọng trong quá trình mượn/trả sách (yêu cầu mượn mới, duyệt mượn, từ chối, nhắc sắp đến hạn trả và cảnh báo quá hạn).

---

## 2. Phạm vi MVP

* **Làm:**
  * **Cổng đăng nhập theo vai trò:** Chuyển đổi giữa cổng "Bạn đọc" và "Ban quản lý" tại `/login`.
  * **Tab Quản lý Bạn đọc (`/members`):**
    * Thêm mục "Bạn đọc" trên thanh điều hướng bên trái dành cho Admin và Staff (nhóm menu Quản lý).
    * Danh sách bạn đọc hiển thị: Mã bạn đọc (`memberCode`), họ tên, email, số điện thoại, trạng thái hoạt động (`isActive`), số lượng sách đang mượn.
    * Tìm kiếm bạn đọc theo: Họ tên, mã thẻ bạn đọc, email, số điện thoại.
    * Xem chi tiết bạn đọc: Bấm vào một bạn đọc để xem thông tin hồ sơ cá nhân và bảng toàn bộ lịch sử mượn/trả sách của người đó (tên sách, ngày mượn, hạn trả, ngày trả, trạng thái phiếu).
    * Khóa / Mở khóa tài khoản bạn đọc (`isActive`) để xử lý các trường hợp bạn đọc vi phạm quy chế mượn sách.
  * **Chuẩn hóa tạo phiếu mượn tại quầy theo Bạn đọc (`Member`):**
    * Mọi phiếu mượn đều liên kết trực tiếp với tài khoản Bạn đọc (`memberId`).
    * Giao diện tạo phiếu tại quầy: Thủ thư tìm kiếm và chọn Bạn đọc có sẵn trong hệ thống.
    * Kiểm tra điều kiện mượn sách tại quầy tương tự mượn trực tuyến: Tài khoản hoạt động, không có sách quá hạn chưa trả, và không vượt quá 5 cuốn đang mượn.
  * **Chuẩn hóa cơ sở dữ liệu và mô hình Bạn đọc trong phiếu mượn:**
    * Xóa bỏ hoàn toàn 2 trường `borrowerName` và `borrowerCode` trong bảng `BorrowRecord`.
    * Đổi trường `userId` thành `memberId` bắt buộc (NOT NULL), liên kết trực tiếp với bảng `User` (`Role.MEMBER`).
    * Mọi thông tin người mượn (họ tên, mã thẻ, email, SĐT) đều được truy xuất trực tiếp từ tài khoản Bạn đọc (`member`).
    * Thống nhất toàn bộ mã nguồn backend, frontend và cơ sở dữ liệu chỉ dùng một thuật ngữ duy nhất: Bạn đọc (`Member`).
  * **Phân tách nhận diện thương hiệu theo vai trò (Branding by Role) bằng tiếng Anh:**
    * Phía Bạn đọc (`MEMBER`): Sidebar hiển thị logo với tên **"Book Library"**, phụ đề **"Reader Portal"**; tiêu đề tab trình duyệt (`document.title`) có định dạng `{Tên trang} · Book Library`.
    * Phía Ban quản lý (`ADMIN`, `STAFF`): Sidebar giữ nguyên tên **"Book Management"**, phụ đề **"Management Portal"**; tiêu đề tab trình duyệt có định dạng `{Tên trang} · Book Management`.
    * Cổng công khai / Khách chưa đăng nhập (`/login`, `/register`, `/forgot-password`,...): Tên thương hiệu trung lập **"Digital Library"**, phụ đề **"Welcome Portal"**; tiêu đề tab trình duyệt có định dạng `{Tên trang} · Digital Library`.
  * **Header hiển thị tiêu đề trang động (Dynamic Page Title):**
    * Thay thế tiêu đề cố định "Book Management" trên thanh Header thành tên trang tiếng Anh tương ứng với vị trí người dùng đang đứng (ví dụ: *Search Books*, *Reading List*, *Dashboard*, *Categories*, *Books*, *Staff*, *Members*, *Loans & Returns*, *My Profile*).
  * **Hệ thống thông báo nội bộ (In-app Notification):**
    * Cơ sở dữ liệu lưu trữ thông báo thực tế gắn với từng tài khoản (`userId`).
    * Thông báo cho Bạn đọc (`MEMBER`): Khi yêu cầu mượn được duyệt (`BORROW_APPROVED`), khi yêu cầu mượn bị từ chối kèm lý do (`BORROW_REJECTED`), khi trả sách thành công (`BORROW_RETURNED`), khi sách sắp đến hạn trả trước 1 ngày (`DUE_SOON`), khi sách đã quá hạn trả (`OVERDUE`).
    * Thông báo cho Ban quản lý (`STAFF`, `ADMIN`): Khi có bạn đọc gửi yêu cầu mượn mới (`BORROW_REQUEST`), khi trả sách thành công (`BORROW_RETURNED`), khi có sách chuyển sang trạng thái quá hạn (`OVERDUE`).
    * Tác vụ quét hạn trả chạy ngầm (Cron Job): Tự động quét các phiếu mượn mỗi ngày một lần vào 08:00 sáng để tạo thông báo sắp đến hạn và quá hạn; chỉ gửi đúng 1 lần duy nhất cho mỗi cuốn sách để tránh spam lặp lại.
    * Giao diện chuông trên Header: Chấm đỏ khi có thông báo chưa đọc, popover danh sách thông báo mới nhất, bấm vào từng thông báo để đánh dấu đã đọc và chuyển hướng đến trang liên quan, nút "Đánh dấu tất cả là đã đọc".
* **Cố tình chưa làm:**
  * Cho phép người chưa có thẻ/tài khoản Bạn đọc (khách vãng lai) mượn sách mang về (bắt buộc phải có tài khoản Bạn đọc trong hệ thống).
  * Giữ lại dữ liệu snapshot họ tên cũ khi bạn đọc đổi tên (chấp nhận hiển thị tên mới nhất của bạn đọc cho tất cả các phiếu mượn).
  * Admin/Staff tạo tài khoản bạn đọc thủ công từ giao diện nội bộ (bạn đọc tự đăng ký tài khoản từ trang ngoài).
  * Chỉnh sửa thông tin cá nhân của bạn đọc từ phía quản trị (bạn đọc tự cập nhật ở trang cá nhân).
  * Xuất danh sách bạn đọc hoặc xuất phiếu lý lịch bạn đọc ra Excel/PDF.
  * Lưu thông tin cấu hình thương hiệu (tên, logo, slogan) vào cơ sở dữ liệu để Admin tự tùy biến (hiện tại xác định nhận diện trực tiếp ở tầng giao diện theo vai trò của người dùng).
  * Gửi thông báo qua email hoặc SMS (tập trung thông báo nội bộ trong ứng dụng trước).
  * Đẩy thông báo tức thì theo thời gian thực qua WebSocket/SSE (tải dữ liệu qua API khi vào trang hoặc mở chuông).
  * Xóa từng thông báo hoặc xóa tất cả (chỉ hỗ trợ đánh dấu đã đọc).

---

## 3. Tính năng

### 3.1. Chuyển đổi cổng đăng nhập
* Khi người dùng truy cập trang `/login`, hệ thống mặc định hiển thị cổng "Bạn đọc thư viện".
* Khi bấm vào nút "Ban quản lý & Nhân viên", form chuyển sang chế độ đăng nhập quản trị và ẩn liên kết Đăng ký độc giả.
* Khi bấm vào nút "Bạn đọc thư viện", form chuyển sang chế độ đăng nhập độc giả và hiển thị liên kết Đăng ký tài khoản.

### 3.2. Đăng nhập theo vai trò
* Khi tài khoản có vai trò `MEMBER` đăng nhập tại cổng Ban quản lý: hệ thống từ chối đăng nhập và báo lỗi *"Tài khoản độc giả không thể đăng nhập tại cổng Ban quản lý. Vui lòng chuyển sang cổng Bạn đọc."*
* Khi tài khoản có vai trò `ADMIN` hoặc `STAFF` đăng nhập tại cổng Bạn đọc: hệ thống từ chối đăng nhập và báo lỗi *"Tài khoản ban quản lý không thể đăng nhập tại cổng Bạn đọc. Vui lòng chuyển sang cổng Quản trị."*
* Khi nhập sai tên đăng nhập hoặc mật khẩu: hệ thống báo lỗi *"Tên đăng nhập hoặc mật khẩu không chính xác."*
* Khi đăng nhập thành công ở cổng Bạn đọc: lưu phiên đăng nhập và chuyển hướng đến trang `/books`.
* Khi đăng nhập thành công ở cổng Ban quản lý: lưu phiên đăng nhập và chuyển hướng đến trang `/dashboard`.

### 3.3. Quản lý Bạn đọc (Member)
* Khi Admin hoặc Staff truy cập menu "Bạn đọc", hệ thống tải và hiển thị danh sách các tài khoản có vai trò `MEMBER`.
* Khi nhập từ khóa tìm kiếm (tên, mã thẻ, email, số điện thoại), bảng danh sách lọc kết quả tương ứng.
* Khi bấm vào một dòng bạn đọc trong danh sách, hệ thống mở giao diện chi tiết hiển thị đầy đủ thông tin cá nhân (họ tên, mã bạn đọc, email, số điện thoại, ngày tham gia, trạng thái) cùng danh sách toàn bộ phiếu mượn sách của người đó.
* Khi thực hiện thao tác "Khóa tài khoản" với bạn đọc đang hoạt động, hệ thống yêu cầu xác nhận rồi cập nhật trạng thái `isActive = false`, đồng thời hiển thị thông báo thành công.
* Khi thực hiện thao tác "Mở khóa tài khoản" với bạn đọc đang bị khóa, hệ thống cập nhật trạng thái `isActive = true`.

### 3.4. Tạo phiếu mượn tại quầy theo Bạn đọc (Staff/Admin)
* Khi thủ thư mở form tạo phiếu mượn tại quầy, giao diện cung cấp ô tìm kiếm và chọn Bạn đọc (theo mã bạn đọc, họ tên, email hoặc số điện thoại).
* Khi thủ thư chọn một bạn đọc:
  * Nếu tài khoản đang bị khóa (`isActive = false`): Hệ thống chặn và báo lỗi *"Tài khoản bạn đọc đang bị khóa, không thể tạo phiếu mượn."*
  * Nếu bạn đọc có sách quá hạn chưa trả: Hệ thống chặn và báo lỗi *"Bạn đọc có sách quá hạn chưa hoàn trả. Vui lòng hoàn trả sách trước khi tạo phiếu mượn mới."*
  * Nếu bạn đọc đã mượn tối đa 5 cuốn (đang mượn hoặc chờ duyệt): Hệ thống chặn và báo lỗi *"Bạn đọc đã đạt giới hạn tối đa 5 cuốn sách đang mượn hoặc chờ duyệt."*
* Khi chọn sách, nếu bạn đọc đã có phiếu chờ duyệt hoặc đang mượn chính cuốn sách đó: Hệ thống báo lỗi *"Bạn đọc đã có yêu cầu hoặc đang mượn cuốn sách này."*
* Khi thủ thư nhập hạn trả hợp lệ và xác nhận: Hệ thống tạo phiếu mượn với trạng thái `BORROWING`, lưu khóa ngoại `memberId` của bạn đọc (không còn lưu `borrowerName`, `borrowerCode`), và phiếu mượn ngay lập tức xuất hiện trong lịch sử của bạn đọc đó.

### 3.5. Hiển thị nhận diện thương hiệu và tiêu đề trang theo vai trò (Branding by Role)
* **Khi người dùng là Bạn đọc (`MEMBER`):**
  * Thanh điều hướng (Sidebar) hiển thị logo với tên thương hiệu **"Book Library"** và dòng phụ đề **"Reader Portal"**.
  * Thanh Header trên cùng hiển thị tiêu đề trang bằng tiếng Anh tương ứng với vị trí thực tế của độc giả (ví dụ: *"Search Books"* khi ở trang tra cứu sách, *"Reading List"* khi ở trang phiếu mượn, *"My Profile"* khi ở trang cá nhân).
  * Tiêu đề tab trình duyệt (`document.title`) cập nhật theo định dạng: `{Tên trang} · Book Library`.
* **Khi người dùng là Ban quản lý (`ADMIN` hoặc `STAFF`):**
  * Thanh điều hướng (Sidebar) hiển thị logo với tên thương hiệu **"Book Management"** và dòng phụ đề **"Management Portal"**.
  * Thanh Header trên cùng hiển thị tiêu đề trang tương ứng (ví dụ: *"Dashboard"*, *"Categories"*, *"Books"*, *"Staff"*, *"Members"*, *"Loans & Returns"*).
  * Tiêu đề tab trình duyệt (`document.title`) cập nhật theo định dạng: `{Tên trang} · Book Management`.
* **Khi người dùng chưa đăng nhập (ở các trang đăng nhập, đăng ký, quên mật khẩu):**
  * Khung giao diện xác thực hiển thị tên thương hiệu **"Digital Library"** và dòng phụ đề **"Welcome Portal"**.
  * Tiêu đề tab trình duyệt cập nhật theo định dạng: `{Tên trang} · Digital Library`.
  * Dòng bản quyền ở chân trang (Footer) hiển thị: `© {Năm} Digital Library. All rights reserved.`

### 3.6. Hệ thống Thông báo (Notification)
* **Khi bạn đọc gửi yêu cầu mượn sách trực tuyến:** Hệ thống tự động tạo một thông báo mới cho toàn bộ tài khoản `STAFF` và `ADMIN` đang hoạt động (`isActive = true`) với nội dung: *"Bạn đọc [Họ tên] vừa gửi yêu cầu mượn sách [Tên sách]"*, liên kết trực tiếp tới trang `/borrows`.
* **Khi thủ thư phê duyệt yêu cầu mượn sách:** Hệ thống tạo một thông báo gửi tới bạn đọc sở hữu phiếu với nội dung: *"Yêu cầu mượn sách [Tên sách] của bạn đã được duyệt. Hạn trả: [dd/mm/yyyy]"*, liên kết trực tiếp tới trang `/my-borrows`.
* **Khi thủ thư từ chối yêu cầu mượn sách:** Hệ thống tạo một thông báo gửi tới bạn đọc sở hữu phiếu với nội dung: *"Yêu cầu mượn sách [Tên sách] đã bị từ chối. Lý do: [Lý do từ chối]"*, liên kết trực tiếp tới trang `/my-borrows`.
* **Khi thủ thư xác nhận nhận trả sách thành công:** Hệ thống tạo một thông báo gửi tới bạn đọc sở hữu phiếu với nội dung: *"Bạn đã hoàn trả cuốn sách [Tên sách] thành công vào ngày [dd/mm/yyyy]. Cảm ơn bạn đã sử dụng dịch vụ thư viện."*, liên kết trực tiếp tới trang `/my-borrows`; đồng thời tạo thông báo gửi tới toàn bộ tài khoản `STAFF` và `ADMIN` đang hoạt động (`isActive = true`) với nội dung: *"Bạn đọc [Họ tên] ([Mã thẻ]) đã hoàn trả cuốn sách [Tên sách] vào ngày [dd/mm/yyyy] (xử lý bởi [Người xử lý])."*, liên kết trực tiếp tới trang `/borrows`.
* **Khi tác vụ chạy ngầm quét sách sắp đến hạn trả (mỗi ngày vào 08:00 sáng):** Hệ thống tìm các phiếu mượn có hạn trả là ngày mai (còn 1 ngày). Nếu phiếu đó chưa từng được gửi thông báo nhắc hạn, hệ thống tạo thông báo cho bạn đọc: *"Sách [Tên sách] sắp đến hạn trả vào ngày mai ([dd/mm/yyyy]). Vui lòng hoàn trả sách hoặc gia hạn nhé."*, liên kết tới `/my-borrows`.
* **Khi tác vụ chạy ngầm quét sách quá hạn:** Hệ thống tìm các phiếu mượn có hạn trả đã qua ngày hiện tại. Nếu phiếu đó chưa từng được gửi thông báo quá hạn, hệ thống tạo thông báo gửi cho bạn đọc: *"Sách [Tên sách] đã quá hạn trả từ ngày [dd/mm/yyyy]. Vui lòng hoàn trả sách để tránh bị tạm khóa tài khoản."* và tạo thông báo gửi cho toàn bộ `STAFF`/`ADMIN`: *"Bạn đọc [Họ tên] có sách [Tên sách] đã quá hạn trả."*
* **Khi người dùng mở menu chuông thông báo trên Header:** Hệ thống hiển thị danh sách các thông báo mới nhất của người dùng, phân biệt trực quan giữa tin đã đọc và chưa đọc, cùng số lượng tin chưa đọc.
* **Khi người dùng bấm vào một thông báo cụ thể:** Hệ thống cập nhật trạng thái thông báo thành đã đọc (`isRead = true`), trừ số lượng tin chưa đọc, đóng popover và chuyển hướng đến trang tương ứng (`link`).
* **Khi người dùng bấm nút "Đánh dấu tất cả là đã đọc":** Toàn bộ thông báo chưa đọc của người dùng hiện tại được cập nhật thành đã đọc và chấm đỏ trên nút chuông biến mất.

---

## 4. Dữ liệu & vai trò

| Loại dữ liệu | Mỗi dòng thuộc về ai | Nối với |
|---|---|---|
| Người dùng (`User`) | Bản thân người dùng sở hữu | Phiếu mượn (`BorrowRecord`), Thông báo (`Notification`) |
| Phiếu mượn (`BorrowRecord`) | Thuộc về Bạn đọc mượn sách (`memberId`) | Tài khoản Bạn đọc (`User` qua `memberId`), Sách (`Book` qua `bookId`), Nhân viên xử lý (`User` qua `processedById`) |
| Thông báo (`Notification`) | Thuộc về tài khoản người nhận (`userId`) | Tài khoản người dùng (`User` qua `userId`), Phiếu mượn (`BorrowRecord` qua `borrowRecordId`, tùy chọn) |

| Vai trò | Xem | Thêm | Sửa | Xoá |
|---|---|---|---|---|
| **Bạn đọc (`MEMBER`)** | Hồ sơ của mình, phiếu mượn của mình, thông báo của mình | Tự đăng ký tài khoản, gửi yêu cầu mượn online | Sửa hồ sơ cá nhân, đổi mật khẩu, đánh dấu đã đọc thông báo của mình | Không |
| **Nhân viên (`STAFF`)** | Xem tất cả sách, thể loại, phiếu mượn, bạn đọc, thông báo của mình | Tạo phiếu mượn tại quầy cho Bạn đọc | Khóa/mở khóa bạn đọc, duyệt/trả sách, đánh dấu đã đọc thông báo của mình | Không |
| **Quản trị viên (`ADMIN`)** | Xem toàn bộ hệ thống (báo cáo, nhân viên, sách, bạn đọc, phiếu mượn, thông báo của mình) | Tạo nhân viên, sách, thể loại, tạo phiếu mượn | Khóa/mở khóa bạn đọc & nhân viên, sửa cấu hình, đánh dấu đã đọc thông báo của mình | Xóa dữ liệu cho phép |

*Ghi chú về nhận diện thương hiệu:* Tên thương hiệu, phụ đề và tiêu đề trang được định nghĩa và cấu hình tĩnh ở tầng giao diện (Frontend) theo vai trò (`Role`) của tài khoản và vị trí trang hiện tại; không lưu trong cơ sở dữ liệu và không cần API cấu hình.

---

## 5. Trường hợp biên

* **Bạn đọc thay đổi họ tên hoặc số điện thoại:** Toàn bộ phiếu mượn trong quá khứ và hiện tại của bạn đọc này tự động hiển thị theo thông tin mới nhất từ tài khoản Bạn đọc.
* **Bạn đọc chưa có lịch sử mượn:** Khu vực lịch sử mượn sách hiển thị trạng thái trống thân thiện *"Chưa có lịch sử mượn sách"*.
* **Bạn đọc có sách quá hạn chưa trả:** Trong danh sách chi tiết mượn, làm nổi bật trạng thái "Quá hạn" bằng nhãn cảnh báo đỏ để thủ thư nhận biết ngay lập tức.
* **Tài khoản bị khóa (`isActive = false`):** Khi bị khóa, bạn đọc không thể đăng nhập, không thể gửi yêu cầu mượn online, và thủ thư không thể tạo phiếu mượn tại quầy cho bạn đọc này. Tác vụ tạo thông báo cho ban quản lý cũng tự động bỏ qua các tài khoản nhân viên bị khóa.
* **Tài khoản nhân viên chưa kích hoạt mật khẩu (`mustChangePassword = true`):** Chuyển hướng đến trang thiết lập mật khẩu mới (`/set-password`).
* **Truy cập trái phép trang `/members`:** Nếu tài khoản có vai trò `MEMBER` cố tình truy cập vào `/members`, hệ thống chặn quyền và điều hướng về trang cho phép (như `/books`).
* **Đăng xuất / Chuyển đổi vai trò tài khoản:** Khi người dùng đăng xuất và đăng nhập vào tài khoản có vai trò khác (ví dụ từ `STAFF` sang `MEMBER` hoặc ngược lại), nhận diện thương hiệu ở Sidebar, Header và tiêu đề tab trình duyệt lập tức cập nhật theo vai trò mới mà không cần tải lại toàn bộ trang (F5).
* **Trang dùng chung cho cả Bạn đọc và Quản lý (`/profile`, `/profile/edit`):** Header hiển thị tiêu đề "My Profile", còn Sidebar và tiêu đề tab hiển thị đúng theo vai trò của người dùng đang đăng nhập.
* **Màn hình trang không tìm thấy (404):** Tiêu đề tab trình duyệt hiển thị hậu tố theo vai trò của người dùng hiện tại (nếu đã đăng nhập) hoặc `· Digital Library` (nếu chưa đăng nhập).
* **Tìm kiếm không có kết quả:** Hiển thị thông báo *"Không tìm thấy bạn đọc nào phù hợp với từ khóa tìm kiếm."*
* **Mất kết nối mạng:** Hiển thị thông báo *"Không thể kết nối đến máy chủ, vui lòng kiểm tra kết nối mạng."*
* **Danh sách thông báo trống:** Khi người dùng chưa có thông báo nào, menu chuông hiển thị thông báo thân thiện *"Bạn chưa có thông báo nào"*.
* **Sách đã được hoàn trả trước ngày quét:** Tác vụ chạy ngầm bỏ qua các phiếu mượn có trạng thái `RETURNED`, `CANCELLED`, `REJECTED`, không sinh thông báo nhắc hạn hay quá hạn.
* **Chống tạo thông báo trùng lặp:** Tác vụ chạy ngầm kiểm tra tổ hợp (`userId`, `borrowRecordId`, `type`). Nếu thông báo tương ứng đã tồn tại trong cơ sở dữ liệu thì không tạo thêm bản ghi mới.
* **Tất cả thông báo đều đã đọc:** Nút chuông không hiển thị chấm đỏ báo tin mới.

---

## 6. Câu hỏi còn mở

* **Hình thức hiển thị chi tiết bạn đọc:** Nên sử dụng trang riêng biệt (`/members/:id`) hay dùng bảng trượt (drawer) / modal bật lên ngay trên trang danh sách để thuận tiện tra cứu nhanh? *(Đề xuất: Sử dụng trang riêng `/members/:id` để có không gian hiển thị bảng lịch sử mượn sách đầy đủ cột và phân trang dễ dàng).*
* **Phân quyền thao tác khóa tài khoản:** Có nên cho phép cả `STAFF` bấm Khóa / Mở khóa thẻ bạn đọc khi phát hiện vi phạm tại quầy, hay chỉ giới hạn riêng cho `ADMIN`? *(Đề xuất: Cho phép cả `ADMIN` và `STAFF` khóa thẻ bạn đọc để xử lý kịp thời khi có vi phạm).*
* **Xử lý dữ liệu cũ khi migration sang `memberId` bắt buộc:** Nếu trong cơ sở dữ liệu hiện có bản ghi phiếu mượn cũ bị `userId = null`, ta sẽ cần script gán tự động sang một tài khoản Bạn đọc mẫu trước khi chạy lệnh áp dụng `memberId NOT NULL` vào database.
* **Khung giờ chạy ngầm của thông báo:** Hiện mặc định quét tự động vào 08:00 sáng mỗi ngày. Trong tương lai có cần bổ sung thêm khung giờ quét (ví dụ 16:00 chiều) hoặc cho phép cấu hình từ file `.env` không?
* **Thời hạn lưu trữ và dọn dẹp thông báo:** Có cần thêm tác vụ tự động xóa các thông báo đã đọc cũ hơn 30 hoặc 60 ngày để tránh tăng kích thước bảng cơ sở dữ liệu theo thời gian không?

