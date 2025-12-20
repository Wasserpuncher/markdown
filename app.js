// ==========================================
// Markdown Notebook Application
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
        this.isDarkMode = localStorage.getItem('darkMode') === 'true';

        // Initialize
        this.init();
    }

    init() {
        this.loadFiles();
        this.setupEventListeners();
        this.applyTheme();
        this.configureMarkdown();

        if (this.files.length === 0) {
            this.createFile('Welcome');
        } else {
            this.loadFile(this.files[0].id);
        }

        this.renderFileList();
    }

    // ==========================================
    // Setup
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
                this.showSaveIndicator();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                this.showNewFileModal();
            }
        });
    }

    configureMarkdown() {
        // Configure marked.js for better rendering
        marked.setOptions({
            breaks: true,
            gfm: true,
        });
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

        this.currentFileId = fileId;
        this.editor.value = file.content;
        this.fileNameInput.value = file.name;
        this.updatePreview();
        this.renderFileList();
    }

    saveCurrentFile() {
        const file = this.files.find((f) => f.id === this.currentFileId);
        if (!file) return;

        file.content = this.editor.value;
        file.updatedAt = new Date();
        this.saveFiles();
        this.showSaveIndicator();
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

        file.name = newName;
        file.updatedAt = new Date();
        this.saveFiles();
        this.renderFileList();
    }

    // ==========================================
    // Storage
    // ==========================================

    loadFiles() {
        try {
            const data = localStorage.getItem('notebookFiles');
            if (data) {
                this.files = JSON.parse(data).map((f) => ({
                    ...f,
                    createdAt: new Date(f.createdAt),
                    updatedAt: new Date(f.updatedAt),
                }));
            }
        } catch (error) {
            console.error('Error loading files:', error);
            this.files = [];
        }
    }

    saveFiles() {
        try {
            localStorage.setItem('notebookFiles', JSON.stringify(this.files));
        } catch (error) {
            console.error('Error saving files:', error);
            alert('Could not save files. Storage may be full.');
        }
    }

    // ==========================================
    // UI Updates
    // ==========================================

    updatePreview() {
        try {
            const html = marked.parse(this.editor.value);
            this.preview.innerHTML = html;
            this.highlightCodeBlocks();
        } catch (error) {
            this.preview.innerHTML = '<p style="color: var(--danger-color);">Error parsing Markdown</p>';
        }
    }

    highlightCodeBlocks() {
        // Add syntax highlighting if needed
        const codeBlocks = this.preview.querySelectorAll('pre code');
        codeBlocks.forEach((block) => {
            // You can add syntax highlighting here if desired
            block.style.whiteSpace = 'pre-wrap';
            block.style.wordWrap = 'break-word';
        });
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
            item.innerHTML = `
                <div class="file-item-name">${this.escapeHtml(file.name)}</div>
                <div class="file-item-date">${this.formatDate(file.updatedAt)}</div>
            `;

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

        setTimeout(() => {
            this.autoSaveIndicator.textContent = '✓ Saved';
            this.autoSaveIndicator.classList.remove('saving');
        }, 500);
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
    ${marked.parse(file.content)}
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
        element.innerHTML = `
            <h1>${this.escapeHtml(file.name)}</h1>
            ${marked.parse(file.content)}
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

    downloadFile(content, fileName, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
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
        });
    }

    // ==========================================
    // Utilities
    // ==========================================

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(date) {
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
});
