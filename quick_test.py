import requests
import json

print("Testing Cortx AI Backend...")
print("=" * 50)

try:
    # Test health
    r = requests.get("http://localhost:8000/api/health", timeout=5)
    print(f"✅ Health Check: {r.status_code}")
    print(json.dumps(r.json(), indent=2))
except Exception as e:
    print(f"❌ Health check failed: {e}")
