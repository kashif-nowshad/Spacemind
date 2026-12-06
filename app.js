
// ========================================
// MINDSPACE - MAIN APPLICATION
// Dashboard + Notes Module
// Vanilla JavaScript
// ========================================

const TASK_KEY = "mindspace_tasks";
const NOTES_KEY = "mindspace_notes";
const THEME_KEY = "mindspace_theme";

let tasks = JSON.parse(localStorage.getItem(TASK_KEY) || "[]");
let notes = JSON.parse(localStorage.getItem(NOTES_KEY) || "[]");

const getElement = (id) => document.getElementById(id);

function saveTasks() {
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
}

function saveNotes() {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

// CLOCK
function updateClock() {
    const now = new Date();

    if (getElement("currentDay")) {
        getElement("currentDay").textContent =
            now.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
    }

    if (getElement("currentDate")) {
        getElement("currentDate").textContent =
            now.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }).toUpperCase();
    }

    if (getElement("currentTime")) {
        getElement("currentTime").textContent =
            now.toLocaleTimeString("en-US");
    }
}

// GREETING
function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = "Welcome back.";

    if (hour < 12) greeting = "Good morning.";
    else if (hour < 17) greeting = "Good afternoon.";
    else greeting = "Good evening.";

    if (getElement("greeting")) {
        getElement("greeting").textContent = greeting;
    }
}

// TASKS
function renderTasks() {
    const taskList = getElement("taskList");
    if (!taskList) return;

    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <span>✧</span>
                <p>No tasks yet.</p>
                <small>Add something you want to accomplish.</small>
            </div>`;
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const title = document.createElement("span");
        title.textContent = task.title;

        const remove = document.createElement("button");
        remove.className = "delete-task";
        remove.textContent = "×";

        remove.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        item.append(checkbox, title, remove);

        if (task.completed) item.classList.add("completed");

        taskList.appendChild(item);
    });

    updateStatistics();
}

function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percentage = total ? Math.round(completed / total * 100) : 0;

    if (getElement("totalTasks"))
        getElement("totalTasks").textContent = total;

    if (getElement("completedTasks"))
        getElement("completedTasks").textContent = completed;

    if (getElement("progressPercent"))
        getElement("progressPercent").textContent = percentage + "%";

    if (getElement("progressCircle")) {
        getElement("progressCircle").style.background =
            `conic-gradient(var(--purple) ${percentage}%, #29283a ${percentage}%)`;
    }

    if (getElement("progressCaption")) {
        getElement("progressCaption").textContent =
            total === 0 ? "Every small step counts." :
            percentage === 100 ? "Amazing! All tasks completed." :
            "Keep going. You're making progress.";
    }
}

const taskForm = getElement("taskForm");

if (taskForm) {
    taskForm.addEventListener("submit", event => {
        event.preventDefault();

        const input = getElement("taskInput");
        const title = input.value.trim();

        if (!title) return;

        tasks.unshift({
            id: Date.now().toString(),
            title,
            completed: false
        });

        saveTasks();
        renderTasks();
        input.value = "";
    });
}

// NOTES MODULE
function showNotes() {
    const page = document.querySelector(".page-content");
    if (!page) return;

    page.innerHTML = `
        <section class="notes-module">
            <div class="notes-header">
                <div>
                    <p class="eyebrow">YOUR PERSONAL SPACE</p>
                    <h1>My Notes</h1>
                    <p class="subtitle">Capture your thoughts and ideas.</p>
                </div>
                <button id="addNoteButton">+ New Note</button>
            </div>

            <input id="searchNotes" type="search"
                placeholder="Search your notes...">

            <div id="notesEditor" class="notes-editor" hidden>
                <input id="noteTitle" maxlength="100"
                    placeholder="Note title">
                <textarea id="noteContent"
                    placeholder="Write your thoughts here..."></textarea>
                <div class="note-actions">
                    <button id="saveNoteButton">Save Note</button>
                    <button id="cancelNoteButton">Cancel</button>
                </div>
            </div>

            <div id="notesList" class="notes-list"></div>
        </section>
    `;

    const style = document.createElement("style");
    style.textContent = `
        .notes-module { max-width: 1000px; margin: auto; }
        .notes-header { display:flex; justify-content:space-between;
            align-items:center; gap:15px; margin-bottom:25px; }
        .notes-header h1 { font-size:32px; margin:10px 0; }
        .notes-module button { background:var(--purple);
            color:white; border:0; padding:12px 17px;
            border-radius:9px; cursor:pointer; }
        #searchNotes, #noteTitle, #noteContent {
            width:100%; padding:15px; margin-bottom:15px;
            background:var(--panel); color:var(--text);
            border:1px solid var(--border); border-radius:10px;
        }
        #noteContent { min-height:180px; resize:vertical; }
        .notes-list { display:grid; grid-template-columns:
            repeat(auto-fit,minmax(230px,1fr)); gap:15px; }
        .note-card { background:var(--panel); border:1px solid
            var(--border); padding:20px; border-radius:13px; }
        .note-card h3 { margin-bottom:10px; }
        .note-card p { color:var(--muted); white-space:pre-wrap;
            overflow-wrap:anywhere; }
        .note-actions { display:flex; gap:10px; margin-bottom:20px; }
        .note-card button { margin:15px 7px 0 0; }
        .note-card .delete-note { background:#a94343; }
        .empty-notes { color:var(--muted); padding:30px 0; }
        @media(max-width:600px) {
            .notes-header { align-items:flex-start; flex-direction:column; }
        }
    `;
    document.head.appendChild(style);

    let editingId = null;

    const editor = getElement("notesEditor");
    const titleInput = getElement("noteTitle");
    const contentInput = getElement("noteContent");

    function renderNotes(search = "") {
        const list = getElement("notesList");
        list.innerHTML = "";

        const filtered = notes.filter(note =>
            (note.title + " " + note.content)
                .toLowerCase().includes(search.toLowerCase())
        );

        if (!filtered.length) {
            list.innerHTML = `<p class="empty-notes">No notes found. Create your first note!</p>`;
            return;
        }

        filtered.forEach(note => {
            const card = document.createElement("article");
            card.className = "note-card";

            const heading = document.createElement("h3");
            heading.textContent = note.title || "Untitled";

            const paragraph = document.createElement("p");
            paragraph.textContent = note.content;

            const date = document.createElement("small");
            date.textContent = note.date;

            const edit = document.createElement("button");
            edit.textContent = "Edit";

            edit.addEventListener("click", () => {
                editingId = note.id;
                titleInput.value = note.title;
                contentInput.value = note.content;
                editor.hidden = false;
            });

            const remove = document.createElement("button");
            remove.className = "delete-note";
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                if (!confirm("Delete this note?")) return;

                notes = notes.filter(n => n.id !== note.id);
                saveNotes();
                renderNotes(getElement("searchNotes").value);
            });

            card.append(heading, paragraph, date, edit, remove);
            list.appendChild(card);
        });
    }

    getElement("addNoteButton").addEventListener("click", () => {
        editingId = null;
        titleInput.value = "";
        contentInput.value = "";
        editor.hidden = false;
        titleInput.focus();
    });

    getElement("cancelNoteButton").addEventListener("click", () => {
        editor.hidden = true;
    });

    getElement("saveNoteButton").addEventListener("click", () => {
        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (!title && !content) {
            alert("Please write something first.");
            return;
        }

        if (editingId) {
            const note = notes.find(n => n.id === editingId);
            if (note) {
                note.title = title;
                note.content = content;
                note.date = new Date().toLocaleString();
            }
        } else {
            notes.unshift({
                id: Date.now().toString(),
                title,
                content,
                date: new Date().toLocaleString()
            });
        }

        saveNotes();
        editor.hidden = true;
        renderNotes(getElement("searchNotes").value);
    });

    getElement("searchNotes").addEventListener("input", event => {
        renderNotes(event.target.value);
    });

    renderNotes();
}

function showTasks() {
    const pageContent = document.querySelector(".page-content");

    document.getElementById("pageTitle").textContent = "My Tasks";

    let currentFilter = "all";

    tasks = tasks.map(task => ({
        ...task,
        priority: task.priority || "Medium",
        dueDate: task.dueDate || ""
    }));

    saveTasks();

    function renderTaskPage() {
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === "pending") return !task.completed;
            if (currentFilter === "completed") return task.completed;
            return true;
        });

        const completedCount = tasks.filter(task => task.completed).length;
        const pendingCount = tasks.length - completedCount;

        pageContent.innerHTML = `
            <section class="tasks-page">
                <h2>My Tasks</h2>
                <p>Organize your work and stay productive.</p>

                <div class="task-stats">
                    <div class="panel">
                        <h3>${tasks.length}</h3>
                        <p>Total Tasks</p>
                    </div>
                    <div class="panel">
                        <h3>${pendingCount}</h3>
                        <p>Pending</p>
                    </div>
                    <div class="panel">
                        <h3>${completedCount}</h3>
                        <p>Completed</p>
                    </div>
                </div>

                <form id="advancedTaskForm" class="panel">
                    <input id="advancedTaskInput"
                        type="text"
                        placeholder="What do you need to do?"
                        required>

                    <select id="taskPriority">
                        <option>High</option>
                        <option selected>Medium</option>
                        <option>Low</option>
                    </select>

                    <input id="taskDueDate" type="date">

                    <button type="submit">Add Task</button>
                </form>

                <div class="task-filters">
                    <button type="button" data-filter="all">All</button>
                    <button type="button" data-filter="pending">Pending</button>
                    <button type="button" data-filter="completed">Completed</button>
                </div>

                <div id="advancedTaskList">
                    ${filteredTasks.length === 0
                        ? "<p>No tasks here yet.</p>"
                        : filteredTasks.map(task => `
                            <div class="panel advanced-task">
                                <div>
                                    <strong>${escapeTaskText(task.title)}</strong>
                                    <p>${task.priority} Priority</p>
                                    <small>${task.dueDate || "No due date"}</small>
                                </div>

                                <div class="task-actions">
                                    <button type="button" data-complete="${task.id}">
                                        ${task.completed ? "Undo" : "Complete"}
                                    </button>
                                    <button type="button" data-edit="${task.id}">Edit</button>
                                    <button type="button" data-delete="${task.id}">Delete</button>
                                </div>
                            </div>
                        `).join("")}
                </div>
            </section>
        `;

        document.getElementById("advancedTaskForm").addEventListener("submit", function(event) {
            event.preventDefault();

            const title = document.getElementById("advancedTaskInput").value.trim();
            if (!title) return;

            tasks.push({
                id: Date.now(),
                title: title,
                completed: false,
                priority: document.getElementById("taskPriority").value,
                dueDate: document.getElementById("taskDueDate").value
            });

            saveTasks();
            renderTaskPage();
        });

        document.querySelectorAll("[data-filter]").forEach(button => {
            button.addEventListener("click", () => {
                currentFilter = button.dataset.filter;
                renderTaskPage();
            });
        });

        document.querySelectorAll("[data-complete]").forEach(button => {
            button.addEventListener("click", () => {
                const task = tasks.find(item => item.id == button.dataset.complete);
                if (task) task.completed = !task.completed;
                saveTasks();
                renderTaskPage();
            });
        });

        document.querySelectorAll("[data-delete]").forEach(button => {
            button.addEventListener("click", () => {
                tasks = tasks.filter(item => item.id != button.dataset.delete);
                saveTasks();
                renderTaskPage();
            });
        });

        document.querySelectorAll("[data-edit]").forEach(button => {
            button.addEventListener("click", () => {
                const task = tasks.find(item => item.id == button.dataset.edit);
                if (!task) return;

                const updatedTitle = prompt("Edit your task:", task.title);

                if (updatedTitle && updatedTitle.trim()) {
                    task.title = updatedTitle.trim();
                    saveTasks();
                    renderTaskPage();
                }
            });
        });
    }

    renderTaskPage();
}

function escapeTaskText(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
}


// NAVIGATION
const sidebar = getElement("sidebar");

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-item").forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        const pageName = button.dataset.page;
        const page = document.querySelector(".page-content");

        if (sidebar) sidebar.classList.remove("open");

        if (pageName === "notes") {
            getElement("pageTitle").textContent = "My Notes";
            showNotes();
        } else if (pageName === "tasks") {
    showTasks();
} else if (pageName === "dashboard") {
            location.reload();
        } else {
            alert(button.textContent.trim() +
                " module will be developed in the next stage.");
        }
    });
});

// MOBILE MENU
if (getElement("menuToggle") && sidebar) {
    getElement("menuToggle").addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}

// THEME
const themeToggle = getElement("themeToggle");

if (themeToggle) {
    if (localStorage.getItem(THEME_KEY) === "light") {
        document.body.classList.add("light");
        themeToggle.textContent = "☀";
    }

    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("light");

        const light = document.body.classList.contains("light");
        themeToggle.textContent = light ? "☀" : "☾";

        localStorage.setItem(THEME_KEY, light ? "light" : "dark");
    });
}

// START APPLICATION
updateClock();
updateGreeting();
renderTasks();
setInterval(updateClock, 1000);
            
