// frontend/src/pages/ProcesadoForm.js
import React, { useState, useEffect } from 'react';

const ProcesadoForm = ({ onSave, onCancel, procesadoToEdit }) => { // Recibe procesadoToEdit
  const [formData, setFormData] = useState({
    expediente: '',
    nombre_completo: '',
    cedula_identidad: '',
    tribunal: '',
    proceso_alternativo: '',
    articulo_legal: '',
    fecha_constancia: '',
    direccion: '',
    total_labores: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Cargar datos si se está editando un procesado
  useEffect(() => {
    if (procesadoToEdit) {
      setFormData({
        expediente: procesadoToEdit.expediente,
        nombre_completo: procesadoToEdit.nombre_completo,
        cedula_identidad: procesadoToEdit.cedula_identidad,
        tribunal: procesadoToEdit.tribunal,
        proceso_alternativo: procesadoToEdit.proceso_alternativo,
        articulo_legal: procesadoToEdit.articulo_legal,
        fecha_constancia: procesadoToEdit.fecha_constancia,
        direccion: procesadoToEdit.direccion || '',
        total_labores: procesadoToEdit.total_labores || ''
      });
    } else {
      // Limpiar formulario si no hay procesado a editar (para "Agregar Nuevo")
      setFormData({
        expediente: '',
        nombre_completo: '',
        cedula_identidad: '',
        tribunal: '',
        proceso_alternativo: '',
        articulo_legal: '',
        fecha_constancia: '',
        direccion: '',
        total_labores: ''
      });
    }
    setMessage(''); // Limpiar mensajes al cambiar de modo
  }, [procesadoToEdit]);


  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === 'expediente' || name === 'nombre_completo') {
      newValue = value.toUpperCase();
    }

    setFormData(prev => ({ ...prev, [name]: newValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (parseInt(formData.total_labores, 10) < 1) {
      setMessage('El campo "Total Labores Comunitarias" debe ser al menos 1.');
      setLoading(false);
      return;
    }

    try {
      // Determinar si es una nueva labor (POST) o una edición (PUT)
      const url = procesadoToEdit ? `http://localhost:5000/api/procesados/${procesadoToEdit.id_procesado}` : 'http://localhost:5000/api/procesados';
      const method = procesadoToEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(`Procesado ${procesadoToEdit ? 'actualizado' : 'guardado'} con éxito.`);
        setTimeout(() => {
          onSave(); // Vuelve a la lista de procesados
        }, 1500);
      } else {
        setMessage(`Error al ${procesadoToEdit ? 'actualizar' : 'guardar'}: ${result.error || 'Mensaje desconocido.'}`);
        console.error('Error al guardar/actualizar procesado:', result.error);
      }
    } catch (error) {
      setMessage('Error de conexión al servidor.');
      console.error('Error de red al guardar/actualizar procesado:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-lg shadow-xl p-6 text-white max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-6 text-center">
        {procesadoToEdit ? 'Editar Procesado' : 'Agregar Nuevo Procesado'}
      </h2>

      {message && (
        <div className={`p-3 mb-4 rounded-lg text-center ${message.includes('Error') ? 'bg-red-500' : 'bg-green-500'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Campos del formulario */}
        <div>
          <label htmlFor="expediente" className="block text-sm font-medium mb-1">Expediente:</label>
          <input
            type="text"
            id="expediente"
            name="expediente"
            value={formData.expediente}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        <div>
          <label htmlFor="nombre_completo" className="block text-sm font-medium mb-1">Nombre Completo:</label>
          <input
            type="text"
            id="nombre_completo"
            name="nombre_completo"
            value={formData.nombre_completo}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        <div>
          <label htmlFor="cedula_identidad" className="block text-sm font-medium mb-1">Cédula de Identidad:</label>
          <input
            type="text"
            id="cedula_identidad"
            name="cedula_identidad"
            value={formData.cedula_identidad}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        <div>
          <label htmlFor="tribunal" className="block text-sm font-medium mb-1">Tribunal:</label>
          <input
            type="text"
            id="tribunal"
            name="tribunal"
            value={formData.tribunal}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        <div>
          <label htmlFor="proceso_alternativo" className="block text-sm font-medium mb-1">Proceso Alternativo:</label>
          <input
            type="text"
            id="proceso_alternativo"
            name="proceso_alternativo"
            value={formData.proceso_alternativo}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        <div>
          <label htmlFor="articulo_legal" className="block text-sm font-medium mb-1">Artículo Legal:</label>
          <input
            type="text"
            id="articulo_legal"
            name="articulo_legal"
            value={formData.articulo_legal}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        <div>
          <label htmlFor="fecha_constancia" className="block text-sm font-medium mb-1">Fecha Constancia:</label>
          <input
            type="date"
            id="fecha_constancia"
            name="fecha_constancia"
            value={formData.fecha_constancia}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        <div>
          <label htmlFor="direccion" className="block text-sm font-medium mb-1">Dirección:</label>
          <input
            type="text"
            id="direccion"
            name="direccion"
            value={formData.direccion}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
          />
        </div>
        <div>
          <label htmlFor="total_labores" className="block text-sm font-medium mb-1">Total Labores Comunitarias:</label>
          <input
            type="number"
            id="total_labores"
            name="total_labores"
            value={formData.total_labores}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            min="1"
            required
          />
        </div>

        {/* Botones de acción */}
        <div className="col-span-1 md:col-span-2 flex justify-end space-x-4 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
            disabled={loading}
          >
            {loading ? (procesadoToEdit ? 'Actualizando...' : 'Guardando...') : (procesadoToEdit ? 'Actualizar Procesado' : 'Guardar Procesado')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProcesadoForm;
