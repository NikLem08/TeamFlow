// Подключаем path, чтобы найти .env рядом с этим файлом.
const path = require("path");

// Загружаем настройки базы из backend/.env.
require("dotenv").config({ path: path.join(__dirname, ".env") });

// Подключаем Node-драйвер MariaDB.
const mariadb = require("mariadb");

// Проверяем соединение напрямую, без пула Express-сервера.
async function checkDatabase() {
  let connection;

  try {
    // Берём адрес, пользователя и пароль из .env.
    connection = await mariadb.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    // Выполняем безопасный запрос, который ничего не меняет в базе.
    const result = await connection.query("SELECT 1 AS connected");
    console.log("Database connection works:", result[0]);
  } catch (error) {
    // Показываем причину подключения, но никогда не печатаем пароль.
    console.error("Database connection failed:", {
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      message: error.message,
    });
  } finally {
    // Закрываем соединение после проверки, даже если запрос завершился ошибкой.
    if (connection) await connection.end();
  }
}

// Запускаем проверку.
checkDatabase();
