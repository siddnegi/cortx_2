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

print("=== Day-wise Queries ===\n")

# Get queries grouped by date (only user messages, not AI responses)
query = """
SELECT 
    DATE(m.created_at) as query_date,
    COUNT(*) as queries
FROM messages m
JOIN conversations c ON m.conversation_id = c.id
JOIN users u ON c.user_id = u.id
WHERE m.role = 'user'
AND u.email NOT IN ({})
GROUP BY DATE(m.created_at)
ORDER BY query_date DESC
""".format(','.join(['?' for _ in IGNORE_LIST]))

results = cursor.execute(query, IGNORE_LIST).fetchall()

print("Date,Queries")

for row in results:
    date, count = row
    print(f"{date},{count}")

print(f"\nTotal Production Queries: {sum(r[1] for r in results)}")
print(f"(Excluded {len(IGNORE_LIST)} test/dev users)")

conn.close()
