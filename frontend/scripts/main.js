class ChatApplication {
    constructor() {
        // Lấy mode hiện tại từ thẻ body (admin hay user)
        this.appMode = document.body.getAttribute('data-mode');
        this.apiBase = 'http://localhost:3000/api/v1/conversations';
        
        // Trỏ tới mấy cái DOM element chính
        this.chatThread = document.getElementById('chatThreadContainer');
        this.msgInput = document.getElementById('msgInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.wipeBtn = document.getElementById('wipeBtn');
        
        // Modal DOM
        this.editModal = document.getElementById('editModal');
        this.editModalInput = document.getElementById('editModalInput');
        this.cancelEditBtn = document.getElementById('cancelEditBtn');
        this.confirmEditBtn = document.getElementById('confirmEditBtn');
        
        this.deleteModal = document.getElementById('deleteModal');
        this.cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
        this.confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
        
        // Biến lưu trữ local
        this.conversationData = [];
        this.isEditing = false;
        this.editingLogId = null;
        
        // Bind sự kiện
        this.initEvents();
        
        // Mới vô thì load data cái đã
        this.loadConversation();
        
        // Polling cứ 3s gọi api lấy data mới 1 lần
        setInterval(() => this.loadConversation(), 3000);
    }

    initEvents() {
        if(this.sendBtn) {
            this.sendBtn.addEventListener('click', () => this.handleSend());
        }
        
        if(this.msgInput) {
            this.msgInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSend();
                }
            });
        }
        
        // Bật Modal xóa lịch sử
        if(this.wipeBtn) {
            this.wipeBtn.addEventListener('click', () => {
                if(this.deleteModal) this.deleteModal.classList.add('show');
            });
        }
        
        // Đóng Modal xóa
        if(this.cancelDeleteBtn) {
            this.cancelDeleteBtn.addEventListener('click', () => {
                if(this.deleteModal) this.deleteModal.classList.remove('show');
            });
        }
        
        // Xác nhận xóa
        if(this.confirmDeleteBtn) {
            this.confirmDeleteBtn.addEventListener('click', () => this.handleWipe());
        }
        
        // Đóng Modal sửa
        if(this.cancelEditBtn) {
            this.cancelEditBtn.addEventListener('click', () => {
                if(this.editModal) this.editModal.classList.remove('show');
                this.isEditing = false;
                this.editingLogId = null;
            });
        }
        
        // Xác nhận sửa
        if(this.confirmEditBtn) {
            this.confirmEditBtn.addEventListener('click', () => {
                const text = this.editModalInput.value.trim();
                if(text) {
                    this.updateMessage(this.editingLogId, text);
                }
            });
        }
    }

    async loadConversation() {
        try {
            const response = await fetch(`${this.apiBase}/load`);
            if (!response.ok) throw new Error('API sập cmnr');
            
            const records = await response.json();
            
            // Nếu data ko đổi thì khỏi render lại cho đỡ giật
            if(JSON.stringify(records) === JSON.stringify(this.conversationData)) return;
            
            this.conversationData = records;
            this.renderUI();
            
        } catch (error) {
            // Nếu API ngỏm thì đọc tạm từ local storage
            const localData = localStorage.getItem('hungChatBackup');
            if(localData) {
                const records = JSON.parse(localData);
                // Fix lỗi nháy màn hình: Nếu data local không đổi thì đừng render lại
                if(JSON.stringify(records) === JSON.stringify(this.conversationData)) return;
                
                this.conversationData = records;
                this.renderUI();
            }
        }
    }

    async handleSend() {
        const text = this.msgInput.value.trim();
        if(!text) return; // Rỗng thì dẹp

        try {
            const response = await fetch(`${this.apiBase}/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ author: this.appMode, content: text })
            });
            
            if (response.ok) {
                this.msgInput.value = '';
                this.loadConversation(); // Load lại liền cho nóng
            }
        } catch (err) {
            console.log('Rớt mạng rồi, lưu tạm vô local nha.');
            // Fallback lưu local
            const fakeMsg = {
                LogID: Date.now(),
                ParticipantType: this.appMode,
                MessageBody: text,
                TimestampAt: new Date().toISOString(),
                HasBeenEdited: false
            };
            this.conversationData.push(fakeMsg);
            localStorage.setItem('hungChatBackup', JSON.stringify(this.conversationData));
            this.msgInput.value = '';
            this.renderUI();
        }
    }

    async updateMessage(logId, newText) {
        try {
            await fetch(`${this.apiBase}/edit/${logId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newContent: newText })
            });
        } catch(e) {
            console.error('Lỗi lúc sửa:', e);
            // Fallback sửa offline
            const index = this.conversationData.findIndex(x => x.LogID === logId);
            if(index !== -1) {
                this.conversationData[index].MessageBody = newText;
                this.conversationData[index].HasBeenEdited = true;
            }
        } finally {
            // Luôn luôn reset state và đóng modal dù API lỗi hay không
            this.isEditing = false;
            this.editingLogId = null;
            if(this.editModal) this.editModal.classList.remove('show');
            this.renderUI();
            this.loadConversation();
        }
    }

    async handleWipe() {
        try {
            await fetch(`${this.apiBase}/wipe`, { method: 'DELETE' });
        } catch(e) {
            console.error('Xóa xịt rồi:', e);
        } finally {
            // Luôn luôn xóa UI và local dù API sập
            localStorage.removeItem('hungChatBackup');
            this.conversationData = [];
            if(this.deleteModal) this.deleteModal.classList.remove('show');
            this.renderUI();
        }
    }
    
    triggerEdit(logId, currentText) {
        // Hiện hộp thoại sửa tin nhắn
        if(this.editModal) {
            this.editModalInput.value = currentText;
            this.isEditing = true;
            this.editingLogId = logId;
            this.editModal.classList.add('show');
            this.editModalInput.focus();
        }
    }

    renderUI() {
        if(!this.chatThread) return;
        
        // Xóa sạch để vẽ lại
        this.chatThread.innerHTML = '';
        
        // Backup ra local để xài offline
        localStorage.setItem('hungChatBackup', JSON.stringify(this.conversationData));
        
        this.conversationData.forEach(item => {
            // Xem tin nhắn này là của mình hay của người khác
            const isMine = item.ParticipantType === this.appMode;
            const alignClass = isMine ? 'my-msg' : 'their-msg';
            
            // Format thời gian cho đẹp
            const d = new Date(item.TimestampAt);
            const timeStr = `${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
            
            // Nút sửa (chỉ hiện nếu là admin hoặc đúng là tin của mình)
            let editHtml = '';
            if(isMine || this.appMode === 'admin') {
                const safeText = item.MessageBody.replace(/'/g, "\\'");
                editHtml = `<i class="ri-edit-line edit-trigger" onclick="window.appInstance.triggerEdit(${item.LogID}, '${safeText}')" title="Sửa"></i>`;
            }
            
            const editedFlag = item.HasBeenEdited ? ' <i>(đã sửa)</i>' : '';
            
            // Chế ra cục HTML
            const logElement = document.createElement('div');
            logElement.className = `log-item ${alignClass}`;
            logElement.innerHTML = `
                <div class="bubble">
                    ${item.MessageBody.replace(/\n/g, '<br>')}
                </div>
                <div class="timestamp">
                    <span>${timeStr}${editedFlag}</span>
                    <span>${editHtml}</span>
                </div>
            `;
            
            this.chatThread.appendChild(logElement);
        });
        
        // Cuộn xuống dòng cuối cùng
        this.chatThread.scrollTop = this.chatThread.scrollHeight;
    }
}

// Khởi chạy app khi DOM load xong
document.addEventListener('DOMContentLoaded', () => {
    // Mấy trang không có chat (như landing) thì ko cần chạy
    if(document.body.hasAttribute('data-mode')) {
        window.appInstance = new ChatApplication();
    }
});
