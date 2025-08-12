// frontend/src/pages/ExProcesadosList.js
import React, { useState, useEffect, useCallback } from 'react';
// Importa el modal de detalles y de confirmación si se van a usar aquí
// import ProcesadoDetailModal from '../pages/ProcesadoDetailModal.js';
// import DeleteConfirmationModal from '../components/DeleteConfirmationModal.js';

const ExProcesadosList = () => {
  const [procesados, setProcesados] = useState([]); // Mantendremos el nombre procesados para la data original
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15; // Máximo de 15 filas por página

  // Estado para el término de búsqueda
  const [searchTerm, setSearchTerm] = useState('');

  // Función para cargar los ex-procesados desde el nuevo endpoint
  const fetchExProcesados = useCallback(async () => {
    try {
      setLoading(true);
      // ¡Cambiamos la URL para llamar al nuevo endpoint de ex-procesados!
      const response = await fetch('http://localhost:5000/api/ex-procesados');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setProcesados(data); // Los datos ya vienen filtrados del backend
    } catch (e) {
      console.error("Error al obtener ex-procesados:", e);
      setError("Error al cargar los ex-procesados. Por favor, inténtelo de nuevo más tarde.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExProcesados();
  }, [fetchExProcesados]); // Ejecutar cuando fetchExProcesados cambie (solo al inicio)

  // Lógica de filtrado en el frontend (solo para el campo de búsqueda ahora)
  const filteredProcesados = procesados.filter(procesado =>
    procesado.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    procesado.expediente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    procesado.cedula_identidad.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Lógica para la paginación basada en los procesados filtrados
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentExProcesados = filteredProcesados.slice(indexOfFirstItem, indexOfLastItem);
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

  // --- Función para la acción "Imprimir" ---
  const handleImprimir = (procesado) => {
    console.log('Imprimir ex-procesado:', procesado);
    // Aquí iría la lógica para generar un PDF o imprimir los detalles del ex-procesado
    // Reemplaza alert() con un modal personalizado en una aplicación real.
    alert(`Preparando impresión para el ex-procesado: ${procesado.nombre_completo} (Expediente: ${procesado.expediente})`);
  };


  if (loading) {
    return (
      <div className="text-white text-xl">Cargando ex-procesados...</div>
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
        <h2 className="text-3xl font-bold">LISTADO DE EX-PROCESADOS</h2> {/* Título modificado */}
        {/* No hay botón "Agregar Nuevo" aquí */}
      </div>

      {/* Campo de búsqueda (se mantiene) */}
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
        <p className="text-center text-xl mt-8">No se encontraron ex-procesados para "{searchTerm}".</p>
      ) : filteredProcesados.length === 0 && !loading ? (
        <p className="text-center text-xl mt-8">No hay ex-procesados para mostrar.</p>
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
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">LABORES</th>
                  <th className="py-3 px-4 text-left font-semibold text-sm uppercase tracking-wider">Acciones</th> {/* Solo "Imprimir" */}
                </tr>
              </thead>
              <tbody>
                {currentExProcesados.map((procesado, index) => (
                  <tr key={procesado.id_procesado} className="border-t border-white border-opacity-10 hover:bg-white hover:bg-opacity-15">
                    <td className="py-3 px-4">{indexOfFirstItem + index + 1}</td>
                    <td className="py-3 px-4">{procesado.expediente}</td>
                    <td className="py-3 px-4">{procesado.cedula_identidad}</td>
                    <td className="py-3 px-4">{procesado.nombre_completo}</td>
                    <td className="py-3 px-4">{procesado.total_labores || '0'}</td>
                    <td className="py-3 px-4 flex space-x-2">
                      <button
                        onClick={() => handleImprimir(procesado)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1 px-3 rounded-full transition duration-200"
                      >
                        Imprimir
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
    </div>
  );
};

export default ExProcesadosList;
