const fs = require('fs');
const path = require('path');
const POSTS_FILE = path.join(__dirname, 'posts.json');

function getAllPosts(callback) {
    fs.readFile(POSTS_FILE, 'utf8', (err, data) => {
        if (err) return callback(err);
        let posts;
        try {
            posts = JSON.parse(data);
            if (!Array.isArray(posts)) throw new Error('Tableau attendu');
        } catch (error) {
            return callback(error);
        }
        callback(null, posts);
    });
}

function getPost(id, callback) {
    getAllPosts((err, posts) => {
        if (err) return callback(err);
        callback(null, posts.find(p => p.id === id));
    });
}

function savePosts(posts, callback) {
    const temp = POSTS_FILE + '.tmp';
    fs.writeFile(temp, JSON.stringify(posts, null, 2), err => {
        if (err) return callback(err);
        fs.rename(temp, POSTS_FILE, callback);
    });
}

// Sérialiser les modifications pour éviter de perdre deux écritures simultanées.
const queue = [];
function modify(change, callback) {
    queue.push(() => {
        function done(err, result) {
            queue.shift();
            if (queue.length) queue[0]();
            callback(err, result);
        }
        getAllPosts((err, posts) => {
            if (err) return done(err);
            const result = change(posts);
            if (!result) return done(null, null);
            savePosts(posts, error => done(error, result));
        });
    });
    if (queue.length === 1) queue[0]();
}

function insertPost(newPost, callback) {
    modify(posts => {
        const id = posts.reduce((max, p) => Math.max(max, p.id), 0) + 1;
        const post = { ...newPost, id };
        posts.push(post);
        return post;
    }, callback);
}

function updatePost(id, updatedPost, callback) {
    modify(posts => {
        const index = posts.findIndex(p => p.id === id);
        if (index < 0) return null;
        posts[index] = { ...updatedPost, id };
        return posts[index];
    }, callback);
}

function deletePost(id, callback) {
    modify(posts => {
        const index = posts.findIndex(p => p.id === id);
        if (index < 0) return null;
        return posts.splice(index, 1)[0];
    }, callback);
}

module.exports = { getAllPosts, getPost, insertPost, updatePost, deletePost };
