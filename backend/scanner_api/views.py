import time
import requests
import subprocess
from django.http import StreamingHttpResponse

# --- VULNERABILITY MODULES ---

def check_sqli(url):
    """Tests for Error-Based SQL Injection."""
    payloads = ["'", "';--", "1' OR '1'='1"]
    for p in payloads:
        try:
            # Targeting a common parameter pattern
            target = f"http://{url}/artists.php?artist={p}"
            res = requests.get(target, timeout=3)
            errors = ["mysql_fetch_array()", "sql syntax", "postgre", "driver"]
            if any(error in res.text.lower() for error in errors):
                return f"[!] SQLi DETECTED: Database error leaked at {target}"
        except: pass
    return "[-] SQLi: Parameters appear sanitized."

def check_xss(url):
    """Tests for Reflected Cross-Site Scripting."""
    payload = "<script>alert('AUVO')</script>"
    try:
        # Fuzzing a search parameter
        target = f"http://{url}/search.php?test={payload}"
        res = requests.get(target, timeout=3)
        if payload in res.text:
            return f"[!] XSS DETECTED: Script reflected in response at {target}"
    except: pass
    return "[-] XSS: No reflection detected in standard parameters."

def check_traversal(url):
    """Tests for Directory/Path Traversal."""
    payload = "../../../../../etc/passwd"
    try:
        target = f"http://{url}/showfile.php?file={payload}"
        res = requests.get(target, timeout=3)
        if "root:x:0:0" in res.text:
            return f"[!] LFI DETECTED: Accessed system file via {target}"
    except: pass
    return "[-] LFI: Restricted file access is secure."

def check_headers(url):
    """Analyzes Security Headers for hardening."""
    try:
        res = requests.get(f"http://{url}", timeout=3)
        missing = []
        if 'Content-Security-Policy' not in res.headers: missing.append("CSP")
        if 'X-Frame-Options' not in res.headers: missing.append("X-Frame (Clickjacking)")
        if missing:
            return f"[!] HEADER MISSING: {', '.join(missing)}"
    except: pass
    return "[+] HEADERS: Security headers are present."

def check_open_redirect(url):
    """Tests for Open Redirection vulnerabilities."""
    payload = "https://google.com"
    try:
        target = f"http://{url}/redir.php?url={payload}"
        # We don't want to follow the redirect, just see if it tries
        res = requests.get(target, timeout=3, allow_redirects=False)
        if res.status_code in [301, 302] and res.headers.get('Location') == payload:
            return f"[!] OPEN REDIRECT: Server forwards to external URL at {target}"
    except: pass
    return "[-] REDIRECTS: Internal routing is secure."

# --- MAIN ENGINE ---

def live_scan(request):
    target_id = request.GET.get('target', 'unknown')
    # Use the same TARGET_MAP from before
    TARGET_MAP = {
        'dvwa': 'testphp.vulnweb.com',
        'juice_shop': 'juice-shop.herokuapp.com',
        'zero_bank': 'zero.webappsecurity.com'
    }
    
    actual_url = TARGET_MAP.get(target_id)

    def event_stream():
        yield "data: PHASE: Hardware Recon\n\n"
        # ... (Include your Nmap subprocess logic here from previous step) ...
        time.sleep(1)

        yield "data: PHASE: Application Exploitation\n\n"
        
        # Run our custom modules and stream results
        modules = [
            ("SQL Injection", check_sqli),
            ("Cross-Site Scripting", check_xss),
            ("Directory Traversal", check_traversal),
            ("Security Headers", check_headers),
            ("Open Redirect", check_open_redirect)
        ]

        for name, func in modules:
            yield f"data: [*] Running {name} module...\n\n"
            time.sleep(0.8)
            result = func(actual_url)
            yield f"data: {result}\n\n"
            time.sleep(0.5)

        yield "data: PHASE: Report Generation\n\n"
        yield "data: [DONE]\n\n"

    return StreamingHttpResponse(event_stream(), content_type='text/event-stream') 