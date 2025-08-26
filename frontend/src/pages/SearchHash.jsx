// Ficheiro: frontend/src/pages/SearchHash.jsx

import { useState } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';
import './Search.css';

const API_URL = 'http://127.0.0.1:5000';

const SearchHash = () => {
  const [hash, setHash] = useState('');
  const {
    hashSearchResults, setHashSearchResults,
    hashSearchLoading, setHashSearchLoading,
    hashSearchError, setHashSearchError
  } = useAppContext();
  
  const [uniqueFilter, setUniqueFilter] = useState(false);
  const [protocolFilter, setProtocolFilter] = useState('all');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setHashSearchLoading(true);
    setHashSearchResults([]);
    setHashSearchError('');
    try {
      const response = await axios.post(`${API_URL}/api/hash_search`, { hash });
      setHashSearchResults(response.data.results || []);
    } catch (err) {
      setHashSearchError('Ocorreu um erro ao realizar a pesquisa.');
      console.error(err);
    } finally {
      setHashSearchLoading(false);
    }
  };

  const getFilteredResults = () => {
    let filtered = hashSearchResults;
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
        <h1>Busca por Hash</h1>
        <p>Pesquise por hashes de ficheiros (MD5, SHA1, SHA256).</p>
      </div>
      <div className="search-container">
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={hash}
            onChange={(e) => setHash(e.target.value)}
            placeholder="Inserir Hash"
            required
          />
          <button type="submit" disabled={hashSearchLoading}>
            {hashSearchLoading ? 'A pesquisar...' : 'Pesquisar'}
          </button>
        </form>
      </div>

      <div className="results-area">
        {hashSearchLoading && (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <p>A pesquisar...</p>
          </div>
        )}

        {hashSearchError && <p className="error-message">{hashSearchError}</p>}

        {hashSearchResults.length > 0 && !hashSearchLoading && (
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

export default SearchHash;