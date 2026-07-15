
'use strict';

const menuButton = document.getElementById('menuButton');
const mainNav = document.getElementById('mainNav');

if (menuButton && mainNav) {
  menuButton.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });

  mainNav.addEventListener('click', event => {
    if (event.target.matches('a') && window.innerWidth <= 760) {
      mainNav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    }
  });
}

const year = document.getElementById('currentYear');
if (year) year.textContent = new Date().getFullYear();

const STORAGE_KEY = 'eastcsoEvents';
const DEFAULT_EVENTS = [
  {
    id: 'event-1',
    title: 'Swearing Ceremony of New Leaders',
    date: '2026-07-20',
    venue: 'EASTC Main Hall',
    description: 'Official inauguration of the newly elected EASTCSO leaders.'
  },
  {
    id: 'event-2',
    title: 'Meeting of EASTCSO Leaders',
    date: '2026-07-24',
    venue: 'Administration Block',
    description: 'A leadership meeting to discuss student welfare and planned programmes.'
  }
];

function readEvents() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    console.warn('Unable to read event records:', error);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_EVENTS));
  return [...DEFAULT_EVENTS];
}

function writeEvents(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function renderPublicEvents() {
  const container = document.getElementById('publicEventCards');
  if (!container) return;

  const events = readEvents().slice().sort((a, b) => a.date.localeCompare(b.date));

  container.innerHTML = events.length
    ? events.map((event, index) => {
        const date = new Date(`${event.date}T00:00:00`);
        const day = Number.isNaN(date.getTime()) ? '--' : String(date.getDate()).padStart(2, '0');
        const month = Number.isNaN(date.getTime())
          ? ''
          : date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase();
        const image = index % 2 === 0
          ? 'assets/images/administration-activity.jpg'
          : 'assets/images/leaders-group.jpg';

        return `<article class="event-card">
          <div class="event-card-image">
            <img src="${image}" alt="EASTCSO event">
            <div class="event-date"><strong>${escapeHtml(day)}</strong><span>${escapeHtml(month)}</span></div>
          </div>
          <div class="event-card-body">
            <h3>${escapeHtml(event.title)}</h3>
            <p>${escapeHtml(event.description)}</p>
            <div class="event-meta">
              <span>📅 ${escapeHtml(formatDate(event.date))}</span>
              <span>📍 ${escapeHtml(event.venue)}</span>
            </div>
          </div>
        </article>`;
      }).join('')
    : '<p class="empty">No events are currently available.</p>';
}

function renderAdminEvents() {
  const body = document.getElementById('adminEventBody');
  if (!body) return;

  const events = readEvents();
  body.innerHTML = events.length
    ? events.map(event => `<tr>
        <td><strong>${escapeHtml(event.title)}</strong><br><small>${escapeHtml(event.description)}</small></td>
        <td>${escapeHtml(formatDate(event.date))}</td>
        <td>${escapeHtml(event.venue)}</td>
        <td>
          <div class="actions">
            <button type="button" class="edit-btn" data-action="edit" data-id="${escapeHtml(event.id)}">Edit</button>
            <button type="button" class="delete-btn" data-action="delete" data-id="${escapeHtml(event.id)}">Delete</button>
          </div>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="4" class="empty">No event records are available.</td></tr>';
}

const eventForm = document.getElementById('eventForm');
const eventId = document.getElementById('eventId');
const eventTitle = document.getElementById('eventTitle');
const eventDate = document.getElementById('eventDate');
const eventVenue = document.getElementById('eventVenue');
const eventDescription = document.getElementById('eventDescription');
const saveEventButton = document.getElementById('saveEventButton');
const cancelEditButton = document.getElementById('cancelEditButton');

function resetEventForm() {
  if (!eventForm) return;
  eventForm.reset();
  eventId.value = '';
  saveEventButton.textContent = 'Add Event';
  cancelEditButton.hidden = true;
}

if (eventForm) {
  eventForm.addEventListener('submit', event => {
    event.preventDefault();
    const events = readEvents();
    const record = {
      id: eventId.value || `event-${Date.now()}`,
      title: eventTitle.value.trim(),
      date: eventDate.value,
      venue: eventVenue.value.trim(),
      description: eventDescription.value.trim()
    };
    const position = events.findIndex(item => item.id === record.id);
    if (position >= 0) events[position] = record;
    else events.push(record);
    writeEvents(events);
    resetEventForm();
    renderAdminEvents();
  });
}

const adminBody = document.getElementById('adminEventBody');
if (adminBody) {
  adminBody.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const events = readEvents();
    const selected = events.find(item => item.id === button.dataset.id);

    if (button.dataset.action === 'edit' && selected) {
      eventId.value = selected.id;
      eventTitle.value = selected.title;
      eventDate.value = selected.date;
      eventVenue.value = selected.venue;
      eventDescription.value = selected.description;
      saveEventButton.textContent = 'Update Event';
      cancelEditButton.hidden = false;
      eventForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (button.dataset.action === 'delete' && confirm('Delete this event?')) {
      writeEvents(events.filter(item => item.id !== button.dataset.id));
      renderAdminEvents();
      resetEventForm();
    }
  });
}

if (cancelEditButton) cancelEditButton.addEventListener('click', resetEventForm);

const announcements = [
  {
    date: '15 July 2026',
    title: 'EASTCSO Leadership Update',
    text: 'Students should follow official EASTCSO communication channels for verified updates.'
  },
  {
    date: '20 July 2026',
    title: 'Swearing Ceremony of New Leaders',
    text: 'Students are invited to attend the official ceremony at the EASTC Main Hall.'
  },
  {
    date: '24 July 2026',
    title: 'Meeting of EASTCSO Leaders',
    text: 'All responsible student leaders should attend the scheduled coordination meeting.'
  }
];

const announcementContainer = document.getElementById('announcementContainer');
if (announcementContainer) {
  announcementContainer.innerHTML = announcements.map(item => `<article class="announcement">
    <time>${escapeHtml(item.date)}</time>
    <h3>${escapeHtml(item.title)}</h3>
    <p>${escapeHtml(item.text)}</p>
  </article>`).join('');
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const message = document.getElementById('formMessage');
    if (message) message.textContent = 'Your message has been submitted successfully.';
    contactForm.reset();
  });
}

renderPublicEvents();
renderAdminEvents();
