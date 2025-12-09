"""
Test script for SSE streaming endpoint
Run this after starting the backend server
"""

import requests
import json
import time

# Configuration
API_BASE = "http://localhost:8000"
TEST_EMAIL = "swarsatkn@gmail.com"

def test_streaming():
    print("🧪 Testing SSE Streaming Endpoint\n")
    
    # Step 1: Get OTP
    print("1️⃣  Requesting OTP...")
    response = requests.post(f"{API_BASE}/api/auth/send-otp", json={"email": TEST_EMAIL})
    print(f"   Status: {response.status_code}")
    
    # Step 2: Get OTP from user
    otp = input("   Enter OTP from email: ")
    
    # Step 3: Verify OTP and get token
    print("\n2️⃣  Verifying OTP...")
    response = requests.post(
        f"{API_BASE}/api/auth/verify-otp",
        json={"email": TEST_EMAIL, "code": otp}
    )
    
    if response.status_code != 200:
        print(f"   ❌ Failed: {response.status_code}")
        print(f"   {response.text}")
        return
    
    data = response.json()
    token = data["access_token"]
    print(f"   ✅ Authenticated")
    
    # Step 4: Create a conversation
    print("\n3️⃣  Creating test conversation...")
    response = requests.post(
        f"{API_BASE}/api/conversations",
        headers={"Authorization": f"Bearer {token}"},
        json={"title": "SSE Stream Test"}
    )
    
    if response.status_code != 200:
        print(f"   ❌ Failed: {response.status_code}")
        return
    
    conversation_id = response.json()["id"]
    print(f"   ✅ Created conversation: {conversation_id}")
    
    # Step 5: Test streaming endpoint
    print("\n4️⃣  Testing streaming endpoint...")
    print("   Query: 'What is aspirin used for?'")
    print("   ---")
    
    start_time = time.time()
    
    try:
        response = requests.post(
            f"{API_BASE}/api/conversations/{conversation_id}/stream",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            },
            json={"query": "What is aspirin used for?"},
            stream=True,
            timeout=120
        )
        
        if response.status_code != 200:
            print(f"   ❌ Failed: {response.status_code}")
            print(f"   {response.text}")
            return
        
        content_chunks = []
        references = []
        
        for line in response.iter_lines():
            if line:
                line = line.decode('utf-8')
                if line.startswith('data: '):
                    try:
                        data = json.loads(line[6:])  # Remove 'data: ' prefix
                        
                        if data['type'] == 'start':
                            print("   ✅ Stream started")
                        
                        elif data['type'] == 'content':
                            content_chunks.append(data['chunk'])
                            # Print chunk without newline
                            print(data['chunk'], end='', flush=True)
                        
                        elif data['type'] == 'content_done':
                            print(f"\n   ⏱️  Gemini response: {data['time']}s")
                        
                        elif data['type'] == 'processing':
                            print(f"\n   🔄 {data['stage'].replace('_', ' ').title()}")
                        
                        elif data['type'] == 'reference':
                            references.append(data['data'])
                            print(f"   📚 Reference {len(references)}: {data['data']['title'][:50]}...")
                        
                        elif data['type'] == 'metadata_done':
                            print(f"   ⏱️  Metadata fetch: {data['time']}s ({data['count']} refs)")
                        
                        elif data['type'] == 'summary_done':
                            print(f"   ⏱️  Summary: {data['time']}s")
                        
                        elif data['type'] == 'done':
                            print(f"\n   ✅ Stream complete!")
                            print(f"   ⏱️  Total time: {data['timing']['total']}s")
                            print(f"   💾 Message ID: {data['message_id']}")
                        
                        elif data['type'] == 'error':
                            print(f"\n   ❌ Error: {data['message']}")
                            
                    except json.JSONDecodeError as e:
                        print(f"\n   ⚠️  Failed to parse: {line[:100]}")
        
        elapsed = time.time() - start_time
        print(f"\n   ⏱️  Total elapsed: {elapsed:.2f}s")
        print(f"\n   📊 Stats:")
        print(f"      - Content chunks: {len(content_chunks)}")
        print(f"      - References: {len(references)}")
        print(f"      - Full content: {len(''.join(content_chunks))} chars")
        
        print("\n✅ Streaming test complete!")
        
    except requests.exceptions.Timeout:
        print("\n   ❌ Request timed out")
    except Exception as e:
        print(f"\n   ❌ Error: {str(e)}")

if __name__ == "__main__":
    test_streaming()
