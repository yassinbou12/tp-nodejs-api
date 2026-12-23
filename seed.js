const https = require('https');
const fs = require('fs');
const path = require('path');

const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const file = path.join(__dirname, 'posts.json');

function fail(error) {
    console.error('Import impossible :', error.message);
    process.exitCode = 1;
}

function fetchPosts() {
    const request = https.get(API_URL, response => {
        response.on('error', fail);
        if (response.statusCode !== 200) {
            response.resume();
            return fail(new Error('HTTP ' + response.statusCode));
        }
        let data = '';
        response.setEncoding('utf8');
        response.on('data', chunk => { data += chunk; });
        response.on('end', () => {
            try {
                const posts = JSON.parse(data);
                if (!Array.isArray(posts) || !posts.length ||
                    !posts.every(p => Number.isInteger(p.id) && Number.isInteger(p.userId)
                        && typeof p.title === 'string' && typeof p.body === 'string')) {
                    throw new Error('Format de données inattendu');
                }
                savePosts(posts);
            } catch (error) {
                fail(error);
            }
        });
    });
    request.on('error', fail);
    request.setTimeout(15000, () => request.destroy(new Error('Délai dépassé')));
}

function savePosts(posts) {
    fs.writeFile(file + '.tmp', JSON.stringify(posts, null, 2), error => {
        if (error) return fail(error);
        fs.rename(file + '.tmp', file, err => {
            if (err) return fail(err);
            console.log(posts.length + ' publications importées dans posts.json');
        });
    });
}

fetchPosts();
