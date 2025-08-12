// frontend/src/App.js
import React, { useState } from 'react';
import './index.css'; // Importa el CSS de Tailwind
import jurado from './assets/jurado.jpg'; // Importa la imagen de fondo

// Importa los componentes de página
import HomePage from './pages/HomePage.js';
import ProcesadosList from './pages/ProcesadosList.js';
import ProcesadoForm from './pages/ProcesadoForm.js';
import LaboresList from './pages/LaboresList.js';
import ExProcesadosList from './pages/ExProcesadosList.js'; // ¡NUEVA IMPORTACIÓN!
// import ReportesPage from './pages/ReportesPage.js';

const App = () => {
  const [currentPage, setCurrentPage] = useState('inicio');
  const [procesadosSubPage, setProcesadosSubPage] = useState('list');
  const [selectedProcesado, setSelectedProcesado] = useState(null);
  const [procesadoToEdit, setProcesadoToEdit] = useState(null); // Nuevo estado para editar

  // Maneja el clic en "Agregar Nuevo" procesado
  const handleAddProcesadoClick = () => {
    setProcesadoToEdit(null); // Asegurarse de que no haya un procesado en edición
    setProcesadosSubPage('form');
  };

  // Maneja el guardado o cancelación del formulario de procesado
  const handleProcesadoFormAction = () => {
    setProcesadosSubPage('list'); // Volver a la lista de procesados
    setProcesadoToEdit(null); // Limpiar el procesado en edición
    // Aquí podrías agregar lógica para refrescar la lista de procesados si es necesario
  };

  // NUEVA FUNCIÓN: Para manejar el clic en el botón 'Editar' de un procesado
  const handleEditProcesado = (procesadoData) => {
    setProcesadoToEdit(procesadoData); // Carga los datos del procesado a editar
    setProcesadosSubPage('form'); // Navega al formulario
  };

  // Para manejar el clic en el botón 'Labores' en ProcesadosList
  const handleViewLabores = (procesado) => {
    setSelectedProcesado(procesado);
    setCurrentPage('labores');
  };

  // Para volver del listado de labores al listado de procesados
  const handleBackToProcesadosList = () => {
    setCurrentPage('procesados');
    setProcesadosSubPage('list');
    setSelectedProcesado(null);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'inicio':
        return <HomePage />;
      case 'procesados':
        if (procesadosSubPage === 'list') {
          return (
            <ProcesadosList
              onAddProcesado={handleAddProcesadoClick}
              onViewLabores={handleViewLabores}
              onEditProcesado={handleEditProcesado} // Pasa la función para editar
            />
          );
        } else if (procesadosSubPage === 'form') {
          return (
            <ProcesadoForm
              procesadoToEdit={procesadoToEdit} // Pasa el procesado a editar (o null para nuevo)
              onSave={handleProcesadoFormAction}
              onCancel={handleProcesadoFormAction}
            />
          );
        }
        return null;
      case 'labores':
        return <LaboresList procesado={selectedProcesado} onBack={handleBackToProcesadosList} />;
      case 'ex_procesados': // ¡Ahora renderiza el nuevo componente!
        return <ExProcesadosList />;
      // case 'reportes':
      //   return <ReportesPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: `url(${jurado})` }}
    >
      {/* Capa de superposición semitransparente para mejor legibilidad */}
      <div className="min-h-screen bg-black bg-opacity-50 flex flex-col items-center">

        {/* Menú de Navegación */}
        <nav className="w-full max-w-4xl mt-8 p-4 bg-white bg-opacity-20 backdrop-filter backdrop-blur-lg rounded-full flex justify-center space-x-8 shadow-lg">
            <a
                onClick={() => { setCurrentPage('inicio'); setProcesadosSubPage('list'); setSelectedProcesado(null); setProcesadoToEdit(null); }}
                className={`text-lg font-bold transition duration-300 ${currentPage === 'inicio' ? 'text-yellow-400' : 'text-white hover:text-yellow-400'}`}
                role="button"
            >
                INICIO
            </a>
            <a
                onClick={() => { setCurrentPage('procesados'); setProcesadosSubPage('list'); setSelectedProcesado(null); setProcesadoToEdit(null); }}
                className={`text-lg font-bold transition duration-300 ${currentPage === 'procesados' ? 'text-yellow-400' : 'text-white hover:text-yellow-400'}`}
                role="button"
            >
                PROCESADOS
            </a>
            <a
                onClick={() => { setCurrentPage('ex_procesados'); setProcesadosSubPage('list'); setSelectedProcesado(null); setProcesadoToEdit(null); }}
                className={`text-lg font-bold transition duration-300 ${currentPage === 'ex_procesados' ? 'text-yellow-400' : 'text-white hover:text-yellow-400'}`}
                role="button"
            >
                EX-PROCESADOS {/* ¡NUEVA OPCIÓN DE MENÚ! */}
            </a>
            <a
                onClick={() => { setCurrentPage('reportes'); setProcesadosSubPage('list'); setSelectedProcesado(null); setProcesadoToEdit(null); }}
                className={`text-lg font-bold transition duration-300 ${currentPage === 'reportes' ? 'text-yellow-400' : 'text-white hover:text-yellow-400'}`}
                role="button"
            >
                REPORTES
            </a>
        </nav>

        {/* Contenido Principal que cambiará según la navegación */}
        <main className={`flex-1 flex flex-col items-center w-full max-w-5xl p-4 ${currentPage === 'inicio' ? 'justify-center' : 'pt-8'}`}>
            {renderPage()}
        </main>

      </div>
    </div>
  );
};

export default App;
