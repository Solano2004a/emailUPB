import React, { useState, useEffect } from "react";
import { Upload } from "lucide-react";
import { useRequests } from "../contexts/RequestContext";
// import "../styles.css";
import styles from "./StudentPanel.module.css";
import { useModules } from "../contexts/ModulesContext";
function RequestModal({ open, onClose, studentCode }) {
  const [type, setType] = useState("otro");
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const [requestStart, setRequestStart] = useState(date);
  const [requestEnd, setRequestEnd] = useState(date);
  const [program, setProgram] = useState("");
  const [module, setModule] = useState("");
  const [description, setDescription] = useState("");
  const [modulesAndPrograms, setModulesAndPrograms] = useState([]);

  const { createRequest } = useRequests();
  const { getModulesAndProgramsByStudent } = useModules();

  useEffect(() => {
    async function fetchStudentModules() {
      const data = await getModulesAndProgramsByStudent(studentCode);

      setModulesAndPrograms(data ?? []);
    }

    fetchStudentModules();
  }, [studentCode, getModulesAndProgramsByStudent]);

  const programs = [
    ...new Map(
      modulesAndPrograms.map((item) => [
        item.id_programa,
        {
          id: item.id_programa,
          nombre: item.nombre_programa,
        },
      ]),
    ).values(),
  ];
  const filteredModules = modulesAndPrograms.filter(
    (item) => String(item.id_programa) === String(program),
  );
  function handleSubmit(e) {
    e.preventDefault();
    const newRequest = {
      id: 1,
      titulo: type,
      descripcion: description,
      fecha_inicio: requestStart,
      fecha_fin: requestEnd,
      codigo_usuario: studentCode,
      id_modulo: module,
    };
    // console.log(newRequest);
    createRequest(newRequest);
    onClose();
  }
  if (!open) return null;

  // console.log(module);
  console.log(requestStart);
  // console.log(`program: ${program} *********** description: ${description}`);
  return (
    <div className={styles["modal-backdrop"]}>
      <form className={styles["modal"]} onSubmit={handleSubmit}>
        <div className={styles["modal-titlebar"]}>
          <h2>Formulario de Solicitud del Estudiante</h2>
        </div>
        <div className={styles["modal-content"]}>
          <div className={styles["form-left"]}>
            <label>
              Correo
              <input value="diegosolano@upb.edu" readOnly />
            </label>
            <label>
              Programa académico
              <select
                value={program}
                onChange={(e) => {
                  setProgram(e.target.value);
                  setModule("");
                }}
              >
                <option>Seleccione un programa</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Materia
              <select
                value={module}
                onChange={(e) => setModule(e.target.value)}
                disabled={!program}
              >
                <option>Seleccione una materia</option>
                {filteredModules.map((item) => (
                  <option key={item.id_modulo} value={item.id_modulo}>
                    {item.nombre_modulo}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tipo de solicitud
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="otro">otro</option>
                <option value="licencia">licencia</option>
                <option value="baja">dar de baja la materia</option>
              </select>
            </label>
            {type === "licencia" && (
              <label>
                Documentación de respaldo
                <div className={styles["upload-box"]}>
                  <Upload size={24} />
                  <input type="file" accept=".jpg,.jpeg,.pdf" />
                </div>
              </label>
            )}
          </div>
          <div className={styles["form-right"]}>
            {/* {type !== "baja" && (
              <label>
                Asunto
                <input
                  placeholder={
                    type === "licencia"
                      ? "especifique el motivo de la licencia"
                      : "especifique el motivo de su solicitud"
                  }
                  onChange={(e) => setSubject(e.target.value)}
                />
              </label>
            )} */}
            <label>
              Asunto
              <textarea
                placeholder="escribe algún comentario complementario"
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            {type === "licencia" && (
              <label>
                Periodo de la licencia
                <div className={styles["date-row"]}>
                  <div>
                    <span>Fecha de inicio</span>
                    <input
                      type="date"
                      value={requestStart}
                      min={date}
                      // disabled={!!existingCourse}
                      onChange={(e) => setRequestStart(e.target.value)}
                    />
                  </div>
                  <div>
                    <span>Fecha de finalización</span>
                    <input
                      type="date"
                      value={requestEnd}
                      min={date}
                      // disabled={!!existingCourse}
                      onChange={(e) => setRequestEnd(e.target.value)}
                    />
                  </div>
                </div>
              </label>
            )}
          </div>
        </div>
        <div className={styles["modal-actions"]}>
          <button type="button" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit">Enviar Solicitud</button>
        </div>
      </form>
    </div>
  );
}

export { RequestModal };
