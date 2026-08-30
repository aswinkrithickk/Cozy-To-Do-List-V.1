# Cozy-To-Do-List-V.1
A warm, notebook-themed to-do list app with hand-drawn styling, ambient background music, synthesized sound effects, and an interactive animated cat sitting beside your tasks.
✨ Features
Add, complete, and delete tasks — the basics, done well
Persistent storage — tasks are saved in the browser via localStorage, so they survive a page refresh
Notebook-page aesthetic — ruled paper background, washi tape, a torn page edge, and a rubber-stamp style progress counter (3/5 done)
Smooth animations — tasks slide in like they're being written, checkmarks draw themselves, deleted tasks fly off the page
Generated audio — background ambient music and sound effects (pop, chime, poof) are synthesized live in the browser using Tone.js — no audio files, no licensing concerns
Interactive cat companion — an original animated cat (hand-coded in SVG) sits beside the list:
Idles with tail swishes, ear twitches, and blinking
Reacts with a happy hop when you complete a task
Can be petted (click it!) for a purr and floating hearts
Chases its yarn ball if you click it
Fully responsive — the cat gracefully hides on smaller screens to keep the layout clean
🛠️ Built With
HTML5 & CSS3 (custom properties, keyframe animations, SVG)
Vanilla JavaScript (no frameworks)
Tone.js for Web Audio synthesis
Google Fonts — Caveat & Nunito
🚀 Running It Locally

No build tools or installation needed.

Clone or download this repository
Open index.html in any modern browser

That's it — it's a static site.

📁 Project Structure
cozy-todo-list/
├── index.html      # Page structure and cat SVG
├── style.css       # All styling, theme, and animations
├── script.js       # Task logic, audio, and cat interactions
└── README.md
🎯 What This Project Demonstrates
DOM manipulation and event handling in vanilla JavaScript
State management (an in-memory array synced with localStorage)
CSS animation techniques (keyframes, transitions, transform-box, reduced-motion support)
Working with the Web Audio API via a third-party library
Responsive design considerations
Accessibility basics (aria-hidden on decorative elements, prefers-reduced-motion support)
📝 Notes
All sound effects and music are generated programmatically — nothing is downloaded or copyrighted audio.
The cat illustration is original, built from scratch in SVG for this project.
📄 License

This project is open source and available under the MIT License.
