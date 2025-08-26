// Ficheiro: frontend/src/context/AppContext.jsx

import { createContext, useState, useContext } from 'react';

// 1. Criar o Contexto
const AppContext = createContext();

// 2. Criar o "Provider" (o componente que fornece os dados)
export const AppProvider = ({ children }) => {
  // Estado e funções para a página de Scan
  const [scanResults, setScanResults] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState('');

  // Estado e funções para a página de Pesquisa de Domínio
  const [domainSearchResults, setDomainSearchResults] = useState([]);
  const [domainSearchLoading, setDomainSearchLoading] = useState(false);
  const [domainSearchError, setDomainSearchError] = useState('');

  // Estado e funções para a página de Pesquisa de Hash
  const [hashSearchResults, setHashSearchResults] = useState([]);
  const [hashSearchLoading, setHashSearchLoading] = useState(false);
  const [hashSearchError, setHashSearchError] = useState('');

  const value = {
    scanResults, setScanResults,
    scanLoading, setScanLoading,
    scanError, setScanError,

    domainSearchResults, setDomainSearchResults,
    domainSearchLoading, setDomainSearchLoading,
    domainSearchError, setDomainSearchError,

    hashSearchResults, setHashSearchResults,
    hashSearchLoading, setHashSearchLoading,
    hashSearchError, setHashSearchError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// 3. Criar um "hook" personalizado para usar o contexto facilmente
export const useAppContext = () => {
  return useContext(AppContext);
};