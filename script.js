const STORAGE_KEY = 'kanban-tasks';

const STATUS_LABELS = {
  'new': 'Новые',
  'in-progress': 'В работе',
  'done': 'Готово'
};

const SAMPLE_TASKS = [
  { id: crypto.randomUUID(), title: 'Подготовить презентацию для клиента', assignee: 'Анна Смирнова', deadline: '2026-06-15', status: 'new' },
  { id: crypto.randomUUID(), title: 'Согласовать макет главной страницы', assignee: 'Игорь Петров', deadline: '2026-06-12', status: 'new' },
  { id: crypto.randomUUID(), title: 'Разработать API для авторизации', assignee: 'Дмитрий Кузнецов', deadline: '2026-06-18', status: 'in-progress' },
  { id: crypto.randomUUID(), title: 'Написать тесты для модуля оплаты', assignee: 'Елена Волкова', deadline: '2026-06-20', status: 'in-progress' },
  { id: crypto.randomUUID(), title: 'Настроить CI/CD пайплайн', assignee: 'Сергей Орлов', deadline: '2026-06-05', status: 'done' }
];

let tasks = loadTasks();
if (tasks.length === 0) {
  tasks = SAMPLE_TASKS;
  saveTasks();
}

const modalOverlay = document.getElementById('modalOverlay');
const taskForm = document.getElementById('taskForm');

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('-');
  return `${day}.${month}.${year}`;
}

function render() {
  Object.keys(STATUS_LABELS).forEach(status => {
    const container = document.getElementById(`cards-${status}`);
    container.innerHTML = '';

    const columnTasks = tasks.filter(t => t.status === status);
    document.getElementById(`count-${status}`).textContent = columnTasks.length;

    if (columnTasks.length === 0) {
      const hint = document.createElement('div');
      hint.className = 'empty-hint';
      hint.textContent = 'Нет задач';
      container.appendChild(hint);
      return;
    }

    columnTasks.forEach(task => {
      container.appendChild(createCard(task));
    });
  });
}

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts[0][0] + parts[1][0];
}

function isOverdue(dateStr, status) {
  if (!dateStr || status === 'done') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dateStr) < today;
}

function createCard(task) {
  const card = document.createElement('div');
  card.className = 'card';
  card.draggable = true;
  card.dataset.id = task.id;

  const overdueClass = isOverdue(task.deadline, task.status) ? ' overdue' : '';

  card.innerHTML = `
    <div class="card-title">${escapeHtml(task.title)}</div>
    <div class="card-meta">
      <div class="card-assignee">
        <div class="avatar">${escapeHtml(getInitials(task.assignee))}</div>
        <span class="assignee-name">${escapeHtml(task.assignee)}</span>
      </div>
      <span class="deadline-badge${overdueClass}">${formatDate(task.deadline)}</span>
    </div>
    <div class="card-footer">
      <button class="delete-btn" data-id="${task.id}">Удалить</button>
    </div>
  `;

  card.addEventListener('dragstart', () => {
    card.classList.add('dragging');
    card.dataset.dragging = task.id;
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
  });

  card.querySelector('.delete-btn').addEventListener('click', () => {
    tasks = tasks.filter(t => t.id !== task.id);
    saveTasks();
    render();
  });

  return card;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function setupDragAndDrop() {
  document.querySelectorAll('.column').forEach(column => {
    column.addEventListener('dragover', e => {
      e.preventDefault();
      column.classList.add('drag-over');
    });

    column.addEventListener('dragleave', () => {
      column.classList.remove('drag-over');
    });

    column.addEventListener('drop', e => {
      e.preventDefault();
      column.classList.remove('drag-over');

      const dragging = document.querySelector('.dragging');
      if (!dragging) return;

      const id = dragging.dataset.id;
      const newStatus = column.dataset.status;

      const task = tasks.find(t => t.id === id);
      if (task && task.status !== newStatus) {
        task.status = newStatus;
        saveTasks();
        render();
        setupDragAndDrop();
      }
    });
  });
}

function openModal(defaultStatus = 'new') {
  document.getElementById('taskStatus').value = defaultStatus;
  modalOverlay.classList.add('active');
  document.getElementById('taskTitle').focus();
}

function closeModal() {
  modalOverlay.classList.remove('active');
  taskForm.reset();
}

document.getElementById('addTaskBtn').addEventListener('click', () => openModal());
document.getElementById('cancelBtn').addEventListener('click', closeModal);

modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

taskForm.addEventListener('submit', e => {
  e.preventDefault();

  const newTask = {
    id: crypto.randomUUID(),
    title: document.getElementById('taskTitle').value.trim(),
    assignee: document.getElementById('taskAssignee').value.trim(),
    deadline: document.getElementById('taskDeadline').value,
    status: document.getElementById('taskStatus').value
  };

  tasks.push(newTask);
  saveTasks();
  render();
  setupDragAndDrop();
  closeModal();
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const data = tasks.map(t => ({
    'Название': t.title,
    'Ответственный': t.assignee,
    'Дедлайн': formatDate(t.deadline),
    'Статус': STATUS_LABELS[t.status] || t.status
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Задачи');
  XLSX.writeFile(workbook, 'tasks.xlsx');
});

render();
setupDragAndDrop();
