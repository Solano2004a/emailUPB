import React, { useState, useMemo } from "react";
import { Icon, RotateCwIcon, Trash2, ChevronDown } from "lucide-react";
import { useRequests } from "../contexts/RequestContext";
import styles from "./StudentPanel.module.css";

function Received({ setReceived, onOpen }) {
  const { requests } = useRequests();
  const [selected, setSelected] = useState([]);
  const [filter, setFilter] = useState("Todas");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  // console.log(received);

  // const sectionRequests = useMemo(
  //   () => received.filter((r) => r.section === activeSection),
  //   [received, activeSection],
  // );
  // const visibleRequests = useMemo(() => {
  //   const list = received.filter(
  //     (r) => {
  //       switch (filter) {
  //         case "Todas":
  //           return true;
  //         case "Leídas":
  //           return r.read;
  //         case "No Leídas":
  //           return !r.read;
  //         default:
  //           return true;
  //       }
  //     },
  //     // (r) => filter === "Todas" || (filter === "Leídas" ? r.read : !r.read),
  //   );
  //   return list;
  // }, [received, filter]);
  const toggleOne = (id) => {
    setSelected((old) =>
      old.includes(id) ? old.filter((i) => i != id) : [...old, id],
    );
    // visibleRequests.map((r) => r.id === id);
  };

  const allSelected =
    requests.length > 0 &&
    visibleRequests.every((r) => selected.includes(r.id));

  // const toggleAll = () => {
  //   allSelected
  //     ? setSelected([])
  //     : setSelected((old) => [
  //         ...new Set([...old, visibleRequests.map((r) => r.id)]),
  //       ]);
  // };

  function deleteSelected() {
    if (!selected.length) return;
    selected.map((id) => deleteReceived(id));
    // deleteRequest(selected.includes());
    // setReceived((old) => old.filter((r) => !selected.includes(r.id)));
    setSelected([]);
  }
  const refresh = () => {
    // Implement the fetch incoming requests here
  };
  const toggleAll = () => {
    allSelected
      ? setSelected([])
      : visibleRequests.map((r) =>
          setSelected((old) => (old.includes(r.id) ? old : [...old, r.id])),
        );
  };
  // const allSelected =
  //   visibleRequests.length > 0 &&
  //   visibleRequests.every((r) => selected.includes(r.id));
  // const deleteSelected = () => {
  //   if (!selected.length) {
  //     setNotice("Selecciona al menos una solicitud para eliminar.");
  //     return;
  //   }
  //   setRequests((old) => old.filter((r) => !selected.includes(r.id)));
  //   setSelected([]);
  //   setNotice("Solicitud(es) eliminada(s).");
  // };
  // const refresh = () => {
  //   setRefreshKey((n) => n + 1);
  //   setNotice("Bandeja actualizada.");
  // };

  return (
    <>
      <h2 className={styles["h2-received"]}>Recibidos</h2>
      <div className={styles["emailupb-toolbar"]}>
        <div className={styles["emailupb-toolbar-left"]}>
          <input
            aria-label="Seleccionar todas las solicitudes"
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
          />
          <button
            className={styles["emailupb-icon-button"]}
            aria-label="Actualizar bandeja"
            title="Actualizar"
            onClick={refresh}
          >
            <RotateCwIcon name="refresh" size={16} />
          </button>
        </div>
        <div className={styles["emailupb-toolbar-right"]}>
          <label className={styles["emailupb-filter"]}>Filtrar por</label>
          <div className={styles["select-wrap"]}>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>Todas</option>
              <option>No leídas</option>
              <option>Leídas</option>
            </select>
            <ChevronDown size={15} />
          </div>
          <button
            className={`${styles["emailupb-icon-button"]} ${styles["emailupb-delete"]}`}
            aria-label="Eliminar seleccionadas"
            title="Eliminar seleccionadas"
            onClick={deleteSelected}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      <div className={styles["emailupb-table-wrap"]}>
        <table className={styles["emailupb-table"]}>
          <colgroup>
            <col className={styles["check-col"]} />
            <col className={styles["subject-col"]} />
            <col className={styles["description-col"]} />
            <col className={styles["date-col"]} />
          </colgroup>
          {/* <thead>
            <tr>
              <th aria-label="Selección" />
              <th>Asunto: Dar materia de baja</th>
              <th>Descripción</th>
              <th>{activeSection === "Recibidos" ? "17 ago" : "Fecha"}</th>
            </tr>
          </thead> */}
          <tbody>
            {visibleRequests.map((request) => (
              <tr
                key={request.id}
                className={request.read ? "" : styles["unread"]}
                onClick={() => onOpen(request.id)}
              >
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Seleccionar solicitud ${request.id}`}
                    checked={selected.includes(request.id)}
                    onChange={() => toggleOne(request.id)}
                    // this prevents to end up to the top of the tr of the event bubble
                    onClick={(e) => e.stopPropagation()}
                  />
                </td>

                <td className={styles["emailupb-subject"]}>
                  {request.subject}
                </td>
                <td className={styles["emailupb-description"]}>
                  {request.description}
                </td>
                <td className={styles["emailupb-date"]}>{request.date}</td>
              </tr>
            ))}
            {!visibleRequests.length && (
              <tr>
                <td colSpan="4" className={styles["emailupb-empty"]}>
                  No hay solicitudes para mostrar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Received;
