// Ficheiro: frontend/src/pages/SearchDomain.jsx

import { useState } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';
import './Search.css';

const API_URL = 'http://127.0.0.1:5000';

const SearchDomain = () => {
  const [domain, setDomain] = useState('');
  const {
    domainSearchResults, setDomainSearchResults,
    domainSearchLoading, setDomainSearchLoading,
    domainSearchError, setDomainSearchError
  } = useAppContext();
  
  const [uniqueFilter, setUniqueFilter] = useState(false);
  const [protocolFilter, setProtocolFilter] = useState('all');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setDomainSearchLoading(true);
    setDomainSearchResults([]);
    setDomainSearchError('');
    try {
      const response = await axios.post(`${API_URL}/api/domain_search`, { domain });
      setDomainSearchResults(response.data.results || []);
    } catch (err) {
      setDomainSearchError('Ocorreu um erro ao realizar a pesquisa.');
      console.error(err);
    } finally {
      setDomainSearchLoading(false);
    }
  };
  
  const getFilteredResults = () => {
    let filtered = domainSearchResults;
    if (uniqueFilter) {
      const uniqueUrls = new Set();
      filtered = filtered.filter(item => {
        if (!uniqueUrls.has(item.task.url)) {
          uniqueUrls.add(item.task.url);
          return true;
        }
        return false;
      });
    }
    if (protocolFilter !== 'all') {
      const protocol = protocolFilter === 'https' ? 'https://' : 'http://';
      filtered = filtered.filter(item => item.task.url.startsWith(protocol));
    }
    return filtered;
  };

  const filteredResults = getFilteredResults();

  return (
    <section>
      <div className="hero-header">
        <h1>Pesquisar Scans de Domínio</h1>
        <p>Pesquise por análises já existentes sobre um domínio específico.</p>
      </div>
      <div className="search-container">
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Inserir domínio (ex: google.com)"
            required
          />
          <button type="submit" disabled={domainSearchLoading}>
            {domainSearchLoading ? 'A pesquisar...' : 'Pesquisar'}
          </button>
        </form>
      </div>

      <div className="results-area">
        {domainSearchLoading && (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <p>A pesquisar...</p>
          </div>
        )}

        {domainSearchError && <p className="error-message">{domainSearchError}</p>}

        {domainSearchResults.length > 0 && !domainSearchLoading && (
          <>
            <div className="results-header">
              <div className="filter-group">
                <div className="filter-container">
                  <label className="filter-switch">
                    <input type="checkbox" checked={uniqueFilter} onChange={(e) => setUniqueFilter(e.target.checked)} />
                    <span className="slider"></span>
                  </label>
                  <span>Resultados únicos</span>
                </div>
                <div className="filter-container">
                  <select value={protocolFilter} onChange={(e) => setProtocolFilter(e.target.value)} className="protocol-filter">
                    <option value="all">Todos os Protocolos</option>
                    <option value="https">Apenas HTTPS</option>
                    <option value="http">Apenas HTTP</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="card">
              {filteredResults.length > 0 ? (
                <table className="result-table">
                  <thead>
                    <tr>
                      <th>URL Completa</th>
                      <th>Data</th>
                      <th>País</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResults.map((item) => (
                      <tr key={item.task.uuid}>
                        <td><a href={item.task.reportURL} target="_blank" rel="noopener noreferrer">{item.task.url}</a></td>
                        <td>{new Date(item.task.time).toLocaleString('pt-BR')}</td>
                        <td>{item.page.country || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="no-results">Nenhum resultado corresponde aos filtros selecionados.</p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default SearchDomain;