import { useState, useCallback } from 'react';
import axios from 'axios';
import './App.css';
import Modal from './Modal';

interface ScrapedItem {
    title: string;
    tag: string; 
    fullText: string; 
}

function App() {
    const [data, setData] = useState<ScrapedItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [url, setUrl] = useState('');

    // State for modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<ScrapedItem | null>(null);

    const API_URL = 'http://localhost:5000/api/scrape';

    const RightArrow = (props: { className: string }) => (
        <svg
            className={props.className}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            aria-hidden="true"
        >
            <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"></path>
        </svg>
    );

    const handleScrape = async () => {
        if (!url) {
            setError("Please enter a URL to begin scraping.");
            return;
        }

        setLoading(true);
        setError(null);
        setData([]);

        try {
            // Send the user-provided URL in the request body
            const response = await axios.post(API_URL, { url });

            if (response.data.success) {
                // Ensure the returned data conforms to ScrapedItem[]
                setData(response.data.data as ScrapedItem[]);
                setError(null);
            } else {
                setError(response.data.message || 'Scraping failed with an unknown error.');
            }
        } catch (err) {
            console.error("API Call Error:", err);
            setError('Could not connect to the backend server or API failed. Ensure the Node.js server is running on port 5000.');
        } finally {
            setLoading(false);
        }
    };

    // Handler: modal Open sets selected item
    const handleItemClick = useCallback((item: ScrapedItem) => {
        setSelectedItem(item);
        setIsModalOpen(true);
    }, []);

    // Handler: modal Closes
    const handleModalClose = useCallback(() => {
        setIsModalOpen(false);
        setSelectedItem(null);
    }, []);

    return (
        <div className="app-wrapper">
            <div className="app-main-card">

                {/* Title Section */}
                <h1 className="app-title">
                    Puppeteer Dynamic Web Scraper
                </h1>

                {/* URL Input Field */}
                <div className="url-input-container">
                    <input
                        type="url"
                        placeholder="Paste any website URL here (e.g., https://example.com)"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        disabled={loading}
                        className="url-input-field"
                    />
                </div>

                {/* Action Button Container */}
                <div className="action-button-container">
                    <button
                        onClick={handleScrape}
                        disabled={loading || !url}
                        className={`
                            action-button
                            ${loading || !url
                                ? 'action-button--loading'
                                : 'action-button--active'
                            }
                        `}
                    >
                        {loading ? (
                            <>
                                <svg className="loading-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Scraping Data...
                            </>
                        ) : 'Start Scraping'}
                    </button>
                </div>

                {/* Status Messages */}
                {error && (
                    <div className="status-message status-message--error">
                        <strong className="font-bold">Error:</strong>
                        <span className="URL-Return">{error}</span>
                    </div>
                )}
                {data.length > 0 && (
                    <div className="status-message status-message--success">
                        <strong className="font-bold">Success!</strong>
                    </div>
                )}

                {/* Scraped Data Display Area Header */}
                <h2 className="list-header">
                    Scraped Content Blocks
                </h2>

                {/* Scrollable Container */}
                <div className="list-scroll-container">

                    {data.length === 0 && !loading && !error ? (
                        <div className="list-empty-state">
                            <span role="img" aria-label="Link Icon" className="list-empty-state__icon">🔗</span>
                            Enter a URL above and click "Start Scraping." The scraper retrieves headers, paragraphs, and list items.
                        </div>
                    ) : (
                        <ul className="list-results">
                            {data.map((item, index) => (
                                <li
                                    key={index}
                                    className="list-item-card list-item-card--clickable"
                                    onClick={() => handleItemClick(item)}
                                >
                                    <div className="list-item-content">
                                        {/* Icon Area */}
                                        <div className="list-item-icon-wrapper">
                                            {/* Icon based on tag type */}
                                            <span className="list-item-icon" role="img" aria-label="Content Icon">
                                                {item.tag.startsWith('h') ? '✨' : item.tag === 'p' ? '📄' : '📋'}
                                            </span>
                                        </div>

                                        {/* Content Area */}
                                        <div className="list-item-details">
                                            <h3
                                                className="list-item-title"
                                                title={item.title}
                                            >
                                                {item.title}
                                            </h3>

                                            <div className="list-item-index-container">
                                                <span className="list-item-index-text">
                                                    Tag: <strong style={{ textTransform: 'uppercase' }}>{item.tag}</strong>
                                                </span>
                                            </div>
                                        </div>

                                        {/* Arrow Icon */}
                                        <div className="list-item-arrow-container">
                                            <RightArrow className="list-item-arrow" />
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Modal Rendered Here */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                item={selectedItem}
            />
        </div>
    );
}

export default App;