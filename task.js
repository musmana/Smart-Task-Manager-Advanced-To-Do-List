// Task Class
export class Task {
    constructor(id, title, priority = 'medium', dueDate = null, completed = false) {
        this.id = id;
        this.title = title;
        this.priority = priority;
        this.dueDate = dueDate;
        this.completed = completed;
        this.createdAt = new Date().toISOString();
    }

    markComplete() {
        this.completed = true;
    }

    markPending() {
        this.completed = false;
    }

    toggleStatus() {
        this.completed = !this.completed;
    }

    updateDetails(newTitle, newPriority, newDueDate) {
        this.title = newTitle;
        this.priority = newPriority;
        this.dueDate = newDueDate;
    }
}

// TaskManager Class
export class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.filters = this.loadFilters();
    }

    // Load tasks from localStorage
    loadTasks() {
        const storedTasks = localStorage.getItem('smartTasks');
        if (storedTasks) {
            const tasksData = JSON.parse(storedTasks);
            return tasksData.map(taskData => {
                const task = new Task(
                    taskData.id,
                    taskData.title,
                    taskData.priority,
                    taskData.dueDate,
                    taskData.completed
                );
                task.createdAt = taskData.createdAt;
                return task;
            });
        }
        return [];
    }

    // Load filters from sessionStorage
    loadFilters() {
        const storedFilters = sessionStorage.getItem('taskFilters');
        return storedFilters ? JSON.parse(storedFilters) : {
            status: 'all',
            priority: 'all',
            search: ''
        };
    }

    // Save tasks to localStorage
    saveTasks() {
        localStorage.setItem('smartTasks', JSON.stringify(this.tasks));
    }

    // Save filters to sessionStorage
    saveFilters() {
        sessionStorage.setItem('taskFilters', JSON.stringify(this.filters));
    }

    // Add a new task
    addTask(title, priority = 'medium', dueDate = null) {
        const id = Date.now().toString();
        const newTask = new Task(id, title, priority, dueDate);
        this.tasks.push(newTask);
        this.saveTasks();
        return newTask;
    }

    // Delete a task
    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
    }

    // Get a task by ID
    getTask(id) {
        return this.tasks.find(task => task.id === id);
    }

    // Update a task
    updateTask(id, title, priority, dueDate) {
        const task = this.getTask(id);
        if (task) {
            task.updateDetails(title, priority, dueDate);
            this.saveTasks();
            return task;
        }
        return null;
    }

    // Toggle task status
    toggleTaskStatus(id) {
        const task = this.getTask(id);
        if (task) {
            task.toggleStatus();
            this.saveTasks();
            return task;
        }
        return null;
    }

    // Filter tasks based on current filters
    filterTasks() {
        let filteredTasks = [...this.tasks];

        // Apply status filter
        if (this.filters.status !== 'all') {
            filteredTasks = filteredTasks.filter(task => 
                this.filters.status === 'completed' ? task.completed : !task.completed
            );
        }

        // Apply priority filter
        if (this.filters.priority !== 'all') {
            filteredTasks = filteredTasks.filter(task => 
                task.priority === this.filters.priority
            );
        }

        // Apply search filter
        if (this.filters.search) {
            const searchTerm = this.filters.search.toLowerCase();
            filteredTasks = filteredTasks.filter(task => 
                task.title.toLowerCase().includes(searchTerm)
            );
        }

        return filteredTasks;
    }

    // Update filters
    updateFilters(status, priority, search) {
        this.filters.status = status;
        this.filters.priority = priority;
        this.filters.search = search;
        this.saveFilters();
    }

    // Clear all filters
    clearFilters() {
        this.filters = {
            status: 'all',
            priority: 'all',
            search: ''
        };
        this.saveFilters();
    }

    // Get task statistics
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        return {
            total,
            completed,
            pending
        };
    }
}