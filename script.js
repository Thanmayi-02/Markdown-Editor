// DOM Elements
const markdownInput = document.getElementById('markdownInput');
const markdownPreview = document.getElementById('markdownPreview');
const clearBtn = document.getElementById('clearBtn');
const saveBtn = document.getElementById('saveBtn');

// Load Saved Content from Local Storage
function loadContent() {
    const savedContent = localStorage.getItem('markdownContent');
    if (savedContent) {
        markdownInput.value = savedContent;
        updatePreview();
    }
}

// Save Content to Local Storage
function saveContent() {
    localStorage.setItem('markdownContent', markdownInput.value);
    
    // Visual feedback
    saveBtn.textContent = 'Saved!';
    setTimeout(() => {
        saveBtn.textContent = 'Save';
    }, 2000);
}

// Clear Editor
function clearEditor() {
    if (confirm('Are you sure you want to clear the editor?')) {
        markdownInput.value = '';
        localStorage.removeItem('markdownContent');
        updatePreview();
    }
}

// Simple Markdown Parser
function parseMarkdown(markdown) {
    let html = markdown;
    
    // Escape HTML
    html = html.replace(/&/g, '&amp;')
               .replace(/</g, '&lt;')
               .replace(/>/g, '&gt;');
    
    // Code blocks (must be before inline code)
    html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Headings
    html = html.replace(/^######\s+(.+)$/gm, '<h6>$1</h6>');
    html = html.replace(/^#####\s+(.+)$/gm, '<h5>$1</h5>');
    html = html.replace(/^####\s+(.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^###\s+(.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^##\s+(.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^#\s+(.+)$/gm, '<h1>$1</h1>');
    
    // Bold
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/_(.+?)_/g, '<em>$1</em>');
    
    // Images (must be before links)
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
    
    // Horizontal rule
    html = html.replace(/^---$/gm, '<hr>');
    html = html.replace(/^\*\*\*$/gm, '<hr>');
    
    // Blockquotes
    html = html.replace(/^>\s+(.+)$/gm, '<blockquote>$1</blockquote>');
    
    // Unordered lists
    html = html.replace(/^\*\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/^-\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    
    // Ordered lists
    html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
    
    // Wrap consecutive <li> in <ol> for numbered lists
    html = html.replace(/(<li>.*?<\/li>)(?=\s*<li>)/gs, function(match) {
        if (!match.includes('<ul>') && !match.includes('<ol>')) {
            return match;
        }
        return match;
    });
    
    // Fix list wrapping
    html = html.replace(/(<li>(?:(?!<ul>|<ol>).)*<\/li>\s*)+/g, function(match) {
        if (match.includes('<ul>')) return match;
        return '<ol>' + match + '</ol>';
    });
    
    // Paragraphs (lines not already wrapped in tags)
    html = html.split('\n').map(line => {
        line = line.trim();
        if (line && 
            !line.startsWith('<h') && 
            !line.startsWith('<ul>') && 
            !line.startsWith('<ol>') && 
            !line.startsWith('<li>') && 
            !line.startsWith('<pre>') && 
            !line.startsWith('<blockquote>') && 
            !line.startsWith('<hr>') &&
            !line.endsWith('</h1>') &&
            !line.endsWith('</h2>') &&
            !line.endsWith('</h3>') &&
            !line.endsWith('</h4>') &&
            !line.endsWith('</h5>') &&
            !line.endsWith('</h6>') &&
            !line.endsWith('</ul>') &&
            !line.endsWith('</ol>') &&
            !line.endsWith('</li>') &&
            !line.endsWith('</pre>') &&
            !line.endsWith('</blockquote>') &&
            !line.endsWith('</code>') &&
            !line.includes('<img')) {
            return '<p>' + line + '</p>';
        }
        return line;
    }).join('\n');
    
    return html;
}

// Update Preview
function updatePreview() {
    const markdown = markdownInput.value;
    
    if (!markdown.trim()) {
        markdownPreview.innerHTML = '<p class="empty-message">Your formatted text will appear here...</p>';
        return;
    }
    
    const html = parseMarkdown(markdown);
    markdownPreview.innerHTML = html;
}

// Auto-save on input
let saveTimeout;
function handleInput() {
    updatePreview();
    
    // Auto-save after 1 second of no typing
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        saveContent();
    }, 1000);
}

// Event Listeners
markdownInput.addEventListener('input', handleInput);
clearBtn.addEventListener('click', clearEditor);
saveBtn.addEventListener('click', saveContent);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + S to save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveContent();
    }
    
    // Ctrl/Cmd + K to clear
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        clearEditor();
    }
});

// Tab key support in textarea
markdownInput.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = markdownInput.selectionStart;
        const end = markdownInput.selectionEnd;
        const value = markdownInput.value;
        
        markdownInput.value = value.substring(0, start) + '  ' + value.substring(end);
        markdownInput.selectionStart = markdownInput.selectionEnd = start + 2;
    }
});

// Initialize App
loadContent();
