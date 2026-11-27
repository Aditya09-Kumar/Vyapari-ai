#!/usr/bin/env python3
"""
Vyapari AI - Local Development & Production Server
Serves static assets on port 3000 with CORS and appropriate MIME types.
Starts without any external dependencies or secret keys.
"""

import http.server
import socketserver
import os
import sys

PORT = int(os.environ.get("PORT", 3000))
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class VyapariHTTPHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Enable CORS and caching headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()

if __name__ == '__main__':
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(("", PORT), VyapariHTTPHandler) as httpd:
        print(f"=======================================================")
        print(f"  VYAPARI AI – Bharat Ke Vyapariyon Ki Awaaz 🇮🇳")
        print(f"  Running at: http://localhost:{PORT}")
        print(f"  Zero secret keys required. Fully functional.")
        print(f"=======================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down Vyapari AI server.")
            sys.exit(0)
