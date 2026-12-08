const { request } = require("express");
const { withTransaction, pool } = require("../db");
const { HttpError } = require("../handlers");

const isPositiveInt = (v) => Number.isInteger(Number(v)) && Number(v) > 0;

const SOLICITUD_SELECT = `
  SELECT s.id, s.titulo, s.descripcion, s.fecha_inicio, s.fecha_fin,
         s.fecha_creacion, s.respuesta, s.fecha_respuesta, s.estado,
         s.codigo_usuario, u.nombre AS usuario,
         s.id_modulo, m.nombre AS modulo
  FROM solicitudes s
  JOIN usuarios u ON u.codigo = s.codigo_usuario
  JOIN modulos m  ON m.id = s.id_modulo`;

//POST api/requests
async function createRequest(req, res) {
  const {
    titulo,
    descripcion,
    fecha_inicio,
    fecha_fin,
    codigo_usuario,
    id_modulo,
  } = req.body;

  if (!isPositiveInt(codigo_usuario)) {
    throw new HttpError(400, "'codigo' must be a positive integer");
  }
  if (!isPositiveInt(id_modulo)) {
    throw new HttpError(400, "'id_modulo' must be a positive integer");
  }

  const [usuario] = await pool.execute(
    "SELECT codigo FROM usuarios WHERE codigo = ?",
    [codigo_usuario],
  );
  if (usuario.length === 0) {
    throw new HttpError(404, `Usuario ${codigo_usuario} not found`);
  }

  const [modulo] = await pool.execute(
    "SELECT id, fecha_inicio, fecha_fin FROM modulos WHERE id = ?",
    [id_modulo],
  );
  if (modulo.length === 0) {
    throw new HttpError(404, `Modulo ${id_modulo} not found`);
  }

  if (
    fecha_inicio < modulo[0].fecha_inicio ||
    fecha_inicio > modulo[0].fecha_fin ||
    fecha_fin < modulo[0].fecha_inicio ||
    fecha_fin > modulo[0].fecha_fin
  ) {
    throw new HttpError(
      401,
      "period of request must be within period of module",
    );
  }
  const [result] = await pool.execute(
    `INSERT INTO solicitudes (titulo, descripcion, fecha_inicio, fecha_fin, codigo_usuario, id_modulo)
       VALUES (?, ?, ?, ?, ?, ?)`,
    [titulo, descripcion, fecha_inicio, fecha_fin, codigo_usuario, id_modulo],
  );

  const [rows] = await pool.execute(`${SOLICITUD_SELECT} WHERE s.id = ?`, [
    result.insertId,
  ]);
  res.status(201).json(rows[0]);
}

//GET api/requests
async function getRequests(req, res) {
  let sql = SOLICITUD_SELECT;

  sql += " ORDER BY s.fecha_creacion DESC, s.id DESC";
  const [rows] = await pool.execute(sql);
  res.status(200).json(rows);
}

//GET api/requests/:id
async function getRequestById(req, res) {
  const { id } = req.params;
  if (!isPositiveInt(id)) {
    throw new HttpError(400, "'id' must be a positive integer");
  }

  const [rows] = await pool.execute(`${SOLICITUD_SELECT} WHERE s.id = ?`, [id]);
  if (rows.length === 0) {
    throw new HttpError(404, `Solicitud ${id} not found`);
  }

  res.json(rows[0]);
}

//POST /api/modules-details
async function createModuleDetails(req, res) {
  const { codigo_usuario, modulo_id } = req.body;

  if (!isPositiveInt(codigo_usuario)) {
    throw new HttpError(400, "'codigo_usuario' must be a positive integer");
  }
  if (!isPositiveInt(modulo_id)) {
    throw new HttpError(400, "'modulo_id' must be a positive integer");
  }

  const [usuario] = await pool.execute(
    "SELECT codigo, nombre FROM usuarios WHERE codigo = ?",
    [codigo_usuario],
  );
  if (usuario.length === 0) {
    throw new HttpError(404, `Usuario ${codigo_usuario} not found`);
  }

  const [modulo] = await pool.execute(
    "SELECT id, nombre FROM modulos WHERE id = ?",
    [modulo_id],
  );
  if (modulo.length === 0) {
    throw new HttpError(404, `Modulo ${modulo_id} not found`);
  }

  // The UNIQUE (codigo_usuario, id_modulo) constraint rejects duplicates;
  // the error handler below turns that into a 409.
  const [result] = await pool.execute(
    "INSERT INTO detalle_modulo (codigo_usuario, id_modulo) VALUES (?, ?)",
    [codigo_usuario, modulo_id],
  );

  res.status(201).json({
    id: result.insertId,
    codigo_usuario: usuario[0].codigo,
    usuario: usuario[0].nombre,
    id_modulo: modulo[0].id,
    modulo: modulo[0].nombre,
  });
}

//GET api/modules-details
async function getModulesDetails(req, res) {
  const sql = `SELECT * FROM detalle_modulo`;
  const [result] = await pool.execute(sql);
  res.status(200).json(result);
}

// GET api/modules-details
async function getModulesDetailsByStudentCode(req, res) {
  const studentCode = String(req.params["sc"] ?? "");
  // const { studentCode } = req.body;
  if (!studentCode) {
    throw new HttpError(402, "Please provide student code as param");
  }
  const sql = `SELECT m.id_programa, m.id AS id_modulo, m.nombre AS nombre_modulo, p.nombre AS nombre_programa 
    FROM detalle_modulo dm
    INNER JOIN modulos m ON dm.id_modulo = m.id
    INNER JOIN programas p ON p.id = m.id_programa
    WHERE dm.codigo_usuario = ?
    `;
  const [result] = await pool.execute(sql, [studentCode]);
  res.status(200).json(result);
}

// PATCH api/requests/:id
async function updateRequest(req, res) {
  const { id } = req.params;
  const { respuesta, estado } = req.body;

  if (!isPositiveInt(id)) {
    throw new HttpError(400, "'id' must be a positive integer");
  }
  if (!respuesta || !estado) {
    throw new HttpError(402, "Please provide 'respuesta' and 'estado' fields");
  }

  if (estado !== "aprobada" && estado !== "rechazada") {
    throw new HttpError(
      403,
      "'estado' must contain only 'aprobada' or 'rechazada' values in string format",
    );
  }
  const date = new Date();
  const sql = `UPDATE solicitudes SET respuesta=?, estado=?, fecha_respuesta=? WHERE id=?`;
  const [result] = await pool.execute(sql, [respuesta, estado, date, id]);
  if (result.affectedRows == 0) {
    throw new HttpError(404, "request not found");
  }
  const [rows] = await pool.execute(`${SOLICITUD_SELECT} WHERE s.id = ?`, [id]);
  res.status(200).json({
    rows,
  });
}

//DELETE /api/requests/:id
async function deleteRequest(req, res) {
  const { id } = req.params;

  if (!isPositiveInt(id)) {
    throw new HttpError(400, "'id' must be a positive integer");
  }

  const sql = `DELETE FROM solicitudes WHERE id = ?`;

  const [result] = await pool.execute(sql, [id]);

  if (result.affectedRows === 0) {
    throw new HttpError(404, `Request ${id} not found`);
  }

  res.status(200).json({
    message: `Request ${id} deleted successfully`,
  });
}
module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  createModuleDetails,
  getModulesDetails,
  getModulesDetailsByStudentCode,
  updateRequest,
  deleteRequest,
};
