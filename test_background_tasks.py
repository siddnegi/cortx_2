"""
Test script for background task processing
"""
import requests
import time

BASE_URL = "http://localhost:8000"

def test_background_tasks():
    print("\n=== Testing Background Task Processing ===\n")
    
    # 1. Authenticate
    email = "swarsatkn@gmail.com"
    print(f"1. Sending OTP to {email}...")
    response = requests.post(f"{BASE_URL}/api/auth/send-otp", json={"email": email})
    print(f"   Status: {response.status_code}")
    
    otp = input("Enter OTP: ")
    print(f"\n2. Verifying OTP...")
    response = requests.post(f"{BASE_URL}/api/auth/verify-otp", json={"email": email, "code": otp})
    token = response.json()["access_token"]
    print(f"   ✅ Authenticated! Token: {token[:20]}...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Create conversation
    print(f"\n3. Creating conversation...")
    response = requests.post(
        f"{BASE_URL}/api/conversations",
        json={"title": "Test Conversation"},
        headers=headers
    )
    conversation_id = response.json()["id"]
    print(f"   ✅ Conversation ID: {conversation_id}")
    
    # 3. Submit query
    query = "What is the role of inflammation in Alzheimer's disease?"
    print(f"\n4. Submitting query (returns immediately)...")
    print(f"   Query: {query}")
    response = requests.post(
        f"{BASE_URL}/api/conversations/{conversation_id}/query",
        json={"query": query},
        headers=headers
    )
    
    task_id = response.json()["task_id"]
    user_message_id = response.json()["user_message_id"]
    print(f"   ✅ Task ID: {task_id}")
    print(f"   ✅ User Message ID: {user_message_id}")
    print(f"   Status: {response.json()['status']}")
    
    # 4. Poll for completion
    print(f"\n5. Polling for task completion...")
    status = "pending"
    start_time = time.time()
    
    while status not in ["completed", "error"]:
        time.sleep(2)  # Poll every 2 seconds
        response = requests.get(f"{BASE_URL}/api/tasks/{task_id}", headers=headers)
        status = response.json()["status"]
        elapsed = time.time() - start_time
        print(f"   [{elapsed:.1f}s] Status: {status}")
        
        if elapsed > 120:  # Timeout after 2 minutes
            print("   ❌ Timeout!")
            return
    
    # 5. Get result
    if status == "completed":
        result = response.json()["result"]
        print(f"\n✅ Task completed in {elapsed:.1f}s!")
        print(f"\n=== RESULT ===")
        print(f"Assistant Message ID: {result['assistant_message_id']}")
        print(f"Answer: {result['answer'][:200]}...")
        print(f"References: {len(result['references'])} papers")
        print(f"Timing: {result['timing']}")
    else:
        error = response.json()["error"]
        print(f"\n❌ Task failed: {error}")

if __name__ == "__main__":
    test_background_tasks()
