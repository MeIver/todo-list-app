/**
 * Todo List Application
 */

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.loadFromStorage();
        this.render();
    }

    // Add a new todo
    addTodo(text) {
        if (!text.trim()) return;

        const todo = {
            id: Date.now(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveToStorage();
        this.render();
        return todo;
    }

    // Edit todo text
    editTodo(id, newText) {
        const todo = this.todos.find(t => t.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            this.saveToStorage();
            this.render();
            return todo;
        }
        return null;
    }

    // Toggle todo completion
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
            return todo;
        }
        return null;
    }

    // Delete a todo
    deleteTodo(id) {
        const index = this.todos.findIndex(t => t.id === id);
        if (index !== -1) {
            this.todos.splice(index, 1);
            this.saveToStorage();
            this.render();
            return true;
        }
        return false;
    }

    // Clear all completed todos
    clearCompleted() {
        this.todos = this.todos.filter(t => !t.completed);
        this.saveToStorage();
        this.render();
    }

    // Set filter
    setFilter(filter) {
        this.currentFilter = filter;
        this.render();
    }

    // Get filtered todos
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    // Get stats
    getStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const active = total - completed;

        return { total, completed, active };
    }

    // Save to local storage
    saveToStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    // Load from local storage
    loadFromStorage() {
        const stored = localStorage.getItem('todos');
        if (stored) {
            try {
                this.todos = JSON.parse(stored);
            } catch (e) {
                console.error('Failed to load todos:', e);
                this.todos = [];
            }
        }
    }

    // Render the todo list
    render() {
        const filteredTodos = this.getFilteredTodos();
        const stats = this.getStats();

        // This would typically update the DOM
        // For now, we'll just log for testing
        console.log('Current todos:', filteredTodos);
        console.log('Stats:', stats);
        console.log('Filter:', this.currentFilter);

        return {
            todos: filteredTodos,
            stats,
            filter: this.currentFilter
        };
    }
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TodoApp;
}

// Browser initialization
if (typeof window !== 'undefined') {
    window.TodoApp = TodoApp;

    document.addEventListener('DOMContentLoaded', () => {
        const app = new TodoApp();

        // DOM elements
        const todoInput = document.getElementById('todo-input');
        const todoList = document.getElementById('todo-list');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const clearCompletedBtn = document.getElementById('clear-completed');
        const todoCount = document.getElementById('todo-count');

        // Render function for browser
        function render() {
            const result = app.render();

            // Update todo list
            if (todoList) {
                todoList.innerHTML = '';
                result.todos.forEach(todo => {
                    const li = document.createElement('li');
                    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                    li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} data-id="${todo.id}">
            <span class="todo-text">${todo.text}</span>
            <button class="delete-btn" data-id="${todo.id}">×</button>
          `;
                    todoList.appendChild(li);
                });
            }

            // Update stats
            if (todoCount) {
                const { active } = result.stats;
                todoCount.textContent = `${active} item${active !== 1 ? 's' : ''} left`;
            }

            // Update active filter button
            if (filterButtons) {
                filterButtons.forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.filter === result.filter);
                });
            }
        }

        // Add todo
        if (todoInput) {
            todoInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    app.addTodo(todoInput.value);
                    todoInput.value = '';
                    render();
                }
            });
        }

        // Toggle todo completion
        document.addEventListener('change', (e) => {
            if (e.target.matches('[data-id]')) {
                const id = parseInt(e.target.dataset.id);
                app.toggleTodo(id);
                render();
            }
        });

        // Delete todo
        document.addEventListener('click', (e) => {
            if (e.target.matches('.delete-btn')) {
                const id = parseInt(e.target.dataset.id);
                app.deleteTodo(id);
                render();
            }
        });

        // Filter todos
        if (filterButtons) {
            filterButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    app.setFilter(btn.dataset.filter);
                    render();
                });
            });
        }

        // Clear completed
        if (clearCompletedBtn) {
            clearCompletedBtn.addEventListener('click', () => {
                app.clearCompleted();
                render();
            });
        }

        // Initial render
        render();
    });
}