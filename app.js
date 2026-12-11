import { tickets, users, comments } from './data.js';
import {
  renderUserList,
  renderTicketsTable,
  renderCommentsPanel,
} from './renderer.js';

const main = document.getElementById('app-main');
const filterForm = document.getElementById('filter-form');
const modalOverlay = document.getElementById('modal-overlay');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');
const modalOk = document.getElementById('modal-ok');

// Состояние приложения
let state = {
  search: '',
  status: '',
  priorities: [],
  view: 'table',
  sortField: 'createdAt',
  sortAsc: true,
};

// 1. Рендер основной структуры (без тикетов)
const wrapper = document.createElement('div');
wrapper.classList.add('main-grid');

const contentColumn = document.createElement('div');
contentColumn.classList.add('main-column');

// Контейнер для тикетов (меняется динамически)
const ticketsContainer = document.createElement('div');
ticketsContainer.id = 'tickets-container';

contentColumn.append(ticketsContainer, renderUserList(users));
const commentsAside = renderCommentsPanel(comments);
wrapper.append(contentColumn, commentsAside);
main.append(wrapper);

// 2. Логика фильтрации и сортировки
function updateTickets() {
  let filtered = tickets.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(state.search.toLowerCase());
    const matchStatus = state.status ? t.status === state.status : true;
    const matchPriority = state.priorities.length > 0 
      ? state.priorities.includes(t.priority) 
      : true;
    return matchSearch && matchStatus && matchPriority;
  });

  // Сортировка
  filtered.sort((a, b) => {
    let valA = a[state.sortField];
    let valB = b[state.sortField];
    if (state.sortField === 'createdAt') {
      valA = new Date(valA).getTime();
      valB = new Date(valB).getTime();
    }
    if (valA < valB) return state.sortAsc ? -1 : 1;
    if (valA > valB) return state.sortAsc ? 1 : -1;
    return 0;
  });

  // Отрисовка (таблица или карточки)
  ticketsContainer.innerHTML = ''; // Очистка
  if (state.view === 'table') {
    ticketsContainer.append(renderTicketsTable(filtered));
  } else {
    const section = document.createElement('section');
    const h2 = document.createElement('h2');
    h2.textContent = 'Тикеты (карточки)';
    const list = document.createElement('ul');
    list.classList.add('card-grid');
    
    filtered.forEach(t => {
      const li = document.createElement('li');
      const article = document.createElement('article');
      article.classList.add('card', 'clickable-card');
      article.dataset.id = t.id;
      
      const header = document.createElement('header');
      header.classList.add('card__header');
      const h3 = document.createElement('h3');
      h3.textContent = t.title;
      const badge = document.createElement('span');
      badge.classList.add('badge', `badge--${t.status}`);
      badge.textContent = t.status;
      header.append(h3, badge);
      
      const desc = document.createElement('p');
      desc.textContent = t.description;
      
      const meta = document.createElement('p');
      meta.classList.add('card__meta');
      meta.textContent = `Исполнитель: ${t.assignee} | Приоритет: ${t.priority}`;
      
      article.append(header, desc, meta);
      li.append(article);
      list.append(li);
    });
    section.append(h2, list);
    ticketsContainer.append(section);
  }
}

// 3. Слушатели фильтров
filterForm.addEventListener('input', (e) => {
  const target = e.target;
  if (target.id === 'search') state.search = target.value;
  if (target.id === 'status') state.status = target.value;
  if (target.name === 'priority') {
    const checked = Array.from(filterForm.querySelectorAll('input[name="priority"]:checked')).map(cb => cb.value);
    state.priorities = checked;
  }
  if (target.name === 'view') state.view = target.value;
  updateTickets();
});

// Сброс
document.getElementById('reset-filters').addEventListener('click', () => {
  state = { search: '', status: '', priorities: [], view: 'table', sortField: 'createdAt', sortAsc: true };
  filterForm.reset();
  updateTickets();
});

// 4. Сортировка по клику на заголовок (делегирование)
ticketsContainer.addEventListener('click', (e) => {
  const th = e.target.closest('th[data-sort]');
  if (th) {
    const field = th.dataset.sort;
    if (state.sortField === field) {
      state.sortAsc = !state.sortAsc;
    } else {
      state.sortField = field;
      state.sortAsc = true;
    }
    // Сброс всех стрелок
    document.querySelectorAll('.sort-arrow').forEach(el => el.classList.remove('active', 'desc'));
    const arrow = th.querySelector('.sort-arrow');
    arrow.classList.add('active');
    if (!state.sortAsc) arrow.classList.add('desc');
    
    updateTickets();
  }

  // 5. Открытие модалки при клике на строку или карточку
  const row = e.target.closest('.clickable-row, .clickable-card');
  if (row) {
    const id = row.dataset.id;
    openModal(id);
  }
});

// 6. Модальное окно (п. 2.5)
let lastFocusedElement;

function openModal(id) {
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) return;

  // Блокировка скролла
  document.body.style.overflow = 'hidden';
  modalOverlay.classList.add('active');
  modalOverlay.setAttribute('aria-hidden', 'false');

  // Наполнение
  modalBody.innerHTML = `
    <p><strong>ID:</strong> ${ticket.id}</p>
    <p><strong>Название:</strong> ${ticket.title}</p>
    <p><strong>Описание:</strong> ${ticket.description}</p>
    <p><strong>Исполнитель:</strong> ${ticket.assignee}</p>
    <p><strong>Клиент:</strong> ${ticket.clientId}</p>
    <p><strong>Статус:</strong> ${ticket.status}</p>
    <p><strong>Дата:</strong> ${ticket.createdAt}</p>
  `;

  lastFocusedElement = document.activeElement;
  modalClose.focus(); // Фокус на крестик
}

function closeModal() {
  document.body.style.overflow = '';
  modalOverlay.classList.remove('active');
  modalOverlay.setAttribute('aria-hidden', 'true');
  if (lastFocusedElement) lastFocusedElement.focus();
}

modalClose.addEventListener('click', closeModal);
modalOk.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Закрытие на Escape + Focus Trap
document.addEventListener('keydown', (e) => {
  if (!modalOverlay.classList.contains('active')) return;

  if (e.key === 'Escape') closeModal();

  if (e.key === 'Tab') {
    const focusable = modalOverlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// Первый запуск
updateTickets();