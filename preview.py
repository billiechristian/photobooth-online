"""Run the three local booth previews together. Stop with Ctrl+C."""
from contextlib import ExitStack
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Event, Thread

ROOT = Path(__file__).resolve().parent


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if self.path == "/":
            self.send_response(302)
            self.send_header("Location", f"/?design={self.server.design}")
            self.end_headers()
        else:
            super().do_GET()


if __name__ == "__main__":
    with ExitStack() as stack:
        servers = []
        for port, design in enumerate(("postcard", "midnight", "candy"), start=8101):
            server = stack.enter_context(ThreadingHTTPServer(("127.0.0.1", port), Preview))
            server.design = design
            servers.append(server)
        for server in servers:
            Thread(target=server.serve_forever, daemon=True).start()
            stack.callback(server.shutdown)
            print(f"{server.design}: http://localhost:{server.server_port}/", flush=True)
        print("Compare: http://localhost:8101/christmas/compare.html", flush=True)
        try:
            Event().wait()
        except KeyboardInterrupt:
            pass
