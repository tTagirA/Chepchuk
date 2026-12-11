const STATUS_LABELS = {
  // тикеты
  new: 'Новая',
  open: 'Открыта',
  in_progress: 'В работе',
  pending: 'Ожидает',
  resolved: 'Решена',
  closed: 'Закрыта',
  // пользователи
  active: 'Активен',
  inactive: 'Неактивен',
  // комментарии
  done: 'Выполнено',
  planned: 'Запланировано',
};

const PRIORITY_LABELS = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  critical: 'Критический',
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/* ===== Карточка пользователя — article ===== */
export function createUserCard(user) {
  const article = document.createElement('article');
  article.classList.add('card');

  const header = document.createElement('header');
  header.classList.add('card__header');

  const name = document.createElement('h3');
  name.textContent = user.name;

  const status = document.createElement('span');
  status.classList.add('badge', `badge--${user.status}`);
  status.textContent = STATUS_LABELS[user.status] || user.status;

  header.append(name, status);

  const meta = document.createElement('p');
  meta.classList.add('card__meta');
  meta.textContent = `${user.role} · ${user.department}`;

  const contact = document.createElement('address');
  contact.classList.add('card__contact');
  contact.textContent = `${user.contact.email} · ${user.contact.phone} · каб. ${user.contact.room}`;

  const time = document.createElement('time');
  time.setAttribute('datetime', user.createdAt);
  time.textContent = `В системе с ${formatDate(user.createdAt)}`;

  const tags = document.createElement('ul');
  tags.classList.add('tag-list');
  user.tags.forEach((tag) => {
    const li = document.createElement('li');
    li.textContent = tag;
    tags.append(li);
  });

  article.append(header, meta, contact, time, tags);
  return article;
}

/* ===== Секция пользователей — section + ul > li > article ===== */
export function renderUserList(users) {
  const section = document.createElement('section');

  const h2 = document.createElement('h2');
  h2.id = 'users-title';
  h2.textContent = 'Пользователи';

  const list = document.createElement('ul');
  list.classList.add('card-grid');
  users.forEach((u) => {
    const li = document.createElement('li');
    li.append(createUserCard(u));
    list.append(li);
  });

  section.append(h2, list);
  return section;
}

/* ===== Тикеты — section + table (с сортировкой) ===== */
export function renderTicketsTable(tickets) {
  const section = document.createElement('section');
  section.id = 'tickets-section';

  const h2 = document.createElement('h2');
  h2.id = 'tickets-title';
  h2.textContent = 'Тикеты';

  const table = document.createElement('table');
  table.classList.add('data-table');
  table.id = 'tickets-table';

  const caption = document.createElement('caption');
  caption.textContent = 'Таблица заявок HelpDesk';
  table.append(caption);

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  
  const cols = [
    { text: 'Тикет', sort: 'title' },
    { text: 'Клиент', sort: 'clientId' },
    { text: 'Статус', sort: 'status' },
    { text: 'Приоритет', sort: 'priority' },
    { text: 'Исполнитель', sort: 'assignee' },
    { text: 'Создан', sort: 'createdAt' }
  ];

  cols.forEach((col) => {
    const th = document.createElement('th');
    th.setAttribute('scope', 'col');
    th.dataset.sort = col.sort;
    th.textContent = col.text;
    
    // Иконка сортировки
    const arrow = document.createElement('span');
    arrow.classList.add('sort-arrow');
    th.append(arrow);
    headRow.append(th);
  });
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  tbody.id = 'tickets-body';
  tickets.forEach((ticket) => {
    const tr = document.createElement('tr');
    tr.dataset.id = ticket.id; // Для модалки
    tr.classList.add('clickable-row');

    const tdTitle = document.createElement('th');
    tdTitle.setAttribute('scope', 'row');
    tdTitle.textContent = ticket.title;

    const tdClient = document.createElement('td');
    tdClient.textContent = ticket.clientId;

    const tdStatus = document.createElement('td');
    const status = document.createElement('span');
    status.classList.add('badge', `badge--${ticket.status}`);
    status.textContent = STATUS_LABELS[ticket.status] || ticket.status;
    tdStatus.append(status);

    const tdPriority = document.createElement('td');
    const prio = document.createElement('span');
    prio.classList.add('priority', `priority--${ticket.priority}`);
    
    // Иконка приоритета
    const icon = document.createElement('span');
    icon.textContent = '● ';
    icon.classList.add('priority-icon');
    prio.append(icon, PRIORITY_LABELS[ticket.priority] || ticket.priority);
    tdPriority.append(prio);

    const tdAssignee = document.createElement('td');
    tdAssignee.textContent = ticket.assignee;

    const tdDate = document.createElement('td');
    const time = document.createElement('time');
    time.setAttribute('datetime', ticket.createdAt);
    time.textContent = formatDate(ticket.createdAt);
    tdDate.append(time);

    tr.append(tdTitle, tdClient, tdStatus, tdPriority, tdAssignee, tdDate);
    tbody.append(tr);
  });

  table.append(thead, tbody);
  section.append(h2, table);
  return section;
}

/* ===== Комментарии — aside ===== */
export function renderCommentsPanel(comments) {
  const aside = document.createElement('aside');
  aside.classList.add('activity-panel');
  aside.setAttribute('aria-labelledby', 'comments-title');

  const h2 = document.createElement('h2');
  h2.id = 'comments-title';
  h2.textContent = 'Комментарии';

  const list = document.createElement('ul');
  list.classList.add('activity-list');

  comments.forEach((comment) => {
    const li = document.createElement('li');
    li.classList.add('activity-item');

    const h3 = document.createElement('h3');
    h3.textContent = `${comment.author}`;

    const text = document.createElement('p');
    text.classList.add('card__meta');
    text.textContent = comment.text;

    const meta = document.createElement('p');
    meta.classList.add('card__meta');
    meta.textContent = `Тикет: ${comment.ticketId} · ${comment.type}`;

    const time = document.createElement('time');
    time.setAttribute('datetime', comment.date);
    time.textContent = formatDate(comment.date);

    const status = document.createElement('span');
    status.classList.add('badge', `badge--${comment.status}`);
    status.textContent = STATUS_LABELS[comment.status] || comment.status;

    li.append(h3, text, meta, time, status);
    list.append(li);
  });

  aside.append(h2, list);
  return aside;
}