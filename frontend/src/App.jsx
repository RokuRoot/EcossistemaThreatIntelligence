// Ficheiro: frontend/src/App.jsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ScanDomain from './pages/ScanDomain';
import SearchDomain from './pages/SearchDomain';
import SearchHash from './pages/SearchHash';

function App() {
  return (
    <BrowserRouter>
      <div className="dashboard-container">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/" element={<ScanDomain />} />
            <Route path="/search-domain" element={<SearchDomain />} />
            <Route path="/search-hash" element={<SearchHash />} />
            {/* Futuramente, podemos adicionar a rota de Investigação aqui */}
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;