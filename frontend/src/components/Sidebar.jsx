// Ficheiro: frontend/src/components/Sidebar.jsx

import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  // O useLocation hook diz-nos em que página estamos atualmente
  const location = useLocation();
  const currentPath = location.pathname;

  // Estrutura do menu
  const urlScanTools = [
    { path: '/', name: 'Analisar Domínio' },
    { path: '/search-domain', name: 'Pesquisar Domínio' },
    { path: '/search-hash', name: 'Pesquisar Hash' },
  ];

  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <h3>Threat Intel</h3>
      </div>
      <ul>
        {/* Menu UrlScan Tools (ainda não é expansível, faremos isso a seguir) */}
        <li className="nav-link-header">
          <span>UrlScan Tools</span>
        </li>
        {urlScanTools.map((item) => (
          <li
            key={item.name}
            className={`nav-link ${currentPath === item.path ? 'active' : ''}`}
          >
            <Link to={item.path}>
              <span>{item.name}</span>
            </Link>
          </li>
        ))}

        {/* Menu Investigação */}
        <li className="nav-link-header">
          <span>Investigação</span>
        </li>
        <li className="nav-link">
            <Link to="/investigation">
                <span>Painel Principal</span>
            </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Sidebar;