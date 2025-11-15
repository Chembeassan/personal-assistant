// RSS Feed Integration Module
export class RSSIntegration {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.feeds = {};
        this.init();
    }

    async init() {
        await this.loadFeedData();
        this.setupFeedEventListeners();
        this.loadRSSFeed();
    }

    async loadFeedData() {
        this.feeds = JSON.parse(localStorage.getItem('lifeOS_rssFeeds')) || this.getDefaultFeeds();
    }

    getDefaultFeeds() {
        return {
            tech: [
                { url: 'https://techcrunch.com/feed/', name: 'TechCrunch' },
                { url: 'https://feeds.arstechnica.com/arstechnica/index', name: 'Ars Technica' }
            ],
            productivity: [
                { url: 'https://zenhabits.net/feed/', name: 'Zen Habits' },
                { url: 'https://fs.blog/feed/', name: 'Farnam Street' }
            ],
            learning: [
                { url: 'https://www.freecodecamp.org/news/rss/', name: 'freeCodeCamp' },
                { url: 'https://css-tricks.com/feed/', name: 'CSS-Tricks' }
            ],
            news: [
                { url: 'https://rss.cnn.com/rss/edition.rss', name: 'CNN' },
                { url: 'https://feeds.bbci.co.uk/news/rss.xml', name: 'BBC News' }
            ]
        };
    }

    setupFeedEventListeners() {
        document.getElementById('feed-source')?.addEventListener('change', () => this.changeFeedSource());
        document.getElementById('refresh-feed')?.addEventListener('click', () => this.refreshFeed());
        document.getElementById('add-feed')?.addEventListener('click', () => this.showAddFeedModal());
    }

    async loadRSSFeed() {
        const source = document.getElementById('feed-source')?.value || 'tech';
        const container = document.getElementById('information-feed');
        
        if (!container) return;
        
        try {
            const feedContent = await this.fetchFeedContent(source);
            this.renderFeedContent(feedContent, container);
        } catch (error) {
            this.renderFeedContent(this.getSimulatedFeedContent(source), container);
            this.lifeOS.showNotification('Using simulated feed data', 'info');
        }
    }

    async fetchFeedContent(category) {
        const feedUrls = this.feeds[category] || [];
        const allArticles = [];
        
        for (const feed of feedUrls) {
            try {
                const articles = await this.parseRSSFeed(feed.url);
                allArticles.push(...articles.map(article => ({
                    ...article,
                    source: feed.name
                })));
            } catch (error) {
                console.warn(`Failed to fetch feed: ${feed.url}`, error);
            }
        }
        
        return allArticles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate)).slice(0, 10);
    }

    async parseRSSFeed(feedUrl) {
        // Use CORS proxy for RSS feeds
        const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
        const response = await fetch(proxyUrl + feedUrl);
        
        if (!response.ok) {
            throw new Error('Failed to fetch RSS feed');
        }
        
        const text = await response.text();
        return this.parseRSSXML(text);
    }

    parseRSSXML(xmlText) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
        
        const items = xmlDoc.querySelectorAll('item');
        const articles = [];
        
        items.forEach(item => {
            const title = item.querySelector('title')?.textContent || 'No title';
            const link = item.querySelector('link')?.textContent || '#';
            const description = item.querySelector('description')?.textContent || '';
            const pubDate = item.querySelector('pubDate')?.textContent || new Date().toISOString();
            
            articles.push({
                title,
                link,
                description: this.cleanDescription(description),
                pubDate,
                timeAgo: this.getTimeAgo(new Date(pubDate))
            });
        });
        
        return articles;
    }

    cleanDescription(description) {
        // Remove HTML tags and limit length
        return description.replace(/<[^>]*>/g, '').substring(0, 150) + '...';
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);
        
        if (diffInHours < 1) return 'Just now';
        if (diffInHours < 24) return `${Math.floor(diffInHours)} hours ago`;
        return `${Math.floor(diffInHours / 24)} days ago`;
    }

    renderFeedContent(articles, container) {
        container.innerHTML = '';
        
        if (articles.length === 0) {
            container.innerHTML = '<div class="empty-state">No articles found</div>';
            return;
        }
        
        articles.forEach(article => {
            const articleElement = document.createElement('div');
            articleElement.className = 'feed-item';
            articleElement.innerHTML = `
                <h4><a href="${article.link}" target="_blank" rel="noopener">${article.title}</a></h4>
                <p>${article.description}</p>
                <div class="feed-meta">
                    <span>${article.source}</span>
                    <span>${article.timeAgo}</span>
                </div>
            `;
            container.appendChild(articleElement);
        });
    }

    getSimulatedFeedContent(source) {
        // Fallback simulated content
        const simulatedFeeds = {
            tech: [
                {
                    title: 'New AI Developments Changing Productivity',
                    description: 'Latest AI tools that can help automate your workflow and boost efficiency.',
                    source: 'Tech Insights',
                    timeAgo: '2 hours ago',
                    link: '#'
                }
            ],
            productivity: [
                {
                    title: '5 Habits of Highly Effective People',
                    description: 'Time-tested strategies for maintaining productivity and focus.',
                    source: 'Productivity Pro',
                    timeAgo: '3 hours ago',
                    link: '#'
                }
            ]
        };
        
        return simulatedFeeds[source] || simulatedFeeds.tech;
    }

    changeFeedSource() {
        this.loadRSSFeed();
    }

    refreshFeed() {
        this.loadRSSFeed();
        this.lifeOS.showNotification('Feed refreshed!', 'success');
    }

    showAddFeedModal() {
        // Implementation for adding custom RSS feeds
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>Add RSS Feed</h3>
                <form id="add-feed-form">
                    <input type="text" id="feed-url" placeholder="RSS Feed URL" required>
                    <input type="text" id="feed-name" placeholder="Feed Name" required>
                    <select id="feed-category">
                        <option value="tech">Technology</option>
                        <option value="productivity">Productivity</option>
                        <option value="learning">Learning</option>
                        <option value="news">News</option>
                        <option value="custom">Custom</option>
                    </select>
                    <div class="form-actions">
                        <button type="button" class="btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Cancel</button>
                        <button type="submit" class="btn-primary">Add Feed</button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        document.getElementById('add-feed-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addCustomFeed();
        });
    }

    addCustomFeed() {
        const url = document.getElementById('feed-url').value;
        const name = document.getElementById('feed-name').value;
        const category = document.getElementById('feed-category').value;
        
        if (!this.feeds[category]) {
            this.feeds[category] = [];
        }
        
        this.feeds[category].push({ url, name });
        this.saveFeedData();
        
        document.querySelector('.modal').remove();
        this.lifeOS.showNotification('Feed added successfully!', 'success');
        this.loadRSSFeed();
    }

    saveFeedData() {
        this.lifeOS.saveData('rssFeeds', this.feeds);
    }
}

// Initialize RSS integration
if (typeof lifeOS !== 'undefined') {
    const rssIntegration = new RSSIntegration(lifeOS);
    lifeOS.modules.rss = rssIntegration;
}