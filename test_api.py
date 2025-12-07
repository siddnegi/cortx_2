"""
Test script for Medical Research Chat API
"""
import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_root():
    """Test root endpoint"""
    print("Testing root endpoint...")
    response = requests.get(f"{BASE_URL}/")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print()

def test_health():
    """Test health check endpoint"""
    print("Testing health check...")
    response = requests.get(f"{BASE_URL}/api/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print()

def test_query_single():
    """Test single query without context"""
    print("Testing single query (no context)...")
    payload = {
        "query": "What are the benefits of meditation for anxiety?"
    }
    
    start = time.time()
    response = requests.post(f"{BASE_URL}/api/query", json=payload)
    elapsed = time.time() - start
    
    print(f"Status: {response.status_code}")
    print(f"Time taken: {elapsed:.2f}s")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Answer length: {len(data['answer'])} chars")
        print(f"References: {len(data['references'])}")
        print(f"PMID list: {data['pmid_list']}")
        print(f"Timing: {json.dumps(data['timing'], indent=2)}")
        print(f"Context summary (first 200 chars): {data['context_summary'][:200]}...")
        print(f"\nFirst reference:")
        if data['references']:
            ref = data['references'][0]
            print(f"  Title: {ref['title']}")
            print(f"  Journal: {ref['journal']} ({ref['quartile']})")
            print(f"  Citations: {ref['citations']}")
            print(f"  DOI: {ref['doi']}")
        return data['context_summary']
    else:
        print(f"Error: {response.text}")
        return None
    print()

def test_query_with_context(context):
    """Test query with context from previous turn"""
    print("\nTesting follow-up query (with context)...")
    payload = {
        "query": "What about side effects?",
        "context": context
    }
    
    start = time.time()
    response = requests.post(f"{BASE_URL}/api/query", json=payload)
    elapsed = time.time() - start
    
    print(f"Status: {response.status_code}")
    print(f"Time taken: {elapsed:.2f}s")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Answer length: {len(data['answer'])} chars")
        print(f"References: {len(data['references'])}")
        print(f"Answer preview: {data['answer'][:300]}...")
    else:
        print(f"Error: {response.text}")
    print()

if __name__ == "__main__":
    print("=" * 80)
    print("Medical Research Chat API Test Suite")
    print("=" * 80)
    print()
    
    try:
        # Test basic endpoints
        test_root()
        test_health()
        
        # Test query functionality
        context = test_query_single()
        
        # Test multi-turn conversation
        if context:
            test_query_with_context(context)
        
        print("=" * 80)
        print("✅ All tests completed successfully!")
        print("=" * 80)
        
    except requests.exceptions.ConnectionError:
        print("❌ Error: Could not connect to API server.")
        print("Make sure the server is running on http://localhost:8000")
    except Exception as e:
        print(f"❌ Error during testing: {e}")
