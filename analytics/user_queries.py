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

print("=== User Query Statistics ===\n")

# Get query count per user (counting user messages/questions)
query = """
SELECT 
    u.full_name,
    u.email,
    COUNT(m.id) as query_count
FROM users u
LEFT JOIN conversations c ON u.id = c.user_id
LEFT JOIN messages m ON c.id = m.conversation_id AND m.role = 'user'
GROUP BY u.id, u.full_name, u.email
ORDER BY query_count DESC
"""

results = cursor.execute(query).fetchall()

# Filter out ignored users
filtered_results = [row for row in results if row[1] not in IGNORE_LIST]

print("Name,Email,Queries")

for row in filtered_results:
    name, email, count = row
    print(f"{name},{email},{count}")

print(f"\nTotal Users: {len(filtered_results)}")
print(f"Total Queries: {sum(r[2] for r in filtered_results)}")
print(f"(Excluded {len(results) - len(filtered_results)} test/dev users from metrics)")

conn.close()
