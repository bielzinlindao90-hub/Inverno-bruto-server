'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { WebSocketServer, WebSocket } = require('ws');
const PORT = Number(process.env.PORT || 10000);
const HOST = '0.0.0.0';
const MAX_PLAYERS = 11;
const rooms = new Map();
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ ok: true, service: 'Inverno Bruto multiplayer', rooms: rooms.size }));
  }
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
  }
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 2048 });
function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
function snapshot(room) { return [...room.values()].map(p => ({ id:p.id, name:p.name, x:p.x, z:p.z })); }
function broadcast(room, data, except=null) {
  for (const p of room.values()) if (p.ws !== except) send(p.ws, data);
}
function leave(ws) {
  const p = ws.player;
  if (!p) return;
  const room = rooms.get(p.room);
  if (room) {
    room.delete(p.id);
    broadcast(room, { type:'players', players:snapshot(room) });
    if (!room.size) rooms.delete(p.room);
  }
  ws.player = null;
}
wss.on('connection', ws => {
  ws.on('message', raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return send(ws,{type:'error',message:'Mensagem inválida.'}); }
    if (!msg || typeof msg.type !== 'string') return;
    if (msg.type === 'join') {
      if (ws.player) leave(ws);
      const roomId = String(msg.room || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,12);
      const name = String(msg.name || '').trim().replace(/[<>\u0000-\u001f]/g,'').slice(0,18);
      if (!roomId || !name) return send(ws,{type:'error',message:'Informe um nome e um código de sala.'});
      let room = rooms.get(roomId);
      if (!room) { room = new Map(); rooms.set(roomId, room); }
      if (room.size >= MAX_PLAYERS) return send(ws,{type:'error',message:'Sala cheia (máximo de 11 jogadores).'});
      const id = Math.random().toString(36).slice(2,10);
      const player = { id, name, room:roomId, x:0, z:0, ws };
      room.set(id, player); ws.player = player;
      send(ws,{type:'joined',id,room:roomId,players:snapshot(room)});
      broadcast(room,{type:'players',players:snapshot(room)},ws);
      return;
    }
    const p = ws.player;
    if (!p) return send(ws,{type:'error',message:'Entre em uma sala primeiro.'});
    if (msg.type === 'move') {
      const x = Number(msg.x), z = Number(msg.z);
      if (!Number.isFinite(x) || !Number.isFinite(z)) return;
      p.x = Math.max(-10000,Math.min(10000,x));
      p.z = Math.max(-10000,Math.min(10000,z));
      broadcast(rooms.get(p.room),{type:'move',id:p.id,x:p.x,z:p.z},ws);
    }
  });
  ws.on('close', () => leave(ws));
  ws.on('error', () => leave(ws));
});
server.listen(PORT, HOST, () => console.log(`Inverno Bruto server listening on ${HOST}:${PORT}`));
