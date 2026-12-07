const { HttpError } = require("../handlers");
const { pool } = require("../db");
const isNonEmptyString = (v, max) =>
  typeof v === "string" && v.trim().length > 0 && v.trim().length <= max;

const isPositiveInt = (v) => Number.isInteger(Number(v)) && Number(v) > 0;

const isDate = (v) =>
  typeof v === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v));

//POST /api/programs
async function createProgram(req, res) {
  const { nombre } = req.body;
  if (!isNonEmptyString(nombre, 100)) {
    throw new HttpError(400, "'nombre' is required (max 100 characters)");
  }

  const [result] = await pool.execute(
    "INSERT INTO programas (nombre) VALUES (?)",
    [nombre.trim()],
  );

  res.status(201).json({ id: result.insertId, nombre: nombre.trim() });
}

async function getPrograms(req, res) {
  const [rows] = await pool.execute(
    "SELECT id, nombre FROM programas ORDER BY id",
  );
  res.json(rows);
}

//POST /api/modules
async function createModule(req, res) {
  const { nombre, fecha_inicio, fecha_fin, programa_id } = req.body;

  if (!isNonEmptyString(nombre, 100)) {
    throw new HttpError(400, "'nombre' is required (max 100 characters)");
  }
  if (!isDate(fecha_inicio) || !isDate(fecha_fin)) {
    throw new HttpError(
      400,
      "'fecha_inicio' and 'fecha_fin' are required in YYYY-MM-DD format",
    );
  }
  if (fecha_fin < fecha_inicio) {
    throw new HttpError(400, "'fecha_fin' cannot be before 'fecha_inicio'");
  }
  if (!isPositiveInt(programa_id)) {
    throw new HttpError(400, "'programa_id' must be a positive integer");
  }

  const [programa] = await pool.execute(
    "SELECT id FROM programas WHERE id = ?",
    [programa_id],
  );
  if (programa.length === 0) {
    throw new HttpError(404, `Programa ${programa_id} not found`);
  }

  const [result] = await pool.execute(
    `INSERT INTO modulos (nombre, fecha_inicio, fecha_fin, id_programa)
       VALUES (?, ?, ?, ?)`,
    [nombre.trim(), fecha_inicio, fecha_fin, programa_id],
  );

  res.status(201).json({
    id: result.insertId,
    nombre: nombre.trim(),
    fecha_inicio,
    fecha_fin,
    id_programa: Number(programa_id),
  });
}

//GET /api/modules
async function getModules(req, res) {
  const { programa_id } = req.query;
  let sql = `
      SELECT m.id, m.nombre, m.fecha_inicio, m.fecha_fin,
             m.id_programa, p.nombre AS programa
      FROM modulos m
      JOIN programas p ON p.id = m.id_programa`;
  const params = [];

  if (programa_id !== undefined) {
    if (!isPositiveInt(programa_id)) {
      throw new HttpError(400, "'programa_id' must be a positive integer");
    }
    sql += " WHERE m.id_programa = ?";
    params.push(programa_id);
  }

  sql += " ORDER BY m.id";
  const [rows] = await pool.execute(sql, params);
  res.json(rows);
}

//GET /api/modules/:id/students
async function getStudentsFromModule(req, res) {
  const { id } = req.params;
  if (!isPositiveInt(id)) {
    throw new HttpError(400, "'id' must be a positive integer");
  }

  const [modulo] = await pool.execute(
    "SELECT id, nombre FROM modulos WHERE id = ?",
    [id],
  );
  if (modulo.length === 0) {
    throw new HttpError(404, `Modulo ${id} not found`);
  }

  const [estudiantes] = await pool.execute(
    `SELECT u.codigo, u.nombre, u.rol
       FROM detalle_modulo d
       JOIN usuarios u ON u.codigo = d.codigo_usuario
       WHERE d.id_modulo = ? AND u.rol = 'estudiante'
       ORDER BY u.nombre`,
    [id],
  );

  res.json({
    id_modulo: modulo[0].id,
    modulo: modulo[0].nombre,
    total: estudiantes.length,
    estudiantes,
  });
}

module.exports = {
  createProgram,
  getPrograms,
  createModule,
  getModules,
  getStudentsFromModule,
};
