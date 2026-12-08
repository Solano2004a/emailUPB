import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const BASE_URL = "http://localhost:3000/api";
const RequestsContext = createContext();
function RequestProvider({ children }) {
  const [requests, setRequests] = useState([]);
  //this one is for getting a request to show in request details
  // const [currentRequest, setCurrentRequest] = useState({});

  useEffect(function () {
    async function fetchRequests() {
      try {
        const res = await fetch(`${BASE_URL}/requests`);
        const data = await res.json();
        // console.log(studentsData);
        setRequests(data.reverse());
        // console.log(data);
      } catch {
        alert("Hubo un error al intentar obtener las solicitudes");
      }
    }

    // async function fetchRequestsReceived() {}

    fetchRequests();
  }, []);

  async function createRequest(request) {
    try {
      const res = await fetch(`${BASE_URL}/requests`, {
        method: "POST",
        body: JSON.stringify(request),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      setRequests((old) => [data, ...old]);
      console.log(requests);
    } catch {
      alert("Hubo un error al intentar crear la solicitud");
    }
  }

  const getRequestById = useCallback(async function getRequestById(id) {
    try {
      const res = await fetch(`${BASE_URL}/requests/${id}`);
      const data = await res.json();
      // console.log(data);
      return data;
    } catch {
      alert("sHubo un error al intentar obtener los detalles de la solicitud");
    }
  }, []);

  async function deleteRequest(id) {
    try {
      await fetch(`${BASE_URL}/requests/${id}`, { method: "DELETE" });
      setRequests((req) => req.filter((r) => r.id !== id));
    } catch {
      alert("Hubo un error al intentar eliminar la solicitud");
    }
  }

  return (
    <RequestsContext.Provider
      value={{
        requests,
        deleteRequest,
        createRequest,
        getRequestById,
      }}
    >
      {children}
    </RequestsContext.Provider>
  );
}

function useRequests() {
  const context = useContext(RequestsContext);
  if (!context)
    throw new Error(
      "requests context was attempt to be used ouside RequestProvider",
    );
  return context;
}

export { RequestProvider, useRequests };
