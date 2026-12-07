const express = require("express");
const { asyncHandler } = require("./handlers");
const modules = require("./controllers/modulesController");
const requests = require("./controllers/requestsController");
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Lets us use async/await in routes without try/catch everywhere

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
const app = express();
app.use(express.json());

//  { "nombre": "Ingeniería de Sistemas" }
app.post("/api/programs", asyncHandler(modules.createProgram));

app.get("/api/programs", asyncHandler(modules.getPrograms));

// { "nombre": "Bases de datos", "fecha_inicio": "2026-02-01",
//   "fecha_fin": "2026-06-30", "programa_id": 1 }
app.post("/api/modules", asyncHandler(modules.createModule));

// GET /modulos            -> all modules (with program name)
// GET /modulos?programa_id=1 -> only modules of that program
app.get("/api/modules", asyncHandler(modules.getModules));

// GET /modulos/:id/estudiantes -> students enrolled in a given module
app.get(
  "/api/modules/:id/students",
  asyncHandler(modules.getStudentsFromModule),
);

// POST /solicitudes  { "codigo": 22222, "modulo_id": 1 }
// estado defaults to 'pendiente'; fecha_inicio / fecha_fin are copied
// from the module.
app.post("/api/requests", asyncHandler(requests.createRequest));

// GET all solicitudes
// GET /solicitudes?estado=pendiente -> filter by estado (optional)
app.get("/api/requests", asyncHandler(requests.getRequests));

// GET solicitud by id
app.get("/api/requests/:id", asyncHandler(requests.getRequestById));
// ============================== DETALLE MODULO =============================

// POST /detalle-modulo  { "codigo": 22222, "modulo_id": 1 }
// Adds a user to a module.
app.post("/api/modules-details", asyncHandler(requests.createModuleDetails));

app.patch("/api/requests/:id", asyncHandler(requests.updateRequest));
app.delete("/api/requests/:id", asyncHandler(requests.deleteRequest));
// app.use(notFoundHandler);
// app.use(errorHandler);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
