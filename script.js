
// Get HTML elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskCategory = document.getElementById("task-category");
const taskDate = document.getElementById("task-date");
const taskTime = document.getElementById("task-time");

const taskList = document.getElementById("task-list");
const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const pendingCount = document.getElementById("pending-count");

const todayDate = document.getElementById("today-date");
const filterButtons = document.querySelectorAll(".filter-btn");

// Display today's date
todayDate.textContent = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
});

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];

let currentFilter = "all";
let editingTaskId = null;

// Save tasks in browser storage
function saveTasks() {
    localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

// Update dashboard numbers
function updateDashboard() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    totalCount.textContent = tasks.length;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
}

// Add or edit task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Please enter a task name.");
        return;
    }

    if (editingTaskId !== null) {
        const task = tasks.find(task => task.id === editingTaskId);

        if (task) {
            task.name = taskName;
            task.category = taskCategory.value;
            task.date = taskDate.value;
            task.time = taskTime.value;
        }

        editingTaskId = null;
        document.querySelector(".add-task-btn").textContent = "+ Add Task";

    } else {
        const newTask = {
            id: Date.now(),
            name: taskName,
            category: taskCategory.value,
            date: taskDate.value,
            time: taskTime.value,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();

    taskForm.reset();
});

// Display tasks
function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-message">
                <h3>No tasks found!</h3>
                <p>Add a new task or choose another filter.</p>
            </div>
        `;
    }

    filteredTasks.forEach(task => {
        const taskCard = document.createElement("div");
        taskCard.className = "task-card";

        if (task.completed) {
            taskCard.classList.add("completed-task");
        }

        const safeName = escapeHTML(task.name);

        let deadline = "No deadline";

        if (task.date) {
            deadline = new Date(task.date + "T00:00:00").toLocaleDateString("en-IN");
        }

        if (task.time) {
            deadline += " • " + task.time;
        }

        taskCard.innerHTML = `
            <div class="task-details">
                <div class="task-title-row">
                    <input
                        type="checkbox"
                        class="complete-checkbox"
                        ${task.completed ? "checked" : ""}
                        aria-label="Mark task completed"
                    >

                    <h3>${safeName}</h3>
                </div>

                <div class="task-info">
                    <span class="category-tag">${escapeHTML(task.category)}</span>
                    <span>📅 ${deadline}</span>
                </div>
            </div>

            <div class="task-actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        // Complete task
        taskCard.querySelector(".complete-checkbox").addEventListener("change", function() {
            task.completed = this.checked;
            saveTasks();
            renderTasks();
        });

        // Edit task
        taskCard.querySelector(".edit-btn").addEventListener("click", function() {
            editTask(task.id);
        });

        // Delete task
        taskCard.querySelector(".delete-btn").addEventListener("click", function() {
            deleteTask(task.id);
        });

        taskList.appendChild(taskCard);
    });

    updateDashboard();
}

// Prevent task text from being interpreted as HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// Edit task
function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    taskInput.value = task.name;
    taskCategory.value = task.category;
    taskDate.value = task.date;
    taskTime.value = task.time;

    editingTaskId = id;

    document.querySelector(".add-task-btn").textContent = "Update Task";

    taskInput.focus();

    document.querySelector(".task-form-section").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete task
function deleteTask(id) {
    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    if (editingTaskId === id) {
        editingTaskId = null;
        taskForm.reset();
        document.querySelector(".add-task-btn").textContent = "+ Add Task";
    }

    saveTasks();
    renderTasks();
}

// Filter buttons
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = this.dataset.filter;

        filterButtons.forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

        renderTasks();
    });
});

// Show saved tasks when page opens
renderTasks();
