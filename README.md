# 🌻 Cây vs Zombie (PvZ fan game)

Game thủ thành theo lane chạy trên trình duyệt: trồng cây, thu mặt trời, chặn zombie trước khi chúng vào nhà. Engine viết mới bằng vanilla JavaScript + canvas, không cần build — mở `index.html` qua một static server là chơi (hoặc chơi bản GitHub Pages). Hình ảnh/âm thanh lấy từ dự án Plants vs. Zombies: MODDED (xem ghi công bên dưới) — **fan game phi thương mại, chỉ để giải trí và thử nghiệm**.

## Cách chơi

- Bấm thẻ cây ở thanh trên (16 cây, 2 hàng), rồi bấm vào ô cỏ để trồng. Chuột phải / `Esc` để hủy chọn.
- Bấm vào mặt trời rơi từ trời và mặt trời hoa hướng dương tạo ra để thu (+25).
- Mỗi lane có 1 **xe cắt cỏ** cứu nguy — chỉ dùng được một lần, zombie tiếp theo vào nhà là thua.
- **🪏 Xẻng**: nhổ cây. **⏸️ / phím cách**: tạm dừng. **1×/2×**: tốc độ. **🔊**: tắt/mở tiếng.
- 4 màn độ khó tăng dần (đợt sóng lớn 🚩 do zombie cờ dẫn đầu, màn cuối có Gargantuar) + chế độ **Sống sót vô tận**.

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

Bắt đầu với 150 mặt trời; mặt trời từ trời rơi mỗi 8 giây.

## Chỉnh game

Mọi hằng số cân bằng nằm trong khối `STATS` và `LEVELS` ở đầu file [`js/game.js`](js/game.js). Sprite sheet trong `images/` và âm thanh trong `audio/` được chọn lọc/đóng gói từ bản clone MODDED bằng [`tools/pack_modded_assets.py`](tools/pack_modded_assets.py) (sinh kèm `js/sprites-data.js`).

## Ghi công & giấy phép — đọc kỹ

- **Code game được viết mới hoàn toàn** cho repo này, phát hành theo MIT (xem [`LICENSE`](LICENSE)).
- **Hình ảnh và âm thanh** lấy từ [Plants-vs-Zombies-MODDED/game](https://github.com/Plants-vs-Zombies-MODDED/game) của **ROBINET13 & Clay (clay.rip)** — trang chính thức [pvzm.net](https://pvzm.net); bản port gốc của **JiangNanGame** và **LonelyStar**. Dự án gốc dùng giấy phép kép **PolyForm Noncommercial 1.0.0** + **Changjiang River License v3**: chỉ dùng phi thương mại, giữ nguyên ghi công/Required Notice (xem [`ATTRIBUTION.md`](ATTRIBUTION.md)). Giấy phép MIT của repo này **không** áp dụng cho hình ảnh/âm thanh.
- Hình vẽ nhân vật, nhạc và âm thanh Plants vs. Zombies là tài sản trí tuệ của **PopCap Games / Electronic Arts (EA)**. Đây là **fan game phi thương mại, không chính thức**, chỉ để giải trí/thử nghiệm, không quảng cáo, không bán, không liên quan và không được PopCap/EA hay team MODDED bảo trợ. Nếu phía chủ sở hữu yêu cầu, nội dung sẽ được gỡ bỏ.
