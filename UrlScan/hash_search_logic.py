# Ficheiro: hash_search_logic.py

import requests
import os
from dotenv import load_dotenv

load_dotenv()

def get_api_key():
    """Busca a chave da API a partir das variáveis de ambiente."""
    return os.getenv("URLSCAN_API_KEY")

def search_by_hash(file_hash):
    """
    Realiza uma busca no urlscan.io por um hash de arquivo específico.
    """
    api_key = get_api_key()
    if not api_key:
        return {"error": "Chave de API não configurada no servidor."}

    headers = {'API-Key': api_key}
    params = {'q': f'hash:{file_hash}'}
    
    try:
        response = requests.get('https://urlscan.io/api/v1/search/', headers=headers, params=params)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.HTTPError as http_err:
        return {"error": f"Erro HTTP: {http_err}", "status_code": response.status_code}
    except requests.exceptions.RequestException as req_err:
        return {"error": f"Erro de conexão: {req_err}"}