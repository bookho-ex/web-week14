const form = document.querySelector('#guestbook-form');
const nameInput = document.querySelector('#name');
const messageInput = document.querySelector('#message');
const submitButton = document.querySelector('#submit-button');
const cancelButton = document.querySelector('#cancel-button');
const reloadButton = document.querySelector('#reload-button');
const notice = document.querySelector('#notice');
const list = document.querySelector('#list');
const empty = document.querySelector('#empty');
const count = document.querySelector('#count');

let API_BASE_URL = '';
let API_PUBLIC_KEY = '';
let BOOK_ID = '';
let items = [];
let editingId = null;

/* ---------- 설정 ---------- */

async function loadConfig() {
  const response = await fetch('config.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('config.json을 찾을 수 없습니다');
  }
  const config = await response.json();
  if (!config.API_BASE_URL || !config.API_PUBLIC_KEY || !config.BOOK_ID) {
    throw new Error('config.json의 값을 모두 채워 주세요');
  }
  API_BASE_URL = String(config.API_BASE_URL).replace(/\/+$/, '');
  API_PUBLIC_KEY = config.API_PUBLIC_KEY;
  BOOK_ID = config.BOOK_ID;
}

/* ---------- 요청을 보내는 코드 ---------- */

function tagFilter() {
  return `book_id=eq.${encodeURIComponent(BOOK_ID)}`;
}

function guestbookUrl(query) {
  return `${API_BASE_URL}/rest/v1/guestbook?${query}`;
}

function jsonHeaders() {
  return {
    apikey: API_PUBLIC_KEY,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };
}

async function readList() {
  const url = guestbookUrl(`${tagFilter()}&select=id,name,message,created_at&order=id.desc&limit=50`);
  const response = await fetch(url, { headers: { apikey: API_PUBLIC_KEY } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function readOne(id) {
  const url = guestbookUrl(`${tagFilter()}&id=eq.${id}&select=id,name,message,created_at`);
  const response = await fetch(url, { headers: { apikey: API_PUBLIC_KEY } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function createItem(name, message) {
  const response = await fetch(guestbookUrl('select=id'), {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ book_id: BOOK_ID, name, message })
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const saved = await response.json();
  return saved[0];
}

async function updateItem(id, message) {
  const response = await fetch(guestbookUrl(`${tagFilter()}&id=eq.${id}`), {
    method: 'PATCH',
    headers: jsonHeaders(),
    body: JSON.stringify({ message })
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function deleteItem(id) {
  const response = await fetch(guestbookUrl(`${tagFilter()}&id=eq.${id}`), {
    method: 'DELETE',
    headers: { apikey: API_PUBLIC_KEY }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}

/* ---------- 응답을 화면에 반영하는 코드 ---------- */

function setBusy(isBusy) {
  document.querySelectorAll('main button').forEach(function (button) {
    button.disabled = isBusy;
  });
}

function showList() {
  list.innerHTML = '';

  items.forEach(function (item) {
    const li = document.createElement('li');

    const meta = document.createElement('div');
    meta.textContent = `글 번호 ${item.id} · ${item.name} · ${new Date(item.created_at).toLocaleString('ko-KR')}`;

    const message = document.createElement('div');
    message.textContent = item.message;

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.textContent = '수정';
    editButton.addEventListener('click', function () {
      startEdit(item);
    });

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.textContent = '삭제';
    removeButton.addEventListener('click', function () {
      removeItem(item.id);
    });

    li.append(meta, message, editButton, removeButton);
    list.append(li);
  });

  count.textContent = `${items.length}개`;
  empty.textContent = items.length === 0 ? '아직 남긴 글이 없습니다.' : '';
}

async function refreshList() {
  items = await readList();
  showList();
}

function startEdit(item) {
  editingId = item.id;
  nameInput.value = item.name;
  nameInput.disabled = true;
  messageInput.value = item.message;
  submitButton.textContent = `글 번호 ${item.id} 수정 저장`;
  cancelButton.hidden = false;
  notice.textContent = '';
  messageInput.focus();
}

function endEdit() {
  editingId = null;
  nameInput.disabled = false;
  submitButton.textContent = '남기기';
  cancelButton.hidden = true;
  form.reset();
}

async function removeItem(id) {
  setBusy(true);
  try {
    await deleteItem(id);
    const left = await readOne(id); // 같은 번호를 다시 조회한다. 지워졌으면 []이다.
    notice.textContent = left.length === 0
      ? `삭제 확인 · 글 번호 ${id}`
      : `삭제되지 않았습니다 · 글 번호 ${id}`;
    if (editingId === id) endEdit();
    await refreshList();
  } catch (error) {
    notice.textContent = `삭제 실패 · ${error.message}`;
  } finally {
    setBusy(false);
  }
}

form.addEventListener('submit', async function (event) {
  event.preventDefault();
  const name = nameInput.value.trim();
  const message = messageInput.value.trim();

  if (editingId === null && name === '') {
    notice.textContent = '이름을 입력하세요.';
    nameInput.focus();
    return;
  }
  if (message === '') {
    notice.textContent = '메시지를 입력하세요.';
    messageInput.focus();
    return;
  }

  setBusy(true);
  try {
    if (editingId === null) {
      const saved = await createItem(name, message);
      notice.textContent = `저장 완료 · 새 글 번호 ${saved.id}`;
      form.reset();
    } else {
      const rows = await updateItem(editingId, message);
      notice.textContent = rows.length === 0
        ? `수정할 글을 찾지 못했습니다 · 글 번호 ${editingId}`
        : `수정 확인 · 글 번호 ${rows[0].id}`;
      endEdit();
    }
    await refreshList();
  } catch (error) {
    notice.textContent = `요청 실패 · ${error.message}`;
  } finally {
    setBusy(false);
  }
});

cancelButton.addEventListener('click', function () {
  endEdit();
  notice.textContent = '';
});

reloadButton.addEventListener('click', async function () {
  setBusy(true);
  try {
    await refreshList();
    notice.textContent = '';
  } catch (error) {
    notice.textContent = `목록 조회 실패 · ${error.message}`;
  } finally {
    setBusy(false);
  }
});

async function start() {
  setBusy(true);
  try {
    await loadConfig();
  } catch (error) {
    empty.textContent = '';
    notice.textContent = `방명록은 localhost에서 실행합니다 · ${error.message}`;
    return;
  }
  try {
    await refreshList();
  } catch (error) {
    empty.textContent = '';
    notice.textContent = `목록 조회 실패 · ${error.message}`;
  }
  setBusy(false);
}

start();
