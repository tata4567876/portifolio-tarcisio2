require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");
const mysql = require("mysql2/promise");

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true
  });

  try {
    const databaseName = process.env.DB_NAME || "portfolio_tarcisio";
    if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
      throw new Error("DB_NAME só pode conter letras, números e underline.");
    }

    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8")
      .replace(/portfolio_tarcisio/g, databaseName);
    const seed = fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8")
      .replace(/portfolio_tarcisio/g, databaseName);

    await connection.query(schema);
    await connection.query(seed);
    console.log("Banco criado e dados iniciais cadastrados.");
  } finally {
    await connection.end();
  }
}

setupDatabase().catch(function (error) {
  console.error("Não foi possível preparar o banco:", error.message || error);
  process.exitCode = 1;
});
