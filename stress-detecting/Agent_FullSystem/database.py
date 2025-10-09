import json
from pathlib import Path

DATA_DIR = Path('data')
DATA_DIR.mkdir(exist_ok=True)

def load_json(filename):
    path = DATA_DIR / filename
    if path.exists():
        with open(path, 'r') as f:
            return json.load(f)
    return []

def save_json(filename, data):
    path = DATA_DIR / filename
    with open(path, 'w') as f:
        json.dump(data, f, indent=2, default=str)

# "Database" as in-memory/list storage, persisted to JSON
users_db = load_json('users.json')
students_db = load_json('students.json')
feedbacks_db = load_json('feedbacks.json')
anonymous_messages_db = load_json('anonymous_messages.json')
counseling_requests_db = load_json('counseling_requests.json')
admin_requests_db = load_json('admin_requests.json')
stress_histories_db = load_json('stress_histories.json')

def commit_changes():
    save_json('users.json', users_db)
    save_json('students.json', students_db)
    save_json('feedbacks.json', feedbacks_db)
    save_json('anonymous_messages.json', anonymous_messages_db)
    save_json('counseling_requests.json', counseling_requests_db)
    save_json('admin_requests.json', admin_requests_db)
    save_json('stress_histories.json', stress_histories_db)

# Simple dependency to get "DB"
def get_db():
    return None  # Since no session, but to match dependency
