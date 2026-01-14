# บทที่ 1: บทนำ (Introduction)

## 1.1 ที่มาและความสำคัญของโครงงาน
ในปัจจุบัน อุตสาหกรรมเกมออนไลน์ (Online Gaming) โดยเฉพาะเกมประเภท First Person Shooter (FPS) เช่น Valorant, CS:GO, และ Point Blank มีการแข่งขันสูง ปัจจัยสำคัญที่มีผลต่อชัยชนะไม่ได้มีเพียงทักษะของผู้เล่น แต่ยังรวมถึงประสิทธิภาพของระบบคอมพิวเตอร์และเครือข่าย (System & Network Performance)

ปัญหาที่ผู้เล่นส่วนใหญ่พบคือ **ความหน่วง (Latency)** และ **ความไม่เสถียรของสัญญาณ (Jitter)** ซึ่งมักเกิดจากความเข้าใจผิดในการปรับแต่ง Windows และ Network การใช้โปรแกรม "ลด Ping" ที่ไม่มีหลักการทางวิศวกรรม หรือการตั้งค่าที่ไม่เหมาะสม

โครงงาน **"Game Optimizer & Network Analyzer Dashboard"** นี้จึงถูกพัฒนาขึ้นเพื่อเป็นเครื่องมือในการตรวจวัด วิเคราะห์ และแนะนำการปรับแต่งระบบตามหลักวิศวกรรมเครือข่ายคอมพิวเตอร์ (Computer Network Engineering) โดยเน้นความถูกต้องทางวิชาการ ไม่มีการดัดแปลงตัวเกมหรือใช้โปรแกรมช่วยเล่น

## 1.2 วัตถุประสงค์ (Objectives)
1. เพื่อพัฒนาระบบตรวจสอบค่าความหน่วง (Latency) และค่าความแปรปรวนของสัญญาณ (Jitter) แบบ Real-time
2. เพื่อให้ความรู้ความเข้าใจที่ถูกต้องเกี่ยวกับ Network Mechanics แก่ผู้เล่นเกม
3. เพื่อแนะนำการตั้งค่า Windows และ Network Stack ที่เหมาะสมสำหรับการส่งข้อมูลแบบ Real-time (UDP)

## 1.3 ขอบเขตของโครงงาน (Scope)
- **Frontend**: พัฒนาด้วย Next.js (React) และ TypeScript
- **Backend**: Node.js สำหรับการเรียกใช้ ICMP Protocol (Ping) และ System Calls
- **Target OS**: Windows 10/11
- **Metrics**: วัดค่า Round Trip Time (RTT), Jitter, และ Packet Loss

---

# บทที่ 2: ทฤษฎีและหลักการที่เกี่ยวข้อง (Theoretical Background)

## 2.1 ความหน่วง (Latency) และ ปิง (Ping)
**Latency** คือเวลาที่ข้อมูลใช้ในการเดินทางจากต้นทางไปยังปลายทาง ในบริบทของเกมมักวัดเป็น **Round Trip Time (RTT)** หรือเวลาที่ใช้ไป-กลับ
- **Ping** เป็น Utility โปรแกรมบน Network Layer (Layer 3) ที่ใช้โปรโตคอล **ICMP (Internet Control Message Protocol)** ในการวัด RTT
- ค่า Ping ที่ต่ำไม่ได้หมายความว่าเกมจะลื่นเสมอไป หากมีค่า Packet Loss หรือ Jitter สูง

## 2.2 ความแปรปรวนของสัญญาณ (Jitter)
**Jitter** คือความเปลี่ยนแปลงของค่า Latency ในช่วงเวลาหนึ่ง (Variance of Latency)
- หาก Ping เฉลี่ย = 20ms แต่มี Jitter = 50ms หมายความว่าบางแพ็คเก็ตอาจมาช้าถึง 70ms ทำให้เกิดอาการ "กระตุก" หรือ "วาร์ป"
- สูตรคำนวณ Jitter อย่างง่าย: `Jitter = |Latency_current - Latency_prev|`

## 2.3 UDP vs TCP ในเกมออนไลน์
เกม FPS ส่วนใหญ่ใช้โปรโตคอล **UDP (User Datagram Protocol)** ในการส่งข้อมูลตำแหน่งผู้เล่นและการยิง เพราะ UDP เน้นความเร็ว ไม่มีการรอการยืนยัน (ACK) เหมือน TCP
- การปรับแต่ง Windows เช่น *Disable Nagle’s Algorithm (TcpAckFrequency)* มีผลเฉพาะกับเกมที่ใช้ TCP (เช่น MMORPG บางเกม) แต่ไม่มีผลกับ UDP
- โครงงานนี้จึงเน้นแนะนำให้ผู้ใช้เข้าใจความแตกต่าง เพื่อไม่ให้ปรับค่า System Registry มั่วซั่ว

---

# บทที่ 3: การออกแบบระบบ (System Design)

## 3.1 สถาปัตยกรรมระบบ (System Architecture)
ระบบถูกออกแบบในลักษณะ **Client-Server Utility** โดยรันบน Localhost ของผู้ใช้
1. **User Interface (Next.js)**: แสดง Dashboard กราฟ และรับ Input จากผู้ใช้
2. **Backend Services (Node.js)**: ทำหน้าที่เป็น Bridge ในการคุยกับ OS
    - `child_process / execa`: เรียกคำสั่ง `ping.exe` ของ Windows
    - Parsing Logic: แปลงผลลัพธ์ Text Output ให้เป็น JSON Object

## 3.2 ทำไมต้องใช้ Node.js Backend?
Browser (Chrome/Edge) มีข้อจำกัดเรื่อง **Sandboxing** ไม่สามารถส่ง ICMP Packet (Ping) ออกไปตรงๆ ได้ JavaScript บน Browser ทำได้เพียง HTTP Request (AJAX/Fetch) ซึ่งวัดได้เพียง HTTP Latency (ระดับ Application Layer) ซึ่งช้ากว่าและไม่แม่นยำเท่า ICMP Latency (ระดับ Network Layer)
ดังนั้นการใช้ Node.js API Route จึงจำเป็นเพื่อเรียก System Command `ping -n 1` ให้ได้ค่าที่แท้จริง

## 3.3 Algorithm การคำนวณ Jitter
ใน Network Analyzer ฟังก์ชัน `calculateStats` จะทำการเก็บค่า Ping ล่าสุด 60 ค่า (Window Size = 60s) และคำนวณหาค่าเฉลี่ยของผลต่างสัมบูรณ์ (Mean Absolute Difference) เพื่อแสดงค่า Jitter แบบ Real-time

```typescript
// Pseudocode
Jitter = Sum(|Ping[i] - Ping[i-1]|) / (N - 1)
```

---

# บทที่ 4: แนวทางการพัฒนาต่อในอนาคต (Future Work)

## 4.1 AI-Based Anomaly Detection
พัฒนา Machine Learning Model เพื่อวิเคราะห์ Pattern ของเน็ตเวิร์ค หากพบว่ามี Jitter สูงผิดปกติในช่วงเวลาเดิมๆ ทุกวัน อาจแจ้งเตือนผู้ใช้ว่าเป็นปัญหาจาก ISP (Internet Service Provider) หรือ Router

## 4.2 Cloud Database & Leaderboard
เพิ่มระบบ Login เพื่อเก็บประวัติค่า Ping ย้อนหลังลง Database (เช่น Firebase / Supabase) เพื่อเปรียบเทียบคุณภาพอินเทอร์เน็ตของผู้ใช้แต่ละคน หรือเปรียบเทียบระหว่าง ISP เจ้าต่างๆ

## 4.3 Mobile Companion App
พัฒนาแอปพลิเคชันบนมือถือที่เชื่อมต่อกับ PC ผ่าน Local Network เพื่อใช้มือถือเป็นหน้าจอ Second Screen แสดงค่าสถานะขณะเล่นเกมแบบ Fullscreen
