#!/usr/bin/env python3
import http.server
import socketserver
import socket
import sys
PORT = 8080
MAX_PORT_ATTEMPTS = 20
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        # Quiet down standard request logging to keep the console clean
        pass
def get_free_port(start_port):
    for port in range(start_port, start_port + MAX_PORT_ATTEMPTS):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(('127.0.0.1', port))
                return port
            except socket.error:
                continue
    return None
def start_server():
    port = get_free_port(PORT)
    if port is None:
        print("[-] Error: Could not find a free port to bind the server.")
        sys.exit(1)
    # Allow immediate reuse of the address
    socketserver.TCPServer.allow_reuse_address = True
    
    try:
        with socketserver.TCPServer(("127.0.0.1", port), Handler) as httpd:
            print("=" * 60)
            print("       NEURO-QUANTUM BRAIN SCAN ANALYZER LOCAL SERVER")
            print("=" * 60)
            print(f"[+] Server started successfully on port {port}")
            print(f"[+] Access the web application at:")
            print(f"\n      ==>  http://localhost:{port}  <==\n")
            print("[*] Press Ctrl+C to terminate the server.")
            print("=" * 60)
            
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[-] Server shutting down. Goodbye!")
    except Exception as e:
        print(f"[-] Server error: {e}")
if __name__ == '__main__':
    start_server()
