import asyncio
from playwright.async_api import async_playwright
import os

async def download_audio(url, output_path):
    async with async_playwright() as p:
        # Using the default browser context (user's cookies might be shared if we use persistent context, 
        # but here we'll just try to open it and let the user handle the login if needed in the UI)
        browser = await p.chromium.launch(headless=False)
        context = await browser.new_context()
        page = await context.new_page()
        
        print(f"Opening {url}...")
        
        # Navigate to NotebookLM to use existing cookies
        await page.goto("https://notebooklm.google.com")
        await asyncio.sleep(5) # Wait for page to load with cookies
        
        # Now try to download the URL
        async with page.expect_download() as download_info:
            await page.goto(url)
        
        download = await download_info.value
        await download.save_as(output_path)
        print(f"Successfully downloaded to {output_path}")
        await browser.close()

if __name__ == "__main__":
    import sys
    url = sys.argv[1]
    dest = sys.argv[2]
    asyncio.run(download_audio(url, dest))
