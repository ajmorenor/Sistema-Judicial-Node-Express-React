// frontend/src/pages/LaboresList.js
import React, { useState, useEffect, useCallback } from 'react';
import LaborForm from './LaborForm.js'; // Importa el formulario de labor
import LaborDetailModal from './LaborDetailModal.js'; // Importa el modal de detalles de labor
import DeleteConfirmationModal from '../components/DeleteConfirmationModal.js'; // Importa el modal de confirmación
import LaborConfirmModal from './LaborConfirmModal.js'; // ¡NUEVA IMPORTACIÓN!

// Recibe el objeto procesado y una función para volver
const LaboresList = ({ procesado, onBack }) => {
  const [labores, setLabores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15; // Máximo de 15 filas por página para labores

  // Nuevo estado para controlar si se muestra el formulario de labor
  const [showLaborForm, setShowLaborForm] = useState(false);
  const [laborToEdit, setLaborToEdit] = useState(null); // Para edición futura

  // Nuevos estados para la lógica de conteo de labores
  const [currentLaboresCount, setCurrentLaboresCount] = useState(0);
  const [isMaxLaboresReached, setIsMaxLaboresReached] = useState(false);
  const [laboresCompletionMessage, setLaboresCompletionMessage] = useState('');

  // Estados para modales de detalle y eliminación de labor
  const [showLaborDetailModal, setShowLaborDetailModal] = useState(false);
  const [laborToView, setLaborToView] = useState(null);
  const [showLaborDeleteModal, setShowLaborDeleteModal] = useState(false);
  const [laborToDeleteId, setLaborToDeleteId] = useState(null);

  // ¡NUEVOS ESTADOS para el modal de Confirmación de Labor!
  const [showLaborConfirmModal, setShowLaborConfirmModal] = useState(false);
  const [laborToConfirm, setLaborToConfirm] = useState(null);


  // Función para cargar las labores y el conteo (memoizada con useCallback)
  const fetchLaboresAndCount = useCallback(async () => {
    try {
      setLoading(true);
      if (!procesado || !procesado.expediente) {
        setError("Error: No se ha proporcionado un expediente válido para cargar las labores.");
        setLoading(false);
        return;
      }

      // 1. Obtener la lista de labores
      const laboresResponse = await fetch(`http://localhost:5000/api/procesados/${procesado.expediente}/labores`);
      if (!laboresResponse.ok) {
        throw new Error(`HTTP error! status: ${laboresResponse.status}`);
      }
      const laboresData = await laboresResponse.json();
      setLabores(laboresData);

      // 2. Obtener el conteo de labores
      const countResponse = await fetch(`http://localhost:5000/api/procesados/${procesado.expediente}/labores/count`);
      if (!countResponse.ok) {
        throw new Error(`HTTP error! status: ${countResponse.status}`);
      }
      const countData = await countResponse.json();
      setCurrentLaboresCount(countData.count);

      // 3. Comparar y actualizar estado de finalización
      const totalLaboresRequeridas = procesado.total_labores || 0; // Obtener total_labores del procesado
      if (countData.count >= totalLaboresRequeridas && totalLaboresRequeridas > 0) {
        setIsMaxLaboresReached(true);
        setLaboresCompletionMessage(`¡Este procesado ha cumplido ${countData.count} de ${totalLaboresRequeridas} labores requeridas!`);
      } else if (totalLaboresRequeridas === 0) {
        setIsMaxLaboresReached(true); // Si no se requieren labores, se considera "cumplido"
        setLaboresCompletionMessage("Este procesado no tiene labores requeridas.");
      } else {
        setIsMaxLaboresReached(false);
        setLaboresCompletionMessage(`Labores completadas: ${countData.count} de ${totalLaboresRequeridas}`);
      }

    } catch (e) {
      console.error(`Error al obtener labores para el expediente ${procesado?.expediente}:`, e);
      setError("Error al cargar las labores. Por favor, inténtelo de nuevo más tarde.");
    } finally {
      setLoading(false);
    }
  }, [procesado]); // Dependencia: procesado completo

  // Este useEffect llama a fetchLaboresAndCount. La condición 'if (procesado)' se mueve aquí.
  useEffect(() => {
    if (procesado) { // Solo llama a fetchLaboresAndCount si procesado existe
      fetchLaboresAndCount();
    }
  }, [procesado, fetchLaboresAndCount]); // Ejecutar cuando procesado o fetchLaboresAndCount cambien


  // Lógica para la paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLabores = labores.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(labores.length / itemsPerPage);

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

  const handleVerLabor = async (id) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/labores/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setLaborToView(data);
      setShowLaborDetailModal(true);
    } catch (e) {
      console.error("Error al ver labor:", e);
      setError("Error al cargar los detalles de la labor.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditarLabor = async (id) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/labores/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setLaborToEdit(data); // Carga los datos de la labor a editar
      setShowLaborForm(true); // Muestra el formulario en modo edición
    } catch (e) {
      console.error("Error al obtener labor para editar:", e);
      setError("Error al cargar la labor para edición.");
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarLabor = (id) => {
    setLaborToDeleteId(id);
    setShowLaborDeleteModal(true); // Muestra el modal de confirmación
  };

  const handleConfirmDeleteLabor = async () => {
    setShowLaborDeleteModal(false); // Cierra el modal de confirmación
    if (!laborToDeleteId) return;

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/labores/${laborToDeleteId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log(`Labor con ID ${laborToDeleteId} eliminada con éxito.`);
      setLaborToDeleteId(null); // Limpiar ID de la labor a eliminar
      fetchLaboresAndCount(); // Recargar la lista de labores y el conteo
    } catch (e) {
      console.error("Error al eliminar labor:", e);
      setError("Error al eliminar la labor. Por favor, inténtelo de nuevo más tarde.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelDeleteLabor = () => {
    setShowLaborDeleteModal(false);
    setLaborToDeleteId(null);
  };

  // ¡NUEVA FUNCIÓN! Muestra el modal de confirmación de labor
  const handleConfirmarLabor = async (laborId) => {
    try {
      setLoading(true);
      // Obtener los detalles completos de la labor para el modal
      const response = await fetch(`http://localhost:5000/api/labores/${laborId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setLaborToConfirm(data); // Guarda la labor completa en el estado
      setShowLaborConfirmModal(true); // Muestra el modal
    } catch (e) {
      console.error("Error al preparar la confirmación de labor:", e);
      setError("Error al cargar los datos de la labor para confirmación.");
    } finally {
      setLoading(false);
    }
  };

  // ¡NUEVA FUNCIÓN! Maneja la confirmación (desde el modal)
  const handleLaborConfirmed = async (laborId, observacionesTexto) => {
    setShowLaborConfirmModal(false); // Cierra el modal
    setLaborToConfirm(null); // Limpia la labor
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/labores/${laborId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        // Enviar solo los campos que se actualizan para la confirmación
        // Aquí enviamos `confirmada: true` y las `observaciones` actualizadas
        body: JSON.stringify({
            // Para asegurar que los campos NOT NULL no se pierdan,
            // idealmente cargaríamos la labor completa y solo modificaríamos los campos relevantes.
            // Para simplificar, asumimos que el backend puede manejar una actualización parcial
            // o que obtenemos los datos completos de `laborToConfirm` y los pasamos.
            // La mejor práctica sería pasar la `laborToConfirm` completa y solo cambiar 'confirmada' y 'observaciones'.
            // Por ahora, pasamos un objeto parcial que el PUT debe saber cómo manejar.
            // Si el backend es estricto, deberíamos hacer un GET de la labor primero.
            // ALTERNATIVA: Pasa laborToConfirm en el body y sobrescribe confirmada/observaciones
            ...laborToConfirm, // Pasamos la labor completa que obtuvimos al abrir el modal
            confirmada: true, // Establece a true
            observaciones: observacionesTexto // Actualiza las observaciones
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`HTTP error! status: ${response.status} - ${errorData.error || 'Error desconocido'}`);
      }

      console.log(`Labor con ID ${laborId} confirmada con éxito.`);
      fetchLaboresAndCount(); // Recargar la lista para mostrar el estado actualizado
    } catch (e) {
      console.error("Error al confirmar labor:", e);
      setError(`Error al confirmar la labor: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelConfirmLabor = () => {
    setShowLaborConfirmModal(false);
    setLaborToConfirm(null);
  };


  // FUNCIÓN: Para manejar el clic en "Agregar Labor"
  const handleAgregarLabor = () => {
    setLaborToEdit(null); // Asegúrate de que no haya labor en edición
    setShowLaborForm(true); // Muestra el formulario de labor
  };

  // Función para manejar el guardado o cancelación del formulario de labor
  const handleLaborFormAction = () => {
    setShowLaborForm(false); // Oculta el formulario de labor
    setLaborToEdit(null); // Limpia la labor en edición
    fetchLaboresAndCount(); // Recarga la lista de labores Y el conteo para ver los cambios
  };

  // Mueve la comprobación condicional aquí, después de la declaración de todos los Hooks
  if (!procesado) {
    return (
      <div className="text-white text-xl bg-black bg-opacity-50 p-4 rounded-lg">
        No se ha seleccionado un procesado para ver las labores.
        <button onClick={onBack} className="ml-4 bg-gray-600 hover:bg-gray-700 text-white font-bold py-1 px-3 rounded-full transition duration-300">
          Volver
        </button>
      </div>
    );
  }

  if (loading && labores.length === 0 && !error) { // Solo muestra cargando si aún no hay datos y no hay error
    return (
      <div className="text-white text-xl">Cargando labores...</div>
    );
  }

  if (error) {
    return (
      <div className="text-red-400 text-xl bg-black bg-opacity-50 p-4 rounded-lg">
        {error}
      </div>
    );
  }

  // Renderizado condicional: si showLaborForm es true, muestra el formulario
  if (showLaborForm) {
    return (
      <LaborForm
        procesado={procesado} // Pasa el procesado actual al formulario de labor
        onSave={handleLaborFormAction}
        onCancel={handleLaborFormAction}
        laborToEdit={laborToEdit} // Pasará null al agregar nueva labor, o la labor para editar
      />
    );
  }

  // Si no se muestra el formulario, renderiza la tabla de labores
  return (
    <div className="w-full bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-lg shadow-xl p-6 text-white">
      {/* Botón para volver a la lista de procesados */}
      <button
        onClick={onBack}
        className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105 mb-4"
      >
        &#x2190; Volver a Procesados
      </button>

      {/* Información del Procesado */}
      <div className="mb-6 bg-white bg-opacity-10 p-4 rounded-lg">
        <h3 className="text-2xl font-semibold mb-2">Labores de Procesado:</h3>
        <p><strong>Expediente:</strong> {procesado.expediente}</p>
        <p><strong>Cédula:</strong> {procesado.cedula_identidad}</p>
        <p><strong>Nombre:</strong> {procesado.nombre_completo}</p>
        <p><strong>Total de labores requeridas:</strong> {procesado.total_labores || 'No especificado'}</p>
      </div>

      {/* Mensaje de completado de labores */}
      {laboresCompletionMessage && (
        <div className={`p-3 mb-4 rounded-lg text-center font-semibold ${isMaxLaboresReached ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'}`}>
          {laboresCompletionMessage}
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Listado de Labores</h2>
        <button
          className={`bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105 ${isMaxLaboresReached ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleAgregarLabor}
          disabled={isMaxLaboresReached}
        >
          Agregar Labor
        </button>
      </div>

      {labores.length === 0 && !loading ? ( // Solo muestra este mensaje si no hay labores y no está cargando
        <p className="text-center text-xl mt-8">No hay labores para mostrar para este procesado.</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg">
            <table className="min-w-full bg-white bg-opacity-10 rounded-lg">
              <thead>
                <tr className="bg-white bg-opacity-20">
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">#</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Fecha</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">DIRECCIÓN</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Confirmador</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">TELÉFONO</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {currentLabores.map((labor, index) => (
                  <tr key={labor.id_labor} className="border-t border-white border-opacity-10 hover:bg-white hover:bg-opacity-15">
                    <td className="py-3 px-4">{indexOfFirstItem + index + 1}</td>
                    <td className="py-3 px-4">{labor.fecha_labor}</td>
                    <td className="py-3 px-4">{labor.direccion}</td>
                    <td className="py-3 px-4">{labor.confirmador_nombre || 'N/A'}</td>
                    <td className="py-3 px-4">{labor.confirmador_telefono || 'N/A'}</td>
                    <td className="py-3 px-4 flex space-x-2">
                      <button
                        onClick={() => handleVerLabor(labor.id_labor)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Ver
                      </button>
                      <button
                        onClick={() => handleEditarLabor(labor.id_labor)}
                        className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleEliminarLabor(labor.id_labor)}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Eliminar
                      </button>
                      <button
                        onClick={() => handleConfirmarLabor(labor.id_labor)}
                        className={`${labor.confirmada ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-red-600 hover:bg-red-700'} text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200`}
                      >
                        {labor.confirmada ? 'Confirmada' : 'Confirmar'} {/* Texto dinámico */}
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

      {/* Modal de Detalles de Labor */}
      {showLaborDetailModal && laborToView && (
        <LaborDetailModal
          labor={laborToView}
          onClose={() => setShowLaborDetailModal(false)}
        />
      )}

      {/* Modal de Confirmación de Eliminación de Labor */}
      {showLaborDeleteModal && (
        <DeleteConfirmationModal
          message="¿Está seguro que desea eliminar esta labor? Esta acción no se puede deshacer."
          onConfirm={handleConfirmDeleteLabor}
          onCancel={handleCancelDeleteLabor}
        />
      )}

      {/* ¡NUEVO! Modal de Confirmación de Labor */}
      {showLaborConfirmModal && laborToConfirm && (
        <LaborConfirmModal
          labor={laborToConfirm}
          onConfirm={handleLaborConfirmed}
          onCancel={handleCancelConfirmLabor}
          title={laborToConfirm.confirmada ? 'Desconfirmar Labor' : 'Confirmar Labor'}
          message={laborToConfirm.confirmada ? '¿Está seguro de que desea DESCONFIRMAR esta labor?' : '¿Está seguro de que desea CONFIRMAR esta labor?'}
        />
      )}
    </div>
  );
};

export default LaboresList;
