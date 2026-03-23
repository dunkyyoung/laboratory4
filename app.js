const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
app.set('view engine', 'ejs');

// Логирование
const LOG_FILE = path.join(__dirname, 'logs', 'requests.log');
function logRequest(type, username, note) {
  const line = `[${new Date().toISOString()}] type=${type} username="${username}" note="${note}"\n`;
  fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  fs.appendFileSync(LOG_FILE, line, 'utf-8');
}

// Подключение к БД в памяти
const db = new sqlite3.Database(':memory:');

// Инициализация тестовой БД
db.serialize(() => {
  db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, is_admin INTEGER)");
  db.run("INSERT INTO users (username, password, is_admin) VALUES ('admin', 'secret123', 1)");
  db.run("INSERT INTO users (username, password, is_admin) VALUES ('user1', 'qwerty', 0)");
  db.run("INSERT INTO users (username, password, is_admin) VALUES ('moderator', 'modpass', 0)");
});

app.get('/', (_req, res) => {
  res.render('home');
});

// =========================
// УЯЗВИМАЯ ВЕРСИЯ
// =========================
app.get('/vulnerable', (req, res) => {
  const username = req.query.username || '';
  const sql = `SELECT * FROM users WHERE username = '${username}'`;

  logRequest('vulnerable', username, 'raw sql used');

  db.all(sql, (err, rows) => {
    if (err) return res.status(500).send('Ошибка БД: ' + err.message);
    res.render('result', {
      title: 'Уязвимая версия',
      sql,
      rows,
      username
    });
  });
});

// =========================
// ЗАЩИЩЁННАЯ ВЕРСИЯ
// =========================
app.get('/secure', (req, res) => {
  const username = req.query.username || '';

  logRequest('secure', username, 'validation + parameterized query');

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return res.status(400).render('error', {
      title: 'Защищённая версия',
      message: 'Недопустимые символы в имени пользователя'
    });
  }

  const sql = "SELECT * FROM users WHERE username = ?";
  db.all(sql, [username], (err, rows) => {
    if (err) return res.status(500).send('Ошибка БД: ' + err.message);
    res.render('result', {
      title: 'Защищённая версия',
      sql: "SELECT * FROM users WHERE username = ?",
      rows,
      username
    });
  });
});

app.get('/logs', (_req, res) => {
  try {
    const logs = fs.readFileSync(LOG_FILE, 'utf-8');
    res.type('text/plain').send(logs || 'Логи пусты');
  } catch (_e) {
    res.type('text/plain').send('Логи пусты');
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
