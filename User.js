const db = require("../config/database");

const User = {
    create(name, email, password) {

        return new Promise((resolve, reject) => {

            const sql = `
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?) `;

            db.run(sql, [name, email, password], function (error) {

                if (error) {
                    reject(error);
                } else {
                    resolve({
                        id: this.lastID,
                        name,
                        email
                    });
                }
            });
        });
    },

    findByEmail(email) {
        return new Promise((resolve, reject) => {

            db.get(
                "SELECT * FROM users WHERE email = ?",
                [email],
                (error, user) => {

                    if (error) {
                        reject(error);
                    } else {
                        resolve(user);
                    }
                }
            );
        });
    },

    findById(id) {
        return new Promise((resolve, reject) => {

            db.get(
                "SELECT id, name, email, profile_photos, created_at FROM users WHERE id = ?",
                [id],
                (error, user) => {

                    if (error) {
                        reject(error);
                    } else {
                        resolve(user);
                    }
                }
            );
        });
    },

    updateProfilePhotos(id, photos) {
        return new Promise((resolve, reject) => {
            db.run(
                "UPDATE users SET profile_photos = ? WHERE id = ?",
                [JSON.stringify(photos), id],
                function (error) {
                    if (error) {
                        reject(error);
                    } else {
                        resolve({ changes: this.changes });
                    }
                }
            );
        });
    },

    deleteById(id) {
        return new Promise((resolve, reject) => {
            db.run(
                "DELETE FROM users WHERE id = ?",
                [id],
                function (error) {
                    if (error) {
                        reject(error);
                    } else {
                        resolve({ changes: this.changes });
                    }
                }
            );
        });
    }

};

module.exports = User;