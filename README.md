# Лабораторная работа 4 — SQL Injection

Готовый проект на Node.js + Express + SQLite.

## Что внутри
- **Уязвимая версия** поиска пользователей с SQL-инъекцией
- **Защищённая версия** с параметризованными запросами
- Валидация входных данных
- Логирование всех запросов

## Установка
```bash
npm install
npm start
```

Сервер: `http://localhost:3000`

## Маршруты
- `GET /` — главная страница
- `GET /vulnerable?username=...` — уязвимый поиск
- `GET /secure?username=...` — защищённый поиск
- `GET /logs` — просмотр логов

## Примеры
Нормальный запрос:
`http://localhost:3000/vulnerable?username=admin`

SQL-инъекция:
`http://localhost:3000/vulnerable?username=' OR 1=1 --`

UNION-атака:
`http://localhost:3000/vulnerable?username=' UNION SELECT id, username, password, is_admin FROM users --`

В защищённой версии такие атаки не работают.
