const assert = require('assert');
const posts = require('../posts.json');
assert.strictEqual(posts.length, 100);
assert.strictEqual(new Set(posts.map(p => p.id)).size, 100);
assert(posts.every(p => p.title && p.body && p.userId));
console.log('Import vérifié : 100 publications avec des identifiants distincts.');
