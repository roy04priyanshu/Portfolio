const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const db = require('./database');

const PORT = process.env.PORT || 3000;
const clientFolder = path.join(__dirname, '..', 'client');

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function serveFile(req, res) {
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = filePath.split('?')[0];

  const fullPath = path.join(clientFolder, filePath);

  if (!fullPath.startsWith(clientFolder)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end('File not found');
      return;
    }

    const ext = path.extname(fullPath);
    const types = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript'
    };

    res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain' });
    res.end(data);
  });
}

async function handleApi(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean);

  if (req.method === 'GET' && url.pathname === '/api/projects') {
    const projects = db.prepare('SELECT * FROM projects ORDER BY id DESC').all();
    sendJson(res, 200, projects);
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/projects') {
    const body = await readBody(req);

    if (!body.title || !body.description || !body.tech_stack) {
      sendJson(res, 400, { error: 'Title, description and tech stack are required.' });
      return;
    }

    db.prepare(`
      INSERT INTO projects (title, description, tech_stack, live_url, github_url)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      body.title.trim(),
      body.description.trim(),
      body.tech_stack.trim(),
      body.live_url || '',
      body.github_url || ''
    );

    sendJson(res, 201, { message: 'Project added successfully.' });
    return;
  }

  if (req.method === 'DELETE' && parts[0] === 'api' && parts[1] === 'projects' && parts[2]) {
    const id = Number(parts[2]);

    if (!id) {
      sendJson(res, 400, { error: 'Project id is not valid.' });
      return;
    }

    const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);

    if (result.changes === 0) {
      sendJson(res, 404, { error: 'Project not found.' });
      return;
    }

    sendJson(res, 200, { message: 'Project deleted successfully.' });
    return;
  }

  if (req.method === 'PUT' && parts[0] === 'api' && parts[1] === 'projects' && parts[2]) {
    const id = Number(parts[2]);
    const body = await readBody(req);

    if (!id) {
      sendJson(res, 400, { error: 'Project id is not valid.' });
      return;
    }

    if (!body.title || !body.description || !body.tech_stack) {
      sendJson(res, 400, { error: 'Title, description and tech stack are required.' });
      return;
    }

    const result = db.prepare(`
      UPDATE projects
      SET title = ?, description = ?, tech_stack = ?, live_url = ?, github_url = ?
      WHERE id = ?
    `).run(
      body.title.trim(),
      body.description.trim(),
      body.tech_stack.trim(),
      body.live_url || '',
      body.github_url || '',
      id
    );

    if (result.changes === 0) {
      sendJson(res, 404, { error: 'Project not found.' });
      return;
    }

    sendJson(res, 200, { message: 'Project updated successfully.' });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/skills') {
    const skills = db.prepare('SELECT * FROM skills ORDER BY id DESC').all();
    sendJson(res, 200, skills);
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/skills') {
    const body = await readBody(req);

    if (!body.name || !body.category) {
      sendJson(res, 400, { error: 'Skill name and category are required.' });
      return;
    }

    db.prepare('INSERT INTO skills (name, category) VALUES (?, ?)').run(
      body.name.trim(),
      body.category.trim()
    );

    sendJson(res, 201, { message: 'Skill added successfully.' });
    return;
  }

  if (req.method === 'DELETE' && parts[0] === 'api' && parts[1] === 'skills' && parts[2]) {
    const id = Number(parts[2]);

    if (!id) {
      sendJson(res, 400, { error: 'Skill id is not valid.' });
      return;
    }

    const result = db.prepare('DELETE FROM skills WHERE id = ?').run(id);

    if (result.changes === 0) {
      sendJson(res, 404, { error: 'Skill not found.' });
      return;
    }

    sendJson(res, 200, { message: 'Skill deleted successfully.' });
    return;
  }

  if (req.method === 'PUT' && parts[0] === 'api' && parts[1] === 'skills' && parts[2]) {
    const id = Number(parts[2]);
    const body = await readBody(req);

    if (!id) {
      sendJson(res, 400, { error: 'Skill id is not valid.' });
      return;
    }

    if (!body.name || !body.category) {
      sendJson(res, 400, { error: 'Skill name and category are required.' });
      return;
    }

    const result = db.prepare('UPDATE skills SET name = ?, category = ? WHERE id = ?').run(
      body.name.trim(),
      body.category.trim(),
      id
    );

    if (result.changes === 0) {
      sendJson(res, 404, { error: 'Skill not found.' });
      return;
    }

    sendJson(res, 200, { message: 'Skill updated successfully.' });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/contact') {
    const body = await readBody(req);

    if (!body.name || !body.email || !body.message) {
      sendJson(res, 400, { error: 'Name, email and message are required.' });
      return;
    }

    db.prepare('INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)').run(
      body.name.trim(),
      body.email.trim(),
      'Portfolio message',
      body.message.trim()
    );

    sendJson(res, 201, { message: 'Message saved successfully.' });
    return;
  }

  sendJson(res, 404, { error: 'API route not found.' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname.startsWith('/api')) {
    await handleApi(req, res, url);
    return;
  }

  serveFile(req, res);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} is already in use.`);
    console.log('Close the old server terminal, or run this command to use another port:');
    console.log('set PORT=4000 && npm start');
    return;
  }

  throw error;
});

server.listen(PORT, () => {
  console.log(`Portfolio running at http://localhost:${PORT}`);
});
