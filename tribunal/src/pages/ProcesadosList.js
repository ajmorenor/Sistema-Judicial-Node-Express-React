// frontend/src/pages/ProcesadosList.js
import React, { useState, useEffect, useCallback } from 'react';
import ProcesadoDetailModal from '../pages/ProcesadoDetailModal.js'; // Importa el modal de detalles
import DeleteConfirmationModal from '../components/DeleteConfirmationModal.js'; // Importa el modal de confirmación
import ProcesadoForm from './ProcesadoForm.js'; // Asegúrate de importar ProcesadoForm
import LaboresList from './LaboresList.js'; // Asegúrate de importar LaboresList

// Se recibe la prop onAddProcesado, onViewLabores y la nueva prop onEditProcesado
const ProcesadosList = ({ onAddProcesado, onViewLabores, onEditProcesado }) => {
  const [procesados, setProcesados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15; // Máximo de 15 filas por página

  // Estados para modales y edición
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [procesadoToView, setProcesadoToView] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [procesadoToDeleteId, setProcesadoToDeleteId] = useState(null);

  // NUEVO ESTADO para el término de búsqueda
  const [searchTerm, setSearchTerm] = useState('');


  // Función para cargar los procesados (ahora memoizada con useCallback)
  const fetchProcesados = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/procesados');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setProcesados(data);
    } catch (e) {
      console.error("Error al obtener procesados:", e);
      setError("Error al cargar los datos. Por favor, inténtelo de nuevo más tarde.");
    } finally {
      setLoading(false);
    }
  }, []); // Dependencias vacías, solo se crea una vez

  useEffect(() => {
    fetchProcesados();
  }, [fetchProcesados]); // Ejecutar cuando fetchProcesados cambie (solo al inicio)


  // Lógica para la paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  // Lógica de filtrado:
  const filteredProcesados = procesados.filter(procesado =>
    procesado.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    procesado.expediente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    procesado.cedula_identidad.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentProcesados = filteredProcesados.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProcesados.length / itemsPerPage);


  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // --- Funciones para los botones de acción ---

  // handleVer, handleEditar, handleEliminar, handleLabor
  // Estas funciones ahora aceptan el 'id' para ir a la API
  const handleVer = async (id) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/procesados/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setProcesadoToView(data);
      setShowDetailModal(true);
    } catch (e) {
      console.error("Error al ver procesado:", e);
      setError("Error al cargar los detalles del procesado.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = async (id) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/procesados/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      onEditProcesado(data); // Pasa los datos al componente padre para que muestre el formulario de edición
    } catch (e) {
      console.error("Error al obtener procesado para editar:", e);
      setError("Error al cargar el procesado para edición.");
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = (id) => {
    setProcesadoToDeleteId(id);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    setShowDeleteModal(false); // Cerrar el modal de confirmación
    if (!procesadoToDeleteId) return;

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/procesados/${procesadoToDeleteId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log(`Procesado con ID ${procesadoToDeleteId} eliminado con éxito.`);
      setProcesadoToDeleteId(null); // Limpiar ID del procesado a eliminar
      await fetchProcesados(); // Recargar la lista de procesados
    } catch (e) {
      console.error("Error al eliminar procesado:", e);
      setError("Error al eliminar el procesado. Por favor, inténtelo de nuevo más tarde.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setProcesadoToDeleteId(null);
  };

  const handleLabor = (procesado) => {
    onViewLabores(procesado);
  };


  if (loading) {
    return (
      <div className="text-white text-xl">Cargando procesados...</div>
    );
  }

  if (error) {
    return (
      <div className="text-red-400 text-xl bg-black bg-opacity-50 p-4 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="w-full bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-lg shadow-xl p-6 text-white">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Listado de Procesados</h2>
        <button
          className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
          onClick={onAddProcesado}
        >
          Agregar Nuevo
        </button>
      </div>

      {/* NUEVO: Campo de búsqueda */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar por nombre, expediente o cédula..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black placeholder-gray-300"
        />
      </div>

      {filteredProcesados.length === 0 && searchTerm !== '' && !loading ? (
        <p className="text-center text-xl mt-8">No se encontraron procesados para "{searchTerm}".</p>
      ) : filteredProcesados.length === 0 && !loading ? (
        <p className="text-center text-xl mt-8">No hay procesados para mostrar. Agregue uno para empezar.</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg">
            <table className="min-w-full bg-white bg-opacity-10 rounded-lg">
              <thead>
                <tr className="bg-white bg-opacity-20">
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">#</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Expediente</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Cédula</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Nombre</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">LABORES</th> {/* Nueva columna */}
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {currentProcesados.map((procesado, index) => (
                  <tr key={procesado.id_procesado} className="border-t border-white border-opacity-10 hover:bg-white hover:bg-opacity-15">
                    <td className="py-3 px-4">{indexOfFirstItem + index + 1}</td>
                    <td className="py-3 px-4">{procesado.expediente}</td>
                    <td className="py-3 px-4">{procesado.cedula_identidad}</td>
                    <td className="py-3 px-4">{procesado.nombre_completo}</td>
                    <td className="py-3 px-4">{procesado.total_labores || '0'}</td> {/* Muestra total_labores */}
                    <td className="py-3 px-4 flex space-x-2">
                      <button
                        onClick={() => handleVer(procesado.id_procesado)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Ver
                      </button>
                      <button
                        onClick={() => handleEditar(procesado.id_procesado)}
                        className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminar(procesado.id_procesado)}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Eliminar
                      </button>
                      <button
                        onClick={() => handleLabor(procesado)}
                        className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Labores
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Controles de Paginación */}
          <div className="flex justify-between items-center mt-6 text-sm">
            <button
              onClick={goToPreviousPage}
              disabled={currentPage === 1}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
            >
              Anterior
            </button>
            <span>Página {currentPage} de {totalPages}</span>
            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages}
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
            >
              Siguiente
            </button>
          </div>
        </>
      )}

      {/* Modal de Detalles del Procesado */}
      {showDetailModal && procesadoToView && (
        <ProcesadoDetailModal
          procesado={procesadoToView}
          onClose={() => setShowDetailModal(false)}
        />
      )}

      {/* Modal de Confirmación de Eliminación */}
      {showDeleteModal && (
        <DeleteConfirmationModal
          message="¿Está seguro que desea eliminar este procesado? Esta acción no se puede deshacer."
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </div>
  );
};

export default ProcesadosList;
