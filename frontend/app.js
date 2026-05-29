const API_URL = 'http://localhost:8080/trivia-app/api';
let allQuestions = [];

// DOM Elements
const questionsGrid = document.getElementById('questions-grid');
const modal = document.getElementById('form-modal');
const form = document.getElementById('question-form');
const messageEl = document.getElementById('message');
const searchInput = document.getElementById('search-input');
const filterDifficulty = document.getElementById('filter-difficulty');
const filterType = document.getElementById('filter-type');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadQuestions();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('btn-add').addEventListener('click', () => openModal());
    document.getElementById('btn-sync').addEventListener('click', syncFromOpenTDB);
    document.querySelector('.close').addEventListener('click', closeModal);
    
    form.addEventListener('submit', handleSubmit);
    
    searchInput.addEventListener('input', filterQuestions);
    filterDifficulty.addEventListener('change', filterQuestions);
    filterType.addEventListener('change', filterQuestions);
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

// Load all questions
async function loadQuestions() {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/questions/read.php`);
        const data = await response.json();
        
        if (data.status === 'success') {
            allQuestions = data.data;
            renderQuestions(allQuestions);
            updateStats(allQuestions);
        } else {
            showEmpty();
        }
    } catch (error) {
        showMessage('Error loading questions: ' + error.message, 'error');
        showEmpty();
    }
}

// Render questions grid
function renderQuestions(questions) {
    if (questions.length === 0) {
        showEmpty();
        return;
    }
    
    questionsGrid.innerHTML = questions.map(q => `
        <div class="question-card ${q.difficulty}">
            <div class="card-header">
                <span class="category-badge">${q.category}</span>
                <span class="difficulty-badge ${q.difficulty}">${q.difficulty}</span>
            </div>
            <div class="question-text">${escapeHtml(q.question)}</div>
            <div class="answers">
                <div class="answer correct">✓ ${escapeHtml(q.correct_answer)}</div>
                ${q.incorrect_answers.map(a => `<div class="answer incorrect">✗ ${escapeHtml(a)}</div>`).join('')}
            </div>
            <div class="card-actions">
                <button class="btn btn-warning" onclick="editQuestion(${q.id})">✏️ Edit</button>
                <button class="btn btn-danger" onclick="deleteQuestion(${q.id})">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

// Update statistics
function updateStats(questions) {
    document.getElementById('total-count').textContent = questions.length;
    document.getElementById('easy-count').textContent = questions.filter(q => q.difficulty === 'easy').length;
    document.getElementById('medium-count').textContent = questions.filter(q => q.difficulty === 'medium').length;
    document.getElementById('hard-count').textContent = questions.filter(q => q.difficulty === 'hard').length;
}

// Filter questions
function filterQuestions() {
    const search = searchInput.value.toLowerCase();
    const difficulty = filterDifficulty.value;
    const type = filterType.value;
    
    const filtered = allQuestions.filter(q => {
        const matchesSearch = q.question.toLowerCase().includes(search) || 
                             q.category.toLowerCase().includes(search);
        const matchesDifficulty = !difficulty || q.difficulty === difficulty;
        const matchesType = !type || q.type === type;
        
        return matchesSearch && matchesDifficulty && matchesType;
    });
    
    renderQuestions(filtered);
}

// Open modal for add/edit
function openModal(question = null) {
    document.getElementById('form-title').textContent = question ? 'Edit Question' : 'Add New Question';
    document.getElementById('question-id').value = question ? question.id : '';
    document.getElementById('category').value = question ? question.category : '';
    document.getElementById('type').value = question ? question.type : 'multiple';
    document.getElementById('difficulty').value = question ? question.difficulty : 'medium';
    document.getElementById('question-text').value = question ? question.question : '';
    document.getElementById('correct-answer').value = question ? question.correct_answer : '';
    document.getElementById('incorrect-answers').value = question ? question.incorrect_answers.join(', ') : '';
    
    modal.style.display = 'block';
}

function closeModal() {
    modal.style.display = 'none';
    form.reset();
}

// Handle form submit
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
        showMessage('Error: ' + error.message, 'error');
    }
}

// Edit question
function editQuestion(id) {
    const question = allQuestions.find(q => q.id === id);
    if (question) openModal(question);
}

// Delete question
async function deleteQuestion(id) {
    if (!confirm('Are you sure you want to delete this question?')) return;
    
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
        showMessage('Error: ' + error.message, 'error');
    }
}

// Sync from OpenTDB
async function syncFromOpenTDB() {
    if (!confirm('This will fetch 10 new questions from OpenTDB. Continue?')) return;
    
    document.getElementById('btn-sync').disabled = true;
    document.getElementById('btn-sync').textContent = '⏳ Syncing...';
    
    try {
        const response = await fetch(`${API_URL}/sync_opentdb.php`);
        const result = await response.json();
        
        if (result.status === 'success') {
            showMessage(`Synced ${result.total_inserted} new questions!`, 'success');
            loadQuestions();
        } else {
            showMessage(result.message, 'error');
        }
    } catch (error) {
        showMessage('Sync failed: ' + error.message, 'error');
    } finally {
        document.getElementById('btn-sync').disabled = false;
        document.getElementById('btn-sync').textContent = '🔄 Sync from OpenTDB';
    }
}

// Utility functions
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
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}