const { animate } = window.motion || {};

const dbName = "LogitDB";
const dbVersion = 1;
let db;
let state = {
  activeView: "dashboard",
  currentDate: new Date(),
  selectedDate: null,
  currentMonth: new Date(),
  schedule: null,
  settings: null,
  customWorkouts: [],
  logs: []
};

const defaultSchedule = {
  mon: "gym-push-a",
  tue: "gym-pull-a",
  wed: "gym-legs-a",
  thu: "gym-push-b",
  fri: "gym-pull-b",
  sat: "home-arms-c",
  sun: "gym-legs-b"
};

const defaultEquipment = {
  barbell: true,
  barbellMaxKg: 20,
  dumbbells: true,
  dumbbellMaxKg: 10,
  cable: true,
  pullupBar: true,
  legPress: true,
  legCurl: true,
  legExtension: true,
  dipStation: true,
  flatBench: true,
  inclineBench: true,
  bands: false,
  bodyweightOnly: false
};

const workouts = {
  "gym-push-a": {
    name: "Push A",
    program: "gym",
    dayType: "Chest dominant",
    exercises: [
      { name: "Barbell bench press", muscle: "Chest", sets: 4, reps: "5-7" },
      { name: "Incline DB press", muscle: "Chest", sets: 4, reps: "8-10" },
      { name: "Cable fly / pec deck", muscle: "Chest", sets: 3, reps: "12-15" },
      { name: "DB lateral raise", muscle: "Shoulder", sets: 4, reps: "15-20" },
      { name: "Close-grip bench press", muscle: "Tricep", sets: 3, reps: "8-10" },
      { name: "Cable pushdown straight bar", muscle: "Tricep", sets: 3, reps: "12-15" }
    ]
  },
  "gym-pull-a": {
    name: "Pull A",
    program: "gym",
    dayType: "Back dominant",
    exercises: [
      { name: "Barbell row", muscle: "Back", sets: 4, reps: "5-7" },
      { name: "Pull-up / weighted pull-up", muscle: "Back", sets: 4, reps: "6-10" },
      { name: "Lat pulldown wide grip", muscle: "Back", sets: 3, reps: "10-12" },
      { name: "Seated cable row", muscle: "Back", sets: 3, reps: "10-12" },
      { name: "Cable face pull", muscle: "Rear delt", sets: 3, reps: "15-20" },
      { name: "EZ-bar curl", muscle: "Bicep", sets: 4, reps: "8-10" }
    ]
  },
  "gym-legs-a": {
    name: "Legs A",
    program: "gym",
    dayType: "Quad dominant",
    exercises: [
      { name: "Barbell back squat", muscle: "Quad", sets: 4, reps: "5-7" },
      { name: "Hack squat / leg press", muscle: "Quad", sets: 4, reps: "10-12" },
      { name: "Bulgarian split squat", muscle: "Quad", sets: 3, reps: "10-12 each" },
      { name: "Leg extension", muscle: "Quad", sets: 3, reps: "15-20" },
      { name: "Hip thrust barbell", muscle: "Glute", sets: 3, reps: "12-15" },
      { name: "Standing calf raise", muscle: "Calves", sets: 4, reps: "15-20" }
    ]
  },
  "gym-push-b": {
    name: "Push B",
    program: "gym",
    dayType: "Shoulder dominant",
    exercises: [
      { name: "Barbell overhead press", muscle: "Shoulder", sets: 4, reps: "6-8" },
      { name: "DB shoulder press", muscle: "Shoulder", sets: 3, reps: "10-12" },
      { name: "DB lateral raise", muscle: "Shoulder", sets: 4, reps: "15-20" },
      { name: "Incline DB fly", muscle: "Chest", sets: 3, reps: "12-15" },
      { name: "Overhead cable/EZ-bar extension", muscle: "Tricep", sets: 4, reps: "10-12" },
      { name: "DB kickback", muscle: "Tricep", sets: 3, reps: "15-20" }
    ]
  },
  "gym-pull-b": {
    name: "Pull B",
    program: "gym",
    dayType: "Bicep and rear delt volume",
    exercises: [
      { name: "Weighted pull-up or lat pulldown", muscle: "Back", sets: 4, reps: "8-12" },
      { name: "Single-arm DB row", muscle: "Back", sets: 4, reps: "10-12 each" },
      { name: "Cable face pull", muscle: "Rear delt", sets: 4, reps: "15-20" },
      { name: "Incline DB curl", muscle: "Bicep", sets: 3, reps: "10-12" },
      { name: "Cable curl low pulley", muscle: "Bicep", sets: 3, reps: "12-15" },
      { name: "Hammer curl DB or rope", muscle: "Bicep", sets: 3, reps: "12-15" }
    ]
  },
  "gym-legs-b": {
    name: "Legs B",
    program: "gym",
    dayType: "Posterior chain dominant",
    exercises: [
      { name: "Romanian deadlift", muscle: "Hamstring", sets: 4, reps: "8-10" },
      { name: "Leg curl lying or seated", muscle: "Hamstring", sets: 4, reps: "10-12" },
      { name: "Sumo squat / wide leg press", muscle: "Glute", sets: 3, reps: "12-15" },
      { name: "Hip thrust barbell", muscle: "Glute", sets: 4, reps: "10-15" },
      { name: "Walking lunge DB", muscle: "Quad", sets: 3, reps: "12-16 each" },
      { name: "Seated calf raise", muscle: "Calves", sets: 4, reps: "15-20" }
    ]
  },
  "home-arms-a": {
    name: "Day A",
    program: "home",
    dayType: "Bicep focus",
    exercises: [
      { name: "Barbell curl", muscle: "Bicep", sets: 4, reps: "8-10", suggested: "10-20 kg" },
      { name: "Incline DB curl", muscle: "Bicep", sets: 3, reps: "10-12", suggested: "5-8 kg each" },
      { name: "Hammer curl", muscle: "Bicep", sets: 3, reps: "10-12", suggested: "7-10 kg each" },
      { name: "Concentration curl", muscle: "Bicep", sets: 3, reps: "12-15", suggested: "5-8 kg each" },
      { name: "Reverse barbell curl", muscle: "Bicep", sets: 2, reps: "12-15", suggested: "10-15 kg total" }
    ]
  },
  "home-arms-b": {
    name: "Day B",
    program: "home",
    dayType: "Tricep focus",
    exercises: [
      { name: "Close-grip barbell press", muscle: "Tricep", sets: 4, reps: "8-10", suggested: "15-20 kg total" },
      { name: "Skull crushers", muscle: "Tricep", sets: 3, reps: "10-12", suggested: "10-15 kg total" },
      { name: "DB overhead extension", muscle: "Tricep", sets: 3, reps: "10-12", suggested: "8-10 kg each" },
      { name: "DB kickback", muscle: "Tricep", sets: 3, reps: "12-15", suggested: "5-8 kg each" },
      { name: "Diamond push-up", muscle: "Tricep", sets: 2, reps: "10-15", suggested: "Bodyweight" }
    ]
  },
  "home-arms-c": {
    name: "Day C",
    program: "home",
    dayType: "Arms combined",
    exercises: [
      { name: "DB curl superset Overhead extension", muscle: "Both", sets: 3, reps: "10-12 each", suggested: "7-10 kg" },
      { name: "Barbell curl superset Close-grip press", muscle: "Both", sets: 3, reps: "10 each" },
      { name: "Hammer curl", muscle: "Bicep", sets: 3, reps: "12", suggested: "8-10 kg each" },
      { name: "Skull crushers", muscle: "Tricep", sets: 3, reps: "12", suggested: "12-15 kg total" },
      { name: "Concentration curl", muscle: "Bicep", sets: 2, reps: "15", suggested: "5-7 kg each" }
    ]
  }
};

const viewIds = {
  dashboard: "view-dashboard",
  logger: "view-logger",
  history: "view-history",
  custom: "view-custom",
  settings: "view-settings"
};

const dayNames = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const q = (sel) => document.querySelector(sel);
const qa = (sel) => Array.from(document.querySelectorAll(sel));

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatDate = (date) => {
  const day = dayLabels[date.getDay()];
  const num = date.getDate();
  const month = monthLabels[date.getMonth()];
  return `${day} ${num} ${month}`;
};

const formatWeekLabel = (date) => {
  const start = startOfWeek(date);
  const opts = { month: "short", day: "numeric" };
  return `Week of ${start.toLocaleDateString(undefined, opts)}`;
};

const toISODate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const fromISODate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const startOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const openDB = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(dbName, dbVersion);
  request.onupgradeneeded = (event) => {
    const db = event.target.result;
    if (!db.objectStoreNames.contains("logs")) {
      db.createObjectStore("logs", { keyPath: "date" });
    }
    if (!db.objectStoreNames.contains("settings")) {
      db.createObjectStore("settings", { keyPath: "key" });
    }
    if (!db.objectStoreNames.contains("customWorkouts")) {
      db.createObjectStore("customWorkouts", { keyPath: "id" });
    }
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const txStore = (store, mode = "readonly") => db.transaction(store, mode).objectStore(store);

const getSetting = (key) => new Promise((resolve) => {
  const req = txStore("settings").get(key);
  req.onsuccess = () => resolve(req.result ? req.result.value : null);
  req.onerror = () => resolve(null);
});

const setSetting = (key, value) => new Promise((resolve) => {
  const req = txStore("settings", "readwrite").put({ key, value });
  req.onsuccess = () => resolve(true);
  req.onerror = () => resolve(false);
});

const getAll = (store) => new Promise((resolve) => {
  const req = txStore(store).getAll();
  req.onsuccess = () => resolve(req.result || []);
  req.onerror = () => resolve([]);
});

const putLog = (log) => new Promise((resolve) => {
  const req = txStore("logs", "readwrite").put(log);
  req.onsuccess = () => resolve(true);
  req.onerror = () => resolve(false);
});

const deleteLog = (date) => new Promise((resolve) => {
  const req = txStore("logs", "readwrite").delete(date);
  req.onsuccess = () => resolve(true);
  req.onerror = () => resolve(false);
});

const putCustomWorkout = (data) => new Promise((resolve) => {
  const req = txStore("customWorkouts", "readwrite").put(data);
  req.onsuccess = () => resolve(true);
  req.onerror = () => resolve(false);
});

const deleteCustomWorkout = (id) => new Promise((resolve) => {
  const req = txStore("customWorkouts", "readwrite").delete(id);
  req.onsuccess = () => resolve(true);
  req.onerror = () => resolve(false);
});

const uuid = () => "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
  const r = Math.random() * 16 | 0;
  const v = c === "x" ? r : (r & 0x3 | 0x8);
  return v.toString(16);
});

const ensureDefaults = async () => {
  const activeProgram = await getSetting("activeProgram");
  if (!activeProgram) {
    await setSetting("activeProgram", "gym");
    await setSetting("equipment", defaultEquipment);
    await setSetting("schedule", defaultSchedule);
    await setSetting("darkMode", true);
    await setSetting("streak", { current: 0, longest: 0, lastDate: null });
  }
};

const loadState = async () => {
  state.settings = {
    activeProgram: await getSetting("activeProgram"),
    equipment: await getSetting("equipment"),
    schedule: await getSetting("schedule"),
    darkMode: await getSetting("darkMode"),
    streak: await getSetting("streak")
  };
  state.schedule = state.settings.schedule || defaultSchedule;
  Object.keys(state.schedule).forEach((day) => {
    if (state.schedule[day] === "rest") state.schedule[day] = "gym-legs-b";
  });
  await setSetting("schedule", state.schedule);
  state.customWorkouts = await getAll("customWorkouts");
  state.logs = await getAll("logs");
};

const viewTransition = (next) => {
  const app = q("#app");
  app.classList.add("view-exit");
  setTimeout(() => {
    app.classList.remove("view-exit");
    app.classList.add("view-enter");
    switchView(next);
    setTimeout(() => app.classList.remove("view-enter"), 160);
  }, 150);
};

const switchView = (next) => {
  state.activeView = next;
  Object.values(viewIds).forEach((id) => q(`#${id}`).classList.remove("view-active"));
  q(`#${viewIds[next]}`).classList.add("view-active");
  qa(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === next);
  });
};

const openSidebar = () => {
  q("#sidebar").classList.add("open");
  q("#sidebar-backdrop").classList.add("show");
};

const closeSidebar = () => {
  q("#sidebar").classList.remove("open");
  q("#sidebar-backdrop").classList.remove("show");
};

const openModal = (html) => {
  const overlay = q("#modal-overlay");
  const modal = q("#modal");
  modal.innerHTML = html;
  overlay.classList.remove("hidden");
  requestAnimationFrame(() => overlay.classList.add("show"));
};

const closeModal = () => {
  const overlay = q("#modal-overlay");
  overlay.classList.remove("show");
  setTimeout(() => overlay.classList.add("hidden"), 120);
};

const muscleClass = (muscle) => {
  const key = muscle
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `muscle-${key || "custom"}`;
};

const equipmentRequired = (name) => {
  const n = name.toLowerCase();
  const req = [];
  if (n.includes("barbell")) req.push("barbell");
  if (n.includes("db") || n.includes("dumbbell")) req.push("dumbbells");
  if (n.includes("cable")) req.push("cable");
  if (n.includes("pull-up")) req.push("pullupBar");
  if (n.includes("leg press") || n.includes("hack squat")) req.push("legPress");
  if (n.includes("leg curl")) req.push("legCurl");
  if (n.includes("leg extension")) req.push("legExtension");
  if (n.includes("dip")) req.push("dipStation");
  if (n.includes("bench")) req.push("flatBench");
  return req;
};

const isEquipmentAvailable = (reqs) => {
  const eq = state.settings.equipment || defaultEquipment;
  return reqs.every((r) => eq[r]);
};

const getWorkoutByKey = (key) => {
  if (key === "rest") return null;
  if (key.startsWith("custom:")) {
    const id = key.split(":")[1];
    return state.customWorkouts.find((w) => w.id === id) || null;
  }
  return workouts[key] || null;
};

const getScheduleKeyForDate = (date) => {
  const d = dayNames[date.getDay()];
  return state.schedule[d];
};

const getProgramBadge = (key) => {
  if (key === "rest") return "Rest";
  if (key.startsWith("custom:")) return "Custom";
  if (key.startsWith("gym")) return "Gym";
  if (key.startsWith("home")) return "Home";
  return "Custom";
};

const findLog = (date) => state.logs.find((l) => l.date === toISODate(date));

const updateStreak = async (log) => {
  const streak = state.settings.streak || { current: 0, longest: 0, lastDate: null };
  const date = fromISODate(log.date);
  const key = getScheduleKeyForDate(date);
  if (key !== "rest") {
    if (log.status === "complete") {
      const last = streak.lastDate ? fromISODate(streak.lastDate) : null;
      const yesterday = new Date(date);
      yesterday.setDate(yesterday.getDate() - 1);
      if (last && toISODate(yesterday) === toISODate(last)) {
        streak.current += 1;
      } else {
        streak.current = 1;
      }
      streak.lastDate = log.date;
      streak.longest = Math.max(streak.longest, streak.current);
      await setSetting("streak", streak);
      state.settings.streak = streak;
      bounceStreak();
    }
    if (log.status === "skipped") {
      streak.current = 0;
      streak.lastDate = log.date;
      await setSetting("streak", streak);
      state.settings.streak = streak;
    }
  }
};

const recomputeStreak = async () => {
  const streak = state.settings.streak || { current: 0, longest: 0, lastDate: null };
  if (!streak.lastDate) return;
  const last = fromISODate(streak.lastDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cursor = new Date(last);
  cursor.setDate(cursor.getDate() + 1);
  let reset = false;
  while (cursor < today) {
    const key = getScheduleKeyForDate(cursor);
    if (key !== "rest") {
      const log = findLog(cursor);
      if (!log || log.status === "skipped") {
        reset = true;
        break;
      }
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  if (reset) {
    streak.current = 0;
    await setSetting("streak", streak);
    state.settings.streak = streak;
  }
};

const bounceStreak = () => {
  const el = q("#streak");
  if (!animate || !el) return;
  animate(el, { transform: ["translateY(-4px)", "translateY(0)"] }, { duration: 0.25 });
};

const showToast = (message) => {
  const toast = q("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.classList.add("hidden"), 150);
  }, 1600);
};

const flipDayStatus = (iso) => {
  const card = q(`.day-card[data-date="${iso}"]`);
  if (!card) return;
  const dot = card.querySelector(".status-dot");
  if (!dot) return;
  dot.classList.add("flip");
  setTimeout(() => dot.classList.remove("flip"), 200);
};

const renderDashboard = () => {
  q("#week-label").textContent = formatWeekLabel(state.currentDate);
  const row = q("#day-row");
  row.innerHTML = "";
  const start = startOfWeek(state.currentDate);
  const todayIso = toISODate(new Date());
  for (let i = 0; i < 7; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const iso = toISODate(date);
    const key = getScheduleKeyForDate(date);
    const workout = getWorkoutByKey(key);
    const log = findLog(date);
    const status = log ? log.status : "pending";
    const card = document.createElement("button");
    card.className = `day-card ${iso === todayIso ? "today" : ""}`;
    card.dataset.date = iso;
    card.innerHTML = `
      <div class="day-name">${dayLabels[date.getDay()].toUpperCase()}</div>
      <div class="day-label">${workout ? workout.name : "Rest"}</div>
      <div class="badge">${getProgramBadge(key)}</div>
      <div class="status-dot ${status === "complete" ? "complete" : status === "skipped" ? "skipped" : ""}"></div>
    `;
    card.addEventListener("click", () => openLogger(date));
    row.appendChild(card);
  }
  renderWeekSummary();
};

const renderWeekSummary = () => {
  const start = startOfWeek(state.currentDate);
  let sets = 0;
  let exercises = 0;
  let complete = 0;
  let scheduled = 0;
  for (let i = 0; i < 7; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const key = getScheduleKeyForDate(date);
    scheduled += 1;
    const log = findLog(date);
    if (log) {
      exercises += log.exercises.filter((e) => e.done).length;
      sets += log.exercises.reduce((sum, e) => sum + (e.setsCompleted || 0), 0);
      if (log.status === "complete") complete += 1;
    }
  }
  q("#week-summary").innerHTML = `
    <div>Sets logged: ${sets}</div>
    <div>Exercises done: ${exercises}</div>
    <div>Days complete: ${complete} / ${scheduled}</div>
  `;
};

const openLogger = (date) => {
  state.selectedDate = date;
  viewTransition("logger");
  renderLogger();
};

const renderLogger = () => {
  const date = state.selectedDate || new Date();
  const key = getScheduleKeyForDate(date);
  const log = findLog(date);
  const workout = getWorkoutByKey(key);
  q("#logger-title").textContent = `${dayLabels[date.getDay()]} · ${formatDate(date)}`;
  q("#logger-subtitle").textContent = workout ? `${getProgramBadge(key)} · ${workout.name} · ${workout.dayType}` : "Rest day";

  const banner = q("#logger-banner");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const localDate = new Date(date);
  localDate.setHours(0, 0, 0, 0);
  const daysAgo = Math.floor((today - localDate) / 86400000);
  const editable = daysAgo <= 2;
  if (daysAgo > 2 && !log) {
    banner.textContent = "This session wasn't logged — you can still add it.";
    banner.classList.remove("hidden");
  } else {
    banner.classList.add("hidden");
  }

  const list = q("#exercise-list");
  list.innerHTML = "";
  const extra = q("#logger-extra");
  extra.innerHTML = "";
  const exercises = workout ? workout.exercises.map((e) => ({
    name: e.name,
    muscle: e.muscle,
    targetSets: e.sets,
    targetReps: e.reps,
    suggested: e.suggested || "",
    setsCompleted: 0,
    done: false,
    notes: ""
  })) : [];

  const data = log ? log.exercises : exercises;

  let saveTimer;
  const computeStatus = () => {
    if (!data.length) return "partial";
    const allDone = data.every((e) => e.done);
    return allDone ? "complete" : "partial";
  };

  const autoSave = async () => {
    const status = computeStatus();
    const logData = {
      date: toISODate(date),
      programType: workout ? workout.program : "custom",
      dayName: workout ? workout.name : "Rest",
      exercises: data,
      status,
      loggedAt: new Date().toISOString()
    };
    await putLog(logData);
    state.logs = await getAll("logs");
    renderDashboard();
    renderHistory();
  };

  const queueSave = () => {
    if (!editable) {
      showToast("Not editable — today plus 2 days back.");
      return;
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(autoSave, 300);
  };

  const openAddExerciseModal = () => {
    openModal(`
      <div class="section-title">Add exercise</div>
      <input class="notes" id="ex-name" placeholder="Exercise name" />
      <select class="notes" id="ex-muscle">
        ${["Chest","Back","Legs","Shoulder","Tricep","Bicep","Quad","Glute","Hamstring","Calves","Rear delt","Core/Abs","Both","Custom"].map((m) => `<option>${m}</option>`).join("")}
      </select>
      <input class="notes hidden" id="ex-muscle-custom" placeholder="Custom muscle group" />
      <input class="notes" id="ex-sets" type="number" min="1" max="6" placeholder="Sets" />
      <input class="notes" id="ex-reps" placeholder="Rep range" />
      <input class="notes" id="ex-suggested" placeholder="Suggested weight (optional)" />
      <div class="logger-actions">
        <button class="btn-primary" id="ex-save">Add</button>
        <button class="btn-secondary" id="ex-cancel">Cancel</button>
      </div>
    `);
    const muscleSelect = q("#ex-muscle");
    const customInput = q("#ex-muscle-custom");
    const syncCustom = () => {
      const isCustom = muscleSelect.value === "Custom";
      customInput.classList.toggle("hidden", !isCustom);
      if (!isCustom) customInput.value = "";
    };
    muscleSelect.addEventListener("change", syncCustom);
    syncCustom();
    q("#ex-cancel").addEventListener("click", closeModal);
    q("#ex-save").addEventListener("click", () => {
      const name = q("#ex-name").value.trim();
      if (!name) return;
      const muscleValue = muscleSelect.value === "Custom"
        ? customInput.value.trim() || "Custom"
        : muscleSelect.value;
      data.push({
        name,
        muscle: muscleValue,
        targetSets: Number(q("#ex-sets").value || 3),
        targetReps: q("#ex-reps").value.trim() || "8-12",
        suggested: q("#ex-suggested").value.trim(),
        setsCompleted: 0,
        done: false,
        notes: "",
        isCustom: true
      });
      closeModal();
      renderLogger();
      queueSave();
    });
  };

  const addBtn = document.createElement("button");
  addBtn.className = "btn-secondary";
  addBtn.textContent = "Add exercise";
  addBtn.addEventListener("click", () => {
    if (!editable) return showToast("Not editable — today plus 2 days back.");
    openAddExerciseModal();
  });
  extra.appendChild(addBtn);

  data.forEach((exercise, idx) => {
    const card = document.createElement("div");
    card.className = `exercise-card ${exercise.done ? "completed" : ""}`;
    const reqs = equipmentRequired(exercise.name);
    const unavailable = reqs.length && !isEquipmentAvailable(reqs);
    card.innerHTML = `
      <div class="exercise-header">
        <div class="exercise-name ${exercise.done ? "strike" : ""}">${exercise.name}</div>
        <div class="muscle-badge ${muscleClass(exercise.muscle)}">${exercise.muscle}</div>
      </div>
      <div class="exercise-meta">${exercise.targetSets} sets · ${exercise.targetReps} reps</div>
      ${exercise.suggested ? `<div class="exercise-meta">Suggested: ${exercise.suggested}</div>` : ""}
      ${unavailable ? `<div class="badge">unavailable</div>` : ""}
      <div class="set-row" data-index="${idx}"></div>
      <div class="exercise-footer">
        <button class="toggle ${exercise.done ? "on" : ""}" data-done="${idx}">${exercise.done ? "● done" : "○ done"}</button>
      </div>
      <input class="notes ${exercise.done || exercise.notes ? "" : "hidden"}" data-notes="${idx}" placeholder="Weight used, notes…" value="${exercise.notes || ""}" />
    `;
    const row = card.querySelector(".set-row");
    for (let i = 0; i <= 5; i += 1) {
      const btn = document.createElement("button");
      btn.className = `set-btn ${exercise.setsCompleted === i ? "selected" : ""}`;
      btn.textContent = i;
      btn.addEventListener("click", () => {
        if (!editable) return showToast("Not editable — today plus 2 days back.");
        exercise.setsCompleted = i;
        Array.from(row.querySelectorAll(".set-btn")).forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        queueSave();
      });
      row.appendChild(btn);
    }
    list.appendChild(card);
  });

  qa(".toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!editable) return showToast("Not editable — today plus 2 days back.");
      const index = Number(btn.dataset.done);
      const ex = data[index];
      ex.done = !ex.done;
      btn.classList.toggle("on", ex.done);
      btn.textContent = ex.done ? "● done" : "○ done";
      const card = btn.closest(".exercise-card");
      card.classList.toggle("completed", ex.done);
      card.querySelector(".exercise-name").classList.toggle("strike", ex.done);
      const notes = card.querySelector(".notes");
      notes.classList.toggle("hidden", !(ex.done || ex.notes));
      queueSave();
    });
  });

  qa(".notes").forEach((input) => {
    input.addEventListener("input", () => {
      if (!editable) return showToast("Not editable — today plus 2 days back.");
      const index = Number(input.dataset.notes);
      data[index].notes = input.value;
      queueSave();
    });
  });

  const actions = q("#logger-actions");
  actions.innerHTML = "";
  const completeBtn = document.createElement("button");
  completeBtn.className = "btn-primary";
  completeBtn.textContent = "Complete day";
  completeBtn.addEventListener("click", async () => {
    if (!editable) return showToast("Not editable — today plus 2 days back.");
    completeBtn.animate([{ transform: "scale(0.97)" }, { transform: "scale(1)" }], { duration: 120 });
    const logData = {
      date: toISODate(date),
      programType: workout ? workout.program : "custom",
      dayName: workout ? workout.name : "Rest",
      exercises: data,
      status: "complete",
      loggedAt: new Date().toISOString()
    };
    await putLog(logData);
    state.logs = await getAll("logs");
    await updateStreak(logData);
    renderDashboard();
    flipDayStatus(logData.date);
    renderHistory();
    renderLogger();
  });

  const skipBtn = document.createElement("button");
  skipBtn.className = "btn-ghost";
  skipBtn.textContent = "Skip day";
  skipBtn.addEventListener("click", async () => {
    if (!editable) return showToast("Not editable — today plus 2 days back.");
    const logData = {
      date: toISODate(date),
      programType: workout ? workout.program : "custom",
      dayName: workout ? workout.name : "Rest",
      exercises: data,
      status: "skipped",
      loggedAt: new Date().toISOString()
    };
    await putLog(logData);
    state.logs = await getAll("logs");
    await updateStreak(logData);
    renderDashboard();
    flipDayStatus(logData.date);
    renderHistory();
    renderLogger();
  });

  actions.appendChild(completeBtn);
  actions.appendChild(skipBtn);

  if (!editable) {
    qa(".exercise-card").forEach((card) => card.classList.add("is-locked"));
    completeBtn.classList.add("is-locked-btn");
    skipBtn.classList.add("is-locked-btn");
  }
};

const renderHistory = () => {
  const month = state.currentMonth;
  const year = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(year, m, 1);
  const startDay = first.getDay();
  q("#month-label").textContent = first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const calendar = q("#calendar");
  calendar.innerHTML = "";

  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const leading = (startDay + 6) % 7;
  for (let i = 0; i < leading; i += 1) {
    const empty = document.createElement("div");
    empty.className = "calendar-day empty";
    calendar.appendChild(empty);
  }

  let monthSessions = 0;
  let monthSets = 0;
  let bestStreak = 0;
  let currentStreak = 0;

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, m, day);
    const iso = toISODate(date);
    const log = state.logs.find((l) => l.date === iso);
    const cell = document.createElement("div");
    cell.className = "calendar-day";
    cell.innerHTML = `<div>${day}</div>`;
    if (log) {
      monthSessions += 1;
      monthSets += log.exercises.reduce((sum, e) => sum + (e.setsCompleted || 0), 0);
      const dot = document.createElement("div");
      dot.className = `day-dot ${log.status}`;
      cell.appendChild(dot);
      cell.addEventListener("click", () => openHistoryModal(log));
      currentStreak = log.status === "complete" ? currentStreak + 1 : 0;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }
    calendar.appendChild(cell);
  }
  q("#month-stats").innerHTML = `
    <div>Total sessions: ${monthSessions}</div>
    <div>Total sets: ${monthSets}</div>
    <div>Best streak: ${bestStreak}</div>
  `;
};

const openHistoryModal = (log) => {
  const exerciseLines = log.exercises.map((e) => `
    <div class="exercise-line">
      <div>${e.name}</div>
      <div class="exercise-meta">${e.setsCompleted} sets · ${e.notes || ""}</div>
    </div>
  `).join("");
  openModal(`
    <div class="section-title">${log.dayName}</div>
    <div class="exercise-meta">${log.programType.toUpperCase()}</div>
    <div class="exercise-list">${exerciseLines}</div>
    <div class="logger-actions">
      <button class="btn-secondary" id="close-modal">Close</button>
    </div>
  `);
  q("#close-modal").addEventListener("click", closeModal);
};

const renderCustom = () => {
  const list = q("#custom-list");
  list.innerHTML = "";
  state.customWorkouts.forEach((w) => {
    const card = document.createElement("div");
    card.className = "custom-card";
    card.innerHTML = `
      <div class="day-label">${w.name}</div>
      <div class="exercise-meta">${w.programTag}</div>
      <div>${w.exercises.length} exercises</div>
      <div class="logger-actions">
        <button class="btn-secondary" data-edit="${w.id}">Edit</button>
        <button class="btn-danger" data-delete="${w.id}">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });
  qa("[data-edit]").forEach((btn) => btn.addEventListener("click", () => openCustomModal(btn.dataset.edit)));
  qa("[data-delete]").forEach((btn) => btn.addEventListener("click", async () => {
    await deleteCustomWorkout(btn.dataset.delete);
    state.customWorkouts = await getAll("customWorkouts");
    renderCustom();
    renderSettings();
  }));

  renderEquipment();
};

const renderEquipment = () => {
  const list = q("#equipment-list");
  const eq = state.settings.equipment || defaultEquipment;
  list.innerHTML = "";
  const items = [
    { key: "barbell", label: "Barbell", hasMax: "barbellMaxKg" },
    { key: "dumbbells", label: "Dumbbells", hasMax: "dumbbellMaxKg" },
    { key: "cable", label: "Cable machine" },
    { key: "pullupBar", label: "Pull-up bar" },
    { key: "legPress", label: "Leg press / hack squat machine" },
    { key: "legCurl", label: "Leg curl machine" },
    { key: "legExtension", label: "Leg extension machine" },
    { key: "dipStation", label: "Dip station" },
    { key: "flatBench", label: "Bench (flat)" },
    { key: "inclineBench", label: "Bench (adjustable/incline)" },
    { key: "bands", label: "Resistance bands" },
    { key: "bodyweightOnly", label: "Bodyweight only" }
  ];

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "equipment-row";
    row.innerHTML = `
      <span>${item.label}</span>
      <div>
        ${item.hasMax ? `<input class="notes" data-max="${item.hasMax}" type="number" value="${eq[item.hasMax]}" min="0" />` : ""}
        <button class="toggle ${eq[item.key] ? "on" : ""}" data-eq="${item.key}">${eq[item.key] ? "●" : "○"}</button>
      </div>
    `;
    list.appendChild(row);
  });

  qa("[data-eq]").forEach((btn) => btn.addEventListener("click", async () => {
    const key = btn.dataset.eq;
    eq[key] = !eq[key];
    await setSetting("equipment", eq);
    state.settings.equipment = eq;
    renderEquipment();
    renderLogger();
  }));

  qa("[data-max]").forEach((input) => input.addEventListener("input", async () => {
    eq[input.dataset.max] = Number(input.value || 0);
    await setSetting("equipment", eq);
    state.settings.equipment = eq;
  }));
};

const openCustomModal = (id) => {
  const workout = id ? state.customWorkouts.find((w) => w.id === id) : null;
  const rows = workout ? workout.exercises : [{ name: "", muscle: "Chest", sets: 3, repRange: "8-12", suggestedWeight: "" }];

  const renderRows = () => rows.map((r, idx) => `
    <div class="custom-card" draggable="true" data-row="${idx}">
      <div class="exercise-header">
        <span>⠿</span>
        <button class="btn-icon" data-remove="${idx}">×</button>
      </div>
      <input class="notes" placeholder="Exercise name" data-name="${idx}" value="${r.name}" />
      <select class="notes" data-muscle="${idx}">
        ${["Chest","Back","Legs","Shoulder","Tricep","Bicep","Quad","Glute","Hamstring","Calves","Rear delt","Both"].map((m) => `<option ${r.muscle === m ? "selected" : ""}>${m}</option>`).join("")}
      </select>
      <select class="notes" data-sets="${idx}">
        ${[1,2,3,4,5,6].map((s) => `<option ${r.sets === s ? "selected" : ""}>${s}</option>`).join("")}
      </select>
      <input class="notes" placeholder="Rep range" data-reps="${idx}" value="${r.repRange}" />
      <input class="notes" placeholder="Suggested weight" data-suggested="${idx}" value="${r.suggestedWeight || ""}" />
    </div>
  `).join("");

  openModal(`
    <div class="section-title">${workout ? "Edit workout" : "New workout"}</div>
    <input class="notes" id="cw-name" placeholder="Workout name" value="${workout ? workout.name : ""}" />
    <select class="notes" id="cw-tag">
      <option value="Gym" ${workout?.programTag === "Gym" ? "selected" : ""}>Gym</option>
      <option value="Home" ${workout?.programTag === "Home" ? "selected" : ""}>Home</option>
      <option value="Custom" ${workout?.programTag === "Custom" ? "selected" : ""}>Custom</option>
    </select>
    <div id="cw-rows">${renderRows()}</div>
    <button class="btn-secondary" id="cw-add">Add exercise</button>
    <div class="logger-actions">
      <button class="btn-primary" id="cw-save">Save</button>
      <button class="btn-secondary" id="cw-cancel">Cancel</button>
    </div>
  `);

  const rowsEl = q("#cw-rows");

  const bindRowEvents = () => {
    qa("[data-remove]").forEach((btn) => btn.addEventListener("click", () => {
      rows.splice(Number(btn.dataset.remove), 1);
      rowsEl.innerHTML = renderRows();
      bindRowEvents();
    }));

    qa("[data-name]").forEach((input) => input.addEventListener("input", () => { rows[Number(input.dataset.name)].name = input.value; }));
    qa("[data-muscle]").forEach((input) => input.addEventListener("change", () => { rows[Number(input.dataset.muscle)].muscle = input.value; }));
    qa("[data-sets]").forEach((input) => input.addEventListener("change", () => { rows[Number(input.dataset.sets)].sets = Number(input.value); }));
    qa("[data-reps]").forEach((input) => input.addEventListener("input", () => { rows[Number(input.dataset.reps)].repRange = input.value; }));
    qa("[data-suggested]").forEach((input) => input.addEventListener("input", () => { rows[Number(input.dataset.suggested)].suggestedWeight = input.value; }));

    qa("[data-row]").forEach((row) => {
      row.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", row.dataset.row);
      });
      row.addEventListener("dragover", (e) => e.preventDefault());
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        const from = Number(e.dataTransfer.getData("text/plain"));
        const to = Number(row.dataset.row);
        if (from === to) return;
        const [moved] = rows.splice(from, 1);
        rows.splice(to, 0, moved);
        rowsEl.innerHTML = renderRows();
        bindRowEvents();
      });
    });
  };

  bindRowEvents();

  q("#cw-add").addEventListener("click", () => {
    rows.push({ name: "", muscle: "Chest", sets: 3, repRange: "8-12", suggestedWeight: "" });
    rowsEl.innerHTML = renderRows();
    bindRowEvents();
  });

  q("#cw-cancel").addEventListener("click", closeModal);
  q("#cw-save").addEventListener("click", async () => {
    const payload = {
      id: workout ? workout.id : uuid(),
      name: q("#cw-name").value.trim() || "Untitled",
      programTag: q("#cw-tag").value,
      exercises: rows.map((r) => ({
        name: r.name || "Untitled",
        muscle: r.muscle,
        sets: r.sets,
        repRange: r.repRange,
        suggestedWeight: r.suggestedWeight
      })),
      createdAt: workout ? workout.createdAt : new Date().toISOString()
    };
    await putCustomWorkout(payload);
    state.customWorkouts = await getAll("customWorkouts");
    closeModal();
    renderCustom();
    renderSettings();
  });
};

const renderSettings = () => {
  const toggle = q("#program-toggle");
  const active = state.settings.activeProgram || "gym";
  toggle.innerHTML = ["gym","home","custom"].map((p) => `
    <button class="btn-secondary ${active === p ? "active" : ""}" data-program="${p}">${p.toUpperCase()}</button>
  `).join("");

  qa("[data-program]").forEach((btn) => btn.addEventListener("click", async () => {
    const value = btn.dataset.program;
    await setSetting("activeProgram", value);
    state.settings.activeProgram = value;
    renderSettings();
    renderDashboard();
  }));

  const editor = q("#schedule-editor");
  editor.innerHTML = "";
  const options = [
    { value: "gym-push-a", label: "Gym — Push A" },
    { value: "gym-pull-a", label: "Gym — Pull A" },
    { value: "gym-legs-a", label: "Gym — Legs A" },
    { value: "gym-push-b", label: "Gym — Push B" },
    { value: "gym-pull-b", label: "Gym — Pull B" },
    { value: "gym-legs-b", label: "Gym — Legs B" },
    { value: "home-arms-a", label: "Home — Day A" },
    { value: "home-arms-b", label: "Home — Day B" },
    { value: "home-arms-c", label: "Home — Day C" }
  ];

  state.customWorkouts.forEach((w) => options.push({ value: `custom:${w.id}`, label: `Custom — ${w.name}` }));

  dayNames.forEach((d, idx) => {
    const row = document.createElement("div");
    row.className = "equipment-row";
    row.innerHTML = `
      <span>${dayLabels[idx]}</span>
      <select class="notes" data-day="${d}">
        ${options.map((o) => `<option value="${o.value}" ${state.schedule[d] === o.value ? "selected" : ""}>${o.label}</option>`).join("")}
      </select>
    `;
    editor.appendChild(row);
  });

  qa("[data-day]").forEach((sel) => sel.addEventListener("change", async () => {
    state.schedule[sel.dataset.day] = sel.value;
    await setSetting("schedule", state.schedule);
    renderDashboard();
  }));

  const darkBtn = q("#dark-toggle");
  darkBtn.textContent = state.settings.darkMode ? "On" : "Off";
  darkBtn.addEventListener("click", async () => {
    state.settings.darkMode = !state.settings.darkMode;
    await setSetting("darkMode", state.settings.darkMode);
    renderSettings();
  });
};

const handleExport = async () => {
  const logs = await getAll("logs");
  const settings = await getAll("settings");
  const customWorkouts = await getAll("customWorkouts");
  const payload = JSON.stringify({ logs, settings, customWorkouts }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "logit-export.json";
  a.click();
  URL.revokeObjectURL(url);
};

const handleImport = async (file) => {
  const text = await file.text();
  const data = JSON.parse(text);
  if (Array.isArray(data.logs)) {
    for (const log of data.logs) await putLog(log);
  }
  if (Array.isArray(data.settings)) {
    for (const s of data.settings) await setSetting(s.key, s.value);
  }
  if (Array.isArray(data.customWorkouts)) {
    for (const w of data.customWorkouts) await putCustomWorkout(w);
  }
  await loadState();
  renderAll();
};

const clearAllData = () => {
  openModal(`
    <div class="section-title">Clear all data?</div>
    <div class="exercise-meta">This cannot be undone.</div>
    <div class="logger-actions">
      <button class="btn-danger" id="confirm-clear">Clear</button>
      <button class="btn-secondary" id="cancel-clear">Cancel</button>
    </div>
  `);
  q("#cancel-clear").addEventListener("click", closeModal);
  q("#confirm-clear").addEventListener("click", async () => {
    db.close();
    indexedDB.deleteDatabase(dbName);
    closeModal();
    location.reload();
  });
};

const setupListeners = () => {
  qa(".nav-item").forEach((btn) => btn.addEventListener("click", () => viewTransition(btn.dataset.view)));
  qa(".nav-link").forEach((btn) => btn.addEventListener("click", () => { closeSidebar(); viewTransition(btn.dataset.view); }));
  q("#logger-back").addEventListener("click", () => viewTransition("dashboard"));
  q("#month-prev").addEventListener("click", () => { state.currentMonth.setMonth(state.currentMonth.getMonth() - 1); renderHistory(); });
  q("#month-next").addEventListener("click", () => { state.currentMonth.setMonth(state.currentMonth.getMonth() + 1); renderHistory(); });
  q("#new-workout").addEventListener("click", () => openCustomModal(null));
  q("#export-logs").addEventListener("click", handleExport);
  q("#import-logs").addEventListener("change", (e) => { if (e.target.files[0]) handleImport(e.target.files[0]); });
  q("#clear-data").addEventListener("click", clearAllData);
  q("#open-sidebar").addEventListener("click", openSidebar);
  q("#close-sidebar").addEventListener("click", closeSidebar);
  q("#sidebar-backdrop").addEventListener("click", closeSidebar);

  const row = q("#day-row");
  row.addEventListener("wheel", (e) => {
    if (!animate) return;
    e.preventDefault();
    const target = row.scrollLeft + e.deltaY;
    animate(row, { scrollLeft: target }, { duration: 0.3, easing: "ease-out" });
  }, { passive: false });
};

const renderAll = () => {
  const streak = state.settings.streak || { current: 0 };
  q("#streak").textContent = `● ${streak.current} day streak`;
  renderDashboard();
  renderHistory();
  renderCustom();
  renderSettings();
};

const firstLaunch = async () => {
  const activeProgram = await getSetting("activeProgram");
  if (activeProgram) return;
  const welcome = q("#welcome");
  welcome.classList.remove("hidden");
  const setProgram = async (value) => {
    await setSetting("activeProgram", value);
    await setSetting("equipment", defaultEquipment);
    await setSetting("schedule", defaultSchedule);
    await setSetting("darkMode", true);
    await setSetting("streak", { current: 0, longest: 0, lastDate: null });
    welcome.classList.add("hidden");
    await loadState();
    renderAll();
  };
  q("#welcome-gym").addEventListener("click", () => setProgram("gym"));
  q("#welcome-home").addEventListener("click", () => setProgram("home"));
};

const init = async () => {
  db = await openDB();
  await ensureDefaults();
  await loadState();
  await recomputeStreak();
  setupListeners();
  await firstLaunch();
  renderAll();
};

init();
