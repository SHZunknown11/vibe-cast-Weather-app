document.addEventListener('DOMContentLoaded', () => {
    requestCurrentLocation();

    const input = document.getElementById('newTaskInput');
    const btn = document.getElementById('addTaskBtn');
    const list = document.getElementById('packingList');

    if (!input || !btn || !list) {
        return;
    }

    const MAX_TASKS = 5;
    let itemCounter = document.querySelectorAll('.todo-row').length;

    function checkLimit() {
        const currentCount = document.querySelectorAll('.todo-row').length;
        const limitReached = currentCount >= MAX_TASKS;

        input.disabled = limitReached;
        btn.disabled = limitReached;
        input.placeholder = limitReached ? 'Max 5 essentials reached!' : 'Add an essential...';
        btn.style.opacity = limitReached ? '0.3' : '1';
        btn.style.cursor = limitReached ? 'not-allowed' : 'pointer';
    }

    function createActionButton(className, title, label) {
        const button = document.createElement('button');

        button.type = 'button';
        button.className = className;
        button.title = title;
        button.setAttribute('aria-label', `${title} task`);
        button.textContent = label;

        return button;
    }

    function createTaskRow(taskText, uniqueId) {
        const row = document.createElement('div');
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        const checkmark = document.createElement('span');
        const text = document.createElement('span');
        const actions = document.createElement('div');

        row.className = 'todo-row';
        label.className = 'todo-item';
        label.htmlFor = uniqueId;

        checkbox.type = 'checkbox';
        checkbox.id = uniqueId;
        checkbox.className = 'todo-checkbox';

        checkmark.className = 'custom-checkmark';
        text.className = 'todo-text';
        text.textContent = taskText;

        actions.className = 'task-actions';
        actions.append(
            createActionButton('edit-btn', 'Edit', '\u270e'),
            createActionButton('delete-btn', 'Delete', '\u00d7')
        );

        label.append(checkbox, checkmark, text);
        row.append(label, actions);

        return row;
    }

    function addNewTask() {
        if (document.querySelectorAll('.todo-row').length >= MAX_TASKS) {
            return;
        }

        const taskText = input.value.trim();

        if (!taskText) {
            return;
        }

        const uniqueId = `item-${itemCounter}`;
        itemCounter += 1;

        list.appendChild(createTaskRow(taskText, uniqueId));
        input.value = '';
        checkLimit();
    }

    checkLimit();

    btn.addEventListener('click', addNewTask);
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            addNewTask();
        }
    });

    list.addEventListener('click', event => {
        const row = event.target.closest('.todo-row');

        if (!row) {
            return;
        }

        if (event.target.classList.contains('delete-btn')) {
            row.style.opacity = '0';
            setTimeout(() => {
                row.remove();
                checkLimit();
            }, 200);
        }

        if (event.target.classList.contains('edit-btn')) {
            const textElement = row.querySelector('.todo-text');
            const currentText = textElement.textContent;
            const newText = prompt('Edit your essential:', currentText);

            if (newText !== null && newText.trim()) {
                textElement.textContent = newText.trim();
            }
        }
    });
});

function requestCurrentLocation() {
    const params = new URLSearchParams(window.location.search);
    const alreadyHasLocation = params.has('city') || (params.has('lat') && params.has('lon'));

    if (alreadyHasLocation || !('geolocation' in navigator)) {
        return;
    }

    try {
        if (sessionStorage.getItem('vibecast-location-requested')) {
            return;
        }

        sessionStorage.setItem('vibecast-location-requested', 'true');
    } catch (error) {
        // Continue without storage if the browser blocks sessionStorage.
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const nextUrl = new URL(window.location.href);

            nextUrl.searchParams.set('lat', position.coords.latitude.toFixed(4));
            nextUrl.searchParams.set('lon', position.coords.longitude.toFixed(4));
            window.location.replace(nextUrl.toString());
        },
        () => {},
        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 600000
        }
    );
}
