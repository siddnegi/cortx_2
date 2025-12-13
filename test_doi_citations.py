"""
Test DOI-based Citation System

This script tests:
1. Authentication via email OTP
2. Query processing with DOI citations
3. Verification that citations use DOI/PubMed URLs (not Vertex URLs)
4. Citation alignment with reference section
"""

import requests
import time
import re
import json

BASE_URL = "http://localhost:8000"
TEST_EMAIL = "swrstnth@gmail.com"

def test_doi_citation_system():
    print("\n" + "="*70)
    print("TESTING DOI CITATION SYSTEM")
    print("="*70)
    
    # Step 1: Send OTP
    print("\n[Step 1] Sending OTP to", TEST_EMAIL)
    response = requests.post(
        f"{BASE_URL}/api/auth/send-otp",
        json={"email": TEST_EMAIL}
    )
    
    if response.status_code != 200:
        print(f"❌ Failed to send OTP: {response.text}")
        return
    
    print(f"✅ OTP sent successfully")
    
    # Step 2: Get OTP from user
    otp = input("\n[Step 2] Enter the OTP you received: ").strip()
    
    # Step 3: Verify OTP and get token
    print("\n[Step 3] Verifying OTP...")
    response = requests.post(
        f"{BASE_URL}/api/auth/verify-otp",
        json={"email": TEST_EMAIL, "otp": otp}
    )
    
    if response.status_code != 200:
        print(f"❌ OTP verification failed: {response.text}")
        return
    
    token_data = response.json()
    access_token = token_data["access_token"]
    print(f"✅ Authentication successful")
    
    headers = {"Authorization": f"Bearer {access_token}"}
    
    # Step 4: Create conversation
    print("\n[Step 4] Creating conversation...")
    response = requests.post(
        f"{BASE_URL}/api/conversations",
        json={"title": "DOI Citation Test"},
        headers=headers
    )
    
    if response.status_code != 200:
        print(f"❌ Failed to create conversation: {response.text}")
        return
    
    conversation_id = response.json()["id"]
    print(f"✅ Conversation created: {conversation_id}")
    
    # Step 5: Send query
    test_query = "What are the treatment options for recurrent C. difficile infection?"
    print(f"\n[Step 5] Sending query: '{test_query}'")
    
    response = requests.post(
        f"{BASE_URL}/api/conversations/{conversation_id}/query",
        json={"query": test_query},
        headers=headers
    )
    
    if response.status_code != 200:
        print(f"❌ Query failed: {response.text}")
        return
    
    task_data = response.json()
    task_id = task_data["task_id"]
    print(f"✅ Query submitted. Task ID: {task_id}")
    
    # Step 6: Poll for results
    print("\n[Step 6] Waiting for query processing...")
    max_attempts = 60
    attempt = 0
    result = None
    
    while attempt < max_attempts:
        time.sleep(1)
        response = requests.get(
            f"{BASE_URL}/api/tasks/{task_id}",
            headers=headers
        )
        
        if response.status_code == 200:
            task_status = response.json()
            status = task_status.get("status")
            
            if status == "completed":
                result = task_status.get("result")
                print(f"✅ Query completed in {attempt + 1} seconds")
                break
            elif status == "error":
                print(f"❌ Query failed: {task_status.get('error')}")
                return
            else:
                print(f"   Processing... ({attempt + 1}s)", end="\r")
        
        attempt += 1
    
    if not result:
        print(f"❌ Timeout waiting for result")
        return
    
    # Step 7: Analyze citations
    print("\n" + "="*70)
    print("CITATION ANALYSIS")
    print("="*70)
    
    answer = result.get("answer", "")
    references = result.get("references", [])
    
    # Extract all citation links from the text
    citation_pattern = r'\[(\d+)\]\((https?://[^\)]+)\)'
    citations = re.findall(citation_pattern, answer)
    
    print(f"\n📊 Found {len(citations)} inline citations")
    print(f"📚 Found {len(references)} references in metadata")
    
    # Check each citation
    vertex_count = 0
    doi_count = 0
    pubmed_count = 0
    pmc_count = 0
    
    print("\n" + "-"*70)
    print("INLINE CITATIONS:")
    print("-"*70)
    
    for num, url in citations:
        print(f"\n[{num}] {url}")
        
        if "content-vertex-ai.googleapis.com" in url or "vertex-ai" in url.lower():
            print("   ❌ VERTEX URL (SHOULD BE REPLACED)")
            vertex_count += 1
        elif "doi.org" in url:
            print("   ✅ DOI URL")
            doi_count += 1
        elif "pubmed.ncbi.nlm.nih.gov" in url:
            print("   ✅ PubMed URL")
            pubmed_count += 1
        elif "pmc.ncbi.nlm.nih.gov" in url:
            print("   ✅ PMC URL")
            pmc_count += 1
        else:
            print(f"   ⚠️  Unknown URL type")
    
    # Check reference alignment
    print("\n" + "-"*70)
    print("REFERENCE ALIGNMENT:")
    print("-"*70)
    
    for i, ref in enumerate(references, start=1):
        ref_id = ref.get('id', 'N/A')
        title = ref.get('title', 'N/A')[:60] + "..."
        doi = ref.get('doi', 'N/A')
        
        print(f"\n[{i}] {ref_id}")
        print(f"    Title: {title}")
        print(f"    DOI: {doi}")
        
        # Check if this reference appears in citations
        citation_found = any(num == str(i) for num, _ in citations)
        if citation_found:
            print(f"    ✅ Has inline citation [{i}]")
        else:
            print(f"    ⚠️  No inline citation found")
    
    # Summary
    print("\n" + "="*70)
    print("SUMMARY")
    print("="*70)
    
    print(f"\n📈 Citation URL Types:")
    print(f"   DOI URLs:     {doi_count}")
    print(f"   PubMed URLs:  {pubmed_count}")
    print(f"   PMC URLs:     {pmc_count}")
    print(f"   Vertex URLs:  {vertex_count} {'❌ SHOULD BE 0!' if vertex_count > 0 else '✅'}")
    
    print(f"\n🎯 Alignment Check:")
    print(f"   Citations in text:  {len(citations)}")
    print(f"   References in list: {len(references)}")
    if len(citations) <= len(references):
        print(f"   ✅ All citations have corresponding references")
    else:
        print(f"   ⚠️  More citations than references")
    
    # Final verdict
    print("\n" + "="*70)
    if vertex_count == 0 and (doi_count > 0 or pubmed_count > 0 or pmc_count > 0):
        print("🎉 SUCCESS! Citations use DOI/PubMed/PMC URLs (no Vertex URLs)")
    else:
        print("❌ FAILURE! Some citations still use Vertex URLs")
    print("="*70)
    
    # Step 8: Wait and check if background updates work
    print("\n[Step 7] Waiting 15s for background processing...")
    time.sleep(15)
    
    print("\n[Step 8] Checking if citations were updated in background...")
    response = requests.get(
        f"{BASE_URL}/api/conversations/{conversation_id}",
        headers=headers
    )
    
    if response.status_code == 200:
        conversation = response.json()
        messages = conversation.get("messages", [])
        
        # Find the assistant message
        assistant_msg = None
        for msg in messages:
            if msg.get("role") == "assistant":
                assistant_msg = msg
                break
        
        if assistant_msg:
            updated_answer = assistant_msg.get("content", "")
            updated_citations = re.findall(citation_pattern, updated_answer)
            updated_references = assistant_msg.get("references", [])
            
            print(f"   Citations in updated message: {len(updated_citations)}")
            print(f"   References in updated message: {len(updated_references)}")
            
            if len(updated_citations) > len(citations):
                print(f"   ✅ Background added {len(updated_citations) - len(citations)} more citations")
            elif len(updated_references) > len(references):
                print(f"   ✅ Background added {len(updated_references) - len(references)} more references")
            else:
                print(f"   ℹ️  No additional citations/references (query may have had ≤3 refs)")
    
    print("\n✅ Test complete!")


if __name__ == "__main__":
    try:
        test_doi_citation_system()
    except KeyboardInterrupt:
        print("\n\n❌ Test interrupted by user")
    except Exception as e:
        print(f"\n\n❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
