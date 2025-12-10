"""
Test markdown formatting and sanitization
"""
import sys
sys.path.append('.')
from research_pipeline import sanitize_response

# Test cases with common markdown formatting issues
test_cases = [
    {
        "name": "Bullet points with extra spaces",
        "input": """Here are the options:
*  Option 1 with details
*  Option 2 with more details
*  Option 3 is last""",
        "expected_patterns": ["* Option 1", "* Option 2", "* Option 3"]
    },
    {
        "name": "Numbered lists",
        "input": """Treatment steps:
1.  First assessment
2.  Second intervention
3.  Final follow-up""",
        "expected_patterns": ["1. First", "2. Second", "3. Final"]
    },
    {
        "name": "Bold formatting",
        "input": "The **primary mechanism** involves **direct inhibition** of factor Xa.",
        "expected_patterns": ["**primary mechanism**", "**direct inhibition**"]
    },
    {
        "name": "Mixed formatting with stray asterisks",
        "input": "DOACs * are effective for stroke * prevention in AF patients.",
        "expected_should_not_contain": [" * are", "stroke * prevention"]
    },
    {
        "name": "Headers",
        "input": """### Risk Assessment
Key factors include:
##Clinical Considerations""",
        "expected_patterns": ["### Risk Assessment", "## Clinical Considerations"]
    },
    {
        "name": "Nested lists",
        "input": """* Main point 1
  * Sub-point A
  * Sub-point B
* Main point 2""",
        "expected_patterns": ["* Main point 1", "* Sub-point A", "* Main point 2"]
    }
]

def run_tests():
    print("\n" + "="*80)
    print("MARKDOWN FORMATTING TESTS")
    print("="*80)
    
    passed = 0
    failed = 0
    
    for i, test in enumerate(test_cases, 1):
        print(f"\n[Test {i}] {test['name']}")
        print(f"Input:\n{test['input'][:100]}...")
        
        result = sanitize_response(test['input'])
        print(f"\nOutput:\n{result[:100]}...")
        
        # Check expected patterns
        test_passed = True
        if 'expected_patterns' in test:
            for pattern in test['expected_patterns']:
                if pattern not in result:
                    print(f"  ❌ Missing expected pattern: {pattern}")
                    test_passed = False
                else:
                    print(f"  ✅ Found: {pattern}")
        
        # Check patterns that should NOT be present
        if 'expected_should_not_contain' in test:
            for pattern in test['expected_should_not_contain']:
                if pattern in result:
                    print(f"  ❌ Should not contain: {pattern}")
                    test_passed = False
                else:
                    print(f"  ✅ Correctly removed: {pattern}")
        
        if test_passed:
            print(f"  ✅ PASSED")
            passed += 1
        else:
            print(f"  ❌ FAILED")
            failed += 1
    
    print("\n" + "="*80)
    print(f"RESULTS: {passed} passed, {failed} failed out of {len(test_cases)} tests")
    print("="*80 + "\n")
    
    return failed == 0

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
