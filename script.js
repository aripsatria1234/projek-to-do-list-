document.addEventListener('DOMContentLoaded', () => {
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const greetingEl = document.getElementById('greeting');
    const dateEl = document.getElementById('current-date');
    const taskCountEl = document.getElementById('task-count');
    const progressBar = document.getElementById('progress-bar');
    const emptyState = document.getElementById('empty-state');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const dateFilterInput = document.getElementById('date-filter');
    const resetDateBtn = document.getElementById('reset-date-btn');
    const searchInput = document.getElementById('search-input');

    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';
    let currentDateFilter = '';
    let searchQuery = '';

    // Normalize old todos (add date if missing)
    todos = todos.map(todo => ({
        ...todo,
        date: todo.date || new Date().toISOString().split('T')[0]
    }));

    // Update Greeting and Date
    const updateHeader = () => {
        const hour = new Date().getHours();
        let greeting = 'Selamat ';
        if (hour < 11) greeting += 'Pagi 🌅';
        else if (hour < 15) greeting += 'Siang ☀️';
        else if (hour < 19) greeting += 'Sore 🌇';
        else greeting += 'Malam 🌙';
        
        greetingEl.textContent = greeting;

        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = new Date().toLocaleDateString('id-ID', options);
    };

    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
    };

    const updateStats = () => {
        const completedCount = todos.filter(t => t.completed).length;
        const totalCount = todos.length;
        const remainingCount = totalCount - completedCount;
        
        taskCountEl.textContent = `${remainingCount} Tugas Tersisa`;
        
        const progress = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;
        progressBar.style.width = `${progress}%`;

        if (totalCount === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
        }
    };

    const renderTodos = () => {
        todoList.innerHTML = '';
        
        const filteredTodos = todos.filter(todo => {
            // Status Filter
            const matchesStatus = 
                currentFilter === 'all' ? true :
                currentFilter === 'active' ? !todo.completed :
                todo.completed;
            
            // Date Filter
            const matchesDate = 
                !currentDateFilter ? true : 
                todo.date === currentDateFilter;

            // Search Filter
            const matchesSearch = 
                todo.text.toLowerCase().includes(searchQuery.toLowerCase());

            return matchesStatus && matchesDate && matchesSearch;
        });

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <div class="checkbox"></div>
                <span class="todo-text">${todo.text}</span>
                <button class="delete-btn" title="Hapus">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            `;

            // Toggle Complete
            li.addEventListener('click', (e) => {
                if (e.target.closest('.delete-btn')) return;
                todo.completed = !todo.completed;
                saveTodos();
                renderTodos();
                updateStats();
            });

            // Delete
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                todos = todos.filter(t => t.id !== todo.id);
                saveTodos();
                renderTodos();
                updateStats();
            });

            todoList.appendChild(li);
        });
        updateStats();
    };

    const addTodo = () => {
        const text = todoInput.value.trim();
        if (text) {
            todos.push({
                id: Date.now(),
                text: text,
                completed: false,
                date: new Date().toISOString().split('T')[0] // Simpan tanggal hari ini
            });
            todoInput.value = '';
            saveTodos();
            renderTodos();
        }
    };

    // Listeners
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    dateFilterInput.addEventListener('change', (e) => {
        currentDateFilter = e.target.value;
        renderTodos();
    });

    resetDateBtn.addEventListener('click', () => {
        dateFilterInput.value = '';
        currentDateFilter = '';
        renderTodos();
    });

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderTodos();
    });

    // Init
    updateHeader();
    renderTodos();
});
