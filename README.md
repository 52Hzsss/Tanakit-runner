# CYBER CODE RUNNER 3D — วิชา Programming

เกม **3D Educational Endless Runner** พัฒนาด้วย **HTML5, CSS3, JavaScript และ Three.js (WebGL)** สำหรับการเรียนรู้วิชา **Programming** เล่นได้ทันทีผ่านเว็บเบราว์เซอร์ทั้งบนคอมพิวเตอร์ แท็บเล็ต และมือถือ โดยไม่ต้องมี Backend หรือ API Key

## โครงสร้างไฟล์
- `index.html` — โครงสร้างหน้าจอเกมทั้งหมด (Main Menu, Select Character, How to Play, HUD, Quiz Modal, Pause, Game Over, Leaderboard, Achievements, Teacher Mode)
- `style.css` — สไตล์ UI แบบ Futuristic Glassmorphism & Responsive
- `questions.js` — คลังข้อสอบวิชา Programming จำนวน **80 ข้อ** แบ่งระดับ ง่าย (30) / ปานกลาง (30) / ยาก (20) พร้อมเฉลยและคำอธิบาย
- `game.js` — เอนจินเกม 3D Three.js, ระบบฟิสิกส์การวิ่ง/กระโดด/เปลี่ยนเลน, Power-up, ระบบเสียงสังเคราะห์ Web Audio API, ระบบคำถามจับเวลา และระบบบันทึกข้อมูลผ่าน LocalStorage

## วิธีเผยแพร่บน GitHub Pages ฟรี
1. สร้าง Repository ใหม่บน GitHub (ตั้งค่าเป็น **Public**)
2. อัปโหลดไฟล์ทั้งหมด (`index.html`, `style.css`, `questions.js`, `game.js`, `README.md`) เข้าไปใน Repository
3. ไปที่เมนู **Settings** > **Pages**
4. ในหัวข้อ **Build and deployment** > **Branch** ให้เลือก `main` (หรือ `master`) และโฟลเดอร์ `/ (root)` แล้วกด **Save**
5. รอประมาณ 1–2 นาที จะได้ลิงก์ `https://<username>.github.io/<repo-name>/` พร้อมใช้งานทันที!
