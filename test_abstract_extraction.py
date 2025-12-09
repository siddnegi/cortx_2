"""
Test script to verify abstract extraction from both PubMed and PMC APIs
"""
import asyncio
from research_pipeline import fetch_metadata

async def test_abstract_extraction():
    print("="*80)
    print("🧪 TESTING ABSTRACT EXTRACTION")
    print("="*80)
    
    # Test cases with known papers that have abstracts
    test_ids = [
        "36198293",      # PMID: Recent paper
        "PMC9729898",    # PMC: PMC article
        "35880547",      # PMID: Another recent paper
    ]
    
    print(f"\n📋 Testing {len(test_ids)} identifiers...")
    print(f"   PMIDs: {[id for id in test_ids if not id.startswith('PMC')]}")
    print(f"   PMCs:  {[id for id in test_ids if id.startswith('PMC')]}\n")
    
    try:
        results = await fetch_metadata(test_ids)
        
        print("\n" + "="*80)
        print("📊 RESULTS")
        print("="*80)
        
        for i, record in enumerate(results, 1):
            print(f"\n{i}. {record.get('title', 'NO TITLE')[:80]}...")
            print(f"   ID: {record.get('id')}")
            print(f"   Journal: {record.get('journal', 'Unknown')}")
            print(f"   DOI: {record.get('doi', 'N/A')}")
            
            abstract = record.get('abstract', '')
            if abstract:
                # Truncate for display
                preview = abstract[:200] + "..." if len(abstract) > 200 else abstract
                print(f"   ✅ Abstract: {preview}")
                print(f"   📏 Length: {len(abstract)} characters")
            else:
                print(f"   ❌ Abstract: MISSING!")
            print()
        
        # Summary statistics
        total = len(results)
        with_abstract = sum(1 for r in results if r.get('abstract'))
        without_abstract = total - with_abstract
        
        print("\n" + "="*80)
        print("📈 SUMMARY")
        print("="*80)
        print(f"Total papers: {total}")
        print(f"✅ With abstract: {with_abstract} ({with_abstract/total*100:.1f}%)")
        print(f"❌ Without abstract: {without_abstract} ({without_abstract/total*100:.1f}%)")
        
        if without_abstract > 0:
            print("\n⚠️  Papers missing abstracts:")
            for r in results:
                if not r.get('abstract'):
                    print(f"   - {r.get('id')}: {r.get('title', 'NO TITLE')[:50]}...")
        
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    print("\n🚀 Starting abstract extraction test...\n")
    asyncio.run(test_abstract_extraction())
    print("\n✅ Test completed!\n")
