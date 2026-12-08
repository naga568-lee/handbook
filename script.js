const STORAGE_KEY = "haori-planner-tasks";

const initialTasks = [
  { id: 1, text: "喝一杯水，喚醒身體", time: "早晨", done: true },
  { id: 2, text: "整理今天最重要的三件事", time: "上午", done: false },
  { id: 3, text: "留 15 分鐘散步或伸展", time: "下午", done: false },
];

const taskList = document.querySelector("#task-list");
const taskForm = document.querySelector("#add-task-form");
const taskInput = document.querySelector("#task-input");
const taskCount = document.querySelector("#task-count");
const progressFill = document.querySelector("#progress-fill");
const progressCaption = document.querySelector("#progress-caption");
const todayDate = document.querySelector("#today-date");

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks === null) return initialTasks;

    const parsedTasks = JSON.parse(savedTasks);
    if (
      Array.isArray(parsedTasks) &&
      parsedTasks.every(
        (task) =>
          Number.isInteger(task.id) &&
          typeof task.text === "string" &&
          typeof task.done === "boolean" &&
          typeof task.time === "string",
      )
    ) {
      return parsedTasks;
    }

    throw new Error("Saved planner tasks have an invalid format.");
  } catch (error) {
    console.error("Unable to load planner tasks.", error);
    return initialTasks;
  }
}

let tasks = loadTasks();

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Unable to save planner tasks.", error);
  }
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task) => {
    const item = document.createElement("li");
    const row = document.createElement("div");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const text = document.createElement("span");
    const time = document.createElement("span");

    row.className = "task-row";
    label.className = "task-label";
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `完成：${task.text}`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    text.className = "task-text";
    text.textContent = task.text;
    time.className = "task-time";
    time.textContent = task.time;

    label.append(checkbox, text);
    row.append(label, time);
    item.append(row);
    taskList.append(item);
  });

  const completed = tasks.filter((task) => task.done).length;
  const total = tasks.length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  taskCount.textContent = `${completed} / ${total} 完成`;
  progressFill.style.width = `${percentage}%`;
  progressCaption.textContent =
    total === 0 ? "新增一項小計畫，開始今天吧" : `已完成 ${percentage}%`;
}

function showToday() {
  const date = new Intl.DateTimeFormat("zh-TW", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());
  todayDate.textContent = date;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text,
    time: "待安排",
    done: false,
  });
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});

showToday();
renderTasks();
