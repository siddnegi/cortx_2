"""
Script to query and explore cortx_ai.db database
Shows conversations, messages, and references for any chat session
"""
import sqlite3
import json
from datetime import datetime
from typing import Optional

DB_PATH = "cortx_ai.db"

def connect_db():
    """Connect to the database"""
    return sqlite3.connect(DB_PATH)

def list_all_conversations():
    """List all conversations in the database"""
    conn = connect_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT c.id, c.title, c.created_at, c.updated_at, u.email, u.full_name
        FROM conversations c
        LEFT JOIN users u ON c.user_id = u.id
        ORDER BY c.updated_at DESC
    """)
    
    conversations = cursor.fetchall()
    conn.close()
    
    if not conversations:
        print("\n❌ No conversations found in database.")
        return []
    
    print("\n" + "="*100)
    print("📚 ALL CONVERSATIONS")
    print("="*100)
    
    for idx, (conv_id, title, created, updated, email, name) in enumerate(conversations, 1):
        print(f"\n{idx}. Conversation ID: {conv_id}")
        print(f"   Title: {title}")
        print(f"   User: {name} ({email})")
        print(f"   Created: {created}")
        print(f"   Updated: {updated}")
    
    print("\n" + "="*100)
    return conversations

def get_conversation_messages(conversation_id: str):
    """Get all messages for a specific conversation"""
    conn = connect_db()
    cursor = conn.cursor()
    
    # Get conversation details
    cursor.execute("""
        SELECT c.title, c.created_at, u.email, u.full_name
        FROM conversations c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
    """, (conversation_id,))
    
    conv = cursor.fetchone()
    if not conv:
        print(f"\n❌ Conversation {conversation_id} not found.")
        conn.close()
        return
    
    title, created, email, name = conv
    
    # Get all messages
    cursor.execute("""
        SELECT id, role, content, created_at, "references", context_summary, timing
        FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at ASC
    """, (conversation_id,))
    
    messages = cursor.fetchall()
    conn.close()
    
    # Display results
    print("\n" + "="*100)
    print(f"💬 CONVERSATION: {title}")
    print("="*100)
    print(f"User: {name} ({email})")
    print(f"Created: {created}")
    print(f"Total Messages: {len(messages)}")
    print("="*100)
    
    for idx, (msg_id, role, content, created_at, references_json, context, timing_json) in enumerate(messages, 1):
        print(f"\n{'='*100}")
        print(f"Message {idx} - {role.upper()}")
        print(f"ID: {msg_id}")
        print(f"Time: {created_at}")
        print(f"{'='*100}")
        
        # Display content
        print(f"\n📝 Content:")
        print(content[:500] + "..." if len(content) > 500 else content)
        
        # Parse and display references if present
        if references_json:
            try:
                references = json.loads(references_json)
                if references:
                    print(f"\n📚 References ({len(references)}):")
                    for i, ref in enumerate(references, 1):
                        print(f"\n  [{i}] {ref.get('title', 'Untitled')}")
                        print(f"      Journal: {ref.get('journal', 'N/A')}")
                        if ref.get('doi'):
                            print(f"      DOI: {ref.get('doi')}")
                        if ref.get('h_index'):
                            print(f"      H-index: {ref.get('h_index')} | Quartile: {ref.get('quartile', 'N/A')}")
                        if ref.get('citations'):
                            print(f"      Citations: {ref.get('citations')}")
            except json.JSONDecodeError:
                print(f"\n⚠️  Could not parse references JSON")
        
        # Display context summary if present
        if context and context.strip():
            print(f"\n🧠 Context Summary:")
            print(context[:300] + "..." if len(context) > 300 else context)
        
        # Display timing if present
        if timing_json:
            try:
                timing = json.loads(timing_json) if isinstance(timing_json, str) else timing_json
                if timing:
                    print(f"\n⏱️  Performance:")
                    print(f"    Gemini: {timing.get('gemini_query', 0):.2f}s | "
                          f"Metadata: {timing.get('metadata_fetch', 0):.2f}s | "
                          f"Total: {timing.get('total', 0):.2f}s")
            except (json.JSONDecodeError, AttributeError, TypeError):
                pass
    
    print("\n" + "="*100)

def get_latest_conversation():
    """Get the most recent conversation"""
    conn = connect_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, title, updated_at
        FROM conversations
        ORDER BY updated_at DESC
        LIMIT 1
    """)
    
    result = cursor.fetchone()
    conn.close()
    
    if result:
        conv_id, title, updated = result
        print(f"\n✅ Latest conversation: '{title}' (ID: {conv_id}, Updated: {updated})")
        return conv_id
    else:
        print("\n❌ No conversations found.")
        return None

def search_conversations_by_keyword(keyword: str):
    """Search for conversations containing a keyword in messages"""
    conn = connect_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT DISTINCT c.id, c.title, c.updated_at, COUNT(m.id) as msg_count
        FROM conversations c
        INNER JOIN messages m ON c.id = m.conversation_id
        WHERE m.content LIKE ?
        GROUP BY c.id
        ORDER BY c.updated_at DESC
    """, (f"%{keyword}%",))
    
    results = cursor.fetchall()
    conn.close()
    
    if not results:
        print(f"\n❌ No conversations found containing '{keyword}'")
        return []
    
    print(f"\n🔍 Found {len(results)} conversation(s) containing '{keyword}':")
    print("="*100)
    
    for conv_id, title, updated, msg_count in results:
        print(f"\nConversation: {title}")
        print(f"ID: {conv_id}")
        print(f"Messages: {msg_count}")
        print(f"Updated: {updated}")
    
    print("="*100)
    return results

def export_conversation_to_json(conversation_id: str, output_file: Optional[str] = None):
    """Export a conversation to JSON file"""
    conn = connect_db()
    cursor = conn.cursor()
    
    # Get conversation with all messages
    cursor.execute("""
        SELECT c.id, c.title, c.created_at, c.updated_at, u.email, u.full_name
        FROM conversations c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
    """, (conversation_id,))
    
    conv = cursor.fetchone()
    if not conv:
        print(f"❌ Conversation {conversation_id} not found.")
        conn.close()
        return
    
    conv_id, title, created, updated, email, name = conv
    
    cursor.execute("""
        SELECT id, role, content, created_at, "references", context_summary, timing
        FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at ASC
    """, (conversation_id,))
    
    messages = cursor.fetchall()
    conn.close()
    
    # Build JSON structure
    export_data = {
        "conversation_id": conv_id,
        "title": title,
        "created_at": created,
        "updated_at": updated,
        "user": {
            "email": email,
            "name": name
        },
        "messages": []
    }
    
    for msg_id, role, content, created_at, references_json, context, timing_json in messages:
        msg_data = {
            "id": msg_id,
            "role": role,
            "content": content,
            "created_at": created_at,
            "references": json.loads(references_json) if references_json else [],
            "context_summary": context,
            "timing": json.loads(timing_json) if timing_json else {}
        }
        export_data["messages"].append(msg_data)
    
    # Save to file
    if not output_file:
        output_file = f"conversation_{conv_id[:8]}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(export_data, f, indent=2, ensure_ascii=False)
    
    print(f"\n✅ Exported conversation to: {output_file}")
    print(f"   Messages: {len(messages)}")
    return output_file

def main():
    """Interactive menu for database queries"""
    print("\n" + "="*100)
    print("🔬 CORTX AI - Database Query Tool")
    print("="*100)
    
    while True:
        print("\n\nOptions:")
        print("1. List all conversations")
        print("2. View specific conversation (by ID)")
        print("3. View latest conversation")
        print("4. Search conversations by keyword")
        print("5. Export conversation to JSON")
        print("6. Exit")
        
        choice = input("\nEnter your choice (1-6): ").strip()
        
        if choice == "1":
            list_all_conversations()
        
        elif choice == "2":
            conv_id = input("\nEnter conversation ID: ").strip()
            if conv_id:
                get_conversation_messages(conv_id)
        
        elif choice == "3":
            conv_id = get_latest_conversation()
            if conv_id:
                view = input("\nView details? (y/n): ").strip().lower()
                if view == 'y':
                    get_conversation_messages(conv_id)
        
        elif choice == "4":
            keyword = input("\nEnter keyword to search: ").strip()
            if keyword:
                results = search_conversations_by_keyword(keyword)
                if results:
                    view = input("\nView a conversation? Enter ID or press Enter to skip: ").strip()
                    if view:
                        get_conversation_messages(view)
        
        elif choice == "5":
            conv_id = input("\nEnter conversation ID to export: ").strip()
            if conv_id:
                output = input("Output filename (or press Enter for auto-generated): ").strip()
                export_conversation_to_json(conv_id, output if output else None)
        
        elif choice == "6":
            print("\n👋 Goodbye!")
            break
        
        else:
            print("\n❌ Invalid choice. Please enter 1-6.")

if __name__ == "__main__":
    main()
