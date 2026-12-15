const db = require("../config/database");

function withImages(note) {
    if (!note) {
        return note;
    }

    let images = [];
    try {
        images = JSON.parse(note.images || "[]");
    } catch (error) {
        console.error(`Unable to parse reviewer images for note ${note.id}:`, error);
    }

    if (!Array.isArray(images) || images.length === 0) {
        images = note.image ? [note.image] : [];
    }

    return { ...note, images };
}

const Note = {
    create: (note) => {
        return new Promise((resolve, reject) => {

            const sql = `
                INSERT INTO notes
                (title, subject, content, image, images, is_public, user_id)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            db.run(
                sql,
                [
                    note.title,
                    note.subject,
                    note.content,
                    note.images[0] || null,
                    JSON.stringify(note.images),
                    note.is_public ? 1 : 0,
                    note.user_id
                ],
                function (error) {

                    if (error) {
                        return reject(error);
                    }

                    resolve({
                        id: this.lastID,
                        ...note,
                        image: note.images[0] || null
                    });
                }
            );
        });
    },

    findAllPublic: () => {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT
                    notes.*,
                    users.name AS author
                FROM notes
                JOIN users ON notes.user_id = users.id
                WHERE notes.is_public = 1
                ORDER BY notes.created_at DESC
            `;

            db.all(sql, [], (error, rows) => {

                if (error) {
                    return reject(error);
                }

                resolve(rows.map(withImages));
            });
        });
    },

    findByUser: (userId) => {
        return new Promise((resolve, reject) => {

            const sql = `
                SELECT
                    notes.*,
                    users.name AS author
                FROM notes
                JOIN users ON notes.user_id = users.id
                WHERE notes.user_id = ?
                ORDER BY notes.created_at DESC
            `;

            db.all(sql, [userId], (error, rows) => {

                if (error) {
                    return reject(error);
                }

                resolve(rows.map(withImages));
            });
        });
    },

    findById: (id) => {
        return new Promise((resolve, reject) => {

            db.get(
                "SELECT * FROM notes WHERE id = ?",
                [id],
                (error, row) => {

                    if (error) {
                        return reject(error);
                    }

                    resolve(withImages(row));
                }
            );
        });
    },

    update: (id, userId, note) => {
        return new Promise((resolve, reject) => {
            db.run(
                `UPDATE notes
                 SET title = ?, subject = ?, content = ?, image = ?, images = ?, is_public = ?
                 WHERE id = ? AND user_id = ?`,
                [
                    note.title,
                    note.subject,
                    note.content,
                    note.images[0] || null,
                    JSON.stringify(note.images),
                    note.is_public ? 1 : 0,
                    id,
                    userId
                ],
                function (error) {
                    if (error) {
                        return reject(error);
                    }

                    resolve({ changes: this.changes });
                }
            );
        });
    },

    delete: (id, userId) => {
        return new Promise((resolve, reject) => {

            db.run(
                "DELETE FROM notes WHERE id = ? AND user_id = ?",
                [id, userId],
                function (error) {

                    if (error) {
                        return reject(error);
                    }

                    resolve({
                        changes: this.changes
                    });
                }
            );
        });
    }

};

module.exports = Note;