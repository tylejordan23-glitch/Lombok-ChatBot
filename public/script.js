const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button[type="submit"]');

const conversation = [];

form.addEventListener('submit', async function (event) {
  event.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });
  input.value = '';

  const thinkingMessage = appendMessage('bot', 'Thinking...');
  input.disabled = true;
  submitButton.disabled = true;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    let data = null;
    try {
      data = await response.json();
    } catch (parseError) {
      data = null;
    }

    if (!response.ok) {
      throw new Error(data?.error || 'Failed to get response from server.');
    }

    const aiReply = data?.result;
    if (typeof aiReply === 'string' && aiReply.trim()) {
      updateMessage(thinkingMessage, aiReply.trim());
      conversation.push({ role: 'model', text: aiReply.trim() });
    } else {
      updateMessage(thinkingMessage, 'Sorry, no response received.');
    }
  } catch (error) {
    updateMessage(thinkingMessage, 'Failed to get response from server.');
  } finally {
    input.disabled = false;
    submitButton.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const message = document.createElement('div');
  message.className = `message ${sender}`;
  message.textContent = text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
  return message;
}

function updateMessage(element, text) {
  element.textContent = text;
  chatBox.scrollTop = chatBox.scrollHeight;
}
