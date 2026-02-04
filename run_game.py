import http.server
import socketserver
import webbrowser
import os
import sys

# Ensure we are in the script's directory
os.chdir(os.path.dirname(os.path.abspath(__file__)))

PORT = 8000
Handler = http.server.SimpleHTTPRequestHandler

# Allow port reuse to avoid 'Address already in use' errors
class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True

print(f"Starting Gomoku Web Server...")
try:
    with ReusableTCPServer(("", PORT), Handler) as httpd:
        url = f"http://localhost:{PORT}"
        print(f"Game running at: {url}")
        print("Press Ctrl+C to stop the server.")
        
        # Open the browser automatically
        webbrowser.open(url)
        
        httpd.serve_forever()
except OSError as e:
    if "Address already in use" in str(e):
        print(f"Error: Port {PORT} is already in use.")
        print("Please verify if another server is running or try again in a few seconds.")
    else:
        print(f"Error: {e}")
except KeyboardInterrupt:
    print("\nServer stopped. Goodbye!")
