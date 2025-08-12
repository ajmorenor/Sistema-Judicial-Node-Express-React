// frontend/src/pages/LaborConfirmModal.js
import React, { useState, useEffect } from 'react';

const LaborConfirmModal = ({ labor, onConfirm, onCancel, message, title }) => {
  const [observaciones, setObservaciones] = useState(labor.observaciones || '');

  // Sincronizar observaciones si la labor cambia (útil para edición/re-confirmación)
  useEffect(() => {
    setObservaciones(labor.observaciones || '');
  }, [labor]);

  const handleConfirmClick = () => {
    onConfirm(labor.id_labor, observaciones); // Pasa el ID y las observaciones
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white bg-opacity-90 p-8 rounded-lg shadow-2xl w-full max-w-md text-black relative">
        <h2 className="text-2xl font-bold mb-4 text-center">{title || 'Confirmar Labor'}</h2>
        <p className="mb-4 text-center">{message || '¿Está seguro de que desea confirmar esta labor?'}</p>

        {/* Detalles de la labor para contexto */}
        <div className="mb-4 text-sm bg-gray-100 p-3 rounded-md">
          <p><strong>Fecha:</strong> {labor.fecha_labor}</p>
          <p><strong>Descripción:</strong> {labor.descripcion_labor}</p>
          <p><strong>Confirmador:</strong> {labor.confirmador_nombre || 'N/A'}</p>
        </div>

        {/* Input para observaciones */}
        <div className="mb-6">
          <label htmlFor="observacionesConfirmacion" className="block text-gray-700 text-sm font-bold mb-2">
            Observaciones (Opcional):
          </label>
          <textarea
            id="observacionesConfirmacion"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-blue-500"
            rows="4"
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Ingrese cualquier observación adicional sobre la confirmación de la labor."
          ></textarea>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirmClick}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};

export default LaborConfirmModal;
