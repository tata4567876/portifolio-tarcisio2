require("dotenv").config();

const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const express = require("express");
const multer = require("multer");
const mysql = require("mysql2/promise");

const app = express();
const port = Number(process.env.PORT || 3000);
const publicFolder = path.join(__dirname, "public");
const imagesFolder = path.join(publicFolder, "images");

const database = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "portfolio_tarcisio",
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4"
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(function (request, response, next) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  next();
});
app.use(express.static(publicFolder));

function asyncRoute(handler) {
  return function (request, response, next) {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function adminOnly(request, response, next) {
  const expectedKey = process.env.ADMIN_API_KEY || "";
  const receivedKey = request.get("x-admin-key") || "";
  const expected = Buffer.from(expectedKey);
  const received = Buffer.from(receivedKey);

  if (!expectedKey || expected.length !== received.length ||
      !crypto.timingSafeEqual(expected, received)) {
    return response.status(401).json({ error: "Chave administrativa inválida." });
  }

  next();
}

function parseJson(value, fallback) {
  if (Array.isArray(value) || (value && typeof value === "object")) {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

function validSlug(value) {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function checkFields(body, allowedFields, requiredFields) {
  const keys = Object.keys(body);
  const hasUnknownField = keys.some(function (key) {
    return !allowedFields.includes(key);
  });

  if (hasUnknownField) {
    return "A requisição contém campos não permitidos.";
  }

  for (const field of keys) {
    if (field === "sort_order") {
      if (!Number.isInteger(Number(body[field]))) {
        return "O campo sort_order precisa ser um número inteiro.";
      }
      continue;
    }

    if (field === "details") {
      if (!Array.isArray(body[field])) {
        return "O campo details precisa ser uma lista.";
      }
      continue;
    }

    if (body[field] !== null && typeof body[field] !== "string") {
      return "O campo " + field + " precisa ser um texto.";
    }

    if (typeof body[field] === "string" && !body[field].trim() &&
        field !== "my_part") {
      return "O campo " + field + " não pode ficar vazio.";
    }
  }

  for (const field of requiredFields) {
    if (typeof body[field] !== "string" || !body[field].trim()) {
      return "O campo " + field + " é obrigatório.";
    }
  }

  return null;
}

async function getPortfolio() {
  const [subjectRows] = await database.query(
    "SELECT * FROM subjects ORDER BY sort_order, id"
  );
  const [projectRows] = await database.query(
    "SELECT * FROM projects ORDER BY sort_order, id"
  );
  const [contactRows] = await database.query(
    "SELECT * FROM contacts ORDER BY sort_order, id"
  );
  const [imageRows] = await database.query(
    "SELECT * FROM images ORDER BY sort_order, id"
  );

  const subjects = subjectRows.map(function (subject) {
    return {
      ...subject,
      images: imageRows.filter(function (image) {
        return image.subject_id === subject.id;
      })
    };
  });

  const projects = projectRows.map(function (project) {
    return {
      ...project,
      details: parseJson(project.details, []),
      images: imageRows.filter(function (image) {
        return image.project_id === project.id;
      })
    };
  });

  return { subjects: subjects, projects: projects, contacts: contactRows };
}

app.get("/api/health", asyncRoute(async function (request, response) {
  await database.query("SELECT 1");
  response.json({ status: "ok", database: "connected" });
}));

app.get("/api/portfolio", asyncRoute(async function (request, response) {
  response.json(await getPortfolio());
}));

app.get("/api/subjects", asyncRoute(async function (request, response) {
  const portfolio = await getPortfolio();
  response.json(portfolio.subjects);
}));

app.post("/api/subjects", adminOnly, asyncRoute(async function (request, response) {
  const error = checkFields(
    request.body,
    ["slug", "area", "title", "description", "technologies", "sort_order"],
    ["slug", "area", "title", "description", "technologies"]
  );

  if (error || !validSlug(request.body.slug)) {
    return response.status(400).json({
      error: error || "O slug deve conter letras minúsculas, números e hífens."
    });
  }

  const result = await database.execute(
    "INSERT INTO subjects (slug, area, title, description, technologies, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
    [
      request.body.slug,
      request.body.area,
      request.body.title,
      request.body.description,
      request.body.technologies,
      Number(request.body.sort_order || 0)
    ]
  );

  response.status(201).json({ id: result[0].insertId, slug: request.body.slug });
}));

app.patch("/api/subjects/:slug", adminOnly, asyncRoute(async function (request, response) {
  const fields = ["area", "title", "description", "technologies", "sort_order"];
  const error = checkFields(request.body, fields, []);

  if (error || !fields.some(function (field) {
    return Object.prototype.hasOwnProperty.call(request.body, field);
  })) {
    return response.status(400).json({ error: error || "Envie pelo menos um campo." });
  }

  const updates = fields.filter(function (field) {
    return Object.prototype.hasOwnProperty.call(request.body, field);
  });
  const values = updates.map(function (field) {
    return field === "sort_order" ? Number(request.body[field]) : request.body[field];
  });
  values.push(request.params.slug);

  const [result] = await database.execute(
    "UPDATE subjects SET " + updates.map(function (field) {
      return "`" + field + "` = ?";
    }).join(", ") + " WHERE slug = ?",
    values
  );

  if (!result.affectedRows) {
    return response.status(404).json({ error: "Matéria não encontrada." });
  }

  response.json({ message: "Matéria atualizada." });
}));

app.delete("/api/subjects/:slug", adminOnly, asyncRoute(async function (request, response) {
  const [result] = await database.execute(
    "DELETE FROM subjects WHERE slug = ?",
    [request.params.slug]
  );

  if (!result.affectedRows) {
    return response.status(404).json({ error: "Matéria não encontrada." });
  }

  response.status(204).end();
}));

app.get("/api/projects", asyncRoute(async function (request, response) {
  const portfolio = await getPortfolio();
  response.json(portfolio.projects);
}));

app.post("/api/projects", adminOnly, asyncRoute(async function (request, response) {
  const fields = ["slug", "title", "subtitle", "description", "my_part", "technologies", "details", "sort_order"];
  const error = checkFields(
    request.body,
    fields,
    ["slug", "title", "subtitle", "description", "technologies"]
  );

  if (error || !validSlug(request.body.slug)) {
    return response.status(400).json({
      error: error || "O slug deve conter letras minúsculas, números e hífens."
    });
  }

  const details = request.body.details || [];
  const [result] = await database.execute(
    "INSERT INTO projects (slug, title, subtitle, description, my_part, technologies, details, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      request.body.slug,
      request.body.title,
      request.body.subtitle,
      request.body.description,
      request.body.my_part || null,
      request.body.technologies,
      JSON.stringify(details),
      Number(request.body.sort_order || 0)
    ]
  );

  response.status(201).json({ id: result.insertId, slug: request.body.slug });
}));

app.patch("/api/projects/:slug", adminOnly, asyncRoute(async function (request, response) {
  const fields = ["title", "subtitle", "description", "my_part", "technologies", "details", "sort_order"];
  const error = checkFields(request.body, fields, []);

  if (error || !fields.some(function (field) {
    return Object.prototype.hasOwnProperty.call(request.body, field);
  })) {
    return response.status(400).json({ error: error || "Envie pelo menos um campo." });
  }

  const updates = fields.filter(function (field) {
    return Object.prototype.hasOwnProperty.call(request.body, field);
  });
  const values = updates.map(function (field) {
    if (field === "details") {
      return JSON.stringify(request.body[field]);
    }

    return field === "sort_order" ? Number(request.body[field]) : request.body[field];
  });
  values.push(request.params.slug);

  const [result] = await database.execute(
    "UPDATE projects SET " + updates.map(function (field) {
      return "`" + field + "` = ?";
    }).join(", ") + " WHERE slug = ?",
    values
  );

  if (!result.affectedRows) {
    return response.status(404).json({ error: "Projeto não encontrado." });
  }

  response.json({ message: "Projeto atualizado." });
}));

app.delete("/api/projects/:slug", adminOnly, asyncRoute(async function (request, response) {
  const [result] = await database.execute(
    "DELETE FROM projects WHERE slug = ?",
    [request.params.slug]
  );

  if (!result.affectedRows) {
    return response.status(404).json({ error: "Projeto não encontrado." });
  }

  response.status(204).end();
}));

app.get("/api/contacts", asyncRoute(async function (request, response) {
  const portfolio = await getPortfolio();
  response.json(portfolio.contacts);
}));

app.post("/api/contacts", adminOnly, asyncRoute(async function (request, response) {
  const error = checkFields(request.body, ["type", "label", "value", "sort_order"], ["type", "label", "value"]);

  if (error || !validSlug(request.body.type)) {
    return response.status(400).json({
      error: error || "O tipo deve conter letras minúsculas, números e hífens."
    });
  }

  const [result] = await database.execute(
    "INSERT INTO contacts (type, label, value, sort_order) VALUES (?, ?, ?, ?)",
    [
      request.body.type,
      request.body.label,
      request.body.value,
      Number(request.body.sort_order || 0)
    ]
  );

  response.status(201).json({ id: result.insertId, type: request.body.type });
}));

app.patch("/api/contacts/:type", adminOnly, asyncRoute(async function (request, response) {
  const fields = ["label", "value", "sort_order"];
  const error = checkFields(request.body, fields, []);

  if (error || !fields.some(function (field) {
    return Object.prototype.hasOwnProperty.call(request.body, field);
  })) {
    return response.status(400).json({ error: error || "Envie pelo menos um campo." });
  }

  const updates = fields.filter(function (field) {
    return Object.prototype.hasOwnProperty.call(request.body, field);
  });
  const values = updates.map(function (field) {
    return field === "sort_order" ? Number(request.body[field]) : request.body[field];
  });
  values.push(request.params.type);

  const [result] = await database.execute(
    "UPDATE contacts SET " + updates.map(function (field) {
      return "`" + field + "` = ?";
    }).join(", ") + " WHERE type = ?",
    values
  );

  if (!result.affectedRows) {
    return response.status(404).json({ error: "Contato não encontrado." });
  }

  response.json({ message: "Contato atualizado." });
}));

app.delete("/api/contacts/:type", adminOnly, asyncRoute(async function (request, response) {
  const [result] = await database.execute(
    "DELETE FROM contacts WHERE type = ?",
    [request.params.type]
  );

  if (!result.affectedRows) {
    return response.status(404).json({ error: "Contato não encontrado." });
  }

  response.status(204).end();
}));

app.post("/api/images", adminOnly, upload.single("image"), asyncRoute(async function (request, response) {
  if (!request.file) {
    return response.status(400).json({ error: "Selecione uma imagem." });
  }

  const imageType = detectImageType(request.file.buffer);
  if (!imageType) {
    return response.status(400).json({ error: "Use uma imagem JPG, PNG ou WEBP válida." });
  }

  const ownerType = request.body.ownerType;
  const ownerSlug = request.body.ownerSlug;

  if (!["subject", "project"].includes(ownerType) || !validSlug(ownerSlug)) {
    return response.status(400).json({ error: "Matéria ou projeto inválido." });
  }

  let owner;
  let destination;

  if (ownerType === "subject") {
    const [rows] = await database.execute(
      "SELECT id, area FROM subjects WHERE slug = ?",
      [ownerSlug]
    );

    owner = rows[0];
    const folders = {
      "Front-end": "front-end",
      "Back-end": "back-end",
      "Dados": "dados",
      "Programação": "programacao",
      "Projetos": "projetos",
      "Complementar": "complementar"
    };

    if (owner) {
      destination = path.join("materias", folders[owner.area] || "outros");
    }
  } else {
    const [rows] = await database.execute(
      "SELECT id FROM projects WHERE slug = ?",
      [ownerSlug]
    );

    owner = rows[0];
    if (owner) {
      destination = path.join("projetos", ownerSlug);
    }
  }

  if (!owner) {
    return response.status(404).json({ error: "Matéria ou projeto não encontrado." });
  }

  const fileName = crypto.randomUUID() + imageType.extension;
  const relativePath = path.join("images", destination, fileName).replace(/\\/g, "/");
  const fullPath = path.join(publicFolder, relativePath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });

  const connection = await database.getConnection();
  let fileWritten = false;
  let transactionStarted = false;
  let imageId;

  try {
    await fs.writeFile(fullPath, request.file.buffer, { flag: "wx" });
    fileWritten = true;
    await connection.beginTransaction();
    transactionStarted = true;

    if (ownerType === "subject" && request.body.isCover === "true") {
      await connection.execute(
        "UPDATE images SET is_cover = FALSE WHERE subject_id = ?",
        [owner.id]
      );
    }

    const [result] = await connection.execute(
      "INSERT INTO images (subject_id, project_id, path, alt_text, is_cover, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      [
        ownerType === "subject" ? owner.id : null,
        ownerType === "project" ? owner.id : null,
        relativePath,
        request.body.altText || "Imagem do trabalho",
        ownerType === "subject" && request.body.isCover === "true",
        0
      ]
    );

    await connection.commit();
    transactionStarted = false;
    imageId = result.insertId;
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback().catch(function (rollbackError) {
        console.error("Não foi possível desfazer a transação da imagem:", rollbackError);
      });
    }

    if (fileWritten) {
      await fs.unlink(fullPath).catch(function (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          console.error("Não foi possível remover o arquivo de imagem temporário:", cleanupError);
        }
      });
    }

    throw error;
  } finally {
    connection.release();
  }

  response.status(201).json({
    id: imageId,
    path: relativePath,
    alt_text: request.body.altText || "Imagem do trabalho"
  });
}));

app.delete("/api/images/:id", adminOnly, asyncRoute(async function (request, response) {
  const imageId = Number(request.params.id);
  if (!Number.isInteger(imageId) || imageId < 1) {
    return response.status(400).json({ error: "ID de imagem inválido." });
  }

  const [rows] = await database.execute(
    "SELECT path FROM images WHERE id = ?",
    [imageId]
  );

  if (!rows.length) {
    return response.status(404).json({ error: "Imagem não encontrada." });
  }

  await database.execute("DELETE FROM images WHERE id = ?", [imageId]);

  const fullPath = path.resolve(publicFolder, rows[0].path);
  if (fullPath.startsWith(imagesFolder + path.sep)) {
    await fs.unlink(fullPath).catch(function (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    });
  }

  response.status(204).end();
}));

app.use("/api", function (request, response) {
  response.status(404).json({ error: "Rota da API não encontrada." });
});

app.use(function (error, request, response, next) {
  console.error(error);

  if (error instanceof multer.MulterError) {
    return response.status(400).json({ error: "A imagem precisa ter no máximo 5 MB." });
  }

  response.status(500).json({ error: "Ocorreu um erro no servidor." });
});

function detectImageType(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: ".jpg" };
  }

  if (buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { extension: ".png" };
  }

  if (buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP") {
    return { extension: ".webp" };
  }

  return null;
}

async function startServer() {
  if (!process.env.ADMIN_API_KEY || process.env.ADMIN_API_KEY.length < 24) {
    throw new Error("Defina ADMIN_API_KEY no arquivo .env com pelo menos 24 caracteres.");
  }

  await database.query("SELECT 1");
  app.listen(port, function () {
    console.log("Portfólio disponível em http://localhost:" + port);
  });
}

startServer().catch(function (error) {
  console.error("Não foi possível iniciar o servidor:", error.message || error);
  process.exitCode = 1;
});
