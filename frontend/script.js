document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const promptInput = document.getElementById('prompt-input');
    const chatHistory = document.getElementById('chat-history');
    const sendButton = document.getElementById('send-button');

    // Auto-resize textarea
    promptInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
        if (this.value.trim() === '') {
            sendButton.disabled = true;
        } else {
            sendButton.disabled = false;
        }
    });

    // Handle Enter key (Shift+Enter for new line)
    promptInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (this.value.trim() !== '') {
                chatForm.dispatchEvent(new Event('submit'));
            }
        }
    });

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const prompt = promptInput.value.trim();
        if (!prompt) return;

        // Add user message to chat
        appendMessage('user', prompt);
        
        // Reset input
        promptInput.value = '';
        promptInput.style.height = 'auto';
        sendButton.disabled = true;
        promptInput.disabled = true;

        // Show loading indicator
        const loadingId = appendLoading();

        try {
            // Call the FastAPI backend
            const response = await fetch('http://localhost:8000/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt: prompt }),
            });

            const data = await response.json();
            
            // Remove loading indicator
            removeLoading(loadingId);

            if (response.ok && data.status === 'success') {
                appendVideoMessage('assistant', `Here is the animation you requested:`, data.video_url);
            } else {
                appendMessage('assistant', `Error: ${data.detail || 'Failed to generate video.'}`);
            }

        } catch (error) {
            removeLoading(loadingId);
            appendMessage('assistant', `Connection Error: Make sure the FastAPI server is running in your terminal (python3 main.py).`);
        } finally {
            promptInput.disabled = false;
            promptInput.focus();
        }
    });

    function appendMessage(role, text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}-message`;
        
        const avatar = role === 'user' ? 'U' : 'A';
        
        messageDiv.innerHTML = `
            <div class="avatar">${avatar}</div>
            <div class="content">
                <p>${escapeHTML(text)}</p>
            </div>
        `;
        
        chatHistory.appendChild(messageDiv);
        scrollToBottom();
    }

    function appendVideoMessage(role, text, videoUrl) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}-message`;
        
        const avatar = role === 'user' ? 'U' : 'A';
        
        messageDiv.innerHTML = `
            <div class="avatar">${avatar}</div>
            <div class="content">
                <p>${escapeHTML(text)}</p>
                <video controls autoplay loop>
                    <source src="${videoUrl}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            </div>
        `;
        
        chatHistory.appendChild(messageDiv);
        scrollToBottom();
    }

    function appendLoading() {
        const id = 'loading-' + Date.now();
        const messageDiv = document.createElement('div');
        messageDiv.className = `message assistant-message`;
        messageDiv.id = id;
        
        messageDiv.innerHTML = `
            <div class="avatar">A</div>
            <div class="content">
                <div class="typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        
        chatHistory.appendChild(messageDiv);
        scrollToBottom();
        return id;
    }

    function removeLoading(id) {
        const element = document.getElementById(id);
        if (element) {
            element.remove();
        }
    }

    function scrollToBottom() {
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
    
    // Initial setup
    sendButton.disabled = true;
});
