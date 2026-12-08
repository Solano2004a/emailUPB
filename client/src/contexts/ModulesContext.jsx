import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const BASE_URL = "http://localhost:3000/api";
const ModulesContext = createContext();
function ModulesProvider({ children }) {
  const [programs, setPrograms] = useState([]);
  const [modules, setModules] = useState([]);
  const [moduleStudents, setModuleStudents] = useState(null);

  useEffect(function () {
    async function fetchModulesandPrograms() {
      try {
        const resMod = await fetch(`${BASE_URL}/modules`);
        const dataMod = await resMod.json();
        setModules(dataMod);

        const resProg = await fetch(`${BASE_URL}/programs`);
        const dataProg = await resProg.json();
        setModules(dataProg);
      } catch {
        alert("Hubo un error al intentar obtener programas y modulos");
      }
    }

    fetchModulesandPrograms();
  }, []);

  async function createModule(module) {
    try {
      const res = await fetch(`${BASE_URL}/modules`, {
        method: "POST",
        body: JSON.stringify(module),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      setModules((old) => [data, ...old]);
      // console.log(requests);
    } catch {
      alert("Hubo un error al intentar crear el modulo");
    }
  }

  async function createProgram(program) {
    try {
      const res = await fetch(`${BASE_URL}/programs`, {
        method: "POST",
        body: JSON.stringify(program),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      setPrograms((old) => [data, ...old]);
      // console.log(requests);
    } catch {
      alert("Hubo un error al intentar crear el modulo");
    }
  }

  const addStudentToModule = useCallback(async function addStudentToModule(
    moduleDetails,
  ) {
    try {
      const res = await fetch(`${BASE_URL}/modules-details`, {
        method: "POST",
        body: JSON.stringify(moduleDetails),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      // console.log(data);
      // return data;
      setModuleStudents((old) => [data, ...old]);
    } catch {
      alert("Error al intentar agregar estudiante al modulo");
    }
  }, []);

  const getModulesAndProgramsByStudent = useCallback(
    async function getModulesAndProgramsByStudent(student_code) {
      try {
        const res = await fetch(`${BASE_URL}/modules-details/${student_code}`);
        const data = await res.json();
        // console.log(data);
        return data;
        // setModuleStudents((old) => [data, ...old]);
      } catch {
        alert("Error al intentar obtener modulos y programas");
      }
    },
    [],
  );

  const getStudentsFromModule = useCallback(
    async function getStudentsFromModule(module_id) {
      const res = await fetch(`/modules/${module_id}/students`);
      const data = res.json();
      return data;
    },
    [],
  );
  // async function deleteRequest(id) {
  //   try {
  //     await fetch(`${BASE_URL}/requests/${id}`, { method: "DELETE" });
  //     setRequests((req) => req.filter((r) => r.id !== id));
  //   } catch {
  //     alert("Hubo un error al intentar eliminar la solicitud");
  //   }
  // }

  return (
    <ModulesContext.Provider
      value={{
        programs,
        modules,
        moduleStudents,
        createModule,
        createProgram,
        addStudentToModule,
        getStudentsFromModule,
        getModulesAndProgramsByStudent,
      }}
    >
      {children}
    </ModulesContext.Provider>
  );
}

function useModules() {
  const context = useContext(ModulesContext);
  if (!context)
    throw new Error(
      "requests context was attempt to be used ouside RequestProvider",
    );
  return context;
}

export { ModulesProvider, useModules };
