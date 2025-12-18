import sqlite3

# Ignore list - test/development users to exclude from metrics
IGNORE_LIST = [
    'swarsatkn@gmail.com',
    'siddharthnegi58@gmail.com',
    'swrstnth@gmail.com',
    'alldata2206@gmail.com',
    'jagmohansinghnegi@yahoo.com',
    'nathswarsat@gmail.com'
]

conn = sqlite3.connect('cortx_ai.db')
cursor = conn.cursor()

# List all tables
print("=== Tables in Database ===")
tables = cursor.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
for table in tables:
    print(f"  - {table[0]}")

print("\n=== Users (Production Only) ===")
print("ID,Email,Name,Specialty,License Number,Signup Date")
try:
    users = cursor.execute("SELECT id, email, full_name, specialty, license_number, created_at FROM users").fetchall()
    
    # Filter out ignored users
    filtered_users = [user for user in users if user[1] not in IGNORE_LIST]
    
    for user in filtered_users:
        license_num = user[4] if user[4] else ""
        signup_date = user[5] if user[5] else ""
        print(f"{user[0]},{user[1]},{user[2]},{user[3]},{license_num},{signup_date}")
    
    print(f"\nTotal Production Users: {len(filtered_users)}")
    print(f"(Excluded {len(users) - len(filtered_users)} test/dev users)")
except Exception as e:
    print(f"Error: {e}")

conn.close()