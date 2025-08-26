// Ficheiro: frontend/src/pages/ScanDomain.jsx

import { useState } from 'react';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';
import JsonViewer from '../components/JsonViewer';
import './ScanDomain.css';

const API_URL = 'http://127.0.0.1:5000';

const ScanDomain = () => {
  const [domain, setDomain] = useState('');
  const { 
    scanResults, setScanResults,
    scanLoading, setScanLoading,
    scanError, setScanError 
  } = useAppContext();

  const [activeTab, setActiveTab] = useState('general');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setScanLoading(true);
    setScanResults(null);
    setScanError('');

    try {
      const response = await axios.post(`${API_URL}/api/scan`, { domain });
      setScanResults(response.data);
      setActiveTab('general');
    } catch (err) {
      setScanError('Ocorreu um erro ao realizar a análise. Verifique se o backend está a correr.');
      console.error(err);
    } finally {
      setScanLoading(false);
    }
  };

  const GeneralInfoTab = ({ task, page, verdict }) => {
    const isMalicious = verdict?.malicious || false;
    return (
      <dl className="general-info-grid">
        <dt>URL Analisada</dt> <dd>{task?.url || 'N/A'}</dd>
        <dt>Veredito Geral</dt> <dd className={isMalicious ? 'malicious' : 'benign'}>{isMalicious ? 'MALICIOSO' : 'BENIGNO'}</dd>
        <dt>IP Principal</dt> <dd>{page?.ip || 'N/A'}</dd>
        <dt>País</dt> <dd>{page?.country || 'N/A'}</dd>
        <dt>Servidor</dt> <dd>{page?.server || 'N/A'}</dd>
        <dt>ASN</dt> <dd>{page?.asnname || 'N/A'}</dd>
      </dl>
    );
  };

  return (
    <section>
      <div className="hero-header">
        <h1>Análise de Domínio (Novo Scan)</h1>
        <p>Submeta um domínio para uma nova análise completa de segurança.</p>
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
          <button type="submit" disabled={scanLoading}>
            {scanLoading ? 'A analisar...' : 'Analisar'}
          </button>
        </form>
      </div>

      <div className="results-area">
        {scanLoading && (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <p>A processar, isto pode demorar um minuto...</p>
          </div>
        )}

        {scanError && <p className="error-message">{scanError}</p>}

        {scanResults && !scanLoading && (
          <div className="report-window">
            <div className="tab-nav">
              <button onClick={() => setActiveTab('general')} className={activeTab === 'general' ? 'active' : ''}>Geral</button>
              <button onClick={() => setActiveTab('page')} className={activeTab === 'page' ? 'active' : ''}>Página</button>
              <button onClick={() => setActiveTab('lists')} className={activeTab === 'lists' ? 'active' : ''}>Listas</button>
              <button onClick={() => setActiveTab('stats')} className={activeTab === 'stats' ? 'active' : ''}>Estatísticas</button>
              <button onClick={() => setActiveTab('verdicts')} className={activeTab === 'verdicts' ? 'active' : ''}>Vereditos</button>
            </div>
            <div className="tab-content">
              {activeTab === 'general' && <GeneralInfoTab task={scanResults.task} page={scanResults.page} verdict={scanResults.verdicts?.overall} />}
              {activeTab === 'page' && <JsonViewer data={scanResults.page} />}
              {activeTab === 'lists' && <JsonViewer data={scanResults.lists} />}
              {activeTab === 'stats' && <JsonViewer data={scanResults.stats} />}
              {activeTab === 'verdicts' && <JsonViewer data={scanResults.verdicts} />}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ScanDomain;