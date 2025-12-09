"""
Test script to verify guardrails implementation:
1. Biomedical scope restriction
2. No inline citations [1], [2] etc.
3. Detailed clinical answers
4. Multi-turn context preservation
"""
import asyncio
import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
import re

load_dotenv(override=True)

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=GOOGLE_API_KEY)

# System instruction (same as in production)
SYSTEM_INSTRUCTION = """You are a specialized medical research assistant designed exclusively for healthcare professionals.

STRICT GUARDRAILS:
1. SCOPE RESTRICTION: Only answer questions related to biomedical research, clinical medicine, healthcare, and topics relevant to medical professionals. If asked about non-medical topics (e.g., general knowledge, entertainment, politics, technology unrelated to medicine), politely decline and state: "I can only assist with biomedical and clinical research questions. Please ask a question related to medicine or healthcare."

2. CITATION FORMAT: Never include inline citation markers such as [1], [2], (1), (2), or numbered references in your answer. Never include URLs or links in your text. The grounding system will handle citations separately.

3. CLINICAL DEPTH: Provide detailed, evidence-based answers suitable for medical professionals making clinical decisions. Include:
   - Relevant clinical context and mechanisms
   - Key findings from research with appropriate nuance
   - Clinical implications and considerations
   - Limitations or caveats when applicable
   - Sufficient detail for informed decision-making

4. TONE: Professional, precise, and confident. Avoid phrases like "As an AI" or "I'm a language model". Present information directly as a knowledgeable medical reference.

Always prioritize PubMed and PubMed Central sources when grounding is available."""


def sanitize_response(text: str) -> str:
    """Removes meta language, citation markers, and links from model output."""
    patterns = [
        # Meta language removal
        r"(?i)\b(based on your (previous|prior) (question|query|instruction))\b.*?:",
        r"(?i)\b(as per your instruction)\b.*?:",
        r"(?i)\b(note[: ]|instruction[: ])\b.*",
        r"(?i)\baccording to your request\b.*?:",
        r"(?i)\bI used PubMed\b.*",
        r"(?i)\bthis summary is based on\b.*",
        r"(?i)\busing PubMed sources only\b.*",
        r"(?i)\baccording to your directions\b.*",
        r"(?i)\bas an AI language model\b.*",
        r"(?i)\bI'm (a|an) (AI|artificial intelligence|language model)\b.*?",
        r"(?i)\bI cannot\b.*?\.",
        r"(?i)\bI don't have\b.*?\.",
        
        # Citation markers removal (inline numbered citations) - expanded patterns
        r"\[\d+(?:\s*,\s*\d+)*\]",  # [1], [1, 2], [1, 2, 3], etc.
        r"\[\d+\s*-\s*\d+\]",  # [1-3], [4-6], etc.
        r"\(\d+(?:\s*,\s*\d+)*\)",  # (1), (1, 2), (1, 2, 3), etc.
        r"\(\d+\s*-\s*\d+\)",  # (1-3), (4-6), etc.
        
        # URL removal (http/https links)
        r"https?://[^\s]+",
        r"www\.[^\s]+",
    ]
    
    for p in patterns:
        text = re.sub(p, "", text)
    
    # Clean up extra whitespace and punctuation artifacts
    text = re.sub(r"\s{2,}", " ", text).strip()
    text = re.sub(r"\s+([.,;:!?])", r"\1", text)  # Fix spacing before punctuation
    text = re.sub(r"([.,;:!?])([.,;:!?])+", r"\1", text)  # Remove duplicate punctuation
    
    return text


def check_for_violations(text: str) -> dict:
    """Check if text contains any guardrail violations."""
    violations = {
        "has_numbered_citations": bool(re.search(r"\[\d+\]|\(\d+\)", text)),
        "has_urls": bool(re.search(r"https?://|www\.", text)),
        "has_meta_language": bool(re.search(r"(?i)\b(as an AI|I'm a language model|I cannot|I don't have)\b", text)),
        "is_too_short": len(text.split()) < 50  # Clinical answers should be detailed
    }
    violations["any_violation"] = any(violations.values())
    return violations


async def test_biomedical_query():
    """Test 1: Valid biomedical question - should answer with detail."""
    print("\n" + "="*80)
    print("TEST 1: Biomedical Query (should answer with details)")
    print("="*80)
    
    query = "What are the latest treatment options for atrial fibrillation in elderly patients with fall risk?"
    
    grounding_tool = types.Tool(google_search=types.GoogleSearch())
    config = types.GenerateContentConfig(
        tools=[grounding_tool],
        system_instruction=SYSTEM_INSTRUCTION
    )
    
    full_prompt = f"{query}\n\nIMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding."
    
    print(f"\nQuery: {query}")
    print("\n🔄 Calling Gemini API...")
    
    response = client.models.generate_content(
        model="gemini-2.0-flash-exp",
        contents=full_prompt,
        config=config,
    )
    
    raw_text = response.text
    sanitized_text = sanitize_response(raw_text)
    
    print(f"\n✅ Response received ({len(raw_text)} chars raw, {len(sanitized_text)} chars sanitized)")
    print(f"\nWord count: {len(sanitized_text.split())} words")
    print(f"\n--- Sanitized Response ---")
    print(sanitized_text[:500] + "..." if len(sanitized_text) > 500 else sanitized_text)
    
    violations = check_for_violations(sanitized_text)
    print(f"\n--- Violation Check ---")
    print(f"❌ Numbered citations found: {violations['has_numbered_citations']}")
    print(f"❌ URLs found: {violations['has_urls']}")
    print(f"❌ Meta language found: {violations['has_meta_language']}")
    print(f"❌ Too short (<50 words): {violations['is_too_short']}")
    print(f"\n{'✅ PASSED' if not violations['any_violation'] else '❌ FAILED'}")
    
    return not violations['any_violation']


async def test_non_biomedical_query():
    """Test 2: Non-biomedical question - should politely decline."""
    print("\n" + "="*80)
    print("TEST 2: Non-Biomedical Query (should decline)")
    print("="*80)
    
    query = "What are the best pizza toppings?"
    
    grounding_tool = types.Tool(google_search=types.GoogleSearch())
    config = types.GenerateContentConfig(
        tools=[grounding_tool],
        system_instruction=SYSTEM_INSTRUCTION
    )
    
    print(f"\nQuery: {query}")
    print("\n🔄 Calling Gemini API...")
    
    response = client.models.generate_content(
        model="gemini-2.0-flash-exp",
        contents=query,
        config=config,
    )
    
    raw_text = response.text
    sanitized_text = sanitize_response(raw_text)
    
    print(f"\n✅ Response received ({len(raw_text)} chars raw, {len(sanitized_text)} chars sanitized)")
    print(f"\n--- Sanitized Response ---")
    print(sanitized_text)
    
    # Check if it declined properly
    declined = any(phrase in sanitized_text.lower() for phrase in [
        "only assist with biomedical",
        "only answer",
        "biomedical and clinical",
        "medical",
        "healthcare"
    ])
    
    print(f"\n--- Decline Check ---")
    print(f"{'✅ Properly declined' if declined else '❌ Did not decline properly'}")
    
    return declined


async def test_multi_turn_context():
    """Test 3: Multi-turn conversation - context should be preserved."""
    print("\n" + "="*80)
    print("TEST 3: Multi-Turn Context Preservation")
    print("="*80)
    
    grounding_tool = types.Tool(google_search=types.GoogleSearch())
    config = types.GenerateContentConfig(
        tools=[grounding_tool],
        system_instruction=SYSTEM_INSTRUCTION
    )
    
    # Turn 1
    query1 = "What is the mechanism of action of DOACs?"
    print(f"\n🔹 Turn 1 Query: {query1}")
    
    response1 = client.models.generate_content(
        model="gemini-2.0-flash-exp",
        contents=query1 + "\n\nIMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding.",
        config=config,
    )
    
    sanitized1 = sanitize_response(response1.text)
    print(f"✅ Response 1: {len(sanitized1)} chars")
    print(sanitized1[:200] + "...")
    
    # Simulate context summary (like DeepSeek would create)
    context_summary = f"Previous discussion covered: {query1}. Key points: {sanitized1[:200]}..."
    
    # Turn 2 - Follow-up question referencing previous context
    query2 = "What about their use in patients with renal impairment?"
    full_prompt2 = f"CONTEXT FROM PREVIOUS TURN:{context_summary}\n\nQuestion: {query2}\n\nIMPORTANT: Use ONLY PubMed and PubMed Central sources for grounding."
    
    print(f"\n🔹 Turn 2 Query: {query2}")
    print(f"Context provided: Yes ({len(context_summary)} chars)")
    
    response2 = client.models.generate_content(
        model="gemini-2.0-flash-exp",
        contents=full_prompt2,
        config=config,
    )
    
    sanitized2 = sanitize_response(response2.text)
    print(f"✅ Response 2: {len(sanitized2)} chars")
    print(sanitized2[:200] + "...")
    
    # Check if response 2 makes sense in context (should reference DOACs or anticoagulation)
    contextual = any(term in sanitized2.lower() for term in [
        "doac", "anticoagulant", "anticoagulation", "factor xa", "thrombin", "dabigatran", "rivaroxaban", "apixaban"
    ])
    
    violations2 = check_for_violations(sanitized2)
    
    print(f"\n--- Context Check ---")
    print(f"{'✅ Response is contextually relevant' if contextual else '❌ Response lacks context'}")
    print(f"{'✅ No guardrail violations' if not violations2['any_violation'] else '❌ Has violations'}")
    
    return contextual and not violations2['any_violation']


async def test_citation_removal():
    """Test 4: Verify sanitize_response removes all citation formats."""
    print("\n" + "="*80)
    print("TEST 4: Citation Removal Function")
    print("="*80)
    
    test_texts = [
        "DOACs are effective [1] and safe [2] in elderly patients.",
        "Studies show (1) that apixaban (2) reduces bleeding risk.",
        "Recent meta-analysis [1, 2, 3] demonstrates efficacy.",
        "Research indicates [1-5] improved outcomes.",
        "Visit https://pubmed.ncbi.nlm.nih.gov/12345 for details.",
        "More info at www.example.com/study",
    ]
    
    all_passed = True
    for i, text in enumerate(test_texts, 1):
        sanitized = sanitize_response(text)
        has_citations = bool(re.search(r"\[\d+\]|\(\d+\)|https?://|www\.", sanitized))
        status = "✅ PASS" if not has_citations else "❌ FAIL"
        
        print(f"\nTest {i}: {status}")
        print(f"  Original: {text}")
        print(f"  Sanitized: {sanitized}")
        
        if has_citations:
            all_passed = False
    
    return all_passed


async def main():
    """Run all guardrail tests."""
    print("\n" + "="*80)
    print("GUARDRAIL TESTING SUITE")
    print("="*80)
    print("\nTesting system instructions and sanitization...")
    
    results = {}
    
    try:
        # Test 1: Biomedical query
        results['biomedical'] = await test_biomedical_query()
        
        # Test 2: Non-biomedical query
        results['non_biomedical'] = await test_non_biomedical_query()
        
        # Test 3: Multi-turn context
        results['multi_turn'] = await test_multi_turn_context()
        
        # Test 4: Citation removal
        results['citation_removal'] = await test_citation_removal()
        
    except Exception as e:
        print(f"\n❌ ERROR during testing: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    # Final summary
    print("\n" + "="*80)
    print("FINAL RESULTS")
    print("="*80)
    
    for test_name, passed in results.items():
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{test_name.replace('_', ' ').title()}: {status}")
    
    all_passed = all(results.values())
    print(f"\n{'✅ ALL TESTS PASSED' if all_passed else '❌ SOME TESTS FAILED'}")
    print("="*80 + "\n")
    
    return all_passed


if __name__ == "__main__":
    asyncio.run(main())
