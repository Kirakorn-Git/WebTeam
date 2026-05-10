# แบบทดสอบประเมินเส้นทางสายงาน — นักศึกษาฝึกงาน

> **วัตถุประสงค์:** ประเมินว่านักศึกษาฝึกงาน (Developer background) มีแนวโน้มเหมาะสมกับสายงานใดมากที่สุด
> **จำนวน:** 11 ข้อ | **เวลาแนะนำ:** 20–30 นาที | **คะแนนเต็ม:** 11 คะแนน

---

## 🏷️ Track ที่ประเมิน

| Track | ทักษะหลัก | Tag |
|---|---|---|
| 🔮 AI Engineering | ML, NLP, Generative AI | `[AI]` |
| 📊 Data Analytics | SQL, Dashboard, Insight | `[DATA]` |
| 🎨 Product Design | UX Research, Figma, UI | `[UX]` |
| 💻 Full-stack Dev | React, Node, Cloud | `[DEV]` |

---

## 📝 ข้อสอบ

### ข้อ 1 `[AI]`
**อัลกอริทึมใดต่อไปนี้เหมาะที่สุดสำหรับการจัดกลุ่มข้อมูลแบบ Unsupervised?**

- A) Linear Regression
- B) **K-Means Clustering** ✅
- C) Random Forest Classifier
- D) Principal Component Analysis

---

### ข้อ 2 `[DATA]`
**คุณมี dataset ที่มี NULL จำนวนมากใน column สำคัญ วิธีใดเหมาะสมที่สุดในการจัดการ?**

- A) ลบ row ที่มี NULL ทั้งหมดออก
- B) **แทนที่ด้วย mean หรือ median ตาม distribution ของข้อมูล** ✅
- C) ใส่ค่า 0 แทน NULL ทุกกรณี
- D) ไม่ต้องทำอะไร เพราะ model จัดการเองได้

---

### ข้อ 3 `[DEV]`
**ข้อใดอธิบาย REST API ได้ถูกต้องที่สุด?**

- A) ต้องใช้ XML เสมอในการรับส่งข้อมูล
- B) **เป็น stateless และใช้ HTTP methods เช่น GET, POST, PUT, DELETE** ✅
- C) ใช้ได้เฉพาะกับ database ประเภท SQL
- D) ต้องมี authentication ทุก endpoint เสมอ

---

### ข้อ 4 `[UX]`
**ขั้นตอนใดใน Design Thinking ที่เน้นการทำความเข้าใจผู้ใช้ก่อนออกแบบ?**

- A) Prototype
- B) Test
- C) **Empathize** ✅
- D) Ideate

---

### ข้อ 5 `[AI]`
**Overfitting ในโมเดล Machine Learning หมายความว่าอะไร?**

- A) **โมเดลเรียนรู้ข้อมูล training ได้ดีเกินไปจนทำงานกับข้อมูลใหม่ได้แย่** ✅
- B) โมเดลมีขนาดใหญ่เกินไปสำหรับ hardware
- C) ใช้เวลา training นานเกินไป
- D) โมเดลไม่สามารถ converge ได้

---

### ข้อ 6 `[DEV]`
**ใน React เมื่อต้องการ share state ระหว่าง component ที่ไม่ได้อยู่ใน parent-child กัน วิธีใดเหมาะสมที่สุด?**

- A) ส่ง props ไปทีละชั้นจนถึง component ปลายทาง (prop drilling)
- B) **ใช้ Context API หรือ state management เช่น Redux, Zustand** ✅
- C) Duplicate state ไว้ใน component แต่ละตัว
- D) ใช้ localStorage แทน state

---

### ข้อ 7 `[DATA]`
**SQL query ใดดึงข้อมูลยอดขายรวมต่อ category ได้ถูกต้อง?**

- A) `SELECT category, SUM(sales) FROM orders WHERE category`
- B) **`SELECT category, SUM(sales) FROM orders GROUP BY category`** ✅
- C) `SELECT SUM(sales) GROUP BY category FROM orders`
- D) `SELECT category FROM orders SUM(sales)`

---

### ข้อ 8 `[UX]`
**ผู้ใช้บ่นว่าหาปุ่ม "ยืนยันคำสั่งซื้อ" ไม่เจอ นักออกแบบควรทำอะไรก่อน?**

- A) เปลี่ยนสีปุ่มให้สะดุดตาขึ้น
- B) **ทำ user testing เพื่อสังเกตพฤติกรรมการค้นหาของผู้ใช้จริง** ✅
- C) ย้ายปุ่มไปไว้ตรงกลางหน้า
- D) เพิ่มขนาด font ของปุ่มให้ใหญ่ขึ้น

---

### ข้อ 9 `[AI]`
**Tokenization ในบริบทของ NLP คืออะไร?**

- A) **การแปลงข้อความเป็น token ย่อย เช่น คำหรือ subword เพื่อให้โมเดลประมวลผลได้** ✅
- B) การเข้ารหัสความปลอดภัยของ API key
- C) การแบ่ง dataset ออกเป็น train/test
- D) การบีบอัดขนาดโมเดล

---

### ข้อ 10 `[DATA]`
**Metric ใดเหมาะที่สุดสำหรับวัดประสิทธิภาพของโมเดล classification ที่ข้อมูลสองคลาสไม่สมดุล (imbalanced)?**

- A) Accuracy
- B) **F1-Score** ✅
- C) Mean Squared Error
- D) R-squared

---

### ข้อ 11 `[UX]`
**หลัก "Hick's Law" ในด้าน UX บอกว่าอะไร?**

- A) ผู้ใช้จะเลื่อนดูเนื้อหาจากบนลงล่างเสมอ
- B) **ยิ่งมีตัวเลือกมากขึ้น เวลาในการตัดสินใจก็ยิ่งนานขึ้น** ✅
- C) ปุ่ม CTA ต้องมีสีเขียวเสมอ
- D) ผู้ใช้อ่านข้อความบนหน้าจอน้อยกว่าบนกระดาษ 25%

---

## 🧮 เฉลยและ Track Mapping

| ข้อ | เฉลย | Track | คำอธิบาย |
|---|---|---|---|
| 1 | B | 🔮 AI | K-Means เป็น unsupervised clustering algorithm |
| 2 | B | 📊 DATA | การ impute ด้วย mean/median คำนึงถึง distribution |
| 3 | B | 💻 DEV | REST API เป็น stateless ใช้ HTTP methods มาตรฐาน |
| 4 | C | 🎨 UX | Empathize คือขั้นแรกของ Design Thinking |
| 5 | A | 🔮 AI | Overfitting = train ดี แต่ generalize ไม่ได้ |
| 6 | B | 💻 DEV | Context API / Redux แก้ปัญหา prop drilling |
| 7 | B | 📊 DATA | GROUP BY ใช้คู่กับ aggregate function เช่น SUM |
| 8 | B | 🎨 UX | User testing หา root cause ก่อนแก้ UI |
| 9 | A | 🔮 AI | Tokenization แปลงข้อความให้โมเดลประมวลผลได้ |
| 10 | B | 📊 DATA | F1-Score เหมาะกับ imbalanced class |
| 11 | B | 🎨 UX | Hick's Law: ตัวเลือกมาก → ตัดสินใจนานขึ้น |

---

## 📊 เกณฑ์การให้คะแนนและ Rule การประเมิน Track

### การนับคะแนนแยกตาม Track

```
คะแนนแต่ละ Track = จำนวนข้อที่ตอบถูกใน Track นั้น

Track    | ข้อที่วัด       | คะแนนเต็ม
---------|----------------|----------
AI       | 1, 5, 9        | 3 คะแนน
DATA     | 2, 7, 10       | 3 คะแนน
UX       | 4, 8, 11       | 3 คะแนน
DEV      | 3, 6           | 2 คะแนน
```

---

### Rule การตัดสิน (Priority Order)

#### Rule 1 — Clear Winner (แนะนำได้ทันที)
```
IF คะแนน Track ใดสูงกว่า Track อื่นทุก Track อย่างน้อย 1 คะแนน
THEN → แนะนำ Track นั้น
```
ตัวอย่าง: AI=3, DATA=1, UX=1, DEV=1 → **🔮 AI Engineering**

---

#### Rule 2 — Tie-Break (คะแนนเท่ากัน)
```
IF คะแนนสูงสุดเท่ากัน 2 Track
THEN → ดูคะแนนรวมทั้งหมด (Total Score)
  IF Total Score ≥ 8  → แนะนำ Track ที่มีความยากสูงกว่า (ลำดับ: AI > DEV > DATA > UX)
  IF Total Score < 8  → แนะนำ Track ที่เหมาะกับ Junior มากกว่า (ลำดับ: UX > DATA > DEV > AI)
```
ตัวอย่าง: AI=2, DATA=2, UX=1, DEV=1, Total=6 → **📊 Data Analytics**

---

#### Rule 3 — All Equal (คะแนนสูสีหมด)
```
IF คะแนนทุก Track ≤ 1 หรือเท่ากันหมด
THEN → แนะนำ 💻 Full-stack Dev (Foundation track ที่เหมาะกับ developer ทุกสาย)
```

---

### ตาราง Interpretation คะแนนรวม

| คะแนนรวม | ระดับ | ความหมาย |
|---|---|---|
| 9–11 | ⭐⭐⭐ Strong Fit | มีพื้นฐานดีมาก เหมาะออกสายที่ตอบถูกได้ทันที |
| 6–8 | ⭐⭐ Good Fit | มีศักยภาพ ต้องพัฒนาเพิ่มใน Track ที่เลือก |
| 3–5 | ⭐ Potential | ยังต้องเสริมพื้นฐาน แนะนำเริ่มจาก Full-stack Dev |
| 0–2 | 🔄 Explore More | ให้ลอง shadow แต่ละ team ก่อนตัดสินใจ |

---

### ตัวอย่าง Scorecard (สำหรับ HR / Supervisor)

```
ชื่อ: _______________________   วันที่: ___________

คะแนนแยก Track:
  🔮 AI Engineering    [ ] / 3
  📊 Data Analytics    [ ] / 3
  🎨 Product Design    [ ] / 3
  💻 Full-stack Dev    [ ] / 2

คะแนนรวม: [ ] / 11   ระดับ: [ ] ⭐⭐⭐ / ⭐⭐ / ⭐ / 🔄

Track ที่แนะนำ (ตาม Rule):
  Rule ที่ใช้:  [ ] Rule 1   [ ] Rule 2   [ ] Rule 3
  ผลสรุป: _______________________ 

หมายเหตุ: _____________________________________________
```

---

*แบบทดสอบนี้ใช้เป็นเครื่องมือประกอบการตัดสินใจเบื้องต้นเท่านั้น ควรใช้ร่วมกับการสัมภาษณ์และการสังเกตพฤติกรรมการทำงานจริง*
