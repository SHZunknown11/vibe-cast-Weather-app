document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('newTaskInput');
    const btn = document.getElementById('addTaskBtn');
    const list = document.getElementById('packingList');
    
    // --- NEW: Set your limit here ---
    const MAX_TASKS = 5; 
    let itemCounter = document.querySelectorAll('.todo-row').length;

    // --- NEW: UI/UX function to lock the input if the limit is reached ---
    function checkLimit() {
        const currentCount = document.querySelectorAll('.todo-row').length;
        
        if (currentCount >= MAX_TASKS) {
            input.disabled = true;
            btn.disabled = true;
            input.placeholder = "Max 5 essentials reached!";
            btn.style.opacity = '0.3'; // Dims the button
            btn.style.cursor = 'not-allowed';
        } else {
            input.disabled = false;
            btn.disabled = false;
            input.placeholder = "Add an essential...";
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
        }
    }

    // Run once on load just in case they already have 5 items from the server
    checkLimit(); 

    // ==========================================
    // 1. ADDING NEW TASKS
    // ==========================================
    function addNewTask() {
        // Double-check limit just in case
        if (document.querySelectorAll('.todo-row').length >= MAX_TASKS) return;

        const taskText = input.value.trim();
        if (taskText === '') return; 

        const uniqueId = 'item-' + itemCounter;
        itemCounter++;

        const newItemHtml = `
            <div class="todo-row">
                <label class="todo-item" for="${uniqueId}">
                    <input type="checkbox" id="${uniqueId}" class="todo-checkbox">
                    <span class="custom-checkmark"></span>
                    <span class="todo-text">${taskText}</span>
                </label>
                <div class="task-actions">
                    <button type="button" class="edit-btn" title="Edit">✎</button>
                    <button type="button" class="delete-btn" title="Delete">×</button>
                </div>
            </div>
        `;

        list.insertAdjacentHTML('beforeend', newItemHtml);
        input.value = '';
        
        // Update UI state after adding
        checkLimit(); 
    }

    btn.addEventListener('click', addNewTask);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addNewTask();
        }
    });

    // ==========================================
    // 2. EDITING & DELETING
    // ==========================================
    list.addEventListener('click', (e) => {
        const row = e.target.closest('.todo-row');
        if (!row) return;

        // --- HANDLE DELETE ---
        if (e.target.classList.contains('delete-btn')) {
            row.style.opacity = '0';
            setTimeout(() => {
                row.remove();
                // Update UI state after deleting (unlocks the input if they were at 5)
                checkLimit(); 
            }, 200); 
        }

        // --- HANDLE EDIT ---
        if (e.target.classList.contains('edit-btn')) {
            const textElement = row.querySelector('.todo-text');
            const currentText = textElement.textContent;
            const newText = prompt('Edit your essential:', currentText);
            
            if (newText !== null && newText.trim() !== '') {
                textElement.textContent = newText.trim();
            }
        }
    });
});