// Grab references to the HTML elements we need to work with
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyMessage = document.getElementById("empty-message");
const stamp = document.getElementById("stamp");
const musicToggle = document.getElementById("music-toggle");
const soundToggle = document.getElementById("sound-toggle");
const catEl = document.getElementById("cat");
const petArea = document.getElementById("cat-pet-area");
const yarnArea = document.getElementById("yarn-area");
const yarnGroup = document.querySelector(".cat-yarn");

/* ---------- AUDIO ----------
   All sounds here are synthesized in the browser with Tone.js —
   nothing is a downloaded audio file, so there's nothing to license
   or host. Everything starts silent until the user clicks a toggle,
   since browsers block audio until a real user interaction happens. */

let audioReady = false;
let musicOn = localStorage.getItem("musicOn") === "true";
let soundOn = localStorage.getItem("soundOn") !== "false"; // default true

let popSynth, chimeSynth, poofSynth, meowSynth, musicSynth, musicLoop, musicVolume;

function setupAudio() {
  if (audioReady) return;
  audioReady = true;

  // Short plucky pop, played when a task is added
  popSynth = new Tone.Synth({
    oscillator: { type: "triangle" },
    envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.1 },
  }).toDestination();
  popSynth.volume.value = -8;

  // Two-note chime, played when a task is checked off
  chimeSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 0.005, decay: 0.3, sustain: 0.1, release: 0.4 },
  }).toDestination();
  chimeSynth.volume.value = -6;

  // Soft descending "poof", played when a task is deleted
  poofSynth = new Tone.Synth({
    oscillator: { type: "sine" },
    envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.2 },
  }).toDestination();
  poofSynth.volume.value = -10;

  // Playful little "mew" for petting the cat / chasing the yarn
  meowSynth = new Tone.Synth({
    oscillator: { type: "sawtooth" },
    envelope: { attack: 0.02, decay: 0.15, sustain: 0.05, release: 0.15 },
  }).toDestination();
  meowSynth.volume.value = -16;

  // Gentle ambient chord loop for background music
  musicVolume = new Tone.Volume(-22).toDestination();
  musicSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 1.2, decay: 0.5, sustain: 0.6, release: 2.5 },
  }).connect(musicVolume);

  const chords = [
    ["C4", "E4", "G4"],
    ["A3", "C4", "E4"],
    ["F3", "A3", "C4"],
    ["G3", "B3", "D4"],
  ];
  let chordIndex = 0;

  musicLoop = new Tone.Loop((time) => {
    musicSynth.triggerAttackRelease(chords[chordIndex % chords.length], "2n", time);
    chordIndex++;
  }, "2n");

  Tone.Transport.bpm.value = 60;
}

// Unlock the browser's audio engine on first user interaction
async function ensureAudioStarted() {
  if (Tone.context.state !== "running") {
    await Tone.start();
  }
  setupAudio();
}

function playPop() {
  if (soundOn && popSynth) popSynth.triggerAttackRelease("C5", "16n");
}

function playChime() {
  if (soundOn && chimeSynth) chimeSynth.triggerAttackRelease(["C5", "E5"], "8n");
}

function playPoof() {
  if (soundOn && poofSynth) poofSynth.triggerAttackRelease("A3", "8n");
}

function playMeow() {
  if (soundOn && meowSynth) meowSynth.triggerAttackRelease("A4", "8n");
}

/* ---------- Cat interactions ---------- */

// A few floating hearts above the cat when it's petted
function spawnHearts() {
  for (let i = 0; i < 3; i++) {
    const heart = document.createElement("span");
    heart.className = "heart-pop";
    heart.textContent = "\u2764";
    heart.style.setProperty("--dx", `${Math.random() * 44 - 22}px`);
    heart.style.left = `${44 + Math.random() * 12}%`;
    heart.style.animationDelay = `${i * 0.1}s`;
    catEl.appendChild(heart);
    setTimeout(() => heart.remove(), 1000 + i * 100);
  }
}

// Little happy hop, used when a task gets checked off
function catHappyHop() {
  if (!catEl) return;
  catEl.classList.add("hop");
  setTimeout(() => catEl.classList.remove("hop"), 550);
}

if (petArea) {
  petArea.addEventListener("click", async () => {
    await ensureAudioStarted();
    playMeow();
    spawnHearts();
    catEl.classList.add("petting");
    setTimeout(() => catEl.classList.remove("petting"), 500);
  });
}

if (yarnArea) {
  yarnArea.addEventListener("click", async () => {
    await ensureAudioStarted();
    playMeow();
    yarnGroup.classList.add("flee");
    catEl.classList.add("chasing");
    setTimeout(() => {
      yarnGroup.classList.remove("flee");
      catEl.classList.remove("chasing");
    }, 650);
  });
}

function applyMusicState() {
  musicToggle.classList.toggle("active", musicOn);
  if (!musicSynth) return;
  if (musicOn) {
    if (Tone.Transport.state !== "started") Tone.Transport.start();
    musicLoop.start(0);
  } else {
    musicLoop.stop();
  }
}

function applySoundState() {
  soundToggle.classList.toggle("active", soundOn);
}

musicToggle.addEventListener("click", async () => {
  await ensureAudioStarted();
  musicOn = !musicOn;
  localStorage.setItem("musicOn", musicOn);
  applyMusicState();
});

soundToggle.addEventListener("click", async () => {
  await ensureAudioStarted();
  soundOn = !soundOn;
  localStorage.setItem("soundOn", soundOn);
  applySoundState();
  if (soundOn) playPop(); // little confirmation blip
});

applySoundState();

// Load any tasks saved from a previous visit (or start with an empty array)
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// A small fixed set of tilt angles so cards look hand-placed, not random each render
const TILTS = [-1.5, 1, -0.5, 1.5, -1, 0.5];

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateEmptyMessage() {
  emptyMessage.classList.toggle("hidden", tasks.length > 0);
}

// Update the rubber-stamp badge with completed/total counts
function updateStamp() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  stamp.innerHTML = `${done}/${total}<span>done</span>`;
  stamp.classList.add("bump");
  setTimeout(() => stamp.classList.remove("bump"), 250);
}

// Escape user input so typed HTML doesn't break the page
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Build one <li> element for a task at a given index
function createTaskElement(task, index) {
  const li = document.createElement("li");
  li.className = "todo-item" + (task.completed ? " completed" : "");
  li.style.setProperty("--tilt", `${TILTS[index % TILTS.length]}deg`);

  li.innerHTML = `
    <label class="check-wrap">
      <input type="checkbox" ${task.completed ? "checked" : ""} />
      <span class="check-circle">
        <svg viewBox="0 0 24 24"><polyline points="4,13 9,18 20,6"></polyline></svg>
      </span>
    </label>
    <span class="task-text">${escapeHTML(task.text)}</span>
    <button class="delete-btn" title="Delete task">&times;</button>
  `;

  // Toggle completed state on checkbox change
  li.querySelector("input").addEventListener("change", async () => {
    await ensureAudioStarted();
    tasks[index].completed = !tasks[index].completed;
    li.classList.toggle("completed", tasks[index].completed);
    if (tasks[index].completed) {
      playChime();
      catHappyHop();
    }
    saveTasks();
    updateStamp();
  });

  // Delete with a fly-away animation before actually removing it
  li.querySelector(".delete-btn").addEventListener("click", async () => {
    await ensureAudioStarted();
    playPoof();
    li.classList.add("removing");
    li.addEventListener(
      "transitionend",
      () => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      },
      { once: true }
    );
  });

  return li;
}

// Redraw the whole list from the tasks array
function renderTasks() {
  list.innerHTML = "";
  tasks.forEach((task, index) => {
    list.appendChild(createTaskElement(task, index));
  });
  updateEmptyMessage();
  updateStamp();
}

// Handle adding a new task
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const text = input.value.trim();
  if (text === "") return;

  await ensureAudioStarted();
  playPop();

  tasks.push({ text: text, completed: false });
  saveTasks();
  renderTasks();

  input.value = "";
  input.focus();
});

// Initial render when the page loads
renderTasks();
applyMusicState();
