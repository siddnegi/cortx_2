import asyncio
import aiohttp
import ssl

async def test_pmc():
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    # Try with disabled SSL verification
    connector = aiohttp.TCPConnector(ssl=False)
    async with aiohttp.ClientSession(headers=headers, connector=connector) as session:
        url = 'https://pmc.ncbi.nlm.nih.gov/api/oai/v1/mh/'
        params = {
            'verb': 'GetRecord',
            'identifier': 'oai:pubmedcentral.nih.gov:10709661',
            'metadataPrefix': 'pmc'
        }
        async with session.get(url, params=params, timeout=aiohttp.ClientTimeout(total=15)) as r:
            print(f'Status: {r.status}')
            print(f'Headers: {dict(r.headers)}')
            text = await r.text()
            print(f'Body length: {len(text)}')
            print(f'Has error tag: {"error" in text.lower()}')
            if r.status != 200:
                print(f'Body: {text[:1000]}')

asyncio.run(test_pmc())
