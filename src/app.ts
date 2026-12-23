// ========================================
// 1. INTERFACE AND TYPES
// ========================================

interface Task {
    id: string;
    name: string;
    dueDate: string;
    completed: boolean;
}

type FilterType = "all" | "pending" | "completed";


// ========================================
// 2. DOM ELEMENTS
// ========================================

const taskForm = document.getElementById(
    "task-form"
) as HTMLFormElement;

const taskNameInput = document.getElementById(
    "task-name"
) as HTMLInputElement;

const dueDateInput = document.getElementById(
    "due-date"
) as HTMLInputElement;

const taskList = document.getElementById(
    "task-list"
) as HTMLUListElement;

const currentDateElement = document.getElementById(
    "current-date"
) as HTMLElement;

const taskSummary = document.getElementById(
    "task-summary"
) as HTMLElement;

const progressBar = document.getElementById(
    "progress-bar"
) as HTMLElement;

const allCount = document.getElementById(
    "all-count"
) as HTMLElement;

const pendingCount = document.getElementById(
    "pending-count"
) as HTMLElement;

const completedCount = document.getElementById(
    "completed-count"
) as HTMLElement;

const emptyState = document.getElementById(
    "empty-state"
) as HTMLElement;

const emptyTitle = document.getElementById(
    "empty-title"
) as HTMLElement;

const emptyMessage = document.getElementById(
    "empty-message"
) as HTMLElement;

const storageStatus = document.getElementById(
    "storage-status"
) as HTMLElement;

const filterButtons =
    document.querySelectorAll<HTMLButtonElement>(
        ".filter-btn"
    );


// ========================================
// 3. APPLICATION STATE
// ========================================

const STORAGE_KEY: string = "taskflow-tasks";

let tasks: Task[] = loadTasks();

let currentFilter: FilterType = "all";


// ========================================
// 4. DISPLAY CURRENT DATE
// ========================================

function displayCurrentDate(): void {

    const today: Date = new Date();

    currentDateElement.textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


// ========================================
// 5. SAVE TASKS TO LOCALSTORAGE
// ========================================

function saveTasks(): void {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        storageStatus.textContent = "Saved locally";

        storageStatus.classList.remove("error");

    } catch (error) {

        console.error("Unable to save tasks:", error);

        storageStatus.textContent = "Unable to save";

        storageStatus.classList.add("error");

    }

}


// ========================================
// 6. VALIDATE STORED TASKS
// ========================================

function isTask(value: unknown): value is Task {

    if (typeof value !== "object" || value === null) {
        return false;
    }

    const task = value as Partial<Task>;

    return (
        typeof task.id === "string" &&
        typeof task.name === "string" &&
        typeof task.dueDate === "string" &&
        typeof task.completed === "boolean"
    );

}


// ========================================
// 7. LOAD TASKS FROM LOCALSTORAGE
// ========================================

function loadTasks(): Task[] {

    try {

        const savedTasks: string | null =
            localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            return [];
        }

        const parsedTasks: unknown =
            JSON.parse(savedTasks);

        if (Array.isArray(parsedTasks)) {
            return parsedTasks.filter(isTask);
        }

        return [];

    } catch (error) {

        console.error("Unable to load tasks:", error);

        storageStatus.textContent = "Storage unavailable";

        storageStatus.classList.add("error");

        return [];

    }

}


// ========================================
// 8. ADD A NEW TASK
// ========================================

function addTask(event: Event): void {

    event.preventDefault();

    const name: string = taskNameInput.value.trim();

    const dueDate: string = dueDateInput.value;

    if (!name || !dueDate) {

        alert("Please enter a task name and due date.");

        return;

    }

    const newTask: Task = {

        id: crypto.randomUUID(),

        name: name,

        dueDate: dueDate,

        completed: false

    };

    tasks.unshift(newTask);

    saveTasks();

    taskForm.reset();

    setFilter("all");

    taskNameInput.focus();

}


// ========================================
// 9. TOGGLE TASK COMPLETION
// ========================================

function toggleTask(id: string): void {

    const task: Task | undefined = tasks.find(
        (task) => task.id === id
    );

    if (task) {

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

    }

}


// ========================================
// 10. DELETE A TASK
// ========================================

function deleteTask(id: string): void {

    tasks = tasks.filter(
        (task) => task.id !== id
    );

    saveTasks();

    renderTasks();

}


// ========================================
// 11. FILTER TASKS
// ========================================

function getFilteredTasks(): Task[] {

    switch (currentFilter) {

        case "pending":

            return tasks.filter(
                (task) => !task.completed
            );

        case "completed":

            return tasks.filter(
                (task) => task.completed
            );

        default:

            return tasks;

    }

}


// ========================================
// 12. CHANGE ACTIVE FILTER
// ========================================

function setFilter(filter: FilterType): void {

    currentFilter = filter;

    filterButtons.forEach((button) => {

        const isActive: boolean =
            button.dataset.filter === filter;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

    renderTasks();

}


// ========================================
// 13. CHECK OVERDUE TASKS
// ========================================

function isOverdue(dueDate: string): boolean {

    const today: Date = new Date();

    today.setHours(0, 0, 0, 0);

    const taskDate: Date = new Date(
        dueDate + "T00:00:00"
    );

    return taskDate < today;

}


// ========================================
// 14. FORMAT DUE DATE
// ========================================

function formatDate(date: string): string {

    const taskDate: Date = new Date(
        date + "T00:00:00"
    );

    return taskDate.toLocaleDateString("en-IN", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });

}


// ========================================
// 15. UPDATE DASHBOARD
// ========================================

function updateDashboard(): void {

    const total: number = tasks.length;

    const completed: number = tasks.filter(
        (task) => task.completed
    ).length;

    const pending: number = total - completed;

    const percentage: number =
        total === 0
            ? 0
            : (completed / total) * 100;

    taskSummary.textContent =
        `${completed} of ${total} tasks completed`;

    progressBar.style.width = `${percentage}%`;

    allCount.textContent = String(total);

    pendingCount.textContent = String(pending);

    completedCount.textContent = String(completed);

}


// ========================================
// 16. DISPLAY EMPTY STATE
// ========================================

function updateEmptyState(): void {

    if (tasks.length === 0) {

        emptyTitle.textContent = "No tasks yet";

        emptyMessage.textContent =
            "Add your first task to get started.";

    } else if (currentFilter === "pending") {

        emptyTitle.textContent = "All caught up!";

        emptyMessage.textContent =
            "You have completed all your tasks.";

    } else if (currentFilter === "completed") {

        emptyTitle.textContent = "No completed tasks";

        emptyMessage.textContent =
            "Complete a task to see it here.";

    }

}


// ========================================
// 17. CREATE TASK HTML ELEMENT
// ========================================

function createTaskElement(task: Task): HTMLLIElement {

    // Create list item

    const listItem: HTMLLIElement =
        document.createElement("li");

    listItem.className = "task-item";

    if (task.completed) {
        listItem.classList.add("completed");
    }


    // Create checkbox

    const checkbox: HTMLInputElement =
        document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "task-checkbox";

    checkbox.checked = task.completed;

    checkbox.setAttribute(
        "aria-label",
        `Toggle ${task.name}`
    );

    checkbox.addEventListener("change", () => {

        toggleTask(task.id);

    });


    // Create task information container

    const taskInfo: HTMLDivElement =
        document.createElement("div");

    taskInfo.className = "task-info";


    // Create task name

    const taskName: HTMLParagraphElement =
        document.createElement("p");

    taskName.className = "task-name";

    taskName.textContent = task.name;


    // Create due date

    const taskDate: HTMLParagraphElement =
        document.createElement("p");

    taskDate.className = "task-date";

    const formattedDate: string =
        formatDate(task.dueDate);

    if (task.completed) {

        taskDate.textContent =
            `Completed • Due ${formattedDate}`;

    } else if (isOverdue(task.dueDate)) {

        taskDate.textContent =
            `Overdue • ${formattedDate}`;

        taskDate.classList.add("overdue");

    } else {

        taskDate.textContent =
            `Due ${formattedDate}`;

    }


    // Create delete button

    const deleteButton: HTMLButtonElement =
        document.createElement("button");

    deleteButton.className = "delete-btn";

    deleteButton.type = "button";

    deleteButton.title = "Delete task";

    deleteButton.setAttribute(
        "aria-label",
        `Delete ${task.name}`
    );

    deleteButton.innerHTML = `
        <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="M3 6h18"/>
            <path d="M9 6V4h6v2"/>
            <path d="M5 6l1 14h12l1-14"/>
            <path d="M10 10v6"/>
            <path d="M14 10v6"/>
        </svg>
    `;

    deleteButton.addEventListener("click", () => {

        deleteTask(task.id);

    });


    // Combine all elements

    taskInfo.append(taskName, taskDate);

    listItem.append(
        checkbox,
        taskInfo,
        deleteButton
    );

    return listItem;

}


// ========================================
// 18. RENDER ALL TASKS
// ========================================

function renderTasks(): void {

    taskList.replaceChildren();

    const filteredTasks: Task[] =
        getFilteredTasks();

    emptyState.hidden = filteredTasks.length > 0;

    if (filteredTasks.length === 0) {

        updateEmptyState();

    }

    filteredTasks.forEach((task: Task) => {

        const taskElement: HTMLLIElement =
            createTaskElement(task);

        taskList.appendChild(taskElement);

    });

    updateDashboard();

}


// ========================================
// 19. EVENT LISTENERS
// ========================================

taskForm.addEventListener("submit", addTask);

filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        const filter =
            button.dataset.filter as FilterType;

        setFilter(filter);

    });

});


// ========================================
// 20. INITIALIZE APPLICATION
// ========================================

displayCurrentDate();

renderTasks();