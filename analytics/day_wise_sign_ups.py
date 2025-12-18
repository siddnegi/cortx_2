import sqlite3
from datetime import datetime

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

print("=== Day-wise Sign-ups ===\n")

# Get signups grouped by date
query = """
SELECT 
    DATE(u.created_at) as signup_date,
    COUNT(*) as signups
FROM users u
WHERE u.email NOT IN ({})
GROUP BY DATE(u.created_at)
ORDER BY signup_date DESC
""".format(','.join(['?' for _ in IGNORE_LIST]))

results = cursor.execute(query, IGNORE_LIST).fetchall()

print("Date,Signups")

for row in results:
    date, count = row
    print(f"{date},{count}")

print(f"\nTotal Production Signups: {sum(r[1] for r in results)}")
print(f"(Excluded {len(IGNORE_LIST)} test/dev users)")

conn.close()
