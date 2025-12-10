const input = document.getElementById("input");
const btn = document.getElementById("btn");
const list = document.getElementById("todoList");
const prioritySelect = document.getElementById("priority");
const filter = document.getElementById("filter");
const search = document.getElementById("search");
const total = document.getElementById("total");
const doneCount = document.getElementById("doneCount");
const themeBtn = document.getElementById("themeBtn");
const themeIcon = document.getElementById("themeIcon");

// LocalStorage
let todos = JSON.parse(localStorage.getItem("todos")) || [];
render();

// ADD TODO
btn.addEventListener("click", () => {
    const value = input.value.trim();
    if (!value) return;

    const todo = {
        id: Date.now(),
        text: value,
        priority: prioritySelect.value,
        done: false
    };

    todos.push(todo);
    save();
    render();
    input.value = "";
});

// RENDER
function render() {
    list.innerHTML = "";
    let filtered = todos;

    // SEARCH
    if (search.value.trim()) {
        filtered = filtered.filter(t =>
            t.text.toLowerCase().includes(search.value.toLowerCase())
        );
    }

    // FILTER
    if (filter.value === "done") filtered = filtered.filter(t => t.done);
    if (filter.value === "undone") filtered = filtered.filter(t => !t.done);

    // DRAW ITEMS
    filtered.forEach(todo => {
        const li = document.createElement("li");
        li.className = `task priority-${todo.priority} ${todo.done ? "done" : ""}`;
        li.draggable = true;

        li.innerHTML = `
            <input type="checkbox" class="toggleDone" ${todo.done ? "checked" : ""}>
            <span class="text">${todo.text}</span>
            <div class="actions">
                <button class="edit">Edit</button>
                <button class="delete">Delete</button>
            </div>
        `;

        // TOGGLE DONE
        li.querySelector(".toggleDone").addEventListener("change", e => {
            todo.done = e.target.checked;
            save();
            render();
        });

        // EDIT
        li.querySelector(".edit").addEventListener("click", () => {
            const newText = prompt("Tahrirlash:", todo.text);
            if (newText && newText.trim()) {
                todo.text = newText;
                save();
                render();
            }
        });

        // DELETE
        li.querySelector(".delete").addEventListener("click", () => {
            todos = todos.filter(t => t.id !== todo.id);
            save();
            render();
        });

        // DRAG & DROP
        li.addEventListener("dragstart", e => e.dataTransfer.setData("id", todo.id));
        li.addEventListener("dragover", e => e.preventDefault());
        li.addEventListener("drop", e => {
            const draggedId = Number(e.dataTransfer.getData("id"));
            swap(todo.id, draggedId);
            save();
            render();
        });

        list.appendChild(li);
    });

    updateCount();
}

// SWAP
function swap(id1, id2) {
    const i = todos.findIndex(t => t.id === id1);
    const j = todos.findIndex(t => t.id === id2);
    [todos[i], todos[j]] = [todos[j], todos[i]];
}

// SAVE
function save() { localStorage.setItem("todos", JSON.stringify(todos)); }

// COUNTER
function updateCount() {
    total.textContent = todos.length;
    doneCount.textContent = todos.filter(t => t.done).length;
}

// FILTER & SEARCH
filter.addEventListener("change", render);
search.addEventListener("keyup", render);

// THEME TOGGLE
themeBtn.addEventListener("click", () => {
    const html = document.documentElement;
    if (html.getAttribute("data-theme") === "dark") {
        html.setAttribute("data-theme", "light");
        themeIcon.className = "fa-solid fa-moon";
    } else {
        html.setAttribute("data-theme", "dark");
        themeIcon.className = "fa-solid fa-sun";
    }
});
