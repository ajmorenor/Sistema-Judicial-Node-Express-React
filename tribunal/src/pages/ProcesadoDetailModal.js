// frontend/src/pages/ProcesadoDetailModal.js
import React from 'react';

const ProcesadoDetailModal = ({ procesado, onClose }) => {
  if (!procesado) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white bg-opacity-90 p-8 rounded-lg shadow-2xl w-full max-w-md text-black relative">
        <h2 className="text-2xl font-bold mb-4 text-center">Detalles del Procesado</h2>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-3xl font-bold leading-none"
        >
          &times;
        </button>
        <div className="grid grid-cols-1 gap-3 text-lg">
          <p><strong>Expediente:</strong> {procesado.expediente}</p>
          <p><strong>Nombre Completo:</strong> {procesado.nombre_completo}</p>
          <p><strong>Cédula de Identidad:</strong> {procesado.cedula_identidad}</p>
          <p><strong>Tribunal:</strong> {procesado.tribunal}</p>
          <p><strong>Proceso Alternativo:</strong> {procesado.proceso_alternativo}</p>
          <p><strong>Artículo Legal:</strong> {procesado.articulo_legal}</p>
          <p><strong>Fecha Constancia:</strong> {procesado.fecha_constancia}</p>
          <p><strong>Dirección:</strong> {procesado.direccion || 'N/A'}</p>
          <p><strong>Total Labores:</strong> {procesado.total_labores || 'N/A'}</p>
        </div>
        <div className="mt-6 text-right">
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProcesadoDetailModal;
