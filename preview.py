"""Local preview, not used by the published site.

  python preview.py        start the server at http://localhost:8780
  python preview.py open   show the preview in Chrome, without making a second tab

An open localhost tab reloads itself when a file changes, and a newer tab closes
older ones. http://127.0.0.1:8780 serves the plain site with none of this.
"""
import io
import json
import os
import subprocess
import sys
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).parent
URL = 'http://localhost:8780/'
tabs = []  # newest last

SCRIPT = """<script>
(() => {
  const events = new EventSource('/__events');
  const key = 'preview-scroll';
  events.addEventListener('reload', () => { sessionStorage.setItem(key, scrollY); location.reload(); });
  events.addEventListener('close', () => {
    events.close();
    window.close();
    // Chrome only lets a page close itself in some cases, so say so if it stayed.
    setTimeout(() => { document.title = 'Old preview'; document.body.innerHTML = '<p style="padding:40px">A newer preview tab is open. You can close this one.</p>'; }, 300);
  });
  const y = sessionStorage.getItem(key);
  if (y === null) return;
  sessionStorage.removeItem(key);
  const wait = setInterval(() => {
    if (!document.querySelector('#page > section')) return;
    clearInterval(wait);
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    scrollTo({ top: +y, behavior: 'instant' });
  }, 50);
})();
</script>"""


def stamp():
    files = (p for p in ROOT.rglob('*') if p.is_file() and '.git' not in p.parts)
    return max(p.stat().st_mtime for p in files)


class Preview(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_head(self):
        path = self.path.split('?')[0]
        local = self.headers.get('Host', '').startswith('localhost')
        if local and path in ('/', '/index.html'):
            body = (ROOT / 'index.html').read_text(encoding='utf-8').replace('</body>', SCRIPT + '</body>').encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            return io.BytesIO(body)
        return super().send_head()

    def do_GET(self):
        if self.path == '/__tabs':
            body = json.dumps(len(tabs)).encode()
            self.send_response(200)
            self.end_headers()
            self.wfile.write(body)
        elif self.path == '/__events':
            self.events()
        else:
            super().do_GET()

    def events(self):
        self.send_response(200)
        self.send_header('Content-Type', 'text/event-stream')
        self.end_headers()
        me = object()
        tabs.append(me)
        seen = stamp()
        try:
            while True:
                if tabs[-1] is not me:
                    self.wfile.write(b'event: close\ndata: 1\n\n')
                    return
                now = stamp()
                if now != seen:
                    time.sleep(1)  # let a set of edits finish
                    seen = stamp()
                    self.wfile.write(b'event: reload\ndata: 1\n\n')
                else:
                    self.wfile.write(b': still here\n\n')
                self.wfile.flush()
                time.sleep(1)
        except OSError:
            pass  # the tab was closed
        finally:
            tabs.remove(me)


def open_preview():
    with urlopen(URL + '__tabs', timeout=5) as res:
        count = json.load(res)
    if count:
        print('Preview tab already open; it refreshes itself.')
        if os.name == 'nt':  # bring it forward
            subprocess.run(['powershell', '-NoProfile', '-Command', "(New-Object -ComObject WScript.Shell).AppActivate('Bhanu Wattegama') | Out-Null"])
        return
    chrome = next((p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe') if os.path.exists(p)), None)
    if chrome:
        subprocess.Popen([chrome, URL])
    else:
        import webbrowser
        webbrowser.open(URL)
    print('Opened a preview tab.')


if __name__ == '__main__':
    if sys.argv[1:] == ['open']:
        open_preview()
    else:
        print('Preview at ' + URL)
        ThreadingHTTPServer(('127.0.0.1', 8780), partial(Preview, directory=str(ROOT))).serve_forever()
