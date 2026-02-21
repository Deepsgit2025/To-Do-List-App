let tasks = [];

const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

addBtn.addEventListener("click", addTask);

function addTask() {
  let task = input.value.trim();

  if (task === "") return;

  tasks.push(task);
  input.value = "";

  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  for (let i = 0; i < tasks.length; i++) {
    let li = document.createElement("li");
    li.textContent = tasks[i];

    let delBtn = document.createElement("span");
    delBtn.textContent = "❌";
    delBtn.className = "delete";

    delBtn.addEventListener("click", function () {
      deleteTask(i);
    });

    li.appendChild(delBtn);
    taskList.appendChild(li);
  }
}

function deleteTask(index) {
  tasks.splice(index, 1);
  renderTasks();
}