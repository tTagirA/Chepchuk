/* Точка входа: собирает страницу из данных и рендереров */

import { tickets, users, comments } from './data.js';
import {
  renderUserList,
  renderTicketsTable,
  renderCommentsPanel,
} from './renderer.js';

const main = document.getElementById('app-main');

// Обёртка Grid: контент + aside
const wrapper = document.createElement('div');
wrapper.classList.add('main-grid');

// Левая колонка: таблица тикетов + карточки пользователей
const contentColumn = document.createElement('div');
contentColumn.classList.add('main-column');
contentColumn.append(
  renderTicketsTable(tickets),
  renderUserList(users)
);

// Правая колонка: aside с комментариями
const commentsAside = renderCommentsPanel(comments);

wrapper.append(contentColumn, commentsAside);
main.append(wrapper);