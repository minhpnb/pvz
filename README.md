# 🌻 Cây vs Zombie (PvZ fan game)

Game thủ thành theo lane chạy trên trình duyệt: trồng cây, thu mặt trời, chặn zombie trước khi chúng vào nhà. Engine viết mới bằng vanilla JavaScript + canvas, không cần build — mở `index.html` qua một static server là chơi (hoặc chơi bản GitHub Pages). Hình ảnh/âm thanh lấy từ dự án Plants vs. Zombies: MODDED (xem ghi công bên dưới) — **fan game phi thương mại, chỉ để giải trí và thử nghiệm**.

## Cách chơi

- Chọn màn xong sẽ vào **màn chọn thẻ** kiểu PvZ gốc: chọn tối đa **8 loại cây** mang vào trận (xem trước zombie của màn, có nút **Chọn nhanh**, game nhớ lựa chọn lần trước). Vào trận thanh thẻ chỉ hiện 8 thẻ đã chọn, 1 hàng thẻ to.
- Bấm thẻ cây ở thanh trên, rồi bấm vào ô cỏ để trồng. Chuột phải / `Esc` để hủy chọn. **Bí ngô vỏ** trồng chồng lên cây khác được.
- Bấm vào mặt trời rơi từ trời và mặt trời hoa hướng dương tạo ra để thu (+25).
- Mỗi lane có 1 **xe cắt cỏ** cứu nguy — chỉ dùng được một lần, zombie tiếp theo vào nhà là thua.
- **🪏 Xẻng**: nhổ cây. **⏸️ / phím cách**: tạm dừng. **1×/2×**: tốc độ. **🔊**: tắt/mở tiếng.
- **6 màn** độ khó tăng dần (đợt sóng lớn 🚩 do zombie cờ dẫn đầu; bóng bay, đào hầm, vũ công, Zomboni, Gargantuar xuất hiện dần) + chế độ **Sống sót vô tận**.

## Mode 💥 1 cây vs 1000 zombie

Nút đỏ ở menu. **1 cây trồng sẵn** đối đầu **1000 zombie chỉ xuất hiện ở 1 lane duy nhất** (lane được tô đỏ). Số đạn mỗi loạt bắn tăng theo công thức, và mọi thứ đều **cấu hình được** ở màn hình trước trận (game nhớ cấu hình lần trước):

- **Cây bắn**: 12 cây có đạn (bắn đậu, đậu băng làm chậm, liên thanh, khế sao, xương rồng, đuôi mèo, nấm khói…) — loại đạn theo cây, số đạn đúng công thức.
- **Lane** zombie vào (1–5, mặc định lane giữa) và **cột** trồng cây (1–5).
- **Công thức số đạn/loạt**: Fibonacci (1, 1, 2, 3, 5, 8, 13…), Giai thừa (1, 2, 6, 24, 120, 720, 5040…), Cấp số nhân ×2 / ×3, Cấp số cộng +15 — kèm xem trước 10 loạt đầu và nút preset (Fibonacci cổ điển / Giai thừa hủy diệt / Cấp số nhân ×2).
- **Tham số**: tổng zombie 100–5000 (mặc định 1000), giây giữa 2 loạt 0.5–5 (mặc định 2.5), offset bỏ qua số đầu dãy 0–5, hệ số sát thương đạn, tốc độ ra zombie 1–30/giây (mặc định 10), tối đa zombie trên sân 30–200 (mặc định 120), loại zombie (thường / nón+xô / hỗn hợp khó / thêm Gargantuar thỉnh thoảng), cây bất tử bật/tắt (bật: zombie đi xuyên qua cây, thua khi vào nhà; tắt: cây bị ăn là thua), xe cắt cỏ ở lane đó bật/tắt.
- Đạn vẽ thật tối đa 240 viên/loạt cho mượt; phần vượt được quy thành sát thương cộng dồn vào từng viên (HUD vẫn hiện số đạn thật) và sát thương được phân bổ cho zombie phía trước nhất trước. HUD hiện đã ra/đã hạ/trên sân, loạt hiện tại, loạt tới + đếm ngược, tên công thức. Thắng khi hạ đủ tổng số zombie.

## Chỉ số unit

Số liệu cân bằng tham khảo từ cơ chế Plants vs. Zombies gốc đã điều tra (đậu 20 damage, đậu lửa 40, zombie thường 270 HP…):

| Cây | Giá ☀ | HP | Hồi thẻ | Tác dụng |
|---|---|---|---|---|
| Hoa hướng dương | 50 | 300 | 7.5s | +25 mặt trời mỗi 24s |
| Cây bắn đậu | 100 | 300 | 7.5s | 1 đậu / 1.5s, 20 dmg/viên |
| Đậu băng | 175 | 300 | 7.5s | Đậu băng: 20 dmg + làm chậm 50% trong 4s |
| Đậu đôi | 200 | 300 | 7.5s | 2 đậu / 1.5s |
| Đậu ba đầu | 325 | 300 | 7.5s | Bắn cả 3 lane kề |
| Đậu liên thanh | 450 | 300 | 15s | 4 đậu / 1.5s |
| Gốc lửa | 175 | 300 | 7.5s | Đậu thường qua gốc thành đậu lửa 40 dmg (đậu băng thành đậu thường) |
| Quả óc chó | 50 | 4000 | 20s | Tường chắn, nứt dần theo máu |
| Mìn khoai tây | 25 | 300 | 20s | Cần 14s để kích hoạt, nổ 1800 dmg khi zombie chạm |
| Cỏ gai | 100 | 300 | 7.5s | 20 dmg/giây zombie đi qua, zombie không ăn được |
| Bí đè | 50 | 300 | 20s | Đè bẹp zombie đầu tiên phía trước (1800 dmg) |
| Cây ăn thịt | 150 | 300 | 15s | Nuốt zombie trước mặt, tiêu hóa 30s |
| Nấm phun | 0 | 300 | 7.5s | Bắn tầm ngắn 3 ô, 20 dmg |
| Ớt lửa | 125 | 300 | 35s | Đốt sạch cả lane, 1800 dmg |
| Nấm băng | 75 | 300 | 35s | Đóng băng mọi zombie 4s + 20 dmg |
| Bom cherry | 150 | 300 | 35s | Nổ 3×3 ô, 1800 dmg |
| Đậu hai đầu | 125 | 300 | 7.5s | Bắn đậu cả trước lẫn sau |
| Xương rồng | 125 | 300 | 7.5s | Gai 20 dmg, chọc nổ zombie bóng bay |
| Cỏ ba lá thổi | 100 | 300 | 15s | Thổi bay mọi zombie bóng bay, đẩy lùi zombie khác |
| Tỏi | 50 | 400 | 7.5s | Zombie cắn tỏi sẽ đổi sang lane kề |
| Nấm thôi miên | 75 | 300 | 20s | Zombie ăn nấm quay sang đánh đồng loại |
| Nấm tận thế | 125 | 300 | 35s | Nổ 5×5 ô 1800 dmg, để lại hố 60s không trồng được |
| Nấm nam châm | 100 | 300 | 7.5s | Mỗi 8s hút giáp kim loại / cuốc đào hầm / sào nhảy |
| Bí ngô vỏ | 125 | 4000 | 20s | Trồng chồng lên cây khác, chịu đòn thay cây bên trong |
| Hướng dương đôi | 150 | 300 | 15s | +50 mặt trời mỗi 24s |
| Khế sao | 125 | 300 | 7.5s | Bắn sao 5 hướng (sau, lên, xuống, 2 chéo) |
| Nấm khói | 75 | 300 | 7.5s | Khói 20 dmg xuyên mọi zombie 4 ô, bỏ qua cửa lưới |
| Óc chó cao | 125 | 8000 | 20s | Tường cao, nứt dần theo máu |
| Cỏ đuôi mèo | 225 | 300 | 15s | 2 gai tự tìm mục tiêu mọi lane, hạ bóng bay |
| Nấm nhát | 25 | 300 | 7.5s | Bắn xa giá rẻ, trốn khi zombie tới sát |

| Zombie | HP | Giáp | Tốc độ | Đặc biệt |
|---|---|---|---|---|
| Thường | 270 | — | chậm | Cắn 100 dmg/giây |
| Nón | 270 | +370 | chậm | |
| Xô | 270 | +1100 | chậm | |
| Cờ | 270 | — | nhanh | Dẫn đợt sóng lớn |
| Đọc báo | 270 | +150 (tờ báo) | chậm | Báo rách thì nổi điên, chạy nhanh gấp ~3.4 lần |
| Nhảy sào | 500 | — | nhanh | Nhảy qua cây đầu tiên gặp |
| Bóng bầu dục | 270 | +1400 | nhanh | |
| Cửa lưới | 270 | +1400 | chậm | |
| Gargantuar | 3000 | — | rất chậm | Đập nát cây thay vì cắn; còn nửa máu thì ném Imp vào sân |
| Imp | 270 | — | nhanh | Bị Gargantuar ném vào |
| Bóng bay | 270 | — | vừa | Bay qua mọi cây; chỉ xương rồng/đuôi mèo/cỏ thổi hạ được |
| Đào hầm | 350 | — | nhanh (dưới đất) | Chui qua sân, trồi lên sau hàng cây rồi ăn ngược lại |
| Hộp nhạc | 500 | — | nhanh | Nổ 3×3 sau thời gian ngẫu nhiên, giết cả cây lẫn zombie |
| Vũ công | 500 | — | vừa | Triệu hồi 4 vũ công phụ hình chữ thập |
| Vũ công phụ | 270 | — | vừa | Được vũ công triệu hồi |
| Zomboni | 1350 | — | vừa | Xe trượt băng nghiền nát cây, để vệt băng không trồng được 25s |
| Ria mép | 470 | — | vừa | Trâu hơn zombie thường |
| Múa lân | 270 | +370 | nhanh | Nhanh và có giáp |

Bắt đầu với 150 mặt trời; mặt trời từ trời rơi mỗi 8 giây.

## Chỉnh game

Mọi hằng số cân bằng nằm trong khối `STATS` và `LEVELS` ở đầu file [`js/game.js`](js/game.js). Sprite sheet trong `images/` và âm thanh trong `audio/` được chọn lọc/đóng gói từ bản clone MODDED bằng [`tools/pack_modded_assets.py`](tools/pack_modded_assets.py) (sinh kèm `js/sprites-data.js`).

## Ghi công & giấy phép — đọc kỹ

- **Code game được viết mới hoàn toàn** cho repo này, phát hành theo MIT (xem [`LICENSE`](LICENSE)).
- **Hình ảnh và âm thanh** lấy từ [Plants-vs-Zombies-MODDED/game](https://github.com/Plants-vs-Zombies-MODDED/game) của **ROBINET13 & Clay (clay.rip)** — trang chính thức [pvzm.net](https://pvzm.net); bản port gốc của **JiangNanGame** và **LonelyStar**. Dự án gốc dùng giấy phép kép **PolyForm Noncommercial 1.0.0** + **Changjiang River License v3**: chỉ dùng phi thương mại, giữ nguyên ghi công/Required Notice (xem [`ATTRIBUTION.md`](ATTRIBUTION.md)). Giấy phép MIT của repo này **không** áp dụng cho hình ảnh/âm thanh.
- Hình vẽ nhân vật, nhạc và âm thanh Plants vs. Zombies là tài sản trí tuệ của **PopCap Games / Electronic Arts (EA)**. Đây là **fan game phi thương mại, không chính thức**, chỉ để giải trí/thử nghiệm, không quảng cáo, không bán, không liên quan và không được PopCap/EA hay team MODDED bảo trợ. Nếu phía chủ sở hữu yêu cầu, nội dung sẽ được gỡ bỏ.
