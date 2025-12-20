# 📝 Markdown Notebook

A modern, feature-rich web application for writing notes in Markdown with real-time preview, auto-save, dark mode, and multiple export options.

## ✨ Features

### Core Features
- ✅ **Real-time Markdown Preview** - See formatted output as you type
- ✅ **Auto-Save** - Automatically saves to browser storage (1-second debounce)
- ✅ **Dark Mode** - Toggle between light and dark themes (persistent)
- ✅ **File Management** - Create, rename, delete, and switch between notes
- ✅ **Export Options** - Download as HTML or PDF
- ✅ **Copy to Clipboard** - Quickly copy Markdown content
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

### Advanced Features
- 🎨 Beautiful modern UI with smooth transitions
- 💾 Local storage persistence (browser-based, no server needed)
- ⌨️ Keyboard shortcuts (Ctrl+S to save, Ctrl+N for new note)
- 🔗 Full Markdown support (headings, lists, code, tables, etc.)
- 📱 Mobile-friendly layout with optimized touch controls
- 🎯 File timestamps (tracks when notes were created/updated)
- 🔐 All data stays on your device (privacy-first design)

## 🚀 Getting Started

### Installation

Simply open `index.html` in any modern web browser. No installation, no dependencies!

```bash
# Option 1: Direct file opening
Open index.html in your browser

# Option 2: Using a simple server (recommended)
python -m http.server 8000
# Then visit http://localhost:8000

# Option 3: Using Node.js
npx http-server .
# Then visit http://localhost:8080
```

### Requirements
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for marked.js and html2pdf CDN libraries)

## 💡 Usage

### Writing Notes

1. **Create a new note**: Click the ➕ button or press `Ctrl+N`
2. **Name your note**: Enter a title in the text field at the top
3. **Write Markdown**: Type in the left editor area
4. **See preview**: Watch the formatted preview on the right in real-time
5. **Auto-saved**: Changes are automatically saved after 1 second of inactivity

### Markdown Syntax

```markdown
# Heading 1
## Heading 2
### Heading 3

**Bold text**
*Italic text*
~~Strikethrough~~

[Link text](https://example.com)
![Image alt](https://example.com/image.jpg)

`Inline code`

```javascript
// Code block
console.log('Hello, World!');
```

- Bullet list
- Item 2
  - Nested item

1. Numbered list
2. Item 2
3. Item 3

> Blockquote
> Multiple lines

| Column 1 | Column 2 |
|----------|----------|
| Data 1   | Data 2   |

---
Horizontal rule
```

### File Management

**Create a note**: Click ➕ button → Enter name → Create

**Open a note**: Click on any note in the sidebar

**Rename a note**: Click on the name field at the top and edit

**Delete a note**: Right-click on a note in the sidebar → Confirm deletion

**View file info**: Hover over a note to see when it was last updated

### Exporting

**Export as HTML**: Click the HTML button to download a standalone HTML file

**Export as PDF**: Click the PDF button to download as PDF

**Copy to clipboard**: Click the Copy button to copy all Markdown content

### Theme

**Toggle dark mode**: Click the moon/sun icon in the top-left

Your theme preference is saved and restored automatically

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+S` (or `Cmd+S`) | Save current note |
| `Ctrl+N` (or `Cmd+N`) | Create new note |
| `Ctrl+C` | Copy (when button focused) |
| `Enter` (in modals) | Confirm action |
| `Escape` | Close modal (when in input) |

## 🎨 Customization

### Changing Colors

Edit the CSS variables in `styles.css`:

```css
:root {
    --accent-color: #2563eb;  /* Change this to your color */
    --danger-color: #dc2626;
    --success-color: #16a34a;
    /* ... more colors ... */
}
```

### Changing Fonts

Edit the font-family in `styles.css`:

```css
html,
body {
    font-family: 'Your Font Here', sans-serif;
}
```

## 📊 Storage & Limits

- **Storage**: Uses browser's localStorage (typically 5-10 MB)
- **Persistence**: Data persists across browser sessions
- **Privacy**: All data stored locally, never sent to servers
- **Backup**: Regularly export important notes as HTML/PDF

## 🔍 Technical Details

### Architecture
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Markdown Parser**: [marked.js](https://marked.js.org/) (CDN)
- **PDF Export**: [html2pdf.js](https://html2pdf.js.org/) (CDN)
- **Storage**: Browser localStorage API
- **No build tools required**: Works as-is, no compilation needed

### File Structure
```
markdown_notebook/
├── index.html       # Main HTML structure
├── styles.css       # All styling and theming
├── app.js          # Application logic
└── README.md       # This file
```

### Browser Compatibility
- ✅ Chrome/Chromium 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🐛 Troubleshooting

**Q: Notes disappearing?**
A: Check browser storage settings. Some browsers clear localStorage on exit. Regularly export important notes.

**Q: Export buttons not working?**
A: Ensure CDN resources (marked.js, html2pdf.js) can be accessed. Check your internet connection.

**Q: Dark mode not persisting?**
A: Clear browser cache and reload. Dark mode preference is saved in localStorage.

**Q: Storage full message?**
A: localStorage is full. Export and delete old notes to free space.

**Q: Markdown not rendering correctly?**
A: Check your Markdown syntax. Common issues: missing newlines, incorrect indentation, unescaped special characters.

## 💡 Tips & Tricks

1. **Use headings liberally** - They help organize your thoughts and create a TOC
2. **Link to resources** - Add links to important references
3. **Code blocks** - Use triple backticks with language names for syntax highlighting
4. **Tables** - Great for organizing structured data
5. **Checklists** - Use `- [ ] Item` syntax for to-do lists
6. **Export regularly** - Keep backups of important notes as HTML/PDF

## 🚀 Advanced Usage

### Using with a Server

For better file management, you can use any HTTP server:

**Python 3:**
```bash
python -m http.server 8000
```

**Python 2:**
```bash
python -m SimpleHTTPServer 8000
```

**Node.js (http-server):**
```bash
npm install -g http-server
http-server
```

**Ruby:**
```bash
ruby -run -ehttpd . -p8000
```

### Integrating with GitHub

You can deploy the notebook on GitHub Pages:

1. Create a GitHub repository
2. Push these files
3. Enable GitHub Pages in repository settings
4. Access via `https://username.github.io/markdown-notebook/`

## 📝 Example Notes

### Meeting Notes Template
```markdown
# Meeting: Project Alpha
**Date:** December 20, 2025
**Attendees:** John, Sarah, Mike

## Agenda
1. Project status review
2. Q4 planning
3. Budget discussion

## Discussion Points
- Progress on feature X
- Timeline adjustments
- Budget constraints

## Action Items
- [ ] John: Prepare presentation
- [ ] Sarah: Update timeline
- [ ] Mike: Review budget

## Next Meeting
January 10, 2026
```

### Study Notes Template
```markdown
# Chapter 5: Quantum Mechanics

## Key Concepts
- **Superposition**: Multiple states simultaneously
- **Entanglement**: Particles connected across distance
- **Observation**: Act of measurement affects result

## Equations
- Schrödinger equation: $i\hbar\frac{\partial}{\partial t}|\psi\rangle = \hat{H}|\psi\rangle$

## Example Problems
[Links to problems and solutions]

## Review Questions
- [ ] Question 1
- [ ] Question 2
```

## 🎯 Roadmap

Potential future enhancements:
- Multi-tab editing
- Search functionality
- Tags/categories
- Custom themes
- Cloud sync option
- Collaborative editing
- Plugin system

## 📄 License

Free to use and modify for personal projects.

## ❤️ Made with care

Built as a simple, powerful tool for modern note-taking. No tracking, no ads, no distractions. Just Markdown and your thoughts.

---

**Last Updated**: December 20, 2025
**Version**: 1.0
**Status**: Production Ready ✅

Enjoy your markdown notebook! 🚀
