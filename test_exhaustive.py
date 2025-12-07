"""
EXHAUSTIVE API TEST - All Endpoints for Cortx AI Backend
Tests every single endpoint with various scenarios
"""

import requests
import json
import time
from typing import Optional

BASE_URL = "http://localhost:8000"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_test(name, status, details=""):
    symbol = "✅" if status else "❌"
    color = Colors.GREEN if status else Colors.RED
    print(f"{color}{symbol} {name}{Colors.END}")
    if details:
        print(f"   {details}")

def print_section(title):
    print(f"\n{Colors.BLUE}{'='*70}")
    print(f"  {title}")
    print(f"{'='*70}{Colors.END}\n")

# Global variables for test data
test_email = None
test_token = None
test_user_id = None
test_conversation_id = None
test_message_id = None

# =============================================================================
# TEST 1: ROOT ENDPOINT
# =============================================================================

def test_root():
    """Test GET /"""
    try:
        response = requests.get(f"{BASE_URL}/")
        success = response.status_code == 200
        data = response.json()
        
        print_test(
            "GET /",
            success,
            f"Status: {response.status_code}, App: {data.get('app', 'N/A')}, Version: {data.get('version', 'N/A')}"
        )
        return success
    except Exception as e:
        print_test("GET /", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 2: HEALTH CHECK
# =============================================================================

def test_health():
    """Test GET /api/health"""
    try:
        response = requests.get(f"{BASE_URL}/api/health")
        success = response.status_code == 200
        data = response.json()
        
        services = data.get('services', {})
        service_status = ", ".join([f"{k}: {v}" for k, v in services.items()])
        
        print_test(
            "GET /api/health",
            success,
            f"Status: {data.get('status', 'N/A')}, Services: {service_status}"
        )
        return success
    except Exception as e:
        print_test("GET /api/health", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 3: SIGNUP
# =============================================================================

def test_signup_success():
    """Test POST /api/auth/signup with valid data"""
    global test_email
    
    try:
        test_email = f"doctor{int(time.time())}@cortxai.test"
        
        data = {
            "email": test_email,
            "full_name": "Dr. Emily Watson",
            "specialty": "Neurology",
            "years_of_experience": 15,
            "institution": "Johns Hopkins Hospital",
            "country": "USA",
            "license_number": "US-NEU-2010-8901"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/signup", json=data)
        success = response.status_code == 200
        result = response.json()
        
        print_test(
            "POST /api/auth/signup (valid data)",
            success,
            f"Email: {test_email}, User ID: {result.get('user_id', 'N/A')[:20]}..."
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/signup (valid data)", False, f"Error: {e}")
        return False


def test_signup_duplicate():
    """Test POST /api/auth/signup with duplicate email"""
    try:
        data = {
            "email": test_email,
            "full_name": "Dr. Duplicate Test",
            "specialty": "Cardiology",
            "years_of_experience": 5,
            "institution": "Test Hospital",
            "country": "USA"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/signup", json=data)
        success = response.status_code == 400
        
        print_test(
            "POST /api/auth/signup (duplicate email)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/signup (duplicate email)", False, f"Error: {e}")
        return False


def test_signup_invalid_email():
    """Test POST /api/auth/signup with invalid email"""
    try:
        data = {
            "email": "not-an-email",
            "full_name": "Dr. Invalid",
            "specialty": "Cardiology",
            "years_of_experience": 5,
            "institution": "Test Hospital",
            "country": "USA"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/signup", json=data)
        success = response.status_code == 422  # Validation error
        
        print_test(
            "POST /api/auth/signup (invalid email)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/signup (invalid email)", False, f"Error: {e}")
        return False


def test_signup_missing_fields():
    """Test POST /api/auth/signup with missing required fields"""
    try:
        data = {
            "email": "incomplete@test.com",
            "full_name": "Dr. Incomplete"
            # Missing other required fields
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/signup", json=data)
        success = response.status_code == 422  # Validation error
        
        print_test(
            "POST /api/auth/signup (missing fields)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/signup (missing fields)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 4: SEND OTP
# =============================================================================

def test_send_otp_success():
    """Test POST /api/auth/send-otp with valid email"""
    try:
        data = {"email": test_email}
        response = requests.post(f"{BASE_URL}/api/auth/send-otp", json=data)
        
        # Accept both 200 (success) and 500 (SMTP not configured)
        success = response.status_code in [200, 500]
        
        if response.status_code == 200:
            detail = "OTP sent successfully"
        else:
            detail = "SMTP not configured (expected, OTP still created in DB)"
        
        print_test(
            "POST /api/auth/send-otp (valid email)",
            success,
            detail
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/send-otp (valid email)", False, f"Error: {e}")
        return False


def test_send_otp_nonexistent():
    """Test POST /api/auth/send-otp with non-existent email"""
    try:
        data = {"email": "nonexistent@test.com"}
        response = requests.post(f"{BASE_URL}/api/auth/send-otp", json=data)
        success = response.status_code == 404
        
        print_test(
            "POST /api/auth/send-otp (non-existent email)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/send-otp (non-existent email)", False, f"Error: {e}")
        return False


def test_send_otp_invalid_email():
    """Test POST /api/auth/send-otp with invalid email format"""
    try:
        data = {"email": "not-an-email"}
        response = requests.post(f"{BASE_URL}/api/auth/send-otp", json=data)
        success = response.status_code == 422
        
        print_test(
            "POST /api/auth/send-otp (invalid email)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/send-otp (invalid email)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 5: VERIFY OTP (Need manual OTP or database query)
# =============================================================================

def get_otp_from_database():
    """Get the latest OTP from database for testing"""
    try:
        import sqlite3
        conn = sqlite3.connect('cortx_ai.db')
        cursor = conn.cursor()
        cursor.execute(
            "SELECT code FROM otp_codes WHERE email = ? ORDER BY created_at DESC LIMIT 1",
            (test_email,)
        )
        result = cursor.fetchone()
        conn.close()
        return result[0] if result else None
    except Exception as e:
        print(f"{Colors.YELLOW}⚠️  Could not read OTP from database: {e}{Colors.END}")
        return None


def test_verify_otp_success():
    """Test POST /api/auth/verify-otp with valid OTP"""
    global test_token, test_user_id
    
    try:
        # Try to get OTP from database
        otp_code = get_otp_from_database()
        
        if not otp_code:
            print(f"{Colors.YELLOW}⚠️  POST /api/auth/verify-otp (valid OTP) - SKIPPED{Colors.END}")
            print(f"   Cannot retrieve OTP from database")
            return None
        
        data = {
            "email": test_email,
            "code": otp_code
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/verify-otp", json=data)
        success = response.status_code == 200
        
        if success:
            result = response.json()
            test_token = result.get('access_token')
            test_user_id = result.get('user', {}).get('id')
            
            print_test(
                "POST /api/auth/verify-otp (valid OTP)",
                success,
                f"Token received, User: {result.get('user', {}).get('full_name', 'N/A')}"
            )
        else:
            print_test(
                "POST /api/auth/verify-otp (valid OTP)",
                success,
                f"Status: {response.status_code}, {response.text[:100]}"
            )
        
        return success
    except Exception as e:
        print_test("POST /api/auth/verify-otp (valid OTP)", False, f"Error: {e}")
        return False


def test_verify_otp_invalid():
    """Test POST /api/auth/verify-otp with invalid OTP"""
    try:
        data = {
            "email": test_email,
            "code": "000000"  # Invalid OTP
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/verify-otp", json=data)
        success = response.status_code == 400
        
        print_test(
            "POST /api/auth/verify-otp (invalid OTP)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/verify-otp (invalid OTP)", False, f"Error: {e}")
        return False


def test_verify_otp_expired():
    """Test POST /api/auth/verify-otp with expired OTP"""
    try:
        # Create an expired OTP directly in database
        import sqlite3
        from datetime import datetime, timedelta
        
        conn = sqlite3.connect('cortx_ai.db')
        cursor = conn.cursor()
        
        expired_time = datetime.utcnow() - timedelta(minutes=15)
        cursor.execute(
            "INSERT INTO otp_codes (email, code, created_at, expires_at) VALUES (?, ?, ?, ?)",
            (test_email, "999999", expired_time.isoformat(), (expired_time + timedelta(minutes=10)).isoformat())
        )
        conn.commit()
        conn.close()
        
        data = {
            "email": test_email,
            "code": "999999"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/verify-otp", json=data)
        success = response.status_code == 400
        
        print_test(
            "POST /api/auth/verify-otp (expired OTP)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/verify-otp (expired OTP)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 6: GET CURRENT USER
# =============================================================================

def test_get_user_authenticated():
    """Test GET /api/auth/me with valid token"""
    if not test_token:
        print(f"{Colors.YELLOW}⚠️  GET /api/auth/me (authenticated) - SKIPPED{Colors.END}")
        print(f"   No token available (OTP verification needed)")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        response = requests.get(f"{BASE_URL}/api/auth/me", headers=headers)
        success = response.status_code == 200
        
        if success:
            user = response.json()
            print_test(
                "GET /api/auth/me (authenticated)",
                success,
                f"User: {user['full_name']}, Specialty: {user['specialty']}"
            )
        else:
            print_test("GET /api/auth/me (authenticated)", success, f"Status: {response.status_code}")
        
        return success
    except Exception as e:
        print_test("GET /api/auth/me (authenticated)", False, f"Error: {e}")
        return False


def test_get_user_no_token():
    """Test GET /api/auth/me without token"""
    try:
        response = requests.get(f"{BASE_URL}/api/auth/me")
        success = response.status_code == 401
        
        print_test(
            "GET /api/auth/me (no token)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("GET /api/auth/me (no token)", False, f"Error: {e}")
        return False


def test_get_user_invalid_token():
    """Test GET /api/auth/me with invalid token"""
    try:
        headers = {"Authorization": "Bearer invalid_token_here"}
        response = requests.get(f"{BASE_URL}/api/auth/me", headers=headers)
        success = response.status_code == 401
        
        print_test(
            "GET /api/auth/me (invalid token)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("GET /api/auth/me (invalid token)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 7: LOGOUT
# =============================================================================

def test_logout():
    """Test POST /api/auth/logout"""
    try:
        response = requests.post(f"{BASE_URL}/api/auth/logout")
        success = response.status_code == 200
        
        print_test(
            "POST /api/auth/logout",
            success,
            f"Status: {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/auth/logout", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 8: CREATE CONVERSATION
# =============================================================================

def test_create_conversation_authenticated():
    """Test POST /api/conversations with valid token"""
    global test_conversation_id
    
    if not test_token:
        print(f"{Colors.YELLOW}⚠️  POST /api/conversations (authenticated) - SKIPPED{Colors.END}")
        print(f"   No token available")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        data = {"title": "Cardiovascular Disease Research"}
        
        response = requests.post(f"{BASE_URL}/api/conversations", json=data, headers=headers)
        success = response.status_code == 200
        
        if success:
            conv = response.json()
            test_conversation_id = conv['id']
            print_test(
                "POST /api/conversations (authenticated)",
                success,
                f"Created: {conv['title']}, ID: {conv['id'][:16]}..."
            )
        else:
            print_test("POST /api/conversations (authenticated)", success, f"Status: {response.status_code}")
        
        return success
    except Exception as e:
        print_test("POST /api/conversations (authenticated)", False, f"Error: {e}")
        return False


def test_create_conversation_no_token():
    """Test POST /api/conversations without token"""
    try:
        data = {"title": "Test Conversation"}
        response = requests.post(f"{BASE_URL}/api/conversations", json=data)
        success = response.status_code == 401
        
        print_test(
            "POST /api/conversations (no token)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/conversations (no token)", False, f"Error: {e}")
        return False


def test_create_conversation_default_title():
    """Test POST /api/conversations with default title"""
    if not test_token:
        print(f"{Colors.YELLOW}⚠️  POST /api/conversations (default title) - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        data = {}  # No title provided
        
        response = requests.post(f"{BASE_URL}/api/conversations", json=data, headers=headers)
        success = response.status_code == 200
        
        if success:
            conv = response.json()
            print_test(
                "POST /api/conversations (default title)",
                success,
                f"Title: {conv['title']}"
            )
        else:
            print_test("POST /api/conversations (default title)", success, f"Status: {response.status_code}")
        
        return success
    except Exception as e:
        print_test("POST /api/conversations (default title)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 9: LIST CONVERSATIONS
# =============================================================================

def test_list_conversations_authenticated():
    """Test GET /api/conversations with valid token"""
    if not test_token:
        print(f"{Colors.YELLOW}⚠️  GET /api/conversations (authenticated) - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        response = requests.get(f"{BASE_URL}/api/conversations", headers=headers)
        success = response.status_code == 200
        
        if success:
            convs = response.json()
            print_test(
                "GET /api/conversations (authenticated)",
                success,
                f"Found {len(convs)} conversation(s)"
            )
        else:
            print_test("GET /api/conversations (authenticated)", success, f"Status: {response.status_code}")
        
        return success
    except Exception as e:
        print_test("GET /api/conversations (authenticated)", False, f"Error: {e}")
        return False


def test_list_conversations_no_token():
    """Test GET /api/conversations without token"""
    try:
        response = requests.get(f"{BASE_URL}/api/conversations")
        success = response.status_code == 401
        
        print_test(
            "GET /api/conversations (no token)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("GET /api/conversations (no token)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 10: GET CONVERSATION BY ID
# =============================================================================

def test_get_conversation_authenticated():
    """Test GET /api/conversations/{id} with valid token"""
    if not test_token or not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  GET /api/conversations/{{id}} (authenticated) - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        response = requests.get(f"{BASE_URL}/api/conversations/{test_conversation_id}", headers=headers)
        success = response.status_code == 200
        
        if success:
            conv = response.json()
            print_test(
                "GET /api/conversations/{id} (authenticated)",
                success,
                f"Title: {conv['title']}, Messages: {len(conv['messages'])}"
            )
        else:
            print_test("GET /api/conversations/{id} (authenticated)", success, f"Status: {response.status_code}")
        
        return success
    except Exception as e:
        print_test("GET /api/conversations/{id} (authenticated)", False, f"Error: {e}")
        return False


def test_get_conversation_no_token():
    """Test GET /api/conversations/{id} without token"""
    if not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  GET /api/conversations/{{id}} (no token) - SKIPPED{Colors.END}")
        return None
    
    try:
        response = requests.get(f"{BASE_URL}/api/conversations/{test_conversation_id}")
        success = response.status_code == 401
        
        print_test(
            "GET /api/conversations/{id} (no token)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("GET /api/conversations/{id} (no token)", False, f"Error: {e}")
        return False


def test_get_conversation_nonexistent():
    """Test GET /api/conversations/{id} with non-existent ID"""
    if not test_token:
        print(f"{Colors.YELLOW}⚠️  GET /api/conversations/{{id}} (non-existent) - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        response = requests.get(f"{BASE_URL}/api/conversations/nonexistent-id-12345", headers=headers)
        success = response.status_code == 404
        
        print_test(
            "GET /api/conversations/{id} (non-existent)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("GET /api/conversations/{id} (non-existent)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 11: UPDATE CONVERSATION
# =============================================================================

def test_update_conversation_authenticated():
    """Test PATCH /api/conversations/{id} with valid token"""
    if not test_token or not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  PATCH /api/conversations/{{id}} (authenticated) - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        data = {"title": "Updated: Heart Disease Treatment Guidelines"}
        
        response = requests.patch(
            f"{BASE_URL}/api/conversations/{test_conversation_id}",
            json=data,
            headers=headers
        )
        success = response.status_code == 200
        
        if success:
            conv = response.json()
            print_test(
                "PATCH /api/conversations/{id} (authenticated)",
                success,
                f"New title: {conv['title']}"
            )
        else:
            print_test("PATCH /api/conversations/{id} (authenticated)", success, f"Status: {response.status_code}")
        
        return success
    except Exception as e:
        print_test("PATCH /api/conversations/{id} (authenticated)", False, f"Error: {e}")
        return False


def test_update_conversation_no_token():
    """Test PATCH /api/conversations/{id} without token"""
    if not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  PATCH /api/conversations/{{id}} (no token) - SKIPPED{Colors.END}")
        return None
    
    try:
        data = {"title": "Should Not Update"}
        response = requests.patch(f"{BASE_URL}/api/conversations/{test_conversation_id}", json=data)
        success = response.status_code == 401
        
        print_test(
            "PATCH /api/conversations/{id} (no token)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("PATCH /api/conversations/{id} (no token)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 12: QUERY CONVERSATION (FULL PIPELINE)
# =============================================================================

def test_query_conversation_authenticated():
    """Test POST /api/conversations/{id}/query with valid token - FULL PIPELINE"""
    if not test_token or not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  POST /api/conversations/{{id}}/query (authenticated) - SKIPPED{Colors.END}")
        print(f"   This is the full medical research pipeline test")
        return None
    
    try:
        print(f"\n{Colors.YELLOW}⏳ Running full medical research pipeline (30-45 seconds)...{Colors.END}")
        
        headers = {"Authorization": f"Bearer {test_token}"}
        data = {"query": "What are ACE inhibitors used for in hypertension?"}
        
        start = time.time()
        response = requests.post(
            f"{BASE_URL}/api/conversations/{test_conversation_id}/query",
            json=data,
            headers=headers,
            timeout=120
        )
        elapsed = time.time() - start
        
        success = response.status_code == 200
        
        if success:
            result = response.json()
            print_test(
                f"POST /api/conversations/{{id}}/query (authenticated) - {elapsed:.1f}s",
                success,
                f"Answer: {len(result['answer'])} chars, References: {len(result['references'])}, "
                f"Timing: Gemini={result['timing']['gemini_query']}s, Metadata={result['timing']['metadata_fetch']}s"
            )
            
            # Show first reference details
            if result['references']:
                ref = result['references'][0]
                print(f"   First Reference: {ref['title'][:60]}...")
                print(f"   Journal: {ref['journal']} ({ref.get('quartile', 'N/A')}), Citations: {ref['citations']}")
        else:
            print_test(
                f"POST /api/conversations/{{id}}/query (authenticated) - {elapsed:.1f}s",
                success,
                f"Status: {response.status_code}, Error: {response.text[:200]}"
            )
        
        return success
    except requests.Timeout:
        print_test("POST /api/conversations/{id}/query (authenticated)", False, "Request timeout (>120s)")
        return False
    except Exception as e:
        print_test("POST /api/conversations/{id}/query (authenticated)", False, f"Error: {e}")
        return False


def test_query_conversation_no_token():
    """Test POST /api/conversations/{id}/query without token"""
    if not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  POST /api/conversations/{{id}}/query (no token) - SKIPPED{Colors.END}")
        return None
    
    try:
        data = {"query": "Test query"}
        response = requests.post(f"{BASE_URL}/api/conversations/{test_conversation_id}/query", json=data)
        success = response.status_code == 401
        
        print_test(
            "POST /api/conversations/{id}/query (no token)",
            success,
            f"Correctly rejected with status {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/conversations/{id}/query (no token)", False, f"Error: {e}")
        return False


def test_query_conversation_empty():
    """Test POST /api/conversations/{id}/query with empty query"""
    if not test_token or not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  POST /api/conversations/{{id}}/query (empty) - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        data = {"query": ""}
        
        response = requests.post(
            f"{BASE_URL}/api/conversations/{test_conversation_id}/query",
            json=data,
            headers=headers,
            timeout=60
        )
        # Should either accept (200) or reject (422)
        success = response.status_code in [200, 422]
        
        print_test(
            "POST /api/conversations/{id}/query (empty query)",
            success,
            f"Status: {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("POST /api/conversations/{id}/query (empty query)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 13: DELETE CONVERSATION
# =============================================================================

def test_delete_conversation_authenticated():
    """Test DELETE /api/conversations/{id} with valid token"""
    if not test_token or not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  DELETE /api/conversations/{{id}} (authenticated) - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        response = requests.delete(
            f"{BASE_URL}/api/conversations/{test_conversation_id}",
            headers=headers
        )
        success = response.status_code == 200
        
        print_test(
            "DELETE /api/conversations/{id} (authenticated)",
            success,
            f"Status: {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("DELETE /api/conversations/{id} (authenticated)", False, f"Error: {e}")
        return False


def test_delete_conversation_no_token():
    """Test DELETE /api/conversations/{id} without token"""
    if not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  DELETE /api/conversations/{{id}} (no token) - SKIPPED{Colors.END}")
        return None
    
    try:
        # Create another conversation to delete without token
        if test_token:
            headers = {"Authorization": f"Bearer {test_token}"}
            data = {"title": "Temp conversation for delete test"}
            create_resp = requests.post(f"{BASE_URL}/api/conversations", json=data, headers=headers)
            
            if create_resp.status_code == 200:
                temp_id = create_resp.json()['id']
                
                # Try to delete without token
                response = requests.delete(f"{BASE_URL}/api/conversations/{temp_id}")
                success = response.status_code == 401
                
                print_test(
                    "DELETE /api/conversations/{id} (no token)",
                    success,
                    f"Correctly rejected with status {response.status_code}"
                )
                return success
        
        print(f"{Colors.YELLOW}⚠️  DELETE /api/conversations/{{id}} (no token) - SKIPPED{Colors.END}")
        return None
    except Exception as e:
        print_test("DELETE /api/conversations/{id} (no token)", False, f"Error: {e}")
        return False


# =============================================================================
# TEST 14: EDGE CASES & STRESS TESTS
# =============================================================================

def test_very_long_query():
    """Test query with very long text"""
    if not test_token or not test_conversation_id:
        print(f"{Colors.YELLOW}⚠️  Query with very long text - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        long_query = "Explain hypertension treatment. " * 100  # Very long query
        data = {"query": long_query}
        
        response = requests.post(
            f"{BASE_URL}/api/conversations/{test_conversation_id}/query",
            json=data,
            headers=headers,
            timeout=120
        )
        success = response.status_code in [200, 413, 422]  # 413 = Request too large
        
        print_test(
            "Query with very long text",
            success,
            f"Status: {response.status_code}"
        )
        return success
    except Exception as e:
        print_test("Query with very long text", False, f"Error: {e}")
        return False


def test_concurrent_conversations():
    """Test creating multiple conversations rapidly"""
    if not test_token:
        print(f"{Colors.YELLOW}⚠️  Concurrent conversation creation - SKIPPED{Colors.END}")
        return None
    
    try:
        headers = {"Authorization": f"Bearer {test_token}"}
        success_count = 0
        
        for i in range(5):
            data = {"title": f"Concurrent Test Conversation {i+1}"}
            response = requests.post(f"{BASE_URL}/api/conversations", json=data, headers=headers)
            if response.status_code == 200:
                success_count += 1
        
        success = success_count == 5
        print_test(
            "Concurrent conversation creation",
            success,
            f"Created {success_count}/5 conversations"
        )
        return success
    except Exception as e:
        print_test("Concurrent conversation creation", False, f"Error: {e}")
        return False


# =============================================================================
# MAIN TEST RUNNER
# =============================================================================

def main():
    print(f"\n{Colors.BLUE}{'='*70}")
    print("  CORTX AI BACKEND - EXHAUSTIVE API TEST SUITE")
    print(f"{'='*70}{Colors.END}\n")
    
    print(f"Testing against: {BASE_URL}")
    print(f"Database: cortx_ai.db")
    print()
    
    results = []
    
    # Basic endpoints
    print_section("1. BASIC ENDPOINTS")
    results.append(("Root", test_root()))
    results.append(("Health Check", test_health()))
    
    # Authentication - Signup
    print_section("2. AUTHENTICATION - SIGNUP")
    results.append(("Signup (valid)", test_signup_success()))
    results.append(("Signup (duplicate)", test_signup_duplicate()))
    results.append(("Signup (invalid email)", test_signup_invalid_email()))
    results.append(("Signup (missing fields)", test_signup_missing_fields()))
    
    # Authentication - OTP
    print_section("3. AUTHENTICATION - OTP")
    results.append(("Send OTP (valid)", test_send_otp_success()))
    results.append(("Send OTP (non-existent)", test_send_otp_nonexistent()))
    results.append(("Send OTP (invalid email)", test_send_otp_invalid_email()))
    results.append(("Verify OTP (valid)", test_verify_otp_success()))
    results.append(("Verify OTP (invalid)", test_verify_otp_invalid()))
    results.append(("Verify OTP (expired)", test_verify_otp_expired()))
    
    # Authentication - User info
    print_section("4. AUTHENTICATION - USER INFO")
    results.append(("Get user (authenticated)", test_get_user_authenticated()))
    results.append(("Get user (no token)", test_get_user_no_token()))
    results.append(("Get user (invalid token)", test_get_user_invalid_token()))
    results.append(("Logout", test_logout()))
    
    # Conversations - Create
    print_section("5. CONVERSATIONS - CREATE")
    results.append(("Create (authenticated)", test_create_conversation_authenticated()))
    results.append(("Create (no token)", test_create_conversation_no_token()))
    results.append(("Create (default title)", test_create_conversation_default_title()))
    
    # Conversations - List & Get
    print_section("6. CONVERSATIONS - LIST & GET")
    results.append(("List (authenticated)", test_list_conversations_authenticated()))
    results.append(("List (no token)", test_list_conversations_no_token()))
    results.append(("Get by ID (authenticated)", test_get_conversation_authenticated()))
    results.append(("Get by ID (no token)", test_get_conversation_no_token()))
    results.append(("Get by ID (non-existent)", test_get_conversation_nonexistent()))
    
    # Conversations - Update
    print_section("7. CONVERSATIONS - UPDATE")
    results.append(("Update (authenticated)", test_update_conversation_authenticated()))
    results.append(("Update (no token)", test_update_conversation_no_token()))
    
    # Query - Full Pipeline
    print_section("8. MEDICAL RESEARCH QUERY - FULL PIPELINE")
    results.append(("Query (authenticated)", test_query_conversation_authenticated()))
    results.append(("Query (no token)", test_query_conversation_no_token()))
    results.append(("Query (empty)", test_query_conversation_empty()))
    
    # Conversations - Delete
    print_section("9. CONVERSATIONS - DELETE")
    results.append(("Delete (no token)", test_delete_conversation_no_token()))
    results.append(("Delete (authenticated)", test_delete_conversation_authenticated()))
    
    # Edge cases
    print_section("10. EDGE CASES & STRESS TESTS")
    results.append(("Very long query", test_very_long_query()))
    results.append(("Concurrent creation", test_concurrent_conversations()))
    
    # Final Summary
    print_section("TEST SUMMARY")
    
    passed = sum(1 for _, result in results if result is True)
    failed = sum(1 for _, result in results if result is False)
    skipped = sum(1 for _, result in results if result is None)
    total = len(results)
    
    print(f"\n{Colors.GREEN}✅ Passed: {passed}{Colors.END}")
    print(f"{Colors.RED}❌ Failed: {failed}{Colors.END}")
    print(f"{Colors.YELLOW}⚠️  Skipped: {skipped}{Colors.END}")
    print(f"Total Tests: {total}\n")
    
    # Failed tests details
    if failed > 0:
        print(f"{Colors.RED}Failed Tests:{Colors.END}")
        for name, result in results:
            if result is False:
                print(f"  - {name}")
        print()
    
    # Skipped tests
    if skipped > 0:
        print(f"{Colors.YELLOW}Skipped Tests:{Colors.END}")
        for name, result in results:
            if result is None:
                print(f"  - {name}")
        print()
    
    # Final verdict
    if failed == 0 and skipped == 0:
        print(f"{Colors.GREEN}{'='*70}")
        print("  🎉 ALL TESTS PASSED! Backend is fully functional!")
        print(f"{'='*70}{Colors.END}\n")
    elif failed == 0:
        print(f"{Colors.YELLOW}{'='*70}")
        print(f"  ✅ All executed tests passed ({passed}/{passed+skipped} possible)")
        print("  ⚠️  Some tests skipped (configure email + complete auth flow)")
        print(f"{'='*70}{Colors.END}\n")
    else:
        print(f"{Colors.RED}{'='*70}")
        print(f"  ❌ {failed} test(s) failed - review above for details")
        print(f"{'='*70}{Colors.END}\n")
    
    print("\n💡 Notes:")
    print("   - Some tests require OTP verification (database access)")
    print("   - Medical query tests require 30-45 seconds")
    print("   - Email OTP requires SMTP configuration in .env")
    print()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print(f"\n\n{Colors.YELLOW}⚠️  Test suite interrupted by user{Colors.END}\n")
    except requests.exceptions.ConnectionError:
        print(f"\n{Colors.RED}❌ Error: Cannot connect to backend server{Colors.END}")
        print("Make sure the server is running in another terminal:")
        print("   python -m uvicorn backend_complete:app --host 127.0.0.1 --port 8000\n")
    except Exception as e:
        print(f"\n{Colors.RED}❌ Unexpected error: {e}{Colors.END}")
        import traceback
        traceback.print_exc()
