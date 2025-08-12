// frontend/src/pages/LaborForm.js
import React, { useState, useEffect, useRef } from 'react';

const LaborForm = ({ procesado, onSave, onCancel, laborToEdit }) => {
  const [formData, setFormData] = useState({
    fecha_labor: '',
    descripcion_labor: '',
    confirmacion_id: '', // Almacenará el ID del confirmador seleccionado
    direccion: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmadores, setConfirmadores] = useState([]);
  const [filteredConfirmadores, setFilteredConfirmadores] = useState([]);
  const [searchTerm, setSearchTerm] = useState(''); // El valor que se muestra en el input de búsqueda
  const [showConfirmadorDropdown, setShowConfirmadorDropdown] = useState(false); // Controla la visibilidad del dropdown de confirmadores

  const [showNewConfirmadorForm, setShowNewConfirmadorForm] = useState(false);
  const [newConfirmadorData, setNewConfirmadorData] = useState({
    cedula: '',
    nombre: '',
    telefono: '',
    institucion_pertenece: ''
  });

  const dropdownRef = useRef(null); // Referencia para cerrar el dropdown al hacer clic fuera

  // EFECTO 1: Cargar datos de la labor si se está editando O limpiar para nueva labor.
  // Este efecto solo se ejecuta cuando 'laborToEdit' o 'procesado' cambian.
  // Ya NO depende de 'confirmadores' para evitar reseteos inesperados.
  useEffect(() => {
    // Si no hay procesado, no hacemos nada crítico aquí. El guard-clause externo lo maneja.
    if (!procesado) return;

    if (laborToEdit) {
      setFormData({
        fecha_labor: laborToEdit.fecha_labor,
        descripcion_labor: laborToEdit.descripcion_labor,
        confirmacion_id: laborToEdit.confirmacion_id || '', // ID del confirmador
        direccion: laborToEdit.direccion,
      });
      // El searchTerm para el modo edición se establecerá en el EFECTO 3
    } else {
      // Limpiar formulario para "Agregar Nueva Labor"
      setFormData({
        fecha_labor: '',
        descripcion_labor: '',
        confirmacion_id: '',
        direccion: '',
      });
      setSearchTerm(''); // Limpiar término de búsqueda también para nuevas entradas
    }
    setMessage(''); // Limpiar mensajes al cambiar de modo (editar/agregar)
    setShowNewConfirmadorForm(false); // Ocultar formulario de nuevo confirmador por defecto
  }, [laborToEdit, procesado]); // Dependencias: solo laborToEdit y procesado


  // EFECTO 2: Cargar lista de confirmadores al montar el componente (se ejecuta una sola vez)
  useEffect(() => {
    const fetchConfirmadores = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/confirmaciones');
        if (!response.ok) throw new Error('Error al cargar confirmadores');
        const data = await response.json();
        setConfirmadores(data);
      } catch (err) {
        console.error("Error cargando confirmadores:", err);
        setMessage('Error al cargar la lista de confirmadores.');
      }
    };
    fetchConfirmadores();
  }, []); // Dependencia vacía: se ejecuta solo una vez al montar el componente.

  // EFECTO 3: Sincronizar el searchTerm con el confirmacion_id y la lista de confirmadores.
  // Se ejecuta cuando el confirmacion_id de formData cambia O cuando la lista de confirmadores se actualiza.
  useEffect(() => {
    if (formData.confirmacion_id && confirmadores.length > 0) {
      const foundConfirmador = confirmadores.find(conf => conf.id_confirmacion === parseInt(formData.confirmacion_id));
      if (foundConfirmador && searchTerm !== foundConfirmador.nombre) {
        setSearchTerm(foundConfirmador.nombre);
      }
    } else if (!formData.confirmacion_id && searchTerm) {
      // Si confirmacion_id está vacío pero searchTerm tiene un valor, limpiar searchTerm
      setSearchTerm('');
    }
  }, [formData.confirmacion_id, confirmadores, searchTerm]); // Añadido searchTerm para evitar bucle si no hay cambio

  // EFECTO 4: Filtrar confirmadores en función del término de búsqueda (depende de searchTerm y confirmadores)
  useEffect(() => {
    if (searchTerm) {
      setFilteredConfirmadores(
        confirmadores.filter(conf =>
          conf.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          conf.cedula.includes(searchTerm)
        )
      );
    } else {
      setFilteredConfirmadores(confirmadores); // Mostrar todos si no hay búsqueda
    }
  }, [searchTerm, confirmadores]);

  // EFECTO 5: Manejar clics fuera del dropdown para cerrarlo
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowConfirmadorDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSupervisorSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setShowConfirmadorDropdown(true); // Mostrar dropdown al escribir

    // Deseleccionar el confirmador si el texto en el input no coincide con un confirmador existente.
    // Esto se maneja principalmente por el EFECTO 3, pero esta línea ayuda a limpiar el ID rápidamente.
    const matchingConfirmador = confirmadores.find(conf => conf.nombre.toLowerCase() === value.toLowerCase());
    if (!matchingConfirmador) {
        setFormData(prev => ({ ...prev, confirmacion_id: '' })); // Limpiar el ID si no hay coincidencia exacta
    }
  };

  const handleSelectConfirmador = (confirmador) => {
    setFormData(prev => ({ ...prev, confirmacion_id: confirmador.id_confirmacion }));
    setSearchTerm(confirmador.nombre); // Muestra el nombre en el input de búsqueda
    setShowConfirmadorDropdown(false); // Oculta el dropdown
  };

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

      if (!response.ok) {
        if (result.error && result.error.includes('SQLITE_CONSTRAINT: UNIQUE constraint failed: Confirmaciones.cedula')) {
          setMessage('El Supervisor ya existe en la base de datos (cédula duplicada).');
        } else {
          setMessage(`Error al agregar confirmador: ${result.error || 'Mensaje desconocido.'}`);
        }
        throw new Error(result.error || 'Error al agregar confirmador'); // Lanzar el error para que finally funcione
      }

      setMessage('Confirmador agregado con éxito.');
      const newConf = { id_confirmacion: result.id, ...newConfirmadorData };
      setConfirmadores(prev => [...prev, newConf]); // Esto actualizará la lista de confirmadores.

      // Asignar el nuevo confirmador al input inmediatamente
      // La actualización del `searchTerm` y `confirmacion_id` ahora es manejada por el EFECTO 3.
      // Solo necesitamos asegurarnos de que el ID esté en formData.
      setFormData(prev => ({ ...prev, confirmacion_id: newConf.id_confirmacion }));

      // Cerrar y limpiar el formulario del nuevo confirmador
      setShowConfirmadorDropdown(false); // Asegurarse de que el dropdown esté cerrado
      setShowNewConfirmadorForm(false); // Ocultar formulario
      setNewConfirmadorData({ cedula: '', nombre: '', telefono: '', institucion_pertenece: '' }); // Limpiar datos

    } catch (err) {
      console.error(err); // Muestra el error original en consola
    } finally {
      setLoading(false);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!procesado || !procesado.expediente) {
        setMessage('Error: Expediente del procesado no disponible.');
        setLoading(false);
        return;
    }

    // Validar campos requeridos
    if (!formData.fecha_labor || !formData.descripcion_labor || !formData.direccion || !formData.confirmacion_id) {
      setMessage('Por favor, complete todos los campos requeridos (Fecha, Descripción, Dirección, Supervisor).');
      setLoading(false);
      return;
    }

    // Validar el campo confirmacion_id
    const selectedConfirmadorExists = confirmadores.some(conf => conf.id_confirmacion === parseInt(formData.confirmacion_id));
    if (!selectedConfirmadorExists && !showNewConfirmadorForm) {
        setMessage('Debe seleccionar un Supervisor válido de la lista.');
        setLoading(false);
        return;
    }

    // Si se muestra el formulario de nuevo confirmador y no se ha guardado, intentar guardarlo
    if (showNewConfirmadorForm) {
      if (!newConfirmadorData.cedula || !newConfirmadorData.nombre || !newConfirmadorData.institucion_pertenece) {
        setMessage('Por favor, complete los datos del nuevo confirmador.');
        setLoading(false);
        return;
      }
      // Llamar a handleAddConfirmador y esperar su resultado.
      await handleAddConfirmador(); // Esto ya asignará el confirmador.

      // Si el confirmador no se agregó por un error (ej: duplicado), no proceder con el submit de la labor
      if (message.includes('Error')) {
        setLoading(false);
        return;
      }
    }


    const payload = {
        ...formData,
        expediente_id: procesado.expediente, // Vincula la labor al expediente del procesado
        confirmacion_id: parseInt(formData.confirmacion_id, 10) || null // Asegura que sea un entero o null
    };


    try {
      const url = laborToEdit ? `http://localhost:5000/api/labores/${laborToEdit.id_labor}` : 'http://localhost:5000/api/labores';
      const method = laborToEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage('Labor guardada con éxito.');
        setTimeout(() => {
          onSave(); // Vuelve al listado de labores
        }, 1500);
      } else {
        setMessage(`Error al guardar la labor: ${result.error || 'Mensaje desconocido.'}`);
        console.error('Error al guardar labor:', result.error);
      }
    } catch (error) {
      setMessage('Error de conexión al servidor.');
      console.error('Error de red al guardar labor:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-lg shadow-xl p-6 text-white max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-6 text-center">
        {laborToEdit ? 'Editar Labor Comunitaria' : `Agregar Labor para ${procesado.nombre_completo}`}
      </h2>

      {message && (
        <div className={`p-3 mb-4 rounded-lg text-center ${message.includes('Error') ? 'bg-red-500' : 'bg-green-500'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Campo Fecha de Labor */}
        <div>
          <label htmlFor="fecha_labor" className="block text-sm font-medium mb-1">Fecha de Labor:</label>
          <input
            type="date"
            id="fecha_labor"
            name="fecha_labor"
            value={formData.fecha_labor}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>
        {/* Campo Descripción de Labor */}
        <div>
          <label htmlFor="descripcion_labor" className="block text-sm font-medium mb-1">Descripción de Labor:</label>
          <input
            type="text"
            id="descripcion_labor"
            name="descripcion_labor"
            value={formData.descripcion_labor}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
            required
          />
        </div>

        {/* Campo Supervisor (Combobox personalizado) */}
        <div className="md:col-span-2 relative" ref={dropdownRef}> {/* Añade ref para detectar clic fuera */}
          <label htmlFor="supervisorSearch" className="block text-sm font-medium mb-1">Supervisor (Confirmador):</label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              id="supervisorSearch"
              value={searchTerm}
              onChange={handleSupervisorSearchChange}
              onFocus={() => setShowConfirmadorDropdown(true)} // Mostrar al enfocar
              placeholder={confirmadores.length === 0 && !showNewConfirmadorForm ? "No hay confirmadores. Agregue uno." : "Escriba para buscar o seleccione"}
              className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
              required // Hace que este campo sea requerido visualmente
              disabled={confirmadores.length === 0 && !showNewConfirmadorForm} // Deshabilita si no hay confirmadores y no se está agregando uno nuevo
            />
            <button
              type="button"
              onClick={() => setShowNewConfirmadorForm(!showNewConfirmadorForm)}
              className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 ease-in-out transform hover:scale-105 whitespace-nowrap"
            >
              {showNewConfirmadorForm ? 'Cancelar' : 'Agregar Confirmador'}
            </button>
          </div>
          {showConfirmadorDropdown && filteredConfirmadores.length > 0 && (
            <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto text-black">
              {filteredConfirmadores.map(conf => (
                <div
                  key={conf.id_confirmacion}
                  className="p-2 cursor-pointer hover:bg-gray-200"
                  onClick={() => handleSelectConfirmador(conf)}
                >
                  {conf.nombre} ({conf.cedula})
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Formulario para agregar nuevo confirmador (condicional) */}
        {showNewConfirmadorForm && (
            <div className="md:col-span-2 bg-gray-100 bg-opacity-20 p-4 rounded-lg mb-4 text-black border-2 border-yellow-400"> {/* Añadido border-2 border-yellow-400 */}
                <h3 className="text-lg font-semibold mb-3 text-white">Datos Nuevo Confirmador</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                    <div>
                        <label htmlFor="new_cedula" className="block text-sm font-medium text-white mb-1">Cédula:</label>
                        <input type="text" id="new_cedula" name="cedula" value={newConfirmadorData.cedula} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md text-black" required />
                    </div>
                    <div>
                        <label htmlFor="new_nombre" className="block text-sm font-medium text-white mb-1">Nombre:</label>
                        <input type="text" id="new_nombre" name="nombre" value={newConfirmadorData.nombre} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md text-black" required />
                    </div>
                    <div>
                        <label htmlFor="new_telefono" className="block text-sm font-medium text-white mb-1">Teléfono:</label>
                        <input type="text" id="new_telefono" name="telefono" value={newConfirmadorData.telefono} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md text-black" />
                    </div>
                    <div>
                        <label htmlFor="new_institucion" className="block text-sm font-medium text-white mb-1">Institución:</label>
                        <input type="text" id="new_institucion" name="institucion_pertenece" value={newConfirmadorData.institucion_pertenece} onChange={handleNewConfirmadorChange} className="w-full p-2 border rounded-md text-black" required />
                    </div>
                </div>
                <button
                    type="button"
                    onClick={handleAddConfirmador}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md shadow-sm transition duration-300 mt-2"
                    disabled={loading || !newConfirmadorData.cedula || !newConfirmadorData.nombre || !newConfirmadorData.institucion_pertenece}
                >
                    {loading && message.includes('Agregando') ? 'Agregando...' : 'Guardar Nuevo Confirmador'}
                </button>
            </div>
        )}

        {/* Campo Dirección de Labor (ahora al final y abarca todo el ancho) */}
        <div className="md:col-span-2"> {/* Ocupa todo el ancho */}
          <label htmlFor="direccion" className="block text-sm font-medium mb-1">Dirección de Labor:</label>
          <input
            type="text"
            id="direccion"
            name="direccion"
            value={formData.direccion}
            onChange={handleChange}
            className="w-full p-2 rounded bg-white bg-opacity-10 border border-white border-opacity-30 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-black"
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
            {loading ? 'Guardando...' : 'Guardar Labor'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LaborForm;
