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

Nút đỏ ở menu. **1 cây trồng sẵn** đối đầu **1000 zombie chỉ xuất hiện ở 1 lane duy nhất** (sân cỏ giữ nguyên như màn thường, không tô màu lane). Số đạn mỗi loạt bắn tăng theo công thức, và mọi thứ đều **cấu hình được** ở màn hình trước trận (game nhớ cấu hình lần trước):

- **Cây bắn**: 12 cây có đạn (bắn đậu, đậu băng làm chậm, liên thanh, khế sao, xương rồng, đuôi mèo, nấm khói…) — loại đạn theo cây, số đạn mỗi loạt = số công thức × số đạn/loạt của cây (đậu đôi ×2, liên thanh ×4, ba đầu ×3, hai đầu ×2, khế sao ×5, đuôi mèo ×2, còn lại ×1) — xem trước dãy số, HUD và màn kết quả đều hiện số đạn thật sau khi nhân.
- **Lane** zombie vào (1–5, mặc định lane giữa) và **cột** trồng cây (1–5). Mọi zombie đều xuất hiện tại **một điểm cố định: điểm bên phải của ô ngoài cùng** (mép phải cột 9) trong lane đó rồi đi thẳng về phía nhà — không rải vị trí, không lệch ngẫu nhiên.
- **Công thức số đạn/loạt**: Fibonacci (1, 1, 2, 3, 5, 8, 13…), Giai thừa (1, 2, 6, 24, 120, 720, 5040…), Cấp số nhân ×2 / ×3, Cấp số cộng +15 — kèm xem trước 10 loạt đầu và nút preset (Fibonacci cổ điển / Giai thừa hủy diệt / Cấp số nhân ×2 / 👹 1000 Gargantuar — giai thừa, 1000 con, lane giữa).
- **Tham số**: tổng zombie 100–5000 (mặc định 1000), giây giữa 2 loạt 0.5–5 (mặc định 1.0 — nhịp này để Fibonacci kịp lớn trước khi zombie nhanh từ điểm spawn cố định tới nhà), offset bỏ qua số đầu dãy 0–5, hệ số sát thương đạn, tốc độ ra zombie 1–30/giây (mặc định 10), **không giới hạn zombie trên sân** (có thanh trượt trần hiệu năng tùy chọn 0–5000, mặc định 0 = không giới hạn; khi trên 200 zombie game tự vẽ rẻ: bỏ thanh máu trừ ~40 con phía trước, bỏ hiệu ứng lọc màu từng con), loại zombie (thường / nón+xô / hỗn hợp khó / thêm Gargantuar thỉnh thoảng / 👹 **Chỉ Gargantuar** — mọi zombie tính vào tổng đều là Gargantuar 3000 HP, đập nát cây nếu cây không bất tử, còn nửa máu ném Imp; Imp không tính vào tổng), cây bất tử bật/tắt (bật: zombie đi xuyên qua cây, thua khi vào nhà; tắt: cây bị ăn là thua), xe cắt cỏ ở lane đó bật/tắt.
- Đạn vẽ thật tối đa 120 viên/loạt, rải thành dòng trong nhịp bắn, không viền đen; cho mượt; phần vượt được quy thành sát thương cộng dồn vào từng viên (HUD vẫn hiện số đạn thật) và sát thương được phân bổ cho zombie phía trước nhất trước. HUD hiện đã ra/đã hạ/trên sân, loạt hiện tại, loạt tới + đếm ngược, tên công thức. Thắng khi hạ đủ tổng số zombie.

## Chỉ số unit

Số liệu cân bằng tham khảo từ cơ chế Plants vs. Zombies gốc đã điều tra (đậu 20 damage, đậu lửa 40, zombie thường 270 HP…). **Tốc độ zombie quy đổi từ MODDED**: Speed gốc 1.6 = 16px/giây trên sân rộng 880px, nhân tỉ lệ 960/880 ≈ 17.5 → làm tròn **18px/giây** cho zombie thường/nón/xô/cửa lưới/đọc báo/bóng bay/Gargantuar/ria mép/vũ công; cờ 24, nhảy sào & bóng bầu dục 35, hộp nhạc 40, Zomboni 27, múa lân 53, vũ công phụ 38, Imp 15, đào hầm 79 dưới đất rồi 18 khi trồi lên; đọc báo nổi điên nhanh gấp 3.4 lần (≈61px/giây):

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
| Thường | 270 | — | 18px/s | Cắn 100 dmg/giây |
| Nón | 270 | +370 | 18px/s | |
| Xô | 270 | +1100 | 18px/s | |
| Cờ | 270 | — | 24px/s | Dẫn đợt sóng lớn |
| Đọc báo | 270 | +150 (tờ báo) | 18px/s | Báo rách thì nổi điên, chạy nhanh gấp ~3.4 lần |
| Nhảy sào | 500 | — | 35px/s | Nhảy qua cây đầu tiên gặp |
| Bóng bầu dục | 270 | +1400 | 35px/s | |
| Cửa lưới | 270 | +1400 | 18px/s | |
| Gargantuar | 3000 | — | 18px/s | Đập nát cây thay vì cắn; còn nửa máu thì ném Imp vào sân |
| Imp | 270 | — | 15px/s | Bị Gargantuar ném vào |
| Bóng bay | 270 | — | 18px/s | Bay qua mọi cây; chỉ xương rồng/đuôi mèo/cỏ thổi hạ được |
| Đào hầm | 350 | — | 79px/s dưới đất, 18px/s khi trồi | Chui qua sân, trồi lên sau hàng cây rồi ăn ngược lại |
| Hộp nhạc | 500 | — | 40px/s | Nổ 3×3 sau thời gian ngẫu nhiên, giết cả cây lẫn zombie |
| Vũ công | 500 | — | 18px/s | Triệu hồi 4 vũ công phụ hình chữ thập |
| Vũ công phụ | 270 | — | 38px/s | Được vũ công triệu hồi |
| Zomboni | 1350 | — | 27px/s | Xe trượt băng nghiền nát cây, để vệt băng không trồng được 25s |
| Ria mép | 470 | — | 18px/s | Trâu hơn zombie thường |
| Múa lân | 270 | +370 | 53px/s | Nhanh và có giáp |

Bắt đầu với 150 mặt trời; mặt trời từ trời rơi mỗi 8 giây.

## Chỉnh game

Mọi hằng số cân bằng nằm trong khối `STATS` và `LEVELS` ở đầu file [`js/game.js`](js/game.js). Sprite sheet trong `images/` và âm thanh trong `audio/` được chọn lọc/đóng gói từ bản clone MODDED bằng [`tools/pack_modded_assets.py`](tools/pack_modded_assets.py) (sinh kèm `js/sprites-data.js`).

## Ghi công & giấy phép — đọc kỹ

- **Code game được viết mới hoàn toàn** cho repo này, phát hành theo MIT (xem [`LICENSE`](LICENSE)).
- **Hình ảnh và âm thanh** lấy từ [Plants-vs-Zombies-MODDED/game](https://github.com/Plants-vs-Zombies-MODDED/game) của **ROBINET13 & Clay (clay.rip)** — trang chính thức [pvzm.net](https://pvzm.net); bản port gốc của **JiangNanGame** và **LonelyStar**. Dự án gốc dùng giấy phép kép **PolyForm Noncommercial 1.0.0** + **Changjiang River License v3**: chỉ dùng phi thương mại, giữ nguyên ghi công/Required Notice (xem [`ATTRIBUTION.md`](ATTRIBUTION.md)). Giấy phép MIT của repo này **không** áp dụng cho hình ảnh/âm thanh.
- Hình vẽ nhân vật, nhạc và âm thanh Plants vs. Zombies là tài sản trí tuệ của **PopCap Games / Electronic Arts (EA)**. Đây là **fan game phi thương mại, không chính thức**, chỉ để giải trí/thử nghiệm, không quảng cáo, không bán, không liên quan và không được PopCap/EA hay team MODDED bảo trợ. Nếu phía chủ sở hữu yêu cầu, nội dung sẽ được gỡ bỏ.
