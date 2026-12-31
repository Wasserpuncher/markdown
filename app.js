// ==========================================
// Markdown Notebook - Ultimate Edition
// Version: 2.0.0
// Features: Search, Tags, Command Palette, Syntax Highlighting, Security
// ==========================================

// ==========================================
// Search Manager
// ==========================================

class SearchManager {
    constructor(notebookApp) {
        this.app = notebookApp;
        this.searchIndex = [];
        this.lastSearchQuery = '';
    }

    buildIndex() {
        this.searchIndex = this.app.files.map(file => ({
            id: file.id,
            name: file.name,
            content: file.content,
            tags: file.tags || [],
            category: file.category || 'default',
            searchText: `${file.name} ${file.content} ${(file.tags || []).join(' ')}`.toLowerCase()
        }));
    }

    search(query) {
        if (!query.trim()) {
            return this.app.files;
        }

        const lowerQuery = query.toLowerCase();
        this.lastSearchQuery = query;

        return this.searchIndex
            .filter(item => item.searchText.includes(lowerQuery))
            .map(item => this.app.files.find(f => f.id === item.id))
            .filter(Boolean);
    }

    filterByTags(tags) {
        if (!tags || tags.length === 0) {
            return this.app.files;
        }

        return this.searchIndex
            .filter(item => tags.some(tag => item.tags.includes(tag)))
            .map(item => this.app.files.find(f => f.id === item.id))
            .filter(Boolean);
    }

    filterByCategory(category) {
        return this.searchIndex
            .filter(item => item.category === category)
            .map(item => this.app.files.find(f => f.id === item.id))
            .filter(Boolean);
    }

    getAllTags() {
        const allTags = new Set();
        this.searchIndex.forEach(item => {
            (item.tags || []).forEach(tag => allTags.add(tag));
        });
        return Array.from(allTags).sort();
    }
}

// ==========================================
// Tag Manager
// ==========================================

class TagManager {
    constructor(notebookApp) {
        this.app = notebookApp;
    }

    addTag(fileId, tag) {
        const file = this.app.files.find(f => f.id === fileId);
        if (!file) return;

        const sanitizedTag = tag.trim().toLowerCase().slice(0, 30);
        if (sanitizedTag && !file.tags.includes(sanitizedTag)) {
            file.tags.push(sanitizedTag);
            this.app.saveFiles();
            return true;
        }
        return false;
    }

    removeTag(fileId, tag) {
        const file = this.app.files.find(f => f.id === fileId);
        if (!file) return;

        const index = file.tags.indexOf(tag);
        if (index !== -1) {
            file.tags.splice(index, 1);
            this.app.saveFiles();
            return true;
        }
        return false;
    }

    getTags(fileId) {
        const file = this.app.files.find(f => f.id === fileId);
        return file ? file.tags || [] : [];
    }

    getAllTags() {
        const allTags = new Set();
        this.app.files.forEach(file => {
            (file.tags || []).forEach(tag => allTags.add(tag));
        });
        return Array.from(allTags).sort();
    }
}

// ==========================================
// Command Palette
// ==========================================

class CommandPalette {
    constructor(notebookApp) {
        this.app = notebookApp;
        this.isOpen = false;
        this.selectedIndex = 0;
        this.commands = [
            {
                name: 'New Note',
                description: 'Create a new markdown note',
                shortcut: 'Ctrl+N',
                action: () => this.app.showNewFileModal()
            },
            {
                name: 'Search Notes',
                description: 'Search through all your notes',
                shortcut: 'Ctrl+F',
                action: () => this.focusSearch()
            },
            {
                name: 'Export as HTML',
                description: 'Download note as HTML file',
                shortcut: '',
                action: () => this.app.exportAsHtml()
            },
            {
                name: 'Export as PDF',
                description: 'Download note as PDF file',
                shortcut: '',
                action: () => this.app.exportAsPdf()
            },
            {
                name: 'Export as Markdown',
                description: 'Download note as Markdown file',
                shortcut: '',
                action: () => this.app.exportAsMarkdown()
            },
            {
                name: 'Copy to Clipboard',
                description: 'Copy note content to clipboard',
                shortcut: '',
                action: () => this.app.copyToClipboard()
            },
            {
                name: 'Toggle Dark Mode',
                description: 'Switch between light and dark theme',
                shortcut: '',
                action: () => this.app.toggleTheme()
            },
            {
                name: 'Clear All Notes',
                description: 'Delete all notes (cannot be undone)',
                shortcut: '',
                action: () => this.clearAllNotes()
            }
        ];

        this.setupKeyboardShortcut();
    }

    setupKeyboardShortcut() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.show();
            }
        });
    }

    show() {
        if (this.isOpen) {
            this.hide();
            return;
        }

        this.isOpen = true;
        this.selectedIndex = 0;

        const modal = document.createElement('div');
        modal.id = 'command-palette-modal';
        modal.className = 'command-palette-modal active';

        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Type command...';
        input.className = 'command-palette-input';
        input.autofocus = true;

        const list = document.createElement('div');
        list.className = 'command-palette-list';

        modal.appendChild(input);
        modal.appendChild(list);
        document.body.appendChild(modal);

        this.updateList(list, input.value);

        input.addEventListener('input', () => {
            this.selectedIndex = 0;
            this.updateList(list, input.value);
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                this.selectedIndex = Math.min(this.selectedIndex + 1, this.getVisibleCommands(input.value).length - 1);
                this.updateList(list, input.value);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
                this.updateList(list, input.value);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const visible = this.getVisibleCommands(input.value);
                if (visible[this.selectedIndex]) {
                    visible[this.selectedIndex].action();
                    this.hide();
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                this.hide();
            }
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hide();
            }
        });
    }

    getVisibleCommands(query) {
        if (!query) {
            return this.commands;
        }

        const lower = query.toLowerCase();
        return this.commands.filter(cmd =>
            cmd.name.toLowerCase().includes(lower) ||
            cmd.description.toLowerCase().includes(lower)
        );
    }

    updateList(list, query) {
        list.innerHTML = '';
        const visible = this.getVisibleCommands(query);

        if (visible.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'command-palette-empty';
            empty.textContent = 'No commands found';
            list.appendChild(empty);
            return;
        }

        visible.forEach((cmd, idx) => {
            const item = document.createElement('div');
            item.className = `command-palette-item ${idx === this.selectedIndex ? 'selected' : ''}`;

            const name = document.createElement('div');
            name.className = 'command-name';
            name.textContent = cmd.name;

            const desc = document.createElement('div');
            desc.className = 'command-description';
            desc.textContent = cmd.description;

            item.appendChild(name);
            item.appendChild(desc);

            item.addEventListener('click', () => {
                cmd.action();
                this.hide();
            });

            item.addEventListener('mouseenter', () => {
                this.selectedIndex = idx;
                this.updateList(list, query);
            });

            list.appendChild(item);
        });
    }

    hide() {
        this.isOpen = false;
        const modal = document.getElementById('command-palette-modal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    }

    focusSearch() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.focus();
            this.hide();
        }
    }

    clearAllNotes() {
        if (confirm('Are you SURE you want to delete ALL notes? This cannot be undone!')) {
            this.app.files = [];
            this.app.saveFiles();
            this.app.createFile('Welcome');
            this.hide();
        }
    }
}

// ==========================================
// Markdown Notebook Main Class
// ==========================================

class MarkdownNotebook {
    constructor() {
        // DOM Elements
        this.editor = document.getElementById('editor');
        this.preview = document.getElementById('preview');
        this.fileList = document.getElementById('fileList');
        this.fileNameInput = document.getElementById('fileNameInput');
        this.themeToggle = document.getElementById('themeToggle');
        this.newFileBtn = document.getElementById('newFileBtn');
        this.exportHtmlBtn = document.getElementById('exportHtmlBtn');
        this.exportPdfBtn = document.getElementById('exportPdfBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.autoSaveIndicator = document.getElementById('autoSaveIndicator');

        // Modal Elements
        this.newFileModal = document.getElementById('newFileModal');
        this.deleteModal = document.getElementById('deleteModal');
        this.newFileName = document.getElementById('newFileName');
        this.createBtn = document.getElementById('createBtn');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.deleteConfirmBtn = document.getElementById('deleteConfirmBtn');
        this.deleteCancelBtn = document.getElementById('deleteCancelBtn');
        this.deleteMessage = document.getElementById('deleteMessage');

        // State
        this.files = [];
        this.currentFileId = null;
        this.autoSaveTimer = null;
        this.pendingDelete = null;
        this.storageReady = this.loadFiles();
        if (!this.storageReady) {
            this.editor.readOnly = true;
            this.fileNameInput.readOnly = true;
            this.newFileBtn.disabled = true;
            this.autoSaveIndicator.textContent = 'Saving disabled';
            this.preview.textContent = 'Could not load notes. Your stored data was left unchanged. Reload to try again.';
            return;
        }

        // New Managers
        this.searchManager = new SearchManager(this);
        this.tagManager = new TagManager(this);
        this.commandPalette = new CommandPalette(this);

        // Initialize
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.applyTheme();
        this.configureMarkdown();
        this.registerServiceWorker();

        if (this.files.length === 0) {
            this.createFile('Welcome');
        } else {
            this.loadFile(this.files[0].id);
        }

        this.searchManager.buildIndex();
        this.renderFileList();
    }

    // ==========================================
    // Setup & Initialization
    // ==========================================

    setupEventListeners() {
        // Editor
        this.editor.addEventListener('input', () => this.onEditorChange());
        this.fileNameInput.addEventListener('change', () => this.onFileNameChange());

        // Buttons
        this.newFileBtn.addEventListener('click', () => this.showNewFileModal());
        this.exportHtmlBtn.addEventListener('click', () => this.exportAsHtml());
        this.exportPdfBtn.addEventListener('click', () => this.exportAsPdf());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Modal - New File
        this.createBtn.addEventListener('click', () => this.confirmNewFile());
        this.cancelBtn.addEventListener('click', () => this.closeNewFileModal());
        this.newFileName.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.confirmNewFile();
        });

        // Modal - Delete
        this.deleteConfirmBtn.addEventListener('click', () => this.confirmDelete());
        this.deleteCancelBtn.addEventListener('click', () => this.closeDeleteModal());

        // Modal Backdrop Click
        this.newFileModal.addEventListener('click', (e) => {
            if (e.target === this.newFileModal) this.closeNewFileModal();
        });
        this.deleteModal.addEventListener('click', (e) => {
            if (e.target === this.deleteModal) this.closeDeleteModal();
        });

        // Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this.saveCurrentFile();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                this.showNewFileModal();
            }
        });

        // Search Input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        }
    }

    configureMarkdown() {
        // Configure marked.js for better rendering
        marked.setOptions({
            breaks: true,
            gfm: true,
            pedantic: false,
            mangle: false,
            smartypants: false,
            headerIds: true,
            sanitize: false // We use DOMPurify instead
        });
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/service-worker.js')
                .then(registration => {
                    console.log('Service Worker registered successfully:', registration);
                })
                .catch(error => {
                    console.log('Service Worker registration failed:', error);
                });
        }
    }

    // ==========================================
    // File Management
    // ==========================================

    createFile(name = 'Untitled') {
        const id = Date.now().toString();
        const file = {
            id,
            name,
            content: '',
            tags: [],
            category: 'default',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        this.files.unshift(file);
        this.saveFiles();
        this.loadFile(id);
        this.renderFileList();
        return id;
    }

    loadFile(fileId) {
        const file = this.files.find((f) => f.id === fileId);
        if (!file) return;

        // Flush the old editor before switching the active note.
        if (this.autoSaveTimer) this.saveCurrentFile();
        this.currentFileId = fileId;
        this.editor.value = file.content;
        this.fileNameInput.value = file.name;
        this.updatePreview();
        this.renderFileList();
    }

    saveCurrentFile() {
        this.clearAutoSaveTimer();
        const file = this.files.find((f) => f.id === this.currentFileId);
        if (!file) return;

        file.content = this.validateContent(this.editor.value);
        file.updatedAt = new Date();
        if (this.saveFiles()) this.showSaveIndicator();
    }

    deleteFile(fileId) {
        const index = this.files.findIndex((f) => f.id === fileId);
        if (index === -1) return;

        this.files.splice(index, 1);
        this.saveFiles();

        // Load another file or create a new one
        if (this.files.length === 0) {
            this.createFile('Welcome');
        } else if (this.currentFileId === fileId) {
            this.loadFile(this.files[0].id);
        } else {
            this.renderFileList();
        }
    }

    renameFile(fileId, newName) {
        const file = this.files.find((f) => f.id === fileId);
        if (!file) return;

        const sanitized = this.validateFileName(newName);
        if (sanitized) {
            file.name = sanitized;
            file.updatedAt = new Date();
            this.saveFiles();
            this.renderFileList();
        }
    }

    // ==========================================
    // Storage
    // ==========================================

    loadFiles() {
        try {
            this.isDarkMode = localStorage.getItem('darkMode') === 'true';
            const data = localStorage.getItem('notebookFiles');
            if (data !== null) {
                const files = JSON.parse(data);
                if (!Array.isArray(files) || files.some(f =>
                    !f || f.id == null || typeof f.name !== 'string' ||
                    typeof f.content !== 'string' || (f.tags != null && !Array.isArray(f.tags))
                )) {
                    throw new Error('Invalid notebook data');
                }
                this.files = files.map((f) => ({
                    ...f,
                    tags: f.tags || [],
                    category: f.category || 'default',
                    createdAt: new Date(f.createdAt),
                    updatedAt: new Date(f.updatedAt),
                }));
            }
            return true;
        } catch (error) {
            console.error('Error loading files:', error);
            return false;
        }
    }

    saveFiles() {
        if (!this.storageReady) return false;
        try {
            localStorage.setItem('notebookFiles', JSON.stringify(this.files));
            return true;
        } catch (error) {
            clearTimeout(this.saveIndicatorTimer);
            this.autoSaveIndicator.classList.remove('saving');
            this.autoSaveIndicator.textContent = 'Not saved';
            console.error('Error saving files:', error);
            this.showError('Could not save files. Storage may be full.');
            return false;
        }
    }

    // ==========================================
    // UI Updates
    // ==========================================

    updatePreview() {
        try {
            const markdown = this.editor.value;
            const html = marked.parse(markdown);
            const sanitized = DOMPurify.sanitize(html, { ALLOWED_TAGS:
                ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'em', 'strong', 'code', 'pre',
                 'ul', 'ol', 'li', 'a', 'blockquote', 'hr', 'img', 'table', 'thead', 'tbody',
                 'tr', 'th', 'td', 'span', 'div', 'section', 'article']
            });
            this.preview.innerHTML = sanitized;
            this.highlightCodeBlocks();
        } catch (error) {
            console.error('Error parsing markdown:', error);
            this.preview.innerHTML = '<p style="color: var(--danger-color);">Error parsing Markdown: ' +
                                     this.escapeHtml(error.message) + '</p>';
        }
    }

    highlightCodeBlocks() {
        try {
            const codeBlocks = this.preview.querySelectorAll('pre code');
            codeBlocks.forEach((block) => {
                if (window.hljs) {
                    try {
                        hljs.highlightElement(block);
                    } catch (e) {
                        // Silently fail if highlighting fails
                    }
                }
            });
        } catch (error) {
            console.error('Error highlighting code:', error);
        }
    }

    renderFileList() {
        this.fileList.innerHTML = '';

        if (this.files.length === 0) {
            this.fileList.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">No notes yet</div></div>';
            return;
        }

        this.files.forEach((file) => {
            const item = document.createElement('div');
            item.className = `file-item ${file.id === this.currentFileId ? 'active' : ''}`;

            const itemContent = document.createElement('div');
            itemContent.innerHTML = `
                <div class="file-item-name">${this.escapeHtml(file.name)}</div>
                <div class="file-item-date">${this.formatDate(file.updatedAt)}</div>
                ${file.tags && file.tags.length > 0 ? `
                    <div class="file-item-tags">
                        ${file.tags.slice(0, 2).map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                        ${file.tags.length > 2 ? `<span class="tag-more">+${file.tags.length - 2}</span>` : ''}
                    </div>
                ` : ''}
            `;

            item.appendChild(itemContent);

            item.addEventListener('click', () => this.loadFile(file.id));
            item.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                this.showDeleteModal(file.id, file.name);
            });

            this.fileList.appendChild(item);
        });
    }

    showSaveIndicator() {
        this.autoSaveIndicator.textContent = '💾 Saving...';
        this.autoSaveIndicator.classList.add('saving');

        clearTimeout(this.saveIndicatorTimer);
        this.saveIndicatorTimer = setTimeout(() => {
            this.autoSaveIndicator.textContent = '✓ Saved';
            this.autoSaveIndicator.classList.remove('saving');
        }, 500);
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-toast';
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);

        setTimeout(() => {
            errorDiv.classList.add('show');
        }, 10);

        setTimeout(() => {
            errorDiv.classList.remove('show');
            setTimeout(() => errorDiv.remove(), 300);
        }, 3000);
    }

    // ==========================================
    // Search & Filter
    // ==========================================

    handleSearch(query) {
        const results = this.searchManager.search(query);
        this.fileList.innerHTML = '';

        if (results.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.innerHTML = '<div class="empty-state-icon">🔍</div><div class="empty-state-text">No notes found</div>';
            this.fileList.appendChild(empty);
            return;
        }

        results.forEach((file) => {
            const item = document.createElement('div');
            item.className = `file-item ${file.id === this.currentFileId ? 'active' : ''}`;
            item.innerHTML = `
                <div class="file-item-name">${this.escapeHtml(file.name)}</div>
                <div class="file-item-date">${this.formatDate(file.updatedAt)}</div>
            `;

            item.addEventListener('click', () => this.loadFile(file.id));
            this.fileList.appendChild(item);
        });
    }

    // ==========================================
    // Modals
    // ==========================================

    showNewFileModal() {
        this.newFileName.value = '';
        this.newFileModal.classList.add('active');
        this.newFileName.focus();
    }

    closeNewFileModal() {
        this.newFileModal.classList.remove('active');
    }

    confirmNewFile() {
        let name = this.newFileName.value.trim();
        if (!name) name = 'Untitled';
        name = this.validateFileName(name);

        this.createFile(name);
        this.closeNewFileModal();
    }

    showDeleteModal(fileId, fileName) {
        this.pendingDelete = fileId;
        this.deleteMessage.textContent = `Are you sure you want to delete "${this.escapeHtml(fileName)}"? This action cannot be undone.`;
        this.deleteModal.classList.add('active');
    }

    closeDeleteModal() {
        this.deleteModal.classList.remove('active');
        this.pendingDelete = null;
    }

    confirmDelete() {
        if (this.pendingDelete) {
            this.deleteFile(this.pendingDelete);
            this.closeDeleteModal();
        }
    }

    // ==========================================
    // Export
    // ==========================================

    exportAsHtml() {
        const file = this.files.find((f) => f.id === this.currentFileId);
        if (!file) return;

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.escapeHtml(file.name)}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 900px;
            margin: 0 auto;
            padding: 40px 20px;
            line-height: 1.6;
            color: #333;
        }
        h1 { border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
        h2 { margin-top: 30px; }
        code {
            background-color: #f5f5f5;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Monaco', monospace;
        }
        pre {
            background-color: #f5f5f5;
            padding: 15px;
            border-radius: 6px;
            overflow-x: auto;
        }
        blockquote {
            border-left: 4px solid #2563eb;
            margin: 1em 0;
            padding: 0.5em 15px;
            background-color: #f5f5f5;
        }
        img { max-width: 100%; height: auto; }
        a { color: #2563eb; text-decoration: none; }
        a:hover { text-decoration: underline; }
    </style>
</head>
<body>
    <h1>${this.escapeHtml(file.name)}</h1>
    ${marked.parse(DOMPurify.sanitize(file.content))}
    <hr>
    <small>Exported from Markdown Notebook • ${new Date().toLocaleString()}</small>
</body>
</html>`;

        this.downloadFile(html, `${file.name}.html`, 'text/html');
    }

    exportAsPdf() {
        const file = this.files.find((f) => f.id === this.currentFileId);
        if (!file) return;

        const element = document.createElement('div');
        element.style.padding = '40px';
        element.style.backgroundColor = 'white';
        element.innerHTML = `
            <h1>${this.escapeHtml(file.name)}</h1>
            ${marked.parse(DOMPurify.sanitize(file.content))}
            <hr>
            <p style="font-size: 12px; color: #666;">
                Exported from Markdown Notebook • ${new Date().toLocaleString()}
            </p>
        `;

        const opt = {
            margin: 10,
            filename: `${file.name}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        };

        html2pdf().set(opt).from(element).save();
    }

    exportAsMarkdown() {
        const file = this.files.find((f) => f.id === this.currentFileId);
        if (!file) return;

        this.downloadFile(file.content, `${file.name}.md`, 'text/markdown');
    }

    downloadFile(content, fileName, mimeType) {
        try {
            const blob = new Blob([content], { type: mimeType });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting file:', error);
            this.showError('Could not export file');
        }
    }

    // ==========================================
    // Theme
    // ==========================================

    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        localStorage.setItem('darkMode', this.isDarkMode);
        this.applyTheme();
    }

    applyTheme() {
        if (this.isDarkMode) {
            document.body.classList.add('dark-mode');
            this.themeToggle.innerHTML = '<span class="icon">☀️</span>';
        } else {
            document.body.classList.remove('dark-mode');
            this.themeToggle.innerHTML = '<span class="icon">🌙</span>';
        }
    }

    // ==========================================
    // Event Handlers
    // ==========================================

    onEditorChange() {
        this.updatePreview();
        this.searchManager.buildIndex();
        this.clearAutoSaveTimer();
        this.autoSaveTimer = setTimeout(() => {
            this.saveCurrentFile();
        }, 1000);
    }

    onFileNameChange() {
        const newName = this.fileNameInput.value.trim();
        if (newName) {
            this.renameFile(this.currentFileId, newName);
        }
    }

    clearAutoSaveTimer() {
        if (this.autoSaveTimer) {
            clearTimeout(this.autoSaveTimer);
            this.autoSaveTimer = null;
        }
    }

    copyToClipboard() {
        const file = this.files.find((f) => f.id === this.currentFileId);
        if (!file) return;

        navigator.clipboard.writeText(file.content).then(() => {
            const originalText = this.copyBtn.innerHTML;
            this.copyBtn.innerHTML = '<span class="icon">✅</span> Copied';
            setTimeout(() => {
                this.copyBtn.innerHTML = originalText;
            }, 2000);
        }).catch(() => {
            this.showError('Failed to copy to clipboard');
        });
    }

    // ==========================================
    // Security & Validation
    // ==========================================

    escapeHtml(text) {
        if (typeof text !== 'string') {
            text = String(text);
        }
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    validateFileName(name) {
        if (typeof name !== 'string') {
            return 'Untitled';
        }

        const sanitized = name.trim().slice(0, 100);
        return sanitized.replace(/[<>:"/\\|?*]/g, '').trim() || 'Untitled';
    }

    validateContent(content) {
        if (typeof content !== 'string') {
            return '';
        }

        if (content.length > 5000000) { // 5MB limit
            this.showError('Note content too large (max 5MB)');
            return content.slice(0, 5000000);
        }

        return content;
    }

    formatDate(date) {
        if (!(date instanceof Date)) {
            date = new Date(date);
        }

        const now = new Date();
        const diff = now - date;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) {
            return `${days}d ago`;
        } else if (hours > 0) {
            return `${hours}h ago`;
        } else if (minutes > 0) {
            return `${minutes}m ago`;
        } else {
            return 'Just now';
        }
    }
}

// ==========================================
// Initialize App
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    new MarkdownNotebook();
    console.log('✅ Markdown Notebook v2.0 loaded successfully');
    console.log('💡 Press Ctrl+K to open command palette');
});
