// frontend/src/pages/LaborDetailModal.js
import React from 'react';

const LaborDetailModal = ({ labor, onClose }) => {
  if (!labor) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white bg-opacity-90 p-8 rounded-lg shadow-2xl w-full max-w-md text-black relative">
        <h2 className="text-2xl font-bold mb-4 text-center">Detalles de la Labor</h2>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-3xl font-bold leading-none"
        >
          &times;
        </button>
        <div className="grid grid-cols-1 gap-3 text-lg">
          <p><strong>ID Labor:</strong> {labor.id_labor}</p>
          <p><strong>Expediente Procesado:</strong> {labor.expediente_id}</p>
          <p><strong>Fecha de Labor:</strong> {labor.fecha_labor}</p>
          <p><strong>Descripción:</strong> {labor.descripcion_labor}</p>
          <p><strong>Dirección:</strong> {labor.direccion}</p>
          <p><strong>Confirmador:</strong> {labor.confirmador_nombre || 'N/A'}</p>
          <p><strong>Teléfono Confirmador:</strong> {labor.confirmador_telefono || 'N/A'}</p>
          <p><strong>Observaciones:</strong> {labor.observaciones || 'N/A'}</p>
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

export default LaborDetailModal;
