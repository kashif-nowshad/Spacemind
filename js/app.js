
// ========================================
// MINDSPACE - MAIN APPLICATION
// Tasks + Notes + Theme + Clock
// Built with Vanilla JavaScript
// ========================================

// STORAGE
const STORAGE_KEY = "mindspace_tasks";
const NOTES_STORAGE_KEY = "mindspace_notes";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let notes = JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY) || "[]");

// ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const totalTasksElement = document.getElementById("totalTasks");
const completedTasksElement = document.getElementById("completedTasks");
const progressPercentElement = document.getElementById("progressPercent");
const progressCircleElement = document.getElementById("progressCircle");

const sidebar = document.getElementById("sidebar");
const themeToggle = document.getElementById("themeToggle");
const pageContent = document.querySelector(".page-content");

// DASHBOARD ELEMENTS
const dashboardElements = [
    document.querySelector(".welcome-section"),
    document.querySelector(".stats-grid"),
    document.querySelector(".dashboard-grid"),
    document.querySelector(".footer")
];

// ========================================
// TASK FUNCTIONS
// ========================================

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(taskText) {
    tasks.unshift({
        id: Date.now().toString(),
        title: taskText,
        completed: false
    });

    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
}

function toggleTask(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });

    saveTasks();
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <span>✧</span>
                <p>No tasks yet.</p>
                <small>Add something you want to accomplish.</small>
            </div>
        `;
    }

    tasks.forEach(task => {
        const taskElement = document.createElement("div");
        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const title = document.createElement("span");
        title.textContent = task.title;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-task";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        taskElement.append(checkbox, title, deleteButton);
        taskList.appendChild(taskElement);
    });

    updateStatistics();
}

function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasksElement.textContent = total;
    completedTasksElement.textContent = completed;
    progressPercentElement.textContent = percentage + "%";

    progressCircleElement.style.background =
        `conic-gradient(
            var(--purple) ${percentage}%,
            #29283a ${percentage}%
        )`;

    document.getElementById("progressCaption").textContent =
        total === 0
            ? "Every small step counts."
            : percentage === 100
                ? "Amazing! All tasks completed."
                : "Keep going. You're making progress.";

    document.getElementById("totalHabits").textContent = "0";
    document.getElementById("focusSessions").textContent = "0";
}

// ========================================
// HABITS TRACKER
// ========================================

const HABITS_STORAGE_KEY = "mindspace_habits";

let habits = JSON.parse(
    localStorage.getItem(HABITS_STORAGE_KEY) || "[]"
);

const habitsView = document.createElement("section");
habitsView.id = "habitsView";
habitsView.className = "habits-view";
habitsView.style.display = "none";

habitsView.innerHTML = `
    <div class="notes-heading">
        <div>
            <p class="eyebrow">BUILD BETTER ROUTINES</p>
            <h2>My Habits</h2>
            <p class="notes-description">
                Small actions create big changes.
            </p>
        </div>
    </div>

    <form id="habitForm" class="note-form">
        <input
            type="text"
            id="habitName"
            placeholder="Enter a new habit..."
            maxlength="60"
            required
        >
        <button type="submit">+ Add Habit</button>
    </form>

    <div id="habitsList"></div>
`;

pageContent.appendChild(habitsView);

function saveHabits() {
    localStorage.setItem(
        HABITS_STORAGE_KEY,
        JSON.stringify(habits)
    );
}

function renderHabits() {
    const habitsList = document.getElementById("habitsList");

    if (habits.length === 0) {
        habitsList.innerHTML = "<p>No habits yet. Add your first habit!</p>";
        return;
    }

    habitsList.innerHTML = habits.map((habit, index) => `
        <div class="habit-card">
            <span>${habit.name}</span>
            <button onclick="toggleHabit(${index})">
                ${habit.completed ? "Completed ✓" : "Mark Complete"}
            </button>
            <button onclick="deleteHabit(${index})">Delete</button>
        </div>
    `).join("");
}

function addHabit(name) {
    habits.push({
        name: name,
        completed: false
    });

    saveHabits();
    renderHabits();
}

function toggleHabit(index) {
    habits[index].completed = !habits[index].completed;
    saveHabits();
    renderHabits();
}

function deleteHabit(index) {
    habits.splice(index, 1);
    saveHabits();
    renderHabits();
}

document.getElementById("habitForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const habitInput = document.getElementById("habitName");
    const habitName = habitInput.value.trim();

    if (habitName === "") return;

    addHabit(habitName);
    habitInput.value = "";
});

renderHabits();

// ========================================
// NOTES FEATURE
// ========================================

// Create Notes interface
const notesView = document.createElement("section");
notesView.id = "notesView";
notesView.className = "notes-view";

notesView.innerHTML = `
    <div class="notes-heading">
        <div>
            <p class="eyebrow">YOUR PERSONAL SPACE</p>
            <h2>My Notes</h2>
            <p class="notes-description">
                Capture your thoughts, ideas and important reminders.
            </p>
        </div>
    </div>

    <form id="noteForm" class="note-form">
        <input
            type="text"
            id="noteTitle"
            placeholder="Give your note a title..."
            maxlength="80"
            required
        >

        <textarea
            id="noteContent"
            placeholder="Write your thoughts here..."
            rows="5"
            required
        ></textarea>

        <div class="note-form-actions">
            <button type="submit" id="saveNoteButton">
                + Save Note
            </button>
            <button type="button" id="cancelNoteButton" hidden>
                Cancel
            </button>
        </div>
    </form>

    <div class="notes-toolbar">
        <h3>Your Collection</h3>
        <input
            type="search"
            id="noteSearch"
            placeholder="Search notes..."
        >
    </div>

    <div id="notesList" class="notes-list"></div>
`;

pageContent.appendChild(notesView);

// Notes styles
const notesStyles = document.createElement("style");

notesStyles.textContent = `
.notes-view {
    display: none;
    width: 100%;
    padding-bottom: 30px;
}

.notes-heading {
    margin-bottom: 25px;
}

.notes-heading h2 {
    font-size: 28px;
    margin: 8px 0;
}

.notes-description {
    opacity: 0.65;
    font-size: 14px;
}

.note-form {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 22px;
    border: 1px solid rgba(150,130,255,0.2);
    border-radius: 16px;
    background: var(--card-bg, rgba(255,255,255,0.03));
}

.note-form input,
.note-form textarea,
.notes-toolbar input {
    width: 100%;
    padding: 14px;
    border: 1px solid rgba(150,130,255,0.25);
    border-radius: 10px;
    background: var(--input-bg, rgba(255,255,255,0.05));
    color: inherit;
    font: inherit;
    outline: none;
}

.note-form textarea {
    resize: vertical;
    min-height: 120px;
}

.note-form input:focus,
.note-form textarea:focus,
.notes-toolbar input:focus {
    border-color: var(--purple, #9875ff);
}

.note-form-actions {
    display: flex;
    gap: 10px;
}

.note-form-actions button,
.note-action {
    padding: 11px 16px;
    border: 0;
    border-radius: 9px;
    cursor: pointer;
    font: inherit;
}

#saveNoteButton {
    background: var(--purple, #8060e8);
    color: white;
}

#cancelNoteButton,
.note-action {
    background: rgba(150,130,255,0.13);
    color: inherit;
}

.notes-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin: 28px 0 16px;
}

.notes-toolbar h3 {
    margin: 0;
}

.notes-toolbar input {
    max-width: 230px;
}

.notes-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
}

.note-card {
    padding: 20px;
    border: 1px solid rgba(150,130,255,0.2);
    border-radius: 14px;
    background: var(--card-bg, rgba(255,255,255,0.03));
    overflow-wrap: anywhere;
}

.note-card h4 {
    margin: 0 0 10px;
    font-size: 17px;
}

.note-card p {
    white-space: pre-wrap;
    line-height: 1.6;
    font-size: 14px;
    opacity: 0.8;
}

.note-date {
    display: block;
    font-size: 11px;
    opacity: 0.55;
    margin: 12px 0;
}

.note-actions {
    display: flex;
    gap: 8px;
}

.note-empty {
    opacity: 0.65;
    padding: 25px 5px;
    text-align: center;
    grid-column: 1 / -1;
}

@media (max-width: 550px) {
    .notes-toolbar {
        align-items: stretch;
        flex-direction: column;
    }

    .notes-toolbar input {
        max-width: none;
    }
}
`;

document.head.appendChild(notesStyles);

// Notes elements
const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const notesList = document.getElementById("notesList");
const noteSearch = document.getElementById("noteSearch");
const saveNoteButton = document.getElementById("saveNoteButton");
const cancelNoteButton = document.getElementById("cancelNoteButton");

let editingNoteId = null;

function saveNotes() {
    localStorage.setItem(
        NOTES_STORAGE_KEY,
        JSON.stringify(notes)
    );
}

function resetNoteForm() {
    noteForm.reset();
    editingNoteId = null;
    saveNoteButton.textContent = "+ Save Note";
    cancelNoteButton.hidden = true;
}

function renderNotes(searchText = "") {
    notesList.innerHTML = "";

    const filteredNotes = notes.filter(note => {
        const search = searchText.toLowerCase();

        return note.title.toLowerCase().includes(search) ||
               note.content.toLowerCase().includes(search);
    });

    if (filteredNotes.length === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "note-empty";
        emptyMessage.textContent = searchText
            ? "No matching notes found."
            : "No notes yet. Create your first note above.";

        notesList.appendChild(emptyMessage);
        return;
    }

    filteredNotes.forEach(note => {
        const card = document.createElement("article");
        card.className = "note-card";

        const title = document.createElement("h4");
        title.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.content;

        const date = document.createElement("small");
        date.className = "note-date";
        date.textContent = "Last saved: " + note.updatedAt;

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editButton = document.createElement("button");
        editButton.className = "note-action";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editingNoteId = note.id;
            noteTitle.value = note.title;
            noteContent.value = note.content;

            saveNoteButton.textContent = "Update Note";
            cancelNoteButton.hidden = false;

            noteForm.scrollIntoView({ behavior: "smooth" });
            noteTitle.focus();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "note-action";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            const confirmed = confirm("Delete this note?");

            if (!confirmed) return;

            notes = notes.filter(item => item.id !== note.id);
            saveNotes();
            renderNotes(noteSearch.value);
        });

        actions.append(editButton, deleteButton);
        card.append(title, content, date, actions);
        notesList.appendChild(card);
    });
}

// Create or update note
noteForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (!title || !content) return;

    if (editingNoteId) {
        notes = notes.map(note => {
            if (note.id === editingNoteId) {
                return {
                    ...note,
                    title,
                    content,
                    updatedAt: new Date().toLocaleString()
                };
            }

            return note;
        });
    } else {
        notes.unshift({
            id: Date.now().toString(),
            title,
            content,
            updatedAt: new Date().toLocaleString()
        });
    }

    saveNotes();
    resetNoteForm();
    renderNotes(noteSearch.value);
});

cancelNoteButton.addEventListener("click", resetNoteForm);

noteSearch.addEventListener("input", () => {
    renderNotes(noteSearch.value);
});

// ========================================
// CLOCK AND GREETING
// ========================================

function updateClock() {
    const now = new Date();

    document.getElementById("currentDay").textContent =
        now.toLocaleDateString("en-US", {
            weekday: "long"
        }).toUpperCase();

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).toUpperCase();

    document.getElementById("currentTime").textContent =
        now.toLocaleTimeString("en-US");
}

function updateGreeting() {
    const hour = new Date().getHours();

    let greeting = "Welcome back.";

    if (hour < 12) {
        greeting = "Good morning.";
    } else if (hour < 17) {
        greeting = "Good afternoon.";
    } else {
        greeting = "Good evening.";
    }

    document.getElementById("greeting").textContent = greeting;
}

// ========================================
// FORM SUBMISSION FOR TASKS
// ========================================

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (!taskText) return;

    addTask(taskText);

    taskInput.value = "";
    taskInput.focus();
});

// ========================================
// MOBILE SIDEBAR
// ========================================

document.getElementById("menuToggle")
    .addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

// ========================================
// THEME SWITCHER
// ========================================

const savedTheme = localStorage.getItem("mindspace_theme");

if (savedTheme === "light") {
    document.body.classList.add("light");
    themeToggle.textContent = "☀";
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light");

    const isLight = document.body.classList.contains("light");

    themeToggle.textContent = isLight ? "☀" : "☾";

    localStorage.setItem(
        "mindspace_theme",
        isLight ? "light" : "dark"
    );
});

// ========================================
// PAGE NAVIGATION
// ========================================

function showPage(pageName, button) {
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    button.classList.add("active");

    document.getElementById("pageTitle").textContent =
        button.textContent.trim();

    sidebar.classList.remove("open");

    dashboardElements.forEach(element => {
        element.style.display = pageName === "dashboard" ? "" : "none";
    });

    notesView.style.display = pageName === "notes" ? "block" : "none";
habitsView.style.display = pageName === "habits" ? "block" : "none";
    if (pageName === "notes") {
    renderNotes();
}

if (pageName === "habits") {
    renderHabits();
}
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        const pageName = button.dataset.page;

        if (
            pageName === "dashboard" ||
            pageName === "notes" ||
            pageName === "habits"
        ) {
            showPage(pageName, button);
        } else {
            alert(
                button.textContent.trim() +
                " module will be developed in the next stage."
            );
        }
    });
});
// ========================================
// INITIALIZE APPLICATION
// ========================================

function initializeApp() {
    updateClock();
    updateGreeting();
    renderTasks();
    renderNotes();

    setInterval(updateClock, 1000);
}

initializeApp();


