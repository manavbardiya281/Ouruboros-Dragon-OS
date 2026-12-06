import asyncio
import time
import socket
import ssl
import json
import urllib.request
import urllib.error
from datetime import datetime
from ..database import get_all_connectors, update_connector_status, add_threat, add_telemetry

def get_ssl_expiry(host, port=443):
    """
    Retrieves SSL certificate expiration and details.
    """
    context = ssl.create_default_context()
    try:
        with socket.create_connection((host, port), timeout=2.0) as sock:
            with context.wrap_socket(sock, server_hostname=host) as ssock:
                cert = ssock.getpeercert()
                # Parse expiration date
                expire_str = cert.get('notAfter')
                expire_date = datetime.strptime(expire_str, '%b %d %H:%M:%S %Y %Z')
                days_left = (expire_date - datetime.utcnow()).days
                issuer = dict(x[0] for x in cert.get('issuer'))
                common_name = issuer.get('commonName', 'Unknown')
                return {
                    "valid": True,
                    "days_left": days_left,
                    "expiry_date": expire_date.isoformat(),
                    "issuer": common_name
                }
    except Exception as e:
        return {
            "valid": False,
            "error": str(e),
            "days_left": 0
        }

def run_security_scan(url_str, connector_type):
    """
    Performs SSL, Header, CORS, and endpoint exposure scans.
    Returns (security_score, security_details_dict).
    """
    score = 100.0
    details = {
        "ssl": {"valid": False, "days_left": 0, "status": "No HTTPS/SSL Check Run"},
        "headers": {},
        "cors": {"wildcard_allowed": False},
        "exposures": []
    }

    # Extract hostname
    try:
        from urllib.parse import urlparse
        parsed = urlparse(url_str)
        host = parsed.hostname
        port = parsed.port or (443 if parsed.scheme == 'https' else 80)
        scheme = parsed.scheme
    except Exception:
        return 0.0, {"error": "Invalid URL format"}

    # 1. SSL/TLS Verification
    if scheme == 'https':
        ssl_info = get_ssl_expiry(host, port)
        details["ssl"] = ssl_info
        if not ssl_info["valid"]:
            score -= 30.0
            details["ssl"]["status"] = "Invalid SSL/TLS Certificate"
        elif ssl_info["days_left"] < 7:
            score -= 15.0
            details["ssl"]["status"] = f"SSL Expiring soon ({ssl_info['days_left']} days left)"
        else:
            details["ssl"]["status"] = "SSL Active and Healthy"
    else:
        score -= 20.0
        details["ssl"]["status"] = "Unencrypted HTTP Protocol (No SSL)"

    # 2. HTTP Security Headers & CORS Checks
    req = urllib.request.Request(
        url_str, 
        headers={'User-Agent': 'Ouroboros-Dragon-OS-Security-Scanner/1.0'}
    )
    
    try:
        with urllib.request.urlopen(req, timeout=2.0) as res:
            headers = res.info()
            
            # Check headers
            hsts = headers.get('Strict-Transport-Security')
            csp = headers.get('Content-Security-Policy')
            xfo = headers.get('X-Frame-Options')
            xcto = headers.get('X-Content-Type-Options')
            rp = headers.get('Referrer-Policy')
            cors = headers.get('Access-Control-Allow-Origin')

            details["headers"] = {
                "HSTS": hsts is not None,
                "CSP": csp is not None,
                "X-Frame-Options": xfo is not None,
                "X-Content-Type-Options": xcto is not None,
                "Referrer-Policy": rp is not None
            }

            # Score calculations
            if not hsts and scheme == 'https':
                score -= 10.0
            if not csp:
                score -= 15.0
            if not xfo:
                score -= 10.0
            if not xcto:
                score -= 5.0
            if not rp:
                score -= 5.0

            # CORS Wildcard check
            if cors == '*':
                details["cors"]["wildcard_allowed"] = True
                if connector_type == 'backend':
                    score -= 15.0 # Sensitive backend shouldn't open CORS *

    except Exception as e:
        details["headers_error"] = str(e)
        score -= 15.0 # URL inaccessible or returned error

    # 3. Sensitive Path Exposure checks (e.g. check .git/config, .env or Swagger UI)
    if host:
        sensitive_paths = [
            ("/.git/config", "Exposed Git Repository"),
            ("/.env", "Exposed Environment Configuration"),
            ("/actuator", "Exposed Spring Actuator"),
            ("/swagger-ui.html", "Exposed API Documentation")
        ]
        for path, threat_desc in sensitive_paths:
            test_url = f"{scheme}://{host}:{port}{path}"
            test_req = urllib.request.Request(test_url, headers={'User-Agent': 'Ouroboros-Security-Probe/1.0'})
            try:
                with urllib.request.urlopen(test_req, timeout=1.0) as sres:
                    if sres.status == 200:
                        details["exposures"].append(path)
                        score -= 20.0
            except Exception:
                pass

    return max(0.0, round(score, 1)), details

async def check_single_connector(conn):
    conn_id = conn['id']
    project_id = conn['project_id']
    conn_type = conn['connector_type']
    config_json = conn['config_json']
    name = conn['name']
    
    try:
        config = json.loads(config_json)
    except Exception:
        update_connector_status(conn_id, 'error', 0, "Invalid JSON configuration")
        return

    start_time = time.time()
    
    # ── URL / API CONNECTORS ──
    if conn_type in ['url', 'api', 'backend', 'frontend']:
        url = config.get('url')
        if not url:
            update_connector_status(conn_id, 'error', 0, "Missing 'url' parameter in config")
            return
            
        try:
            # Check connectivity first
            req = urllib.request.Request(url, headers={'User-Agent': 'Ouroboros-Uptime-Monitor/1.0'})
            with urllib.request.urlopen(req, timeout=2.0) as res:
                res_code = res.status
            
            elapsed = round((time.time() - start_time) * 1000, 1)
            
            # Run security scan
            sec_score, sec_details = run_security_scan(url, conn_type)
            
            status = 'online' if res_code < 400 else 'error'
            err_msg = f"HTTP Status {res_code}" if res_code >= 400 else None
            
            update_connector_status(
                connector_id=conn_id,
                status=status,
                response_time=elapsed,
                error_message=err_msg,
                security_score=sec_score,
                security_details=json.dumps(sec_details)
            )

            # Raise threat alert if security score is critically low
            if sec_score < 70.0:
                add_threat(
                    severity="Warning",
                    name=f"Vulnerable Port/URL Exposure: {name}",
                    description=f"Security scan on {url} returned low score ({sec_score}/100). Check headers and exposed paths.",
                    status="Active",
                    project_id=project_id
                )
                
        except Exception as e:
            elapsed = round((time.time() - start_time) * 1000, 1)
            update_connector_status(
                connector_id=conn_id,
                status='offline',
                response_time=elapsed,
                error_message=str(e),
                security_score=0.0,
                security_details=json.dumps({"error": str(e)})
            )
            add_threat(
                severity="Critical",
                name=f"Connector Offline: {name}",
                description=f"Project connector '{name}' is unreachable. Error: {str(e)}",
                status="Active",
                project_id=project_id
            )

    # ── DATABASE & TCP SOCKET PORTS ──
    elif conn_type in ['database', 'prometheus', 'docker', 'ssh', 'cloud']:
        host = config.get('host', 'localhost')
        port = int(config.get('port', 0))
        
        if not port:
            update_connector_status(conn_id, 'error', 0, "Missing or invalid 'port'")
            return
            
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(1.5)
            result = sock.connect_ex((host, port))
            elapsed = round((time.time() - start_time) * 1000, 1)
            sock.close()
            
            if result == 0:
                update_connector_status(
                    connector_id=conn_id,
                    status='online',
                    response_time=elapsed,
                    security_score=100.0,
                    security_details=json.dumps({"port_open": True})
                )
            else:
                update_connector_status(
                    connector_id=conn_id,
                    status='offline',
                    response_time=elapsed,
                    error_message=f"TCP connection failed with exit code {result}",
                    security_score=0.0,
                    security_details=json.dumps({"port_open": False})
                )
                add_threat(
                    severity="Warning",
                    name=f"Service Port Unreachable: {name}",
                    description=f"Port {port} on {host} did not accept connections.",
                    status="Active",
                    project_id=project_id
                )
        except Exception as e:
            elapsed = round((time.time() - start_time) * 1000, 1)
            update_connector_status(
                connector_id=conn_id,
                status='offline',
                response_time=elapsed,
                error_message=str(e)
            )

async def check_all_connectors_loop():
    """
    Infinitely loops running security and connectivity checks on all connectors.
    """
    while True:
        try:
            connectors = get_all_connectors()
            if connectors:
                tasks = [check_single_connector(conn) for conn in connectors]
                await asyncio.gather(*tasks)
        except Exception as e:
            print(f"Error in connector checking thread: {e}")
            
        await asyncio.sleep(8)
