
// ========================================
// MINDSPACE - MAIN APPLICATION
// Built with Vanilla JavaScript
// ========================================

// STORAGE
const STORAGE_KEY = "mindspace_tasks";

let tasks = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
);

// ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const totalTasksElement = document.getElementById("totalTasks");
const completedTasksElement = document.getElementById("completedTasks");
const progressPercentElement = document.getElementById("progressPercent");
const progressCircleElement = document.getElementById("progressCircle");


// SAVE TASKS
function saveTasks() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    );
}


// UPDATE CLOCK
function updateClock() {
    const now = new Date();

    document.getElementById("currentDay").textContent =
        now.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).toUpperCase();

    document.getElementById("currentTime").textContent =
        now.toLocaleTimeString("en-US");
}


// GREETING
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


// ADD TASK
function addTask(taskText) {
    const newTask = {
        id: Date.now().toString(),
        title: taskText,
        completed: false
    };

    tasks.unshift(newTask);

    saveTasks();
    renderTasks();
}


// DELETE TASK
function deleteTask(taskId) {
    tasks = tasks.filter(
        task => task.id !== taskId
    );

    saveTasks();
    renderTasks();
}


// TOGGLE TASK
function toggleTask(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}


// RENDER TASKS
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

        taskElement.append(
            checkbox,
            title,
            deleteButton
        );

        taskList.appendChild(taskElement);
    });

    updateStatistics();
}


// UPDATE STATISTICS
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


// FORM SUBMISSION
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (!taskText) {
        return;
    }

    addTask(taskText);

    taskInput.value = "";
    taskInput.focus();
});


// MOBILE SIDEBAR
const sidebar = document.getElementById("sidebar");

document.getElementById("menuToggle")
    .addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });


// THEME SWITCHER
const themeToggle = document.getElementById("themeToggle");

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


// NAVIGATION PREVIEW
document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        document.getElementById("pageTitle").textContent =
            button.textContent.trim();

        sidebar.classList.remove("open");

        if (button.dataset.page !== "dashboard") {
            alert(
                button.textContent.trim() +
                " module will be developed in the next stage."
            );

            document.querySelectorAll(".nav-item").forEach(item => {
                item.classList.remove("active");
            });

            document.querySelector('[data-page="dashboard"]')
                .classList.add("active");

            document.getElementById("pageTitle").textContent =
                "Dashboard";
        }
    });
});


// INITIALIZE APPLICATION
function initializeApp() {
    updateClock();
    updateGreeting();
    renderTasks();

    setInterval(updateClock, 1000);
}

initializeApp();

