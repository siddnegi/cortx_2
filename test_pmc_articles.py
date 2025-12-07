import httpx
import asyncio

async def test_pmc_articles():
    articles = ['PMC8839325', 'PMC9946909']
    
    async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
        for pmcid in articles:
            url = 'https://pmc.ncbi.nlm.nih.gov/api/oai/v1/mh/'
            params = {
                'verb': 'GetRecord',
                'identifier': f'oai:pubmedcentral.nih.gov:{pmcid}',
                'metadataPrefix': 'pmc'
            }
            
            print(f"\n=== Testing {pmcid} ===")
            try:
                response = await client.get(url, params=params, timeout=15.0)
                print(f"Status: {response.status_code}")
                print(f"Headers: {dict(response.headers)}")
                
                if response.status_code == 403:
                    print("Content:", response.text[:500])
                else:
                    print("Success! Content length:", len(response.content))
            except Exception as e:
                print(f"Error: {e}")

asyncio.run(test_pmc_articles())
