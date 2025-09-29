const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors'); 

const app = express();
const port = 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' })); 
app.use(express.json()); 

// --- Scraper Function for Section-Based Content ---
const scrapeSections = async (url) => {
    let browser;
    try {
        browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();
        
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); 

        const sections = await page.evaluate(() => {
            const results = [];
            
            // Define which tags represent a major section title
            const headerSelectors = 'h1, h2';
            // Define which tags represent collectible body content (paragraphs, lists, preformatted text, etc.)
            const contentSelectors = 'p, ul, ol, pre, blockquote'; 

            // Get all major headers on the page
            const headers = Array.from(document.querySelectorAll(headerSelectors));

            headers.forEach(headerEl => {
                const section = {
                    title: headerEl.innerText.trim().substring(0, 250),
                    fullText: '',
                    tag: headerEl.tagName.toLowerCase(),
                };

                let sibling = headerEl.nextElementSibling;

                // Traverse siblings and their children to collect content until the next header
                while (sibling && !sibling.matches(headerSelectors)) {
                    // Check if the sibling itself is a content element
                    if (sibling.matches(contentSelectors)) {
                        const text = sibling.innerText.trim();
                        if (text.length > 5) {
                            section.fullText += text + '\n\n';
                        }
                    } else {
                        // If the sibling is a wrapper (e.g., a div), search for content within it
                        sibling.querySelectorAll(contentSelectors).forEach(contentEl => {
                            // Ensure we don't double-count elements that are also direct content selectors (though unlikely)
                            if (contentEl.closest(headerSelectors) !== headerEl) {
                                const text = contentEl.innerText.trim();
                                if (text.length > 5) {
                                    section.fullText += text + '\n\n';
                                }
                            }
                        });
                    }
                    // Move to the next direct sibling element
                    sibling = sibling.nextElementSibling;
                }
                // Add the populated section to the results if it has content or a title
                if (section.title.length > 0) {
                    results.push(section);
                }
            });
            // Fallback: If no sections were found by header, scrape the first 3 paragraphs as one entry
            if (results.length === 0) {
                const introductoryContent = Array.from(document.querySelectorAll('p'))
                    .slice(0, 3)
                    .map(p => p.innerText.trim())
                    .join('\n\n');
                
                if (introductoryContent.length > 10) {
                     results.push({
                        title: 'General Page Summary (No Headers Found)',
                        fullText: introductoryContent,
                        tag: 'p',
                    });
                }
            }
            
            return results;
        });

        await browser.close();
        return sections;

    } catch (error) {
        if (browser) await browser.close();
        throw new Error(`Puppeteer failed to navigate or scrape the URL: ${error.message}`);
    }
};

// API Route to Handle Scraping
app.post('/api/scrape', async (req, res) => {
    const { url } = req.body; 

    if (!url) {
        return res.status(400).json({ success: false, message: 'URL is missing from the request body.' });
    }
    
    console.log(`\nStarting section scrape for: ${url}`);

    try {
        // Execute the section-based scraper function
        const data = await scrapeSections(url);

        if (data.length === 0) {
             return res.json({ 
                success: true, 
                data: [{ title: "No meaningful sections were found on this page.", tag: 'p', fullText: 'The scraper could not find any content grouped by H1 or H2 tags on this page.' }]
            });
        }
        
        // Send the structured data back to the front-end
        return res.json({ success: true, data });

    } catch (error) {
        console.error('Server Scraping Error:', error.message);
        return res.status(500).json({ 
            success: false, 
            message: `Scraping failed: ${error.message}` 
        });
    }
});

app.listen(port, () => {
    console.log(`Node.js server listening at http://localhost:${port}`);
    console.log(`CORS enabled for http://localhost:5173`);
});
