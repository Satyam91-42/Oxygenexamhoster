# OxygenExam OS Enterprise

**OxygenExam OS Enterprise** is a full-stack, AI-proctored IT assessment platform inspired by OnePlus OxygenOS. Built with **Node.js, Express, Docker, TensorFlow.js (BlazeFace + COCO-SSD), and Tailwind CSS**, it delivers multi-device exam synchronization, real-time AI webcam proctoring, and a live server-side compiler for **C++17, Java 17, and Python 3**.

## Key Features

- **Dual Student & Admin Portals:** Role-based JWT authentication with bcrypt-hashed admin credentials, 10 pre-configured student accounts (`STU-101` to `STU-110`), and in-portal controls to add, lock, or unlock students and provision additional admins.
- **Enterprise AI Camera & Environment Proctoring:**
  - **Compulsory Camera Lock:** Exams cannot start without active webcam access
  - **Real-Time AI Object Detection (`COCO-SSD`):** Flags mobile phones and books/notes immediately, and auto-submits immediately if a 2nd person enters the frame (even from behind or the side)
  - **Real-Time AI Face & Gaze Guard (`BlazeFace`):** Live bounding boxes, instant auto-submit on 2+ faces, and strike + snapshot capture on face-exit, head-turn, covered lens, fullscreen exit, tab switch, or multi-tab opening
  - **Admin-Only Server Video Recording:** Exam WebM video and violation snapshots are uploaded directly to the server and restricted exclusively to the Admin Portal
- **Live Coding Round (Server-Side Judge):** Built-in code editor supporting **Python 3, C++17 (`g++`), and Java 17 (`OpenJDK`)** with isolated execution, 3.5-second timeouts, and automated visible/hidden test-case grading.
- **Analytics, Reporting & Controls:**
  - Interactive Chart.js score trends, subject mastery breakdown, and previous-attempt comparisons
  - Live Batch Leaderboard ranked by accuracy and completion speed
  - Printable **Verified Score Card (PDF)** with digital signature and unique verification ID
  - One-click **Excel/CSV Result Export**, **Scheduled Exam Windows**, and **Bulk CSV/JSON Question Import**

## Tech Stack

- **Frontend:** HTML5, Tailwind CSS, Chart.js, Lucide Icons, TensorFlow.js (`blazeface`, `coco-ssd`), MediaRecorder API
- **Backend:** Node.js 20, Express, Multer, JWT (`jsonwebtoken`), `bcryptjs`
- **Container & Compilers:** Docker (`node:20-slim`, `python3`, `g++`, `default-jdk-headless`)

## Deployment (Render Blueprint — 1 Click)

1. Push this repository to GitHub.
2. Open [Render Dashboard](https://dashboard.render.com) → **New +** → **Blueprint**.
3. Connect your repository and click **Apply** — Render automatically reads `render.yaml` and builds the Docker container with Node.js, Python 3, C++17, and Java 17 pre-installed.

## Local Development

```bash
npm install
npm start
```

Open `http://localhost:3000` in your browser.

## Author

Built & Authorized by **Satyam Kumar Jha**.  
© 2026 OxygenExam OS. All Rights Reserved.
