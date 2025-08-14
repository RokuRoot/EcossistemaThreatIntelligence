// Ficheiro: static/js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // --- LÓGICA DE NAVEGAÇÃO DA SPA ---
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.dashboard-page');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const targetId = link.dataset.target;
            const targetPage = document.getElementById(targetId);
            if (targetPage) {
                pages.forEach(page => page.classList.remove('active'));
                navLinks.forEach(nav => nav.classList.remove('active'));
                targetPage.classList.add('active');
                link.classList.add('active');
            }
        });
    });

    // --- PAINEL 1: ANALISAR DOMÍNIO ---
    const scanDomainForm = document.getElementById('scan-domain-form');
    if (scanDomainForm) {
        const domainInput = document.getElementById('scan-domain-input');
        const resultsArea = document.getElementById('scan-domain-results-area');
        const loading = document.getElementById('scan-domain-loading');
        const reportWindow = document.getElementById('scan-domain-report-window');
        
        scanDomainForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const domain = domainInput.value.trim();
            if (!domain) return;

            resultsArea.classList.remove('hidden');
            loading.classList.remove('hidden');
            reportWindow.classList.add('hidden');
            
            try {
                const response = await fetch('/api/scan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ domain: domain }),
                });
                loading.classList.add('hidden');
                const result = await response.json();
                if (response.ok) {
                    populateAllTabs(result);
                    reportWindow.classList.remove('hidden');
                } else {
                    alert(`Erro: ${result.error || 'Ocorreu um erro.'}`);
                    resultsArea.classList.add('hidden');
                }
            } catch (error) {
                loading.classList.add('hidden');
                alert(`Erro de conexão: ${error.message}`);
                resultsArea.classList.add('hidden');
            }
        });
    }

    // --- PAINEL 2: PESQUISAR DOMÍNIO ---
    const searchDomainForm = document.getElementById('search-domain-form');
    let storedDomainResults = [];
    if(searchDomainForm) {
        const searchInput = document.getElementById('search-domain-input');
        const resultsArea = document.getElementById('search-domain-results-area');
        const loading = document.getElementById('search-domain-loading');
        const resultContainer = document.getElementById('search-domain-result-container');
        const resultsHeader = resultsArea.querySelector('.results-header');
        const uniqueFilter = document.getElementById('domain-unique-filter');
        const protocolFilter = document.getElementById('domain-protocol-filter');
        const simplifyUrlFilter = document.getElementById('domain-simplify-url-filter');
        const checkStatusBtn = document.getElementById('check-domain-status-btn');

        searchDomainForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const domain = searchInput.value.trim();
            if (!domain) return;

            resultsArea.classList.remove('hidden');
            loading.classList.remove('hidden');
            resultContainer.classList.add('hidden');
            resultsHeader.classList.add('hidden');
            uniqueFilter.checked = false;
            protocolFilter.value = 'all';
            simplifyUrlFilter.checked = false;

            try {
                const response = await fetch('/api/domain_search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ domain: domain }),
                });
                loading.classList.add('hidden');
                const data = await response.json();
                if (response.ok) {
                    storedDomainResults = data.results || [];
                    displayDomainSearchResults();
                    if(storedDomainResults.length > 0) {
                        resultsHeader.classList.remove('hidden');
                    }
                    resultContainer.classList.remove('hidden');
                } else {
                    resultContainer.innerHTML = `<p class="no-results">Erro: ${data.error || 'Falha ao pesquisar.'}</p>`;
                    resultContainer.classList.remove('hidden');
                }
            } catch (error) {
                loading.classList.add('hidden');
                resultContainer.innerHTML = `<p class="no-results">Erro de conexão: ${error.message}</p>`;
                resultContainer.classList.remove('hidden');
            }
        });
        
        uniqueFilter.addEventListener('change', () => displayDomainSearchResults());
        protocolFilter.addEventListener('change', () => displayDomainSearchResults());
        simplifyUrlFilter.addEventListener('change', () => displayDomainSearchResults());
        checkStatusBtn.addEventListener('click', () => checkAllUrlStatus('search-domain-result-container', checkStatusBtn));
    }

    // --- PAINEL 3: PESQUISAR HASH ---
    const hashForm = document.getElementById('hash-form');
    let storedHashResults = [];
    if (hashForm) {
        const hashInput = document.getElementById('hash-input');
        const hashResultsArea = document.getElementById('hash-results-area');
        const hashLoading = document.getElementById('hash-loading');
        const hashResultContainer = document.getElementById('hash-result-container');
        const resultsHeader = hashResultsArea.querySelector('.results-header');
        const uniqueFilter = document.getElementById('hash-unique-filter');
        const protocolFilter = document.getElementById('hash-protocol-filter');
        const simplifyUrlFilter = document.getElementById('hash-simplify-url-filter');
        const checkStatusBtn = document.getElementById('check-hash-status-btn');

        hashForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const fileHash = hashInput.value.trim();
            if (!fileHash) return;
            
            hashResultsArea.classList.remove('hidden');
            hashLoading.classList.remove('hidden');
            hashResultContainer.classList.add('hidden');
            resultsHeader.classList.add('hidden');
            uniqueFilter.checked = false;
            protocolFilter.value = 'all';
            simplifyUrlFilter.checked = false;

            try {
                const response = await fetch('/api/hash_search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ hash: fileHash }),
                });
                hashLoading.classList.add('hidden');
                const data = await response.json();
                if (response.ok) {
                    storedHashResults = data.results || [];
                    displayHashResults();
                    if (storedHashResults.length > 0) {
                        resultsHeader.classList.remove('hidden');
                    }
                    hashResultContainer.classList.remove('hidden');
                } else {
                    hashResultContainer.innerHTML = `<p class="no-results">Erro: ${data.error || 'Falha ao buscar.'}</p>`;
                    hashResultContainer.classList.remove('hidden');
                }
            } catch (error) {
                hashLoading.classList.add('hidden');
                hashResultContainer.innerHTML = `<p class="no-results">Erro de conexão: ${error.message}</p>`;
                hashResultContainer.classList.remove('hidden');
            }
        });

        uniqueFilter.addEventListener('change', () => displayHashResults());
        protocolFilter.addEventListener('change', () => displayHashResults());
        simplifyUrlFilter.addEventListener('change', () => displayHashResults());
        checkStatusBtn.addEventListener('click', () => checkAllUrlStatus('hash-result-container', checkStatusBtn));
    }

    // --- FUNÇÕES AUXILIARES ---

    function simplifyUrl(url) {
        if (!url) return 'N/A';
        return url.replace(/^(https?:\/\/)?(www\.)?/, '');
    }

    function displayDomainSearchResults() {
        const container = document.getElementById('search-domain-result-container');
        const uniqueFilter = document.getElementById('domain-unique-filter');
        const protocolFilter = document.getElementById('domain-protocol-filter');
        const simplifyFilter = document.getElementById('domain-simplify-url-filter');
        container.innerHTML = '';
        let resultsToDisplay = storedDomainResults;

        if (uniqueFilter.checked) {
            const uniqueUrls = new Set();
            resultsToDisplay = resultsToDisplay.filter(item => {
                const url = item.task.url;
                if (!uniqueUrls.has(url)) { uniqueUrls.add(url); return true; }
                return false;
            });
        }
        if (protocolFilter.value !== 'all') {
            resultsToDisplay = resultsToDisplay.filter(item => {
                const protocol = protocolFilter.value === 'https' ? 'https://' : 'http://';
                return item.task.url.startsWith(protocol);
            });
        }

        if (resultsToDisplay.length > 0) {
            const table = document.createElement('table');
            table.className = 'result-table';
            table.innerHTML = `<thead><tr><th>URL</th><th>Data</th><th>País</th><th>Status</th></tr></thead>`;
            const tbody = document.createElement('tbody');
            resultsToDisplay.forEach(item => {
                const row = document.createElement('tr');
                const page = item.page;
                const date = new Date(item.task.time).toLocaleString('pt-BR');
                const displayUrl = simplifyFilter.checked ? simplifyUrl(item.task.url) : (item.task.url || 'N/A');
                row.innerHTML = `<td>${displayUrl}</td><td>${date}</td><td>${page.country || 'N/A'}</td><td class="status-cell" data-url="${item.task.url}"></td>`;
                tbody.appendChild(row);
            });
            table.appendChild(tbody);
            container.appendChild(table);
        } else {
            container.innerHTML = `<p class="no-results">Nenhum resultado corresponde aos filtros selecionados.</p>`;
        }
    }

    function displayHashResults() {
        const container = document.getElementById('hash-result-container');
        const uniqueFilter = document.getElementById('hash-unique-filter');
        const protocolFilter = document.getElementById('hash-protocol-filter');
        const simplifyFilter = document.getElementById('hash-simplify-url-filter');
        container.innerHTML = '';
        let resultsToDisplay = storedHashResults;
        
        if (uniqueFilter.checked) {
            const uniqueUrls = new Set();
            resultsToDisplay = resultsToDisplay.filter(item => {
                const url = item.task.url;
                if (!uniqueUrls.has(url)) { uniqueUrls.add(url); return true; }
                return false;
            });
        }
        if (protocolFilter.value !== 'all') {
            resultsToDisplay = resultsToDisplay.filter(item => {
                const protocol = protocolFilter.value === 'https' ? 'https://' : 'http://';
                return item.task.url.startsWith(protocol);
            });
        }
        
        if (resultsToDisplay.length > 0) {
            const table = document.createElement('table');
            table.className = 'result-table';
            table.innerHTML = `<thead><tr><th>URL</th><th>Data</th><th>País</th><th>Status</th></tr></thead>`;
            const tbody = document.createElement('tbody');
            resultsToDisplay.forEach(item => {
                const row = document.createElement('tr');
                const page = item.page;
                const date = new Date(item.task.time).toLocaleString('pt-BR');
                const displayUrl = simplifyFilter.checked ? simplifyUrl(item.task.url) : (item.task.url || 'N/A');
                row.innerHTML = `<td>${displayUrl}</td><td>${date}</td><td>${page.country || 'N/A'}</td><td class="status-cell" data-url="${item.task.url}"></td>`;
                tbody.appendChild(row);
            });
            table.appendChild(tbody);
            container.appendChild(table);
        } else {
            container.innerHTML = `<p class="no-results">Nenhum resultado corresponde aos filtros selecionados.</p>`;
        }
    }

    async function checkAllUrlStatus(containerId, button) {
        button.disabled = true;
        button.textContent = 'Verificando...';
        const container = document.getElementById(containerId);
        const statusCells = container.querySelectorAll('.status-cell');
        
        const promises = Array.from(statusCells).map(async (cell) => {
            const url = cell.dataset.url;
            if (!url) return;
            cell.innerHTML = '<span class="status-checking">...</span>';
            try {
                const response = await fetch('/api/check_status', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url: url }),
                });
                const result = await response.json();
                let statusClass = '';
                let statusText = result.status_code || result.error;
                if (result.status_code) {
                    if (result.status_code >= 200 && result.status_code < 300) statusClass = 'status-ok';
                    else if (result.status_code >= 300 && result.status_code < 400) statusClass = 'status-redirect';
                    else if (result.status_code >= 400 && result.status_code < 500) statusClass = 'status-client-error';
                    else statusClass = 'status-server-error';
                } else {
                    statusClass = 'status-server-error';
                }
                cell.innerHTML = `<span class="${statusClass}">${statusText}</span>`;
            } catch (error) {
                cell.innerHTML = `<span class="status-server-error">Fetch Error</span>`;
            }
        });

        await Promise.all(promises);
        button.disabled = false;
        button.textContent = 'Verificar Status';
    }

    function populateAllTabs(data) {
        const reportWindow = document.getElementById('scan-domain-report-window');
        reportWindow.innerHTML = `
            <div class="tab-nav">
                <button class="tab-button active" data-tab="general-tab">Geral</button>
                <button class="tab-button" data-tab="page-tab">Página</button>
                <button class="tab-button" data-tab="lists-tab">Listas</button>
                <button class="tab-button" data-tab="stats-tab">Estatísticas</button>
                <button class="tab-button" data-tab="verdicts-tab">Vereditos</button>
            </div>
            <div class="tab-content">
                <div id="general-tab" class="tab-pane active"></div>
                <div id="page-tab" class="tab-pane"></div>
                <div id="lists-tab" class="tab-pane"></div>
                <div id="stats-tab" class="tab-pane"></div>
                <div id="verdicts-tab" class="tab-pane"></div>
            </div>`;
        const tabButtons = reportWindow.querySelectorAll('.tab-button');
        const tabPanes = reportWindow.querySelectorAll('.tab-pane');
        tabButtons.forEach(button => {
             button.addEventListener('click', () => {
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                tabPanes.forEach(pane => {
                    pane.classList.remove('active');
                    if (pane.id === button.dataset.tab) pane.classList.add('active');
                });
            });
        });
        populateGeneralTab(data.task, data.page, data.verdicts?.overall);
        populateJsonTab('page-tab', data.page);
        populateJsonTab('lists-tab', data.lists);
        populateJsonTab('stats-tab', data.stats);
        populateJsonTab('verdicts-tab', data.verdicts);
    }

    function populateGeneralTab(task, page, verdict) {
        const pane = document.getElementById('general-tab');
        if (!pane) return;
        const isMalicious = verdict?.malicious || false;
        pane.innerHTML = `<dl class="general-info-grid">
            <dt>URL Analisada</dt> <dd>${task?.url || 'N/A'}</dd>
            <dt>Veredito Geral</dt> <dd class="${isMalicious ? 'malicious' : 'benign'}">${isMalicious ? 'MALICIOSO' : 'BENIGNO'}</dd>
            <dt>IP Principal</dt> <dd>${page?.ip || 'N/A'}</dd>
            <dt>País</dt> <dd>${page?.country || 'N/A'}</dd>
            <dt>Servidor</dt> <dd>${page?.server || 'N/A'}</dd>
            <dt>ASN</dt> <dd>${page?.asnname || 'N/A'}</dd>
        </dl>`;
    }

    function populateJsonTab(tabId, data) {
        const pane = document.getElementById(tabId);
        if (!pane) return;
        pane.innerHTML = '';
        if (data) {
            pane.classList.add('json-viewer');
            pane.appendChild(createJsonTree(data));
        } else {
            pane.innerHTML = '<p>Dados não disponíveis.</p>';
        }
    }

    function createJsonTree(data) {
        if (typeof data !== 'object' || data === null) {
            const valueSpan = document.createElement('span');
            if (typeof data === 'string') { valueSpan.className = 'json-string'; valueSpan.textContent = `"${data}"`; } 
            else if (typeof data === 'number') { valueSpan.className = 'json-number'; valueSpan.textContent = data; } 
            else if (typeof data === 'boolean') { valueSpan.className = 'json-boolean'; valueSpan.textContent = data; } 
            else { valueSpan.className = 'json-null'; valueSpan.textContent = 'null'; }
            return valueSpan;
        }
        const isArray = Array.isArray(data);
        const list = document.createElement('ul');
        const openBrace = document.createElement('span');
        openBrace.className = 'json-brace';
        openBrace.textContent = isArray ? '[' : '{';
        list.before(openBrace);
        const closeBrace = document.createElement('span');
        closeBrace.className = 'json-brace';
        closeBrace.textContent = isArray ? ']' : '}';
        const keys = Object.keys(data);
        keys.forEach((key, index) => {
            const item = document.createElement('li');
            const value = data[key];
            if (typeof value === 'object' && value !== null) {
                const details = document.createElement('details'); details.open = true;
                const summary = document.createElement('summary');
                const keySpan = document.createElement('span'); keySpan.className = 'json-key';
                keySpan.textContent = isArray ? '' : `"${key}": `; summary.appendChild(keySpan);
                const preview = document.createElement('span'); preview.className = 'json-brace';
                preview.textContent = Array.isArray(value) ? `Array[${value.length}]` : `Object`;
                summary.appendChild(preview);
                details.appendChild(summary); details.appendChild(createJsonTree(value));
                item.appendChild(details);
            } else {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'json-item';
                const keySpan = document.createElement('span'); keySpan.className = 'json-key';
                keySpan.textContent = isArray ? '' : `"${key}": `; itemDiv.appendChild(keySpan);
                itemDiv.appendChild(createJsonTree(value)); item.appendChild(itemDiv);
            }
            if (index < keys.length - 1) item.append(',');
            list.appendChild(item);
        });
        list.after(closeBrace);
        return list;
    }
});