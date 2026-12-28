# 🌻 Cây vs Zombie (PvZ fan game)

Game thủ thành theo lane chạy trên trình duyệt: trồng cây, thu mặt trời, chặn zombie trước khi chúng vào nhà. Viết mới bằng vanilla JavaScript + canvas, không cần build — mở `index.html` qua một static server là chơi (hoặc chơi bản GitHub Pages).

## Cách chơi

- Bấm thẻ cây ở thanh trên, rồi bấm vào ô cỏ để trồng. Chuột phải / `Esc` để hủy chọn.
- Bấm vào mặt trời rơi từ trời và mặt trời hoa hướng dương tạo ra để thu (+25).
- Mỗi lane có 1 **xe cắt cỏ** cứu nguy: zombie chạm tới sẽ kích hoạt xe quét sạch lane đó — chỉ dùng được một lần, zombie tiếp theo vào nhà là thua.
- **🪏 Xẻng**: nhổ cây đã trồng. **⏸️ / phím cách**: tạm dừng. **1×/2×**: tốc độ game. **🔊**: tắt/mở tiếng.
- Có 3 màn với độ khó tăng dần (đợt sóng lớn 🚩 do zombie cờ dẫn đầu) và chế độ **Sống sót vô tận**.

## Chỉ số unit

Số liệu cân bằng tham khảo từ cơ chế Plants vs. Zombies gốc đã điều tra (đậu 20 damage, zombie thường 270 HP…):

| Cây | Giá ☀️ | HP | Hồi thẻ | Tác dụng |
|---|---|---|---|---|
| Hoa hướng dương | 50 | 300 | 7.5s | +25 mặt trời mỗi 24s |
| Cây bắn đậu | 100 | 300 | 7.5s | 1 đậu / 1.5s, 20 dmg/viên |
| Đậu đôi | 200 | 300 | 7.5s | 2 đậu / 1.5s |
| Đậu liên thanh | 450 | 300 | 15s | 4 đậu / 1.5s |
| Quả óc chó | 50 | 4000 | 20s | Tường chắn, nứt dần theo máu |
| Bom cherry | 150 | 300 | 35s | Nổ 3×3 ô, 1800 dmg |
| Cây ăn thịt | 150 | 300 | 15s | Nuốt zombie trước mặt, tiêu hóa 30s |

| Zombie | HP | Giáp | Tốc độ | Cắn |
|---|---|---|---|---|
| Thường | 270 | — | chậm | 100 dmg/giây |
| Nón | 270 | +370 | chậm | 100 dmg/giây |
| Xô | 270 | +1100 | chậm | 100 dmg/giây |
| Cờ | 270 | — | nhanh | 100 dmg/giây, dẫn đợt sóng lớn |

Bắt đầu với 150 mặt trời; mặt trời từ trời rơi mỗi 8 giây.

## Chỉnh game

Mọi hằng số cân bằng nằm trong khối `STATS` và `LEVELS` ở đầu file [`js/game.js`](js/game.js) — sửa giá cây, damage, máu zombie, số zombie từng màn, tỉ lệ loại zombie, mốc sóng lớn… rồi tải lại trang.

Sprite được đóng gói từ hàng trăm file frame thành các sprite sheet trong `images/` bằng [`tools/pack_sprites.py`](tools/pack_sprites.py) (sinh kèm `js/sprites-data.js`).

## Ghi công & giấy phép — đọc kỹ

- **Code game này được viết mới hoàn toàn** cho repo này và phát hành theo giấy phép MIT (xem [`LICENSE`](LICENSE)).
- **Hình ảnh** (cây, zombie, nền sân, thẻ cây, xe cắt cỏ) lấy từ repo [yangyunhe369/h5-game-plantsVSzombies](https://github.com/yangyunhe369/h5-game-plantsVSzombies). Repo đó gắn giấy phép MIT cho phần code của tác giả, nhưng **hình vẽ nhân vật Plants vs. Zombies là tài sản trí tuệ của PopCap Games / Electronic Arts (EA)** — giấy phép MIT của repo gốc không bao gồm và không thể cấp quyền đối với các hình ảnh này. Giấy phép MIT trong repo này cũng **không** áp dụng cho hình ảnh.
- Đây là **fan game phi thương mại, không chính thức**, không liên quan và không được PopCap/EA bảo trợ. Không dùng cho mục đích thương mại. Nếu phía chủ sở hữu yêu cầu, nội dung sẽ được gỡ bỏ.
- Âm thanh được tổng hợp trực tiếp bằng WebAudio, không dùng file âm thanh của game gốc.
