# Ficheiro: scan_tool_logic.py

import requests
import json
import time
import os
from dotenv import load_dotenv

load_dotenv()

API_BASE_URL = "https://urlscan.io/api/v1"
POLLING_INTERVAL_SECONDS = 10
MAX_POLLING_ATTEMPTS = 15

def get_api_key():
    return os.getenv("URLSCAN_API_KEY")

def run_full_scan(url_to_scan):
    api_key = get_api_key()
    if not api_key:
        return {"error": "Chave de API não configurada no servidor."}

    headers_post = {"API-Key": api_key, "Content-Type": "application/json"}
    payload = {"url": url_to_scan, "visibility": "public"}
    
    try:
        response = requests.post(f"{API_BASE_URL}/scan/", headers=headers_post, data=json.dumps(payload))
        response.raise_for_status()
        scan_uuid = response.json().get("uuid")
        if not scan_uuid:
            return {"error": "Não foi possível obter o UUID do scan."}
    except requests.exceptions.RequestException as e:
        return {"error": f"Erro ao submeter o scan: {e}"}

    result_url = f"{API_BASE_URL}/result/{scan_uuid}/"
    headers_get = {"API-Key": api_key}
    
    for _ in range(MAX_POLLING_ATTEMPTS):
        time.sleep(POLLING_INTERVAL_SECONDS)
        try:
            res = requests.get(result_url, headers=headers_get)
            if res.status_code == 200:
                return res.json()
            if res.status_code != 404:
                res.raise_for_status()
        except requests.exceptions.RequestException as e:
            return {"error": f"Erro ao buscar o resultado: {e}"}
            
    return {"error": "Tempo de espera excedido para o resultado do scan."}