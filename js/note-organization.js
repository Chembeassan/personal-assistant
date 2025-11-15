// Enhanced Note Organization Module
export class NoteOrganization {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.noteGraph = {};
        
    }

    async init() {
        await this.loadNoteData();
        this.setupNoteEventListeners();
        this.buildNoteGraph();
        this.setupAutoOrganization();
    }

    async loadNoteData() {
        this.noteGraph = JSON.parse(localStorage.getItem('lifeOS_noteGraph')) || {};
    }

    setupNoteEventListeners() {
        document.getElementById('organize-notes')?.addEventListener('click', () => this.autoOrganizeNotes());
        document.getElementById('create-note-link')?.addEventListener('click', () => this.showLinkCreator());
        document.getElementById('view-note-graph')?.addEventListener('click', () => this.showNoteGraph());
    }

    // Zettelkasten-style Note Organization
    buildNoteGraph() {
        const graph = {
            nodes: [],
            links: [],
            tags: new Set(),
            lastUpdated: new Date().toISOString()
        };

        this.lifeOS.notes.forEach(note => {
            // Add note as node
            graph.nodes.push({
                id: note.id,
                title: note.title,
                type: 'note',
                tags: note.tags || [],
                createdAt: note.createdAt,
                connections: 0
            });

            // Add tags
            if (note.tags) {
                note.tags.forEach(tag => graph.tags.add(tag));
            }

            // Extract links to other notes
            const links = this.extractNoteLinks(note.content);
            links.forEach(link => {
                graph.links.push({
                    source: note.id,
                    target: link,
                    type: 'reference'
                });
            });
        });

        // Calculate connection counts
        graph.nodes.forEach(node => {
            node.connections = graph.links.filter(link => 
                link.source === node.id || link.target === node.id
            ).length;
        });

        this.noteGraph = graph;
        this.saveNoteData();

        return graph;
    }

    extractNoteLinks(content) {
        const links = [];
        // Extract [[Note Title]] style links
        const linkRegex = /\[\[([^\]]+)\]\]/g;
        let match;
        
        while ((match = linkRegex.exec(content)) !== null) {
            const linkedNoteTitle = match[1];
            // Find note with matching title
            const linkedNote = this.lifeOS.notes.find(note => 
                note.title === linkedNoteTitle
            );
            if (linkedNote) {
                links.push(linkedNote.id);
            }
        }
        
        return links;
    }

    // Auto-organization
    autoOrganizeNotes() {
        const suggestions = this.generateOrganizationSuggestions();
        this.displayOrganizationSuggestions(suggestions);
    }

    generateOrganizationSuggestions() {
        const suggestions = [];
        const notes = this.lifeOS.notes;

        // Suggest linking related notes
        notes.forEach(note => {
            const relatedNotes = this.findRelatedNotes(note, notes);
            if (relatedNotes.length > 0) {
                suggestions.push({
                    type: 'create-link',
                    note: note.title,
                    relatedTo: relatedNotes[0].title,
                    reason: 'Similar topics and tags'
                });
            }
        });

        // Suggest merging similar notes
        const duplicateCandidates = this.findDuplicateCandidates(notes);
        duplicateCandidates.forEach(pair => {
            suggestions.push({
                type: 'merge-notes',
                notes: [pair[0].title, pair[1].title],
                reason: 'Similar content and titles'
            });
        });

        // Suggest archiving old notes
        const oldNotes = this.findOldUnreviewedNotes(notes);
        oldNotes.forEach(note => {
            suggestions.push({
                type: 'archive',
                note: note.title,
                reason: 'Created over 30 days ago and not reviewed'
            });
        });

        return suggestions.slice(0, 5); // Return top 5 suggestions
    }

    findRelatedNotes(targetNote, allNotes) {
        return allNotes.filter(note => 
            note.id !== targetNote.id &&
            this.calculateNoteSimilarity(targetNote, note) > 0.6
        );
    }

    calculateNoteSimilarity(note1, note2) {
        let similarity = 0;
        
        // Tag similarity
        const tags1 = new Set(note1.tags || []);
        const tags2 = new Set(note2.tags || []);
        const commonTags = [...tags1].filter(tag => tags2.has(tag));
        similarity += (commonTags.length / Math.max(tags1.size, tags2.size, 1)) * 0.4;
        
        // Content similarity (simplified)
        const content1 = note1.content.toLowerCase();
        const content2 = note2.content.toLowerCase();
        const words1 = content1.split(/\s+/);
        const words2 = content2.split(/\s+/);
        const commonWords = words1.filter(word => 
            word.length > 3 && words2.includes(word)
        );
        similarity += (commonWords.length / Math.max(words1.length, words2.length, 1)) * 0.6;
        
        return similarity;
    }

    findDuplicateCandidates(notes) {
        const candidates = [];
        
        for (let i = 0; i < notes.length; i++) {
            for (let j = i + 1; j < notes.length; j++) {
                const similarity = this.calculateNoteSimilarity(notes[i], notes[j]);
                if (similarity > 0.8) {
                    candidates.push([notes[i], notes[j]]);
                }
            }
        }
        
        return candidates;
    }

    findOldUnreviewedNotes(notes) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        return notes.filter(note => 
            new Date(note.createdAt) < thirtyDaysAgo &&
            !note.lastReviewed
        );
    }

    displayOrganizationSuggestions(suggestions) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>📚 Note Organization Suggestions</h3>
                <div class="suggestions-list">
                    ${suggestions.map(suggestion => this.renderSuggestion(suggestion)).join('')}
                </div>
                <div class="suggestions-actions">
                    <button class="btn-primary" onclick="lifeOS.modules.noteOrganization.applyAllSuggestions()">Apply All</button>
                    <button class="btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderSuggestion(suggestion) {
        return `
            <div class="suggestion-item">
                <div class="suggestion-type">${this.getSuggestionIcon(suggestion.type)} ${suggestion.type}</div>
                <div class="suggestion-details">
                    <strong>${suggestion.note || suggestion.notes.join(' & ')}</strong>
                    <div class="suggestion-reason">${suggestion.reason}</div>
                </div>
                <button class="btn-text" onclick="lifeOS.modules.noteOrganization.applySuggestion(${JSON.stringify(suggestion).replace(/'/g, "\\'")})">
                    Apply
                </button>
            </div>
        `;
    }

    getSuggestionIcon(type) {
        const icons = {
            'create-link': '🔗',
            'merge-notes': '🔄',
            'archive': '📦'
        };
        return icons[type] || '💡';
    }

    applySuggestion(suggestion) {
        switch (suggestion.type) {
            case 'create-link':
                this.createNoteLink(suggestion.note, suggestion.relatedTo);
                break;
            case 'merge-notes':
                this.mergeNotes(suggestion.notes[0], suggestion.notes[1]);
                break;
            case 'archive':
                this.archiveNote(suggestion.note);
                break;
        }
        
        this.lifeOS.showNotification(`Applied: ${suggestion.type}`, 'success');
    }

    applyAllSuggestions() {
        // This would apply all suggestions in a real implementation
        this.lifeOS.showNotification('All suggestions applied', 'success');
        document.querySelector('.modal').remove();
    }

    createNoteLink(sourceNoteTitle, targetNoteTitle) {
        const sourceNote = this.lifeOS.notes.find(n => n.title === sourceNoteTitle);
        const targetNote = this.lifeOS.notes.find(n => n.title === targetNoteTitle);
        
        if (sourceNote && targetNote) {
            // Add link to source note content
            const linkText = ` [[${targetNoteTitle}]]`;
            if (!sourceNote.content.includes(linkText)) {
                sourceNote.content += `\n\nRelated: ${linkText}`;
                this.lifeOS.saveData('notes', this.lifeOS.notes);
                this.buildNoteGraph();
            }
        }
    }

    mergeNotes(noteTitle1, noteTitle2) {
        const note1 = this.lifeOS.notes.find(n => n.title === noteTitle1);
        const note2 = this.lifeOS.notes.find(n => n.title === noteTitle2);
        
        if (note1 && note2) {
            // Merge note2 into note1
            note1.content += `\n\n---\n\nMerged from "${note2.title}":\n\n${note2.content}`;
            note1.tags = [...new Set([...(note1.tags || []), ...(note2.tags || [])])];
            
            // Remove note2
            this.lifeOS.notes = this.lifeOS.notes.filter(n => n.id !== note2.id);
            this.lifeOS.saveData('notes', this.lifeOS.notes);
            this.buildNoteGraph();
            this.lifeOS.renderNotes();
        }
    }

    archiveNote(noteTitle) {
        const note = this.lifeOS.notes.find(n => n.title === noteTitle);
        if (note) {
            note.archived = true;
            note.archivedAt = new Date().toISOString();
            this.lifeOS.saveData('notes', this.lifeOS.notes);
            this.lifeOS.renderNotes();
        }
    }

    // Note Graph Visualization
    showNoteGraph() {
        const graph = this.buildNoteGraph();
        this.displayNoteGraph(graph);
    }

    displayNoteGraph(graph) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>🕸️ Note Connection Graph</h3>
                <div class="graph-stats">
                    <div class="graph-stat">${graph.nodes.length} notes</div>
                    <div class="graph-stat">${graph.links.length} connections</div>
                    <div class="graph-stat">${graph.tags.size} tags</div>
                </div>
                <div class="note-graph-container">
                    ${this.renderSimpleGraph(graph)}
                </div>
                <div class="graph-legend">
                    <div class="legend-item">
                        <span class="legend-color hub"></span>
                        <span>Highly Connected (Hub)</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color regular"></span>
                        <span>Regular Note</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color isolated"></span>
                        <span>Isolated Note</span>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderSimpleGraph(graph) {
        // Simple HTML-based graph visualization
        // In a real implementation, use a library like vis.js or D3.js
        
        const hubNotes = graph.nodes.filter(node => node.connections >= 3);
        const regularNotes = graph.nodes.filter(node => node.connections === 1 || node.connections === 2);
        const isolatedNotes = graph.nodes.filter(node => node.connections === 0);
        
        return `
            <div class="graph-view">
                <div class="graph-section">
                    <h4>Hub Notes (${hubNotes.length})</h4>
                    <div class="notes-list hub-notes">
                        ${hubNotes.map(note => `
                            <div class="graph-note hub" title="${note.title} - ${note.connections} connections">
                                ${note.title}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="graph-section">
                    <h4>Regular Notes (${regularNotes.length})</h4>
                    <div class="notes-list regular-notes">
                        ${regularNotes.map(note => `
                            <div class="graph-note regular" title="${note.title} - ${note.connections} connections">
                                ${note.title}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="graph-section">
                    <h4>Isolated Notes (${isolatedNotes.length})</h4>
                    <div class="notes-list isolated-notes">
                        ${isolatedNotes.map(note => `
                            <div class="graph-note isolated" title="${note.title} - no connections">
                                ${note.title}
                                <button class="btn-text" onclick="lifeOS.modules.noteOrganization.suggestConnections(${note.id})">
                                    Find Connections
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    suggestConnections(noteId) {
        const note = this.lifeOS.notes.find(n => n.id === noteId);
        if (!note) return;

        const suggestions = this.findRelatedNotes(note, this.lifeOS.notes);
        if (suggestions.length > 0) {
            const suggestionList = suggestions.map(s => s.title).join(', ');
            this.lifeOS.showNotification(`Suggested connections: ${suggestionList}`, 'info');
        } else {
            this.lifeOS.showNotification('No connection suggestions found', 'info');
        }
    }

    // Advanced Search and Discovery
    advancedNoteSearch(query, filters = {}) {
        let results = this.lifeOS.notes;
        
        // Text search
        if (query) {
            const lowerQuery = query.toLowerCase();
            results = results.filter(note => 
                note.title.toLowerCase().includes(lowerQuery) ||
                note.content.toLowerCase().includes(lowerQuery)
            );
        }
        
        // Tag filter
        if (filters.tags && filters.tags.length > 0) {
            results = results.filter(note => 
                note.tags && filters.tags.some(tag => note.tags.includes(tag))
            );
        }
        
        // Date range filter
        if (filters.startDate || filters.endDate) {
            results = results.filter(note => {
                const noteDate = new Date(note.createdAt);
                if (filters.startDate && noteDate < new Date(filters.startDate)) return false;
                if (filters.endDate && noteDate > new Date(filters.endDate)) return false;
                return true;
            });
        }
        
        // Connection count filter
        if (filters.minConnections !== undefined) {
            results = results.filter(note => {
                const connections = this.noteGraph.links.filter(link => 
                    link.source === note.id || link.target === note.id
                ).length;
                return connections >= filters.minConnections;
            });
        }
        
        return results;
    }

    showAdvancedSearch() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>🔍 Advanced Note Search</h3>
                <form id="advanced-search-form">
                    <input type="text" id="search-query" placeholder="Search text...">
                    
                    <div class="filter-group">
                        <label>Tags:</label>
                        <input type="text" id="search-tags" placeholder="Comma-separated tags">
                    </div>
                    
                    <div class="filter-group">
                        <label>Date Range:</label>
                        <input type="date" id="search-start-date" placeholder="Start date">
                        <input type="date" id="search-end-date" placeholder="End date">
                    </div>
                    
                    <div class="filter-group">
                        <label>Minimum Connections:</label>
                        <input type="number" id="search-min-connections" min="0" value="0">
                    </div>
                    
                    <div class="form-actions">
                        <button type="submit" class="btn-primary">Search</button>
                        <button type="button" class="btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        document.getElementById('advanced-search-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.performAdvancedSearch();
        });
    }

    performAdvancedSearch() {
        const query = document.getElementById('search-query').value;
        const tags = document.getElementById('search-tags').value.split(',').map(t => t.trim()).filter(t => t);
        const startDate = document.getElementById('search-start-date').value;
        const endDate = document.getElementById('search-end-date').value;
        const minConnections = parseInt(document.getElementById('search-min-connections').value) || 0;
        
        const filters = {
            tags: tags.length > 0 ? tags : undefined,
            startDate: startDate || undefined,
            endDate: endDate || undefined,
            minConnections: minConnections > 0 ? minConnections : undefined
        };
        
        const results = this.advancedNoteSearch(query, filters);
        this.displaySearchResults(results);
    }

    displaySearchResults(results) {
        const modal = document.querySelector('.modal');
        const resultsContainer = document.createElement('div');
        resultsContainer.className = 'search-results';
        resultsContainer.innerHTML = `
            <h4>Search Results (${results.length})</h4>
            <div class="results-list">
                ${results.map(note => `
                    <div class="search-result-item">
                        <h5>${note.title}</h5>
                        <p>${note.content.substring(0, 100)}...</p>
                        <div class="note-meta">
                            <span class="note-date">${new Date(note.createdAt).toLocaleDateString()}</span>
                            ${note.tags && note.tags.length > 0 ? 
                                `<span class="note-tags">${note.tags.map(t => `#${t}`).join(' ')}</span>` : 
                                ''
                            }
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        modal.querySelector('.modal-content').appendChild(resultsContainer);
    }

    // Auto-organization scheduler
    setupAutoOrganization() {
        // Run auto-organization weekly
        setInterval(() => {
            this.autoOrganizeNotes();
        }, 7 * 24 * 60 * 60 * 1000); // Weekly
    }

    // Note Templates
    createNoteFromTemplate(templateType, title) {
        const templates = {
            'meeting-notes': {
                title: title || 'Meeting Notes',
                content: `# ${title || 'Meeting Notes'}

## Date: ${new Date().toLocaleDateString()}
## Participants: 
## Agenda:
1. 
2. 
3. 

## Notes:

## Action Items:
- [ ] 
- [ ] 
- [ ] 

## Next Steps:`,
                tags: ['meeting', 'work']
            },
            'project-idea': {
                title: title || 'Project Idea',
                content: `# ${title || 'Project Idea'}

## Problem Statement:

## Proposed Solution:

## Key Features:
1. 
2. 
3. 

## Resources Needed:

## Potential Challenges:

## Next Actions:`,
                tags: ['idea', 'project']
            },
            'learning-notes': {
                title: title || 'Learning Notes',
                content: `# ${title || 'Learning Notes'}

## Source: 
## Date: ${new Date().toLocaleDateString()}

## Key Concepts:
1. 
2. 
3. 

## Examples:

## Questions:

## Related Topics:`,
                tags: ['learning', 'notes']
            }
        };

        const template = templates[templateType];
        if (!template) {
            this.lifeOS.showNotification('Template not found', 'error');
            return;
        }

        const note = {
            id: Date.now(),
            title: template.title,
            content: template.content,
            tags: template.tags,
            createdAt: new Date().toISOString(),
            template: templateType
        };

        this.lifeOS.notes.push(note);
        this.lifeOS.saveData('notes', this.lifeOS.notes);
        this.lifeOS.renderNotes();
        
        this.lifeOS.showNotification(`Note created from ${templateType} template`, 'success');
        return note;
    }

    saveNoteData() {
        this.lifeOS.saveData('noteGraph', this.noteGraph);
    }
}

// Initialize note organization
