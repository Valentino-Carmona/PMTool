import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { PortafolioPage } from './pages/PortafolioPage';
import { CrearProyectoPage } from './pages/CrearProyectoPage';
import { ProyectoDetallePage } from './pages/ProyectoDetallePage';
import { ActividadDetallePage } from './pages/ActividadDetallePage';

export function App() {
  return (
    <BrowserRouter>
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>
      <div className="flex min-h-screen flex-col bg-[var(--color-bg-base)] text-[var(--color-text-primary)]">
        <Navbar />
        <main id="main-content" className="flex-1">
          <Routes>
            <Route path="/" element={<PortafolioPage />} />
            <Route path="/proyectos/nuevo" element={<CrearProyectoPage />} />
            <Route path="/proyectos/:id" element={<ProyectoDetallePage />} />
            <Route
              path="/proyectos/:id/actividades/:edt"
              element={<ActividadDetallePage />}
            />
          </Routes>
        </main>
        <footer className="border-t border-[var(--color-text-tertiary)] py-5">
          <div className="page-container flex flex-wrap items-center justify-between gap-2 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
            <span>PMTool · Gestión de Portafolios, EDT y Dependencias FS</span>
            <span>API REST: /api/v1 · Sistema visual shadcn dark</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
