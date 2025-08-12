// frontend/src/pages/ConfirmarLaborModal.js
import React, { useState, useEffect } from 'react';

const ConfirmarLaborModal = ({ labor, onClose, onConfirm }) => {
  const [confirmadores, setConfirmadores] = useState([]);
  const [selectedConfirmadorId, setSelectedConfirmadorId] = useState('');
  const [observaciones, setObservaciones] = useState(labor.observaciones || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Estados para nuevo confirmador
  const [newConfirmadorData, setNewConfirmadorData] = useState({
    cedula: '',
    nombre: '',
    telefono: '',
    institucion_pertenece: ''
  });
  const [showNewConfirmadorForm, setShowNewConfirmadorForm] = useState(false);

  useEffect(() => {
    const fetchConfirmadores = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/confirmaciones');
        if (!response.ok) throw new Error('Error al cargar confirmadores');
        const data = await response.json();
        setConfirmadores(data);
        if (labor.confirmacion_id) {
            setSelectedConfirmadorId(labor.confirmacion_id);
        }
      } catch (err) {
        console.error("Error cargando confirmadores:", err);
        setMessage('Error al cargar la lista de confirmadores.');
      }
    };
    fetchConfirmadores();
  }, [labor]); // Volver a cargar si la labor cambia (ej. al editar)

  const handleNewConfirmadorChange = (e) => {
    const { name, value } = e.target;
    setNewConfirmadorData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddConfirmador = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('http://localhost:5000/api/confirmaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfirmadorData)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Error al agregar confirmador');

      setMessage('Confirmador agregado con éxito.');
      setConfirmadores(prev => [...prev, { id_confirmacion: result.id, ...newConfirmadorData }]);
      setSelectedConfirmadorId(result.id); // Seleccionar el nuevo confirmador automáticamente
      setShowNewConfirmadorForm(false); // Ocultar formulario
      setNewConfirmadorData({ cedula: '', nombre: '', telefono: '', institucion_pertenece: '' }); // Limpiar formulario
    } catch (err) {
      setMessage(`Error al agregar confirmador: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitConfirmacion = async () => {
    setLoading(true);
    setMessage('');
    if (!selectedConfirmadorId && !showNewConfirmadorForm) {
      setMessage('Debe seleccionar o agregar un confirmador.');
      setLoading(false);
      return;
    }

    if (showNewConfirmadorForm) {
      await handleAddConfirmador(); // Asegurarse de que el nuevo confirmador se guarde primero
      // Si handleAddConfirmador falla, esta función debería detenerse
      if (message.includes('Error')) {
        setLoading(false);
        return;
      }
      // Re-evaluar selectedConfirmadorId después de agregar, si fue exitoso
      // Esto es crucial para que selectedConfirmadorId tenga el ID correcto para la labor
      if (!selectedConfirmadorId && confirmadores.length > 0) {
        setSelectedConfirmadorId(confirmadores[confirmadores.length - 1].id_confirmacion);
      }
    }

    // Procede a confirmar la labor una vez que selectedConfirmadorId esté disponible
    try {
      const response = await fetch(`http://localhost:5000/api/labores/${labor.id_labor}/confirmar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirmacion_id: selectedConfirmadorId,
          observaciones: observaciones
        })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Error al confirmar la labor');

      setMessage('Labor confirmada con éxito.');
      setTimeout(() => {
        onConfirm(); // Cerrar modal y refrescar lista de labores
      }, 1500);
    } catch (err) {
      setMessage(`Error al confirmar labor: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white bg-opacity-90 p-8 rounded-lg shadow-2xl w-full max-w-lg text-black">
        <h2 className="text-2xl font-bold mb-4">Confirmar Labor Comunitaria</h2>
        <p className="mb-2"><strong>Expediente:</strong> {labor.expediente_id}</p>
        <p className="mb-4"><strong>Descripción:</strong> {labor.descripcion_labor}</p>

        {message && (
          <div className={`p-3 mb-4 rounded-lg text-center ${message.includes('Error') ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
            {message}
          </div>
        )}

        {labor.confirmacion_id ? (
            <div className="bg-green-100 p-3 rounded-lg text-green-800 mb-4">
                Esta labor ya ha sido confirmada por: <strong>{labor.confirmador_nombre || 'Desconocido'}</strong>.
            </div>
        ) : (
            <>
                <div className="mb-4">
                    <label htmlFor="confirmadorSelect" className="block text-sm font-medium text-gray-700 mb-1">Seleccionar Confirmador:</label>
                    <select
                        id="confirmadorSelect"
                        name="confirmadorId"
                        value={selectedConfirmadorId}
                        onChange={(e) => {
                            setSelectedConfirmadorId(e.target.value);
                            setShowNewConfirmadorForm(false); // Ocultar formulario de nuevo confirmador si se selecciona uno existente
                        }}
                        className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
                        disabled={loading}
                    >
                        <option value="">-- Seleccione un confirmador --</option>
                        {confirmadores.map(conf => (
                            <option key={conf.id_confirmacion} value={conf.id_confirmacion}>
                                {conf.nombre} ({conf.cedula})
                            </option>
                        ))}
                    </select>
                </div>

                {!selectedConfirmadorId && ( // Mostrar opción de agregar nuevo solo si no hay uno seleccionado
                    <div className="mb-4 text-center">
                        <button
                            type="button"
                            onClick={() => setShowNewConfirmadorForm(!showNewConfirmadorForm)}
                            className="text-blue-600 hover:underline text-sm font-semibold"
                        >
                            {showNewConfirmadorForm ? 'Cancelar Nuevo Confirmador' : '¿No encuentra al confirmador? Agregar nuevo'}
                        </button>
                    </div>
                )}

                {showNewConfirmadorForm && (
                    <div className="bg-gray-100 p-4 rounded-lg mb-4">
                        <h3 className="text-lg font-semibold mb-3">Agregar Nuevo Confirmador</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                            <div>
                                <label htmlFor="new_cedula" className="block text-sm font-medium text-gray-700 mb-1">Cédula:</label>
                                <input type="text" id="new_cedula" name="cedula" value={newConfirmadorData.cedula} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md" required />
                            </div>
                            <div>
                                <label htmlFor="new_nombre" className="block text-sm font-medium text-gray-700 mb-1">Nombre:</label>
                                <input type="text" id="new_nombre" name="nombre" value={newConfirmadorData.nombre} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md" required />
                            </div>
                            <div>
                                <label htmlFor="new_telefono" className="block text-sm font-medium text-gray-700 mb-1">Teléfono:</label>
                                <input type="text" id="new_telefono" name="telefono" value={newConfirmadorData.telefono} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md" />
                            </div>
                            <div>
                                <label htmlFor="new_institucion" className="block text-sm font-medium text-gray-700 mb-1">Institución:</label>
                                <input type="text" id="new_institucion" name="institucion_pertenece" value={newConfirmadorData.institucion_pertenece} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md" required />
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleAddConfirmador}
                            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-md shadow-sm transition duration-300"
                            disabled={loading || !newConfirmadorData.cedula || !newConfirmadorData.nombre || !newConfirmadorData.institucion_pertenece}
                        >
                            {loading ? 'Agregando...' : 'Agregar Confirmador'}
                        </button>
                    </div>
                )}
            </>
        )}


        <div className="mb-4">
          <label htmlFor="observaciones" className="block text-sm font-medium text-gray-700 mb-1">Observaciones:</label>
          <textarea
            id="observaciones"
            name="observaciones"
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
            rows="3"
            disabled={loading}
          ></textarea>
        </div>

        <div className="flex justify-end space-x-4 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmitConfirmacion}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
            disabled={loading || (!selectedConfirmadorId && !labor.confirmacion_id)} // Deshabilita si no hay confirmador seleccionado y la labor no estaba confirmada
          >
            {loading ? 'Confirmando...' : 'Confirmar Labor'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmarLaborModal;
