const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const page = path.join(__dirname, 'public', 'index.html');
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(page).pipe(res);
});
const wss = new WebSocketServer({ server, maxPayload: 16384 });
wss.on('connection', (ws, req) => {
  ws.room = new URL(req.url, 'http://x').searchParams.get('room') || 'snail';
  ws.on('error', () => {});
  ws.on('message', (data, isBinary) => {
    if (!isBinary) return;
    for (const c of wss.clients)
      if (c !== ws && c.readyState === 1 && c.room === ws.room) c.send(data);
  });
});
server.listen(process.env.PORT || 3000, () => console.log('Denden on', server.address().port));
