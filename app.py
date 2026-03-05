import sqlite3
from flask import Flask, render_template, request, redirect, url_for, g

app = Flask(__name__)
DATABASE = 'database.db'

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
    return db

@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

@app.route('/')
def index():
    db = get_db()
    cur = db.cursor()
    cur.execute('''
        SELECT posts.id, posts.content, posts.timestamp, users.username
        FROM posts
        JOIN users ON posts.user_id = users.id
        ORDER BY posts.timestamp DESC
    ''')
    posts = cur.fetchall()

    cur.execute('SELECT id, username FROM users')
    users = cur.fetchall()

    return render_template('index.html', posts=posts, users=users)

@app.route('/create', methods=['POST'])
def create_post():
    if request.method == 'POST':
        user_id = request.form['user_id']
        content = request.form['content']

        if not user_id or not content:
            return "User ID and Content are required", 400

        db = get_db()
        cur = db.cursor()
        cur.execute('INSERT INTO posts (user_id, content) VALUES (?, ?)', (user_id, content))
        db.commit()

    return redirect(url_for('index'))

if __name__ == '__main__':
    app.run(debug=True, port=3000, host='0.0.0.0')
