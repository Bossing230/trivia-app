const API_URL = 'http://localhost:8080/trivia-app/api';

let allQuestions = [];
let confirmCallback = null;

// DOM Elements
const questionsGrid = document.getElementById('questions-grid');
const modal = document.getElementById('form-modal');
const confirmModal = document.getElementById('confirm-modal');
const form = document.getElementById('question-form');
const messageEl = document.getElementById('message');
const searchInput = document.getElementById('search-input');
const filterDifficulty = document.getElementById('filter-difficulty');
const filterType = document.getElementById('filter-type');

// Confirm modal elements
const confirmIcon = document.getElementById('confirm-icon');
const confirmTitle = document.getElementById('confirm-title');
const confirmMessage = document.getElementById('confirm-message');
const btnConfirmAction = document.getElementById('btn-confirm-action');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadQuestions();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('btn-add').addEventListener('click', () => openModal());
    document.getElementById('btn-sync').addEventListener('click', () => {
        showConfirmModal(
            '🔄', 
            'Sync from OpenTDB', 
            'Fetch 10 new trivia questions from OpenTDB and add them to your database?', 
            'Sync', 
            executeSync
        );
    });
    document.querySelector('.close').addEventListener('click', closeModal);
    
    form.addEventListener('submit', handleSubmit);
    
    searchInput.addEventListener('input', filterQuestions);
    filterDifficulty.addEventListener('change', filterQuestions);
    filterType.addEventListener('change', filterQuestions);
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
        if (e.target === confirmModal) closeConfirmModal();
    });

    // Confirm modal buttons
    document.getElementById('btn-cancel-confirm').addEventListener('click', closeConfirmModal);
    btnConfirmAction.addEventListener('click', () => {
        if (confirmCallback) {
            confirmCallback();
            confirmCallback = null;
        }
        closeConfirmModal();
    });
}

// ==================== CUSTOM CONFIRM MODAL ====================

function showConfirmModal(icon, title, message, confirmText, callback) {
    confirmIcon.textContent = icon;
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    btnConfirmAction.textContent = confirmText;
    
    // Change button color based on action
    if (confirmText === 'Delete') {
        btnConfirmAction.className = 'btn btn-danger';
    } else {
        btnConfirmAction.className = 'btn btn-primary';
    }
    
    confirmCallback = callback;
    confirmModal.classList.add('show');
}

function closeConfirmModal() {
    confirmModal.classList.remove('show');
    confirmCallback = null;
}

// ==================== LOAD & RENDER ====================

async function loadQuestions() {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/questions/read.php`);
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('API returned HTML instead of JSON. Check PHP errors.');
        }
        const data = await response.json();
        
        if (data.status === 'success') {
            allQuestions = data.data || [];
            renderQuestions(allQuestions);
            updateStats(allQuestions);
        } else {
            showMessage(data.message || 'No data found', 'error');
            showEmpty();
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error');
        console.error(error);
        showEmpty();
    }
}

function renderQuestions(questions) {
    if (!questions || questions.length === 0) {
        showEmpty();
        return;
    }
    
    questionsGrid.innerHTML = questions.map(q => `
        <div class="question-card ${q.difficulty}">
            <div class="card-header">
                <span class="category-badge">${escapeHtml(q.category)}</span>
                <span class="difficulty-badge ${q.difficulty}">${q.difficulty}</span>
            </div>
            <div class="question-text">${escapeHtml(q.question)}</div>
            <div class="answers">
                <div class="answer correct">✓ ${escapeHtml(q.correct_answer)}</div>
                ${(q.incorrect_answers || []).map(a => `<div class="answer incorrect">✗ ${escapeHtml(a)}</div>`).join('')}
            </div>
            <div class="card-actions">
                <button class="btn btn-warning" onclick="editQuestion(${q.id})">✏️ Edit</button>
                <button class="btn btn-danger" onclick="triggerDelete(${q.id})">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

function updateStats(questions) {
    const q = questions || [];
    document.getElementById('total-count').textContent = q.length;
    document.getElementById('easy-count').textContent = q.filter(x => x.difficulty === 'easy').length;
    document.getElementById('medium-count').textContent = q.filter(x => x.difficulty === 'medium').length;
    document.getElementById('hard-count').textContent = q.filter(x => x.difficulty === 'hard').length;
}

function filterQuestions() {
    const search = searchInput.value.toLowerCase();
    const difficulty = filterDifficulty.value;
    const type = filterType.value;
    
    const filtered = allQuestions.filter(q => {
        const matchesSearch = (q.question && q.question.toLowerCase().includes(search)) || 
                             (q.category && q.category.toLowerCase().includes(search));
        const matchesDifficulty = !difficulty || q.difficulty === difficulty;
        const matchesType = !type || q.type === type;
        
        return matchesSearch && matchesDifficulty && matchesType;
    });
    
    renderQuestions(filtered);
}

// ==================== FORM MODAL ====================

function openModal(question = null) {
    document.getElementById('form-title').textContent = question ? 'Edit Question' : 'Add New Question';
    document.getElementById('question-id').value = question ? question.id : '';
    document.getElementById('category').value = question ? question.category : '';
    document.getElementById('type').value = question ? question.type : 'multiple';
    document.getElementById('difficulty').value = question ? question.difficulty : 'medium';
    document.getElementById('question-text').value = question ? question.question : '';
    document.getElementById('correct-answer').value = question ? question.correct_answer : '';
    document.getElementById('incorrect-answers').value = question ? (question.incorrect_answers || []).join(', ') : '';
    
    modal.classList.add('show');
}

function closeModal() {
    modal.classList.remove('show');
    form.reset();
}

// ==================== DELETE ====================

function triggerDelete(id) {
    showConfirmModal(
        '⚠️',
        'Delete Question',
        'Are you sure you want to delete this question? This action cannot be undone.',
        'Delete',
        () => executeDelete(id)
    );
}

async function executeDelete(id) {
    try {
        const response = await fetch(`${API_URL}/questions/delete.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id })
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            showMessage(result.message, 'success');
            loadQuestions();
        } else {
            showMessage(result.message, 'error');
        }
    } catch (error) {
        showMessage('Error deleting: ' + error.message, 'error');
    }
}

// ==================== SYNC ====================

function executeSync() {
    const btn = document.getElementById('btn-sync');
    btn.disabled = true; 
    btn.textContent = '⏳ Syncing...';
    
    fetch(`${API_URL}/sync_opentdb.php`)
        .then(response => {
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error('API returned HTML instead of JSON.');
            }
            return response.json();
        })
        .then(result => {
            if (result.status === 'success') {
                showMessage(`Synced ${result.total_inserted} questions!`, 'success');
                loadQuestions();
            } else {
                showMessage(result.message, 'error');
            }
        })
        .catch(error => {
            showMessage('Sync failed: ' + error.message, 'error');
        })
        .finally(() => {
            btn.disabled = false; 
            btn.textContent = '🔄 Sync from OpenTDB';
        });
}

// ==================== CREATE / UPDATE ====================

async function handleSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('question-id').value;
    const incorrectAnswers = document.getElementById('incorrect-answers').value
        .split(',')
        .map(a => a.trim())
        .filter(a => a);
    
    const data = {
        category: document.getElementById('category').value,
        type: document.getElementById('type').value,
        difficulty: document.getElementById('difficulty').value,
        question: document.getElementById('question-text').value,
        correct_answer: document.getElementById('correct-answer').value,
        incorrect_answers: incorrectAnswers
    };
    
    const url = id ? `${API_URL}/questions/update.php` : `${API_URL}/questions/create.php`;
    if (id) data.id = parseInt(id);
    
    try {
        const response = await fetch(url, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            showMessage(result.message, 'success');
            closeModal();
            loadQuestions();
        } else {
            showMessage(result.message, 'error');
        }
    } catch (error) {
        showMessage('Error saving: ' + error.message, 'error');
    }
}

function editQuestion(id) {
    const question = allQuestions.find(q => q.id === id);
    if (question) openModal(question);
}

// ==================== UTILITIES ====================

function showMessage(msg, type) {
    messageEl.textContent = msg;
    messageEl.className = `message ${type}`;
    setTimeout(() => messageEl.className = 'message', 5000);
}

function showLoading() {
    questionsGrid.innerHTML = '<div class="loading">Loading questions...</div>';
}

function showEmpty() {
    questionsGrid.innerHTML = `
        <div class="empty-state">
            <h3>No questions found</h3>
            <p>Add a new question or sync from OpenTDB to get started.</p>
        </div>
    `;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}