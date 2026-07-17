<script>
        document.addEventListener('DOMContentLoaded', () => {
            const input = document.getElementById('newTaskInput');
            const btn = document.getElementById('addTaskBtn');
            const list = document.getElementById('packingList');
            
            // Count how many items currently exist so we can generate unique IDs for the checkboxes
            let itemCounter = document.querySelectorAll('.todo-item').length;

            function addNewTask() {
                const taskText = input.value.trim();
                
                // Don't add empty tasks
                if (taskText === '') return; 

                // Generate a unique ID for the new checkbox label
                const uniqueId = 'item-' + itemCounter;
                itemCounter++;

                // Create the exact HTML structure for a new to-do item
                const newItemHtml = `
                    <label class="todo-item" for="${uniqueId}">
                        <input type="checkbox" id="${uniqueId}" class="todo-checkbox">
                        <span class="custom-checkmark"></span>
                        <span class="todo-text">${taskText}</span>
                    </label>
                `;

                // Inject it into the list
                list.insertAdjacentHTML('beforeend', newItemHtml);

                // Clear the input field after adding
                input.value = '';
            }

            // Trigger when the '+' button is clicked
            btn.addEventListener('click', addNewTask);

            // Trigger when the user presses 'Enter' on their keyboard
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addNewTask();
                }
            });
        });
    </script>
</body>
</html>