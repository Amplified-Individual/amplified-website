"""Static server with HTTP Range support, so MP4 seeking works locally.
Usage: python3 scripts/serve.py [port]   (serves ./dist)"""
import http.server, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dist')

def parse_range(value, size):
    match = re.fullmatch(r'bytes=(\d*)-(\d*)', value.strip())
    if not match or size <= 0:
        raise ValueError('Unsatisfiable range')
    first, last = match.groups()
    if not first:
        if not last or int(last) <= 0:
            raise ValueError('Unsatisfiable suffix range')
        return max(0, size - int(last)), size - 1
    start = int(first)
    end = min(int(last) if last else size - 1, size - 1)
    if start >= size or start > end:
        raise ValueError('Unsatisfiable range')
    return start, end

class RangeHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def send_head(self):
        self._remaining = None
        rng = self.headers.get('Range')
        path = self.translate_path(self.path)
        if not rng or os.path.isdir(path) or not os.path.exists(path):
            return super().send_head()
        size = os.path.getsize(path)
        try:
            start, end = parse_range(rng, size)
        except ValueError:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        f = open(path, 'rb'); f.seek(start)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        self._remaining = end - start + 1
        return f
    def copyfile(self, source, outputfile):
        remaining = getattr(self, '_remaining', None)
        if remaining is None: return super().copyfile(source, outputfile)
        while remaining > 0:
            chunk = source.read(min(65536, remaining))
            if not chunk: break
            outputfile.write(chunk); remaining -= len(chunk)
        self._remaining = None

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f'Serving dist/ on http://localhost:{port}')
    http.server.ThreadingHTTPServer(('', port), RangeHandler).serve_forever()
