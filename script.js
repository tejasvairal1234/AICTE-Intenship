// Task Manager with Progress Tracker
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.editingTaskId = null;
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTasks();
        this.updateProgress();
    }

    setupEventListeners() {
        // Form submission
        document.getElementById('task-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTaskSubmit();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setActiveFilter(e.target.dataset.filter);
                this.renderTasks();
            });
        });

        // Cancel edit button
        document.getElementById('cancel-edit-btn').addEventListener('click', () => {
            this.cancelEdit();
        });
    }

    handleTaskSubmit() {
        const title = document.getElementById('task-title').value.trim();
        const description = document.getElementById('task-description').value.trim();
        const priority = document.getElementById('task-priority').value;
        const dueDate = document.getElementById('task-due-date').value;

        if (!title) {
            alert('Please enter a task title');
            return;
        }

        if (this.editingTaskId) {
            this.updateTask(this.editingTaskId, { title, description, priority, dueDate });
        } else {
            this.addTask({ title, description, priority, dueDate });
        }

        this.clearForm();
        this.renderTasks();
        this.updateProgress();
    }

    addTask(taskData) {
        const task = {
            id: Date.now().toString(),
            title: taskData.title,
            description: taskData.description,
            priority: taskData.priority,
            dueDate: taskData.dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
    }

    updateTask(taskId, updates) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = { ...this.tasks[taskIndex], ...updates };
            this.saveTasks();
        }
        this.cancelEdit();
    }

    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateProgress();
        }
    }

    toggleTaskComplete(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.saveTasks();
            
            // Add animation effect
            const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
            taskElement.classList.add('completing');
            setTimeout(() => {
                taskElement.classList.remove('completing');
                this.renderTasks();
                this.updateProgress();
            }, 300);
        }
    }

    editTask(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (task) {
            document.getElementById('task-title').value = task.title;
            document.getElementById('task-description').value = task.description;
            document.getElementById('task-priority').value = task.priority;
            document.getElementById('task-due-date').value = task.dueDate;
            
            this.editingTaskId = taskId;
            document.getElementById('add-task-btn').textContent = 'Update Task';
            document.getElementById('cancel-edit-btn').style.display = 'inline-block';
            
            // Scroll to form
            document.getElementById('task-form').scrollIntoView({ behavior: 'smooth' });
        }
    }

    cancelEdit() {
        this.editingTaskId = null;
        document.getElementById('add-task-btn').textContent = 'Add Task';
        document.getElementById('cancel-edit-btn').style.display = 'none';
        this.clearForm();
    }

    clearForm() {
        document.getElementById('task-form').reset();
    }

    setActiveFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            case 'high':
                return this.tasks.filter(task => task.priority === 'high');
            default:
                return this.tasks;
        }
    }

    renderTasks() {
        const container = document.getElementById('tasks-container');
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>${this.tasks.length === 0 ? 'No tasks yet. Add your first task above! 🚀' : 'No tasks match the current filter.'}</p>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
    }

    createTaskHTML(task) {
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <h3 class="task-title">${task.title}</h3>
                    <span class="task-priority ${task.priority}">${task.priority}</span>
                </div>
                ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
                <div class="task-meta">
                    <span class="task-due-date ${isOverdue ? 'overdue' : ''}">${dueDate}</span>
                    <div class="task-actions">
                        <button class="complete-btn" onclick="taskManager.toggleTaskComplete('${task.id}')">
                            ${task.completed ? '↩️ Undo' : '✅ Complete'}
                        </button>
                        <button class="edit-btn" onclick="taskManager.editTask('${task.id}')">
                            ✏️ Edit
                        </button>
                        <button class="delete-btn" onclick="taskManager.deleteTask('${task.id}')">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    updateProgress() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const pendingTasks = totalTasks - completedTasks;
        const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        // Update statistics
        document.getElementById('total-tasks').textContent = totalTasks;
        document.getElementById('completed-tasks').textContent = completedTasks;
        document.getElementById('pending-tasks').textContent = pendingTasks;
        document.getElementById('progress-percentage').textContent = `${progressPercentage}%`;

        // Update progress bar
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');
        
        progressFill.style.width = `${progressPercentage}%`;
        progressText.textContent = `${progressPercentage}% Complete`;

        // Change progress bar color based on completion
        if (progressPercentage === 100 && totalTasks > 0) {
            progressFill.style.background = 'linear-gradient(90deg, #28a745, #20c997)';
            this.celebrateCompletion();
        } else {
            progressFill.style.background = 'linear-gradient(90deg, #4facfe, #00f2fe)';
        }
    }

    celebrateCompletion() {
        // Simple celebration effect
        document.body.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
        setTimeout(() => {
            document.body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }, 2000);
        
        // Show celebration message
        if (!document.getElementById('celebration-message')) {
            const message = document.createElement('div');
            message.id = 'celebration-message';
            message.innerHTML = '🎉 Congratulations! All tasks completed! 🎉';
            message.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 20px 40px;
                border-radius: 10px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                z-index: 1000;
                font-size: 1.2em;
                font-weight: bold;
                color: #28a745;
                text-align: center;
            `;
            document.body.appendChild(message);
            
            setTimeout(() => {
                message.remove();
            }, 3000);
        }
    }

    saveTasks() {
        localStorage.setItem('taskManager_tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const saved = localStorage.getItem('taskManager_tasks');
        return saved ? JSON.parse(saved) : [];
    }
}

// Initialize the Task Manager
const taskManager = new TaskManager();

// Add some sample tasks if no tasks exist (for demo purposes)
if (taskManager.tasks.length === 0) {
    const sampleTasks = [
        {
            id: '1',
            title: 'Welcome to Task Manager',
            description: 'This is a sample task. You can edit or delete it.',
            priority: 'medium',
            dueDate: new Date().toISOString().split('T')[0],
            completed: false,
            createdAt: new Date().toISOString()
        }
    ];
    
    taskManager.tasks = sampleTasks;
    taskManager.saveTasks();
    taskManager.renderTasks();
    taskManager.updateProgress();
}
