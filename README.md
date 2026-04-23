# 📅 Schedule Optimizer

> Build your perfect semester — conflict-free, ranked, and visualized.

A sleek, browser-based tool that helps university students find the best class schedule. Add your courses and sections, and the optimizer generates every valid combination — ranked by fewest campus days, latest start time, and minimal gaps.

**[🔗 Live Demo](https://schedule-optimizer-eight.vercel.app/)**

---

## ✨ Features

- **Smart Paste / Bulk Import** — Paste raw text from your university portal or upload a `.txt` / `.csv` file. The parser auto-detects courses, sections, days, and times.
- **Manual Entry** — Add courses and sections one-by-one through a clean form with day toggles and time pickers.
- **Conflict Detection** — Overlapping sections are highlighted in real time on the timetable.
- **Schedule Optimizer** — Generates all conflict-free combinations and ranks them by:
  - Fewest campus days
  - Latest possible start time
  - Least gap time between classes
- **Filters** — Toggle "No Fridays" or "No 9 AM Classes" to narrow results instantly.
- **Interactive Timetable** — Visual weekly grid (Mon–Fri, 8 AM–8 PM) with color-coded blocks.
- **Persistent Data** — Your courses are saved in `localStorage` so they survive page reloads.
- **Try a Demo** — One-click demo with sample courses to see how it works.

---

## 🚀 Getting Started

### Prerequisites

All you need is a **web browser** (Chrome, Firefox, Edge, Safari, etc.). No install, no build step, no dependencies.

### Option 1: Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/irhamisop/Schedule-Optimizer.git
   ```

2. **Navigate to the project folder**
   ```bash
   cd Schedule-Optimizer
   ```

3. **Open `index.html` in your browser**

   - **Windows:** Double-click `index.html`, or run:
     ```bash
     start index.html
     ```
   - **macOS:**
     ```bash
     open index.html
     ```
   - **Linux:**
     ```bash
     xdg-open index.html
     ```

   Alternatively, use any local development server:
   ```bash
   # Python 3
   python -m http.server 8080

   # Node.js (if you have npx)
   npx serve .
   ```
   Then open [http://localhost:8080](http://localhost:8080) in your browser.

### Option 2: Use the Live Version

Visit the deployed app at **[schedule-optimizer-eight.vercel.app](https://schedule-optimizer-eight.vercel.app/)** — no download needed.

---

## 📖 How to Use

### 1. Add Your Courses

Choose one of two methods:

| Method | Best For |
|--------|----------|
| **Manual Entry** | Adding a few courses by hand |
| **Smart Paste** | Copying schedule text from your university portal |

#### Smart Paste Format

```
MATH 101 Calculus I
Sec 01  Mon/Wed  10:00 - 11:20
Sec 02  Tue/Thu  13:00 - 14:20

CS 201 Data Structures
Sec 01  Mon/Wed/Fri  09:00 - 09:50
Sec 02  Tue/Thu  14:00 - 15:20
```

### 2. Select Sections

Click on sections in the sidebar to add them to your timetable. Conflicts are highlighted automatically.

### 3. Find the Best Schedule

Click **🎯 Find Best Schedules** in the header. The optimizer will:
- Generate all valid (conflict-free) combinations
- Rank them from best to worst
- Let you apply any option with one click

Use the **No Fridays** and **No 9 AM Classes** filters to refine results.

---

## 📁 Project Structure

```
Schedule-Optimizer/
├── index.html      # Main HTML page (UI structure)
├── styles.css      # All styling (dark theme, animations, layout)
├── app.js          # Application logic (optimizer, rendering, state)
└── .gitignore      # Git ignore rules
```

---

## 🛠️ Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, glassmorphism, animations
- **Vanilla JavaScript** — Zero dependencies, runs entirely in the browser
- **Google Fonts** — Inter + Outfit typefaces

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available for personal and educational use.

---

## 👤 Author

**Irham Kapadiya**
- [LinkedIn](https://www.linkedin.com/in/irhamisop)
- [GitHub](https://github.com/irhamisop)
