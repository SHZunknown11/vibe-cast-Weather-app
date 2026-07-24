document.addEventListener('DOMContentLoaded', () => {
    requestCurrentLocation();

    const input = document.getElementById('newTaskInput');
    const btn = document.getElementById('addTaskBtn');
    const list = document.getElementById('packingList');
    const locationButton = document.getElementById('requestLocationBtn');
    const locationStatus = document.getElementById('locationStatus');
    const searchForm = document.querySelector('.search-form');
    const loadingIndicator = document.getElementById('loadingIndicator');

    if (!input || !btn || !list) {
        return;
    }

    loadTasksFromStorage();

    if (locationButton) {
        locationButton.addEventListener('click', () => {
            locationButton.disabled = true;
            requestCurrentLocation(true);
        });
    }

    if (searchForm) {
        searchForm.addEventListener('submit', () => {
            if (loadingIndicator) {
                loadingIndicator.textContent = 'Loading weather data...';
                loadingIndicator.setAttribute('aria-hidden', 'false');
            }
        });
    }

    const setLocationStatus = (message, isError = false) => {
        if (!locationStatus) {
            return;
        }

        locationStatus.textContent = message;
        locationStatus.classList.toggle('location-status-error', isError);
    };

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

    function getStorageKey() {
        const params = new URLSearchParams(window.location.search);
        const city = params.get('city');
        if (city) {
            return `vibecast-tasks-${city.toLowerCase()}`;
        }
        const lat = params.get('lat');
        const lon = params.get('lon');
        if (lat && lon) {
            return `vibecast-tasks-${lat}-${lon}`;
        }
        return 'vibecast-tasks-default';
    }

    function saveTasksToStorage() {
        const rows = document.querySelectorAll('.todo-row');
        const tasks = [];
        rows.forEach(row => {
            const text = row.querySelector('.todo-text');
            const checkbox = row.querySelector('.todo-checkbox');
            if (text) {
                tasks.push({
                    text: text.textContent,
                    checked: checkbox ? checkbox.checked : false
                });
            }
        });
        try {
            localStorage.setItem(getStorageKey(), JSON.stringify(tasks));
        } catch (e) {
            // Storage full or unavailable
        }
    }

    function loadTasksFromStorage() {
        try {
            const stored = localStorage.getItem(getStorageKey());
            if (!stored) {
                return;
            }
            const tasks = JSON.parse(stored);
            if (!Array.isArray(tasks)) {
                return;
            }
            const existingRows = document.querySelectorAll('.todo-row');
            if (existingRows.length > 0) {
                return;
            }
            tasks.forEach(task => {
                if (!task.text) {
                    return;
                }
                const uniqueId = `item-${itemCounter}`;
                itemCounter += 1;
                const row = createTaskRow(task.text, uniqueId);
                list.appendChild(row);
                if (task.checked) {
                    const cb = row.querySelector('.todo-checkbox');
                    if (cb) {
                        cb.checked = true;
                    }
                }
            });
            checkLimit();
        } catch (e) {
            // Corrupt data or unavailable
        }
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
        saveTasksToStorage();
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
                saveTasksToStorage();
            }, 350);
        }

        if (event.target.classList.contains('edit-btn')) {
            const textElement = row.querySelector('.todo-text');
            const currentText = textElement.textContent;
            const newText = prompt('Edit your essential:', currentText);

            if (newText !== null && newText.trim()) {
                textElement.textContent = newText.trim();
                saveTasksToStorage();
            }
        }
    });

    list.addEventListener('change', event => {
        if (event.target.classList.contains('todo-checkbox')) {
            saveTasksToStorage();
        }
    });
});

function requestCurrentLocation(isManual = false) {
    const params = new URLSearchParams(window.location.search);
    const alreadyHasLocation = params.has('city') || (params.has('lat') && params.has('lon'));
    const statusElement = document.getElementById('locationStatus');

    if (alreadyHasLocation) {
        return;
    }

    if (!('geolocation' in navigator)) {
        if (isManual && statusElement) {
            statusElement.textContent = 'Geolocation is not supported by your browser.';
            statusElement.classList.add('location-status-error');
        }
        return;
    }

    const autoRequestedBefore = sessionStorage.getItem('vibecast-location-requested');

    if (!isManual && autoRequestedBefore) {
        return;
    }

    try {
        if (!isManual) {
            sessionStorage.setItem('vibecast-location-requested', 'true');
        }
    } catch (error) {
        // Continue without storage if the browser blocks sessionStorage.
    }

    if (statusElement) {
        statusElement.textContent = 'Requesting your current location...';
        statusElement.classList.remove('location-status-error');
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const nextUrl = new URL(window.location.href);

            nextUrl.searchParams.set('lat', position.coords.latitude.toFixed(4));
            nextUrl.searchParams.set('lon', position.coords.longitude.toFixed(4));
            window.location.replace(nextUrl.toString());
        },
        () => {
            if (statusElement) {
                statusElement.textContent = 'Location access denied or unavailable. Please search manually.';
                statusElement.classList.add('location-status-error');
            }
        },
        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 600000
        }
    );
}
