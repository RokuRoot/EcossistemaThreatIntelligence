# Ficheiro: backend/app.py

from flask import Flask, jsonify, request, render_template, redirect, url_for
from flask_cors import CORS # <-- 1. IMPORTAR CORS
import requests
from urllib3.exceptions import InsecureRequestWarning
from UrlScan import scan_tool_logic, hash_search_logic, domain_search_logic

requests.packages.urllib3.disable_warnings(category=InsecureRequestWarning)

app = Flask(__name__)
CORS(app) # <-- 2. APLICAR CORS A TODA A APLICAÇÃO


# --- APIs (sem alterações) ---
@app.route("/api/scan", methods=["POST"])
def perform_scan():
    data = request.get_json()
    url_to_scan = data.get("domain", "")
    if not url_to_scan.startswith(('http://', 'https://')):
        url_to_scan = 'http://' + url_to_scan
    result = scan_tool_logic.run_full_scan(url_to_scan)
    if "error" in result:
        return jsonify(result), 500
    return jsonify(result)

@app.route("/api/hash_search", methods=["POST"])
def perform_hash_search():
    data = request.get_json()
    file_hash = data.get("hash", "")
    if not file_hash:
        return jsonify({"error": "Hash não fornecido."}), 400
    result = hash_search_logic.search_by_hash(file_hash)
    if "error" in result:
        return jsonify(result), result.get("status_code", 500)
    return jsonify(result)

@app.route("/api/domain_search", methods=["POST"])
def perform_domain_search():
    data = request.get_json()
    domain_to_search = data.get("domain", "")
    if not domain_to_search:
        return jsonify({"error": "Domínio não fornecido."}), 400
    result = domain_search_logic.search_by_domain(domain_to_search)
    if "error" in result:
        return jsonify(result), result.get("status_code", 500)
    return jsonify(result)

@app.route("/api/check_status", methods=["POST"])
def check_url_status():
    data = request.get_json()
    url_to_check = data.get("url")
    if not url_to_check:
        return jsonify({"error": "URL não fornecida."}), 400
    try:
        response = requests.head(url_to_check, timeout=10, allow_redirects=True, verify=False)
        return jsonify({"status_code": response.status_code})
    except requests.exceptions.Timeout:
        return jsonify({"error": "Timeout"})
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Connection Error"})
    except requests.exceptions.RequestException:
        return jsonify({"error": "Request Error"})

if __name__ == "__main__":
    app.run(debug=True, port=5000) # Definimos a porta para 5000