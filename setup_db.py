import sqlite3

def init_db():
    conn = sqlite3.connect('database.db')
    c = conn.cursor()

    # Create users table
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE
        )
    ''')

    # Create posts table
    c.execute('''
        CREATE TABLE IF NOT EXISTS posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            content TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')

    # Insert some dummy users for Europe
    c.execute("INSERT OR IGNORE INTO users (username) VALUES ('Hans_DE')")
    c.execute("INSERT OR IGNORE INTO users (username) VALUES ('Marie_FR')")
    c.execute("INSERT OR IGNORE INTO users (username) VALUES ('Luigi_IT')")
    c.execute("INSERT OR IGNORE INTO users (username) VALUES ('Sofia_ES')")

    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully.")
