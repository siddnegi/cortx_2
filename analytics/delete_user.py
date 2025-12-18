import sqlite3
import sys

if len(sys.argv) < 2:
    print("Usage: python delete_user.py <email>")
    print("Example: python delete_user.py test@example.com")
    sys.exit(1)

email = sys.argv[1]

conn = sqlite3.connect('cortx_ai.db')
cursor = conn.cursor()

# Check if user exists
user = cursor.execute("SELECT id, full_name, email FROM users WHERE email = ?", (email,)).fetchone()

if not user:
    print(f"❌ User with email '{email}' not found")
    conn.close()
    sys.exit(1)

user_id, name, user_email = user
print(f"Found user: {name} ({user_email})")
print(f"User ID: {user_id}")

# Get counts of related data
conv_count = cursor.execute("SELECT COUNT(*) FROM conversations WHERE user_id = ?", (user_id,)).fetchone()[0]
msg_count = cursor.execute("SELECT COUNT(*) FROM messages WHERE conversation_id IN (SELECT id FROM conversations WHERE user_id = ?)", (user_id,)).fetchone()[0]

print(f"\nRelated data:")
print(f"  - {conv_count} conversations")
print(f"  - {msg_count} messages")

confirm = input(f"\n⚠️  Delete this user and all related data? (yes/no): ")

if confirm.lower() != 'yes':
    print("❌ Deletion cancelled")
    conn.close()
    sys.exit(0)

# Delete in order (messages -> conversations -> user)
cursor.execute("DELETE FROM messages WHERE conversation_id IN (SELECT id FROM conversations WHERE user_id = ?)", (user_id,))
cursor.execute("DELETE FROM conversations WHERE user_id = ?", (user_id,))
cursor.execute("DELETE FROM otp_codes WHERE email = ?", (email,))
cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))

conn.commit()
conn.close()

print(f"\n✅ User '{name}' and all related data deleted successfully")
