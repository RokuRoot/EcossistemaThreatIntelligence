// Ficheiro: frontend/src/components/JsonViewer.jsx

import React from 'react';
import './JsonViewer.css';

const JsonViewer = ({ data }) => {
  const createMarkup = (json) => {
    if (typeof json !== 'object' || json === null) {
      if (typeof json === 'string') return `<span class="json-string">"${json}"</span>`;
      if (typeof json === 'number') return `<span class="json-number">${json}</span>`;
      if (typeof json === 'boolean') return `<span class="json-boolean">${json}</span>`;
      return `<span class="json-null">null</span>`;
    }

    const isArray = Array.isArray(json);
    const keys = Object.keys(json);
    const content = keys.map(key => {
      const value = json[key];
      const keyMarkup = isArray ? '' : `<span class="json-key">"${key}"</span>: `;
      return `<li>${keyMarkup}${createMarkup(value)}</li>`;
    }).join('');

    return `
      <span class="json-brace">${isArray ? '[' : '{'}</span>
      <ul>${content}</ul>
      <span class="json-brace">${isArray ? ']' : '}'}</span>
    `;
  };

  return (
    <div className="json-viewer" dangerouslySetInnerHTML={{ __html: createMarkup(data) }} />
  );
};

export default JsonViewer;