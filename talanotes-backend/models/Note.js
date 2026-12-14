const db = require("../config/database");
const Note = {

    // it create a reviewer
    create: (note) => {
        return new Promise((resolve, reject) => {

            const sql = `
                INSERT INTO notes
                (title, subject, content, image, is_public, user_id)
                VALUES (?, ?, ?, ?, ?, ?)
            `;

            db.run(
                sql,
                [
                    note.title,
                    note.subject,
                    note.content,
                    note.image || null,
                    note.is_public ? 1 : 0,
                    note.user_id
                ],
                function (error) {

                    if (error) {
                        return reject(error);
                    }

                    resolve({
                        id: this.lastID,
                        ...note
                    });
                }
            );
        });
    },

    // it get the public reviewers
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

                resolve(rows);
            });
        });
    },

    // it get the reviewers belonging to a user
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

                resolve(rows);
            });
        });
    },

    // it find a reviewer by ID
    findById: (id) => {
        return new Promise((resolve, reject) => {

            db.get(
                "SELECT * FROM notes WHERE id = ?",
                [id],
                (error, row) => {

                    if (error) {
                        return reject(error);
                    }

                    resolve(row);
                }
            );
        });
    },

    update: (id, userId, note) => {
        return new Promise((resolve, reject) => {
            db.run(
                `UPDATE notes
                 SET title = ?, subject = ?, content = ?, image = ?, is_public = ?
                 WHERE id = ? AND user_id = ?`,
                [
                    note.title,
                    note.subject,
                    note.content,
                    note.image || null,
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

    // it delete a reviewer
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