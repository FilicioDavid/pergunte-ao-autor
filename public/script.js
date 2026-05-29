const chatContainer = document.getElementById('chat-container');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');

let chatHistory = [];

function appendMessage(text, role) {
    const groupDiv = document.createElement('div');
    groupDiv.classList.add('message-group');
    
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    
    if (role === 'user') {
        groupDiv.classList.add('user-group');
        messageDiv.classList.add('user-message');
    } else {
        groupDiv.classList.add('bot-group');
        messageDiv.classList.add('bot-message');
    }
    
    messageDiv.innerText = text;
    groupDiv.appendChild(messageDiv);
    chatContainer.appendChild(groupDiv);
    
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = userInput.value.trim();
    if (!message) return;

    userInput.value = '';
    
    appendMessage(message, 'user');

    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message-group', 'bot-group');
    loadingDiv.innerHTML = '<div class="message bot-message" style="opacity: 0.7;">Refletindo...</div>';
    chatContainer.appendChild(loadingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, history: chatHistory })
        });

        const data = await response.json();
        
        loadingDiv.remove();

        if (data.text) {
            appendMessage(data.text, 'model');
            chatHistory.push({ role: 'user', text: message });
            chatHistory.push({ role: 'model', text: data.text });
        } else {
            appendMessage('Perdão, houve um contratempo em meus pensamentos.', 'model');
        }

    } catch (error) {
        loadingDiv.remove();
        appendMessage('As comunicações falharam por ora.', 'model');
        console.error(error);
    }
});