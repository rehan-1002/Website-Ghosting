# 👻 Website Ghosting

> **Because standard website blockers are boring, easy to turn off, and lack dramatic flair.**

Website Ghosting is a chaotic, fun Chrome Extension (Manifest V3) experiment built to fight doomscrolling by making websites physically deteriorate, blur, and **run away from your mouse cursor** the longer you stay on them.

---

## 🎭 The Chaos Pipeline

### ⏱️ Phase 1: Ghosting (Default: 10 Seconds)
You open YouTube or Reddit for a "quick 2-minute break"...
- **Visual Deterioration**: The entire web page container tilts by `-3°`, scales down to `0.98`, and gets hit with a soft blur + partial grayscale filter.
- **The Evasion Math 🏃‍♂️**: Buttons, links, thumbnails, and interactive elements register your cursor trajectory. When your mouse gets close, they calculate a randomized vector displacement (`80px` to `150px`) and **physically dodge away from your mouse**. Good luck clicking on that recommendation video!
- **Dynamic SPA Tracking**: React, Vue, and Web Component additions (endless scrolling on X/Twitter or Reddit) are tracked live via `MutationObserver` so new posts run away too.

### 🌑 Phase 2: The Abyss (Default: 25 Seconds)
You ignored the warning signs and kept trying to scroll...
- **Gravity Collapse**: The entire page tumbles off the bottom of your viewport (`translateY(120vh) rotate(-10deg)`), turning 100% grayscale with a heavy 25px blur.
- **Total Interaction Lockout**: Scrolling (`overflow: hidden !important`) and clicking (`pointer-events: none !important`) are completely frozen. The web page is officially dead.

---

## 🎛️ Features & Settings

- 🎚️ **Customizable Timers**: Adjust Phase 1 and Phase 2 thresholds from the popup menu.
- ⚡ **Master Toggle**: Turn the deterrent ON or OFF whenever you actually need to work.
- ⏸️ **Smart Pause**: Timer automatically pauses when you switch tabs or minimize Chrome (`document.hidden` / `window.blur`).
- 🔄 **SPA Route Reset**: In-page navigation (like clicking a new video on YouTube) resets the timer back to zero.
- 🎨 **Dark Glassmorphic UI**: Slick settings popup built with dark glassmorphic styling and glowing neon accents.

---

## 🛠️ How to Install (Developer Mode)

Since this was a weekend vibe-coding experiment, you can install it directly in Chrome in under 30 seconds:

1. Clone or download this repo:
   ```bash
   git clone https://github.com/rehan-1002/Website-Ghosting.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (toggle switch in the top-right corner).
4. Click **Load unpacked** (top-left corner).
5. Select the `Website-Ghosting` folder.
6. Boom! Visit [YouTube](https://youtube.com), [Reddit](https://reddit.com), or [X / Twitter](https://x.com) and watch the magic happen.

---

## 🧠 Tech Stack & Vibe Coding Story

- **Manifest V3** Chrome Extension API
- **Vanilla JS (ES6+)** with custom vector displacement math
- **CSS3 Animations & Hardware Acceleration**
- **MutationObserver API** for dynamic Web Components / SPA support
- **Chrome Storage API** (`chrome.storage.local`)

*Built as a fun weekend experiment to explore Chrome Extension APIs and vector math through vibe coding.*

---

## 📜 License
MIT — Feel free to fork, experiment, and add even more chaotic UI degradation features! 👻
