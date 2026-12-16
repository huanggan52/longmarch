import json, re, time, os
from http.server import HTTPServer, BaseHTTPRequestHandler
from collections import deque

recent = deque(maxlen=60)

class Feedback(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            n = int(self.headers.get('Content-Length','0'))
            if self.path != '/feedback' or not 0 < n <= 8192 or self.headers.get_content_type() != 'application/json':
                return self.send_error(400)
            data = json.loads(self.rfile.read(n).decode('utf8'))
            text = data['text'].strip()
            version = data['version']
            if not 0 < len(text) <= 500 or not re.fullmatch(r'v\d{1,4}\.\d{1,6}',version):
                return self.send_error(400)
            row = json.dumps(dict(time=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),version=version,text=text),ensure_ascii=False).encode('utf8')
        except (ValueError,KeyError,TypeError,AttributeError):
            return self.send_error(400)
        if len(recent)==60 and time.monotonic()-recent[0]<60:
            return self.send_error(429)
        with open('feedback.jsonl','ab') as file:
            file.write(row+b'\n')
            file.flush()
            os.fsync(file.fileno())
        recent.append(time.monotonic())
        self.send_response(204)
        self.end_headers()

    def setup(self):
        super().setup()
        self.connection.settimeout(5)

HTTPServer(('127.0.0.1',18793),Feedback).serve_forever()
