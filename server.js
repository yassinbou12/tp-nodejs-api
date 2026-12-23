const http = require('http');
const fs = require('fs');
const path = require('path');
const postManager = require('./postManager');
const PORT = 3000;

function parseJsonBody(request, callback) {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', chunk => {
        if (body.length <= 100000) body += chunk;
    });
    request.on('error', callback);
    request.on('end', () => {
        let data;
        try {
            data = JSON.parse(body);
        } catch (error) {
            return callback(error);
        }
        callback(null, data);
    });
}

const server = http.createServer((request, response) => {
    const pathname = request.url.split('?')[0];
    const method = request.method;
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    response.setHeader('Content-Type', 'application/json; charset=utf-8');

    function send(status, data) {
        response.writeHead(status);
        response.end(JSON.stringify(data));
    }

    function result(err, data) {
        if (err) {
            console.error(err.message);
            return send(500, { error: 'Lecture ou écriture impossible. Vérifiez posts.json.' });
        }
        if (!data) return send(404, { error: 'Publication introuvable' });
        send(method === 'POST' ? 201 : 200, data);
    }

    if (method === 'OPTIONS') return send(204);
    if (method === 'GET' && pathname === '/') {
        return fs.readFile(path.join(__dirname, 'client', 'index.html'), (err, html) => {
            if (err) return send(500, { error: 'Interface indisponible' });
            response.setHeader('Content-Type', 'text/html; charset=utf-8');
            response.end(html);
        });
    }

    const collection = pathname === '/api/posts';
    const match = pathname.match(/^\/api\/posts\/([1-9]\d*)$/);
    if (!collection && !match) return send(404, { error: 'Route non trouvée' });
    const id = match && Number(match[1]);
    if (method === 'GET') {
        if (collection) return postManager.getAllPosts(result);
        return postManager.getPost(id, result);
    }
    if (match && method === 'DELETE') return postManager.deletePost(id, result);
    if ((collection && method === 'POST') || (match && method === 'PUT')) {
        return parseJsonBody(request, (err, data) => {
            if (err) return send(400, { error: 'JSON invalide' });
            if (!data || !Number.isSafeInteger(data.userId) || data.userId < 1 ||
                typeof data.title !== 'string' || !data.title.trim() ||
                typeof data.body !== 'string' || !data.body.trim()) {
                return send(400, { error: 'Auteur, titre et contenu obligatoires' });
            }
            const post = { userId: data.userId, title: data.title.trim(), body: data.body.trim() };
            if (collection) return postManager.insertPost(post, result);
            postManager.updatePost(id, post, result);
        });
    }
    response.setHeader('Allow', collection ? 'GET, POST, OPTIONS' : 'GET, PUT, DELETE, OPTIONS');
    send(405, { error: 'Méthode non autorisée' });
});

if (require.main === module) {
    server.listen(PORT, '127.0.0.1', () => {
        console.log('Interface et API sur http://localhost:' + PORT);
    });
}
module.exports = server;
