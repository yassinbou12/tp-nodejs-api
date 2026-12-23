const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const os = require('os');

// Charger une copie du serveur pour isoler son fichier de données.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-'));
for (const file of ['server.js', 'postManager.js']) {
    fs.copyFileSync(path.join(__dirname, '..', file), path.join(dir, file));
}
const server = require(path.join(dir, 'server.js'));
const file = path.join(dir, 'posts.json');
fs.writeFileSync(file, '[]');
const post = { userId: 1, title: 'Test', body: 'Été à Agadir' };

function check(method, suffix, status, body) {
    return new Promise((resolve, reject) => {
        const options = { hostname: '127.0.0.1', port: server.address().port,
            path: '/api/posts' + suffix, method, headers: { 'Content-Type': 'application/json' } };
        const req = http.request(options, res => {
            let text = '';
            res.setEncoding('utf8');
            res.on('data', chunk => { text += chunk; });
            res.on('end', () => {
                try {
                    assert.strictEqual(res.statusCode, status);
                    resolve(text && JSON.parse(text));
                } catch (err) { reject(err); }
            });
        });
        req.on('error', reject);
        req.end(typeof body === 'string' ? body : JSON.stringify(body));
    });
}

server.listen(0, '127.0.0.1', async () => {
    try {
        assert.deepStrictEqual(await check('GET', '', 200), []);
        await check('OPTIONS', '', 204);
        await check('POST', '', 400, '{');
        await check('POST', '', 400, {});
        await check('PUT', '', 405, post);
        const created = await Promise.all([1, 2].map(() => check('POST', '', 201, post)));
        assert.notStrictEqual(created[0].id, created[1].id);
        assert.strictEqual((await check('GET', '', 200)).length, 2);
        assert.deepStrictEqual(await check('GET', '/1', 200), { ...post, id: 1 });
        const updated = await check('PUT', '/1', 200, { ...post, title: 'Modifié', id: 5 });
        assert.strictEqual(updated.id, 1);
        assert.strictEqual((await check('GET', '/1', 200)).title, 'Modifié');
        await check('DELETE', '/1', 200);
        await check('GET', '/1', 404);
        await check('DELETE', '/1', 404);
        await check('PUT', '/1', 404, post);
        assert.strictEqual(JSON.parse(fs.readFileSync(file, 'utf8')).length, 1);
        console.log('15 requêtes HTTP validées, persistance vérifiée.');
    } catch (error) {
        console.error(error);
        process.exitCode = 1;
    } finally {
        server.close();
        for (const name of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, name));
        fs.rmdirSync(dir);
    }
});
