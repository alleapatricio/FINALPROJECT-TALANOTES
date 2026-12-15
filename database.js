const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const databaseFolder = path.join(__dirname, "../database");
if (!fs.existsSync(databaseFolder)) {
    fs.mkdirSync(databaseFolder, { recursive: true });
}

const databasePath = path.join(databaseFolder, "talanotes.db");
const db = new sqlite3.Database(databasePath);

function run(sql, parameters = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, parameters, function (error) {
            if (error) {
                reject(error);
            } else {
                resolve(this);
            }
        });
    });
}

function all(sql, parameters = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, parameters, (error, rows) => {
            if (error) {
                reject(error);
            } else {
                resolve(rows);
            }
        });
    });
}

db.ready = (async () => {
    await run("PRAGMA foreign_keys = OFF");
    await run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            profile_photos TEXT NOT NULL DEFAULT '[]',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    let usersMigrated = false;
    let legacyUserIds = new Map();
    const userColumns = await all("PRAGMA table_info(users)");
    const idColumn = userColumns.find((column) => column.name === "id");

    if (!userColumns.some((column) => column.name === "profile_photos")) {
        await run("ALTER TABLE users ADD COLUMN profile_photos TEXT NOT NULL DEFAULT '[]'");
    }

    if (idColumn.type.toUpperCase() !== "INTEGER" || idColumn.pk !== 1) {
        const users = await all("SELECT rowid AS migration_rowid, * FROM users ORDER BY rowid");
        await run("DROP TABLE IF EXISTS users_migrated");
        await run(`
            CREATE TABLE users_migrated (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                profile_photos TEXT NOT NULL DEFAULT '[]',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        for (let index = 0; index < users.length; index += 1) {
            const user = users[index];
            const newId = index + 1;
            await run(
                `INSERT INTO users_migrated (id, name, email, password, created_at)
                 VALUES (?, ?, ?, ?, ?)`,
                [newId, user.name, user.email, user.password, user.created_at]
            );

            if (user.id !== null && user.id !== undefined) {
                legacyUserIds.set(String(user.id), newId);
            }
        }

        await run("DROP TABLE users");
        await run("ALTER TABLE users_migrated RENAME TO users");
        usersMigrated = true;
    }

    await run(`
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            subject TEXT NOT NULL,
            content TEXT NOT NULL,
            image TEXT,
            images TEXT NOT NULL DEFAULT '[]',
            is_public INTEGER DEFAULT 0,
            user_id INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    const existingColumns = await all("PRAGMA table_info(notes)");
    const columns = new Set(existingColumns.map((column) => column.name));

    if (!columns.has("subject")) {
        await run("ALTER TABLE notes ADD COLUMN subject TEXT NOT NULL DEFAULT ''");
        if (columns.has("type")) {
            await run("UPDATE notes SET subject = type WHERE subject = ''");
        }
    }

    if (!columns.has("is_public")) {
        await run("ALTER TABLE notes ADD COLUMN is_public INTEGER NOT NULL DEFAULT 0");
        if (columns.has("shared")) {
            await run("UPDATE notes SET is_public = CASE WHEN shared THEN 1 ELSE 0 END");
        }
    }

    if (!columns.has("user_id")) {
        await run("ALTER TABLE notes ADD COLUMN user_id INTEGER REFERENCES users(id)");
        if (columns.has("author_id")) {
            await run("UPDATE notes SET user_id = author_id");
        }
    }

    if (
        usersMigrated ||
        columns.has("type") ||
        columns.has("shared") ||
        columns.has("author_id")
    ) {
        const notes = await all("SELECT * FROM notes");
        const userRows = await all("SELECT id FROM users");
        const currentUserIds = new Set(userRows.map((user) => Number(user.id)));

        await run("DROP TABLE IF EXISTS notes_migrated");
        await run(`
            CREATE TABLE notes_migrated (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                subject TEXT NOT NULL,
                content TEXT NOT NULL,
                image TEXT,
                images TEXT NOT NULL DEFAULT '[]',
                is_public INTEGER DEFAULT 0,
                user_id INTEGER NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        for (const note of notes) {
            const oldUserId = note.author_id ?? note.user_id;
            const mappedUserId = usersMigrated
                ? legacyUserIds.get(String(oldUserId))
                : oldUserId;
            const userId = Number(mappedUserId);

            if (!Number.isInteger(userId) || !currentUserIds.has(userId)) {
                throw new Error(`Cannot migrate note ${note.id}: its owner account is missing.`);
            }

            await run(
                `INSERT INTO notes_migrated
                    (id, title, subject, content, image, images, is_public, user_id, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    note.id,
                    note.title,
                    note.subject ?? note.type ?? "",
                    note.content,
                    note.image,
                    columns.has("images")
                        ? note.images || "[]"
                        : JSON.stringify(note.image ? [note.image] : []),
                    Number(note.is_public ?? note.shared ?? 0) ? 1 : 0,
                    userId,
                    note.created_at
                ]
            );
        }

        await run("DROP TABLE notes");
        await run("ALTER TABLE notes_migrated RENAME TO notes");
    }

    const currentNoteColumns = await all("PRAGMA table_info(notes)");
    if (!currentNoteColumns.some((column) => column.name === "images")) {
        await run("ALTER TABLE notes ADD COLUMN images TEXT NOT NULL DEFAULT '[]'");
        const legacyNotes = await all(
            "SELECT id, image FROM notes WHERE image IS NOT NULL AND image != ''"
        );
        for (const note of legacyNotes) {
            await run("UPDATE notes SET images = ? WHERE id = ?", [
                JSON.stringify([note.image]),
                note.id
            ]);
        }
    }

    await run("PRAGMA foreign_keys = ON");
    const foreignKeyErrors = await all("PRAGMA foreign_key_check");
    if (foreignKeyErrors.length) {
        throw new Error("Database migration left invalid foreign-key references.");
    }

    console.log("Connected to TalaNotes database!");
})().catch((error) => {
    console.error("Database initialization failed:", error.message);
    throw error;
});

module.exports = db;