import { TaskManager } from './task.js';

// UI Controller
class UIController {
    constructor(taskManager) {
        this.taskManager = taskManager;
        this.initEventListeners();
        this.renderTasks();
        this.updateStats();
    }

    initEventListeners() {
        // Task form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddTask();
        });

        // Filter changes
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.handleFilterChange('status', e.target.value);
        });

        document.getElementById('priorityFilter').addEventListener('change', (e) => {
            this.handleFilterChange('priority', e.target.value);
        });

        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.handleFilterChange('search', e.target.value);
        });

        // Clear filters
        document.getElementById('clearFilters').addEventListener('click', () => {
            this.taskManager.clearFilters();
            this.resetFilterInputs();
            this.renderTasks();
        });

        // Load suggestions
        document.getElementById('loadSuggestions').addEventListener('click', () => {
            this.loadTaskSuggestions();
        });

        // Event delegation for task actions
        document.getElementById('taskList').addEventListener('click', (e) => {
            const taskElement = e.target.closest('.task-card');
            if (!taskElement) return;

            const taskId = taskElement.dataset.id;

            if (e.target.classList.contains('toggle-status')) {
                this.toggleTaskStatus(taskId);
            } else if (e.target.classList.contains('delete-task')) {
                this.deleteTask(taskId);
            } else if (e.target.classList.contains('edit-task')) {
                this.editTask(taskId);
            }
        });
    }

    handleAddTask() {
        const titleInput = document.getElementById('taskTitle');
        const prioritySelect = document.getElementById('taskPriority');
        const dueDateInput = document.getElementById('taskDueDate');

        const title = titleInput.value.trim();
        const priority = prioritySelect.value;
        const dueDate = dueDateInput.value || null;

        // Validate input
        if (!title) {
            this.showError('titleError', 'Title is required');
            return;
        }

        if (dueDate && new Date(dueDate) < new Date().setHours(0, 0, 0, 0)) {
            this.showError('dateError', 'Due date cannot be in the past');
            return;
        }

        // Clear any previous errors
        this.hideError('titleError');
        this.hideError('dateError');

        // Add task
        this.taskManager.addTask(title, priority, dueDate);
        
        // Reset form
        titleInput.value = '';
        dueDateInput.value = '';
        prioritySelect.value = 'medium';

        // Update UI
        this.renderTasks();
        this.updateStats();
    }

    handleFilterChange(type, value) {
        const currentFilters = this.taskManager.filters;
        
        if (type === 'status') {
            this.taskManager.updateFilters(value, currentFilters.priority, currentFilters.search);
        } else if (type === 'priority') {
            this.taskManager.updateFilters(currentFilters.status, value, currentFilters.search);
        } else if (type === 'search') {
            this.taskManager.updateFilters(currentFilters.status, currentFilters.priority, value);
        }

        this.renderTasks();
    }

    resetFilterInputs() {
        document.getElementById('statusFilter').value = 'all';
        document.getElementById('priorityFilter').value = 'all';
        document.getElementById('searchInput').value = '';
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        const filteredTasks = this.taskManager.filterTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="fas fa-search text-4xl mb-4"></i>
                    <p>No tasks match your current filters.</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = filteredTasks.map(task => this.createTaskCard(task)).join('');
    }

    createTaskCard(task) {
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
        const priorityColors = {
            low: 'bg-blue-100 text-blue-800',
            medium: 'bg-yellow-100 text-yellow-800',
            high: 'bg-red-100 text-red-800'
        };

        return `
            <div class="task-card border rounded-lg p-4 ${task.completed ? 'bg-gray-50' : 'bg-white'} shadow-sm" data-id="${task.id}">
                <div class="flex items-start justify-between">
                    <div class="flex items-start space-x-3 flex-1">
                        <button class="toggle-status mt-1 focus:outline-none">
                            <i class="fas ${task.completed ? 'fa-check-circle text-green-500' : 'fa-circle text-gray-300'}"></i>
                        </button>
                        <div class="flex-1">
                            <h3 class="font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}">${task.title}</h3>
                            <div class="flex items-center mt-2 space-x-4 text-sm text-gray-600">
                                <span class="priority-badge px-2 py-1 rounded-full ${priorityColors[task.priority]}">
                                    ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                </span>
                                <span><i class="far fa-calendar mr-1"></i>${dueDate}</span>
                            </div>
                        </div>
                    </div>
                    <div class="flex space-x-2 ml-4">
                        <button class="edit-task text-indigo-600 hover:text-indigo-800 focus:outline-none">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-task text-red-600 hover:text-red-800 focus:outline-none">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    toggleTaskStatus(id) {
        this.taskManager.toggleTaskStatus(id);
        this.renderTasks();
        this.updateStats();
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.taskManager.deleteTask(id);
            this.renderTasks();
            this.updateStats();
        }
    }

    editTask(id) {
        const task = this.taskManager.getTask(id);
        if (!task) return;

        const newTitle = prompt('Edit task title:', task.title);
        if (newTitle === null) return; // User cancelled

        const newPriority = prompt('Edit priority (low, medium, high):', task.priority);
        if (!newPriority || !['low', 'medium', 'high'].includes(newPriority)) {
            alert('Please enter a valid priority: low, medium, or high');
            return;
        }

        let newDueDate = prompt('Edit due date (YYYY-MM-DD):', task.dueDate || '');
        if (newDueDate === '') newDueDate = null;

        if (newDueDate && new Date(newDueDate) < new Date().setHours(0, 0, 0, 0)) {
            alert('Due date cannot be in the past');
            return;
        }

        this.taskManager.updateTask(id, newTitle, newPriority, newDueDate);
        this.renderTasks();
    }

    updateStats() {
        const stats = this.taskManager.getStats();
        document.getElementById('taskCount').textContent = 
            `${stats.total} tasks (${stats.completed} completed, ${stats.pending} pending)`;
    }

    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }

    hideError(elementId) {
        const errorElement = document.getElementById(elementId);
        errorElement.classList.add('hidden');
    }

    async loadTaskSuggestions() {
        const button = document.getElementById('loadSuggestions');
        const container = document.getElementById('suggestionsContainer');
        
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Loading...';
        container.innerHTML = '<p class="text-gray-600">Loading suggestions...</p>';

        try {
            const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
            if (!response.ok) throw new Error('Failed to fetch suggestions');
            
            const todos = await response.json();
            container.innerHTML = '<h3 class="font-medium mb-2">Suggested Tasks:</h3>';
            
            todos.forEach(todo => {
                const suggestionElement = document.createElement('div');
                suggestionElement.className = 'mb-2 p-2 bg-gray-100 rounded cursor-pointer hover:bg-gray-200';
                suggestionElement.textContent = todo.title;
                suggestionElement.addEventListener('click', () => {
                    document.getElementById('taskTitle').value = todo.title;
                    document.getElementById('taskPriority').value = 'medium';
                    container.innerHTML = '<p class="text-green-600">Suggestion applied to form!</p>';
                });
                container.appendChild(suggestionElement);
            });
        } catch (error) {
            console.error('Error loading suggestions:', error);
            container.innerHTML = '<p class="text-red-600">Failed to load suggestions. Please try again later.</p>';
        } finally {
            button.disabled = false;
            button.innerHTML = '<i class="fas fa-lightbulb mr-2"></i>Load Suggestions';
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    const uiController = new UIController(taskManager);
    
    // Set today's date as the default for the due date input
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('taskDueDate').min = today;
});