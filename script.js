// ==========================================
// CONFIGURATION
// ==========================================
const API_BASE = 'http://localhost:4000';

// ==========================================
// STATE MANAGEMENT
// ==========================================
let currentTest = null;
let currentSpeech = null;
let isSpeaking = false;

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ SmartEduKit loaded!');
    
    // Setup button listeners
    setupButtonListeners();
    
    // Setup navigation
    setupNavigation();
    
    // Test backend connection
    testBackendConnection();
    
    // Add notification styles to document
    addNotificationStyles();
    
    // Add text-to-speech controls to lesson viewer
    addSpeechControls();
});

// ==========================================
// BUTTON SETUP
// ==========================================
function setupButtonListeners() {
    // Lesson button
    const lessonBtn = document.getElementById('btn-lesson');
    if (lessonBtn) {
        lessonBtn.addEventListener('click', generateLesson);
    }
    
    // Test button
    const testBtn = document.getElementById('btn-test');
    if (testBtn) {
        testBtn.addEventListener('click', generateTest);
    }
    
    // Monkey mode button
    const monkeyBtn = document.getElementById('btn-simplify');
    if (monkeyBtn) {
        monkeyBtn.addEventListener('click', generateMonkeyMode);
    }
    
    // Submit test button
    const submitBtn = document.getElementById('btn-submit-test');
    if (submitBtn) {
        submitBtn.addEventListener('click', submitTest);
    }
    
    // Export button
    const exportBtn = document.getElementById('btn-export');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportProgress);
    }
    
    console.log('✅ All button listeners setup');
}

function setupNavigation() {
    const navButtons = document.querySelectorAll('.pill[data-view]');
    const views = document.querySelectorAll('.view');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetView = btn.dataset.view;
            
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            views.forEach(v => v.classList.remove('active'));
            document.getElementById(`${targetView}-view`).classList.add('active');
            
            if (targetView === 'progress') {
                loadProgress();
            }
        });
    });
}

// ==========================================
// TEXT-TO-SPEECH FUNCTIONALITY
// ==========================================
function addSpeechControls() {
    // Check if speech controls already exist
    if (document.querySelector('.speech-controls')) return;
    
    // Add speech controls to lesson viewer
    const lessonViewer = document.getElementById('lesson-viewer');
    if (lessonViewer) {
        const cardHeader = lessonViewer.querySelector('.card-header');
        if (cardHeader) {
            const speechControls = document.createElement('div');
            speechControls.className = 'speech-controls';
            speechControls.innerHTML = `
                <button id="btn-speak" class="speech-btn" title="Read Aloud">
                    <i class="fas fa-volume-up"></i>
                </button>
                <button id="btn-pause" class="speech-btn hidden" title="Pause">
                    <i class="fas fa-pause"></i>
                </button>
                <button id="btn-stop" class="speech-btn hidden" title="Stop">
                    <i class="fas fa-stop"></i>
                </button>
                <select id="voice-select" class="voice-select" title="Select Voice">
                    <option value="">Select Voice</option>
                </select>
                <input type="range" id="speech-rate" min="0.5" max="2" step="0.1" value="1" 
                       class="speech-rate" title="Speech Rate">
                <span class="rate-label" title="Speed">1x</span>
            `;
            cardHeader.appendChild(speechControls);
            
            // Setup speech control listeners
            setupSpeechControls();
        }
    }
}

function setupSpeechControls() {
    // Speak button
    const speakBtn = document.getElementById('btn-speak');
    if (speakBtn) {
        speakBtn.addEventListener('click', speakLesson);
    }
    
    // Pause button
    const pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) {
        pauseBtn.addEventListener('click', pauseSpeech);
    }
    
    // Stop button
    const stopBtn = document.getElementById('btn-stop');
    if (stopBtn) {
        stopBtn.addEventListener('click', stopSpeech);
    }
    
    // Speech rate slider
    const rateSlider = document.getElementById('speech-rate');
    if (rateSlider) {
        rateSlider.addEventListener('input', (e) => {
            const rateLabel = document.querySelector('.rate-label');
            if (rateLabel) {
                rateLabel.textContent = e.target.value + 'x';
            }
        });
    }
    
    // Load available voices
    loadVoices();
    
    // Listen for voices to be loaded
    if ('speechSynthesis' in window) {
        speechSynthesis.onvoiceschanged = loadVoices;
    }
}

function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    
    const voices = speechSynthesis.getVoices();
    const voiceSelect = document.getElementById('voice-select');
    
    if (!voiceSelect) return;
    
    // Clear existing options
    voiceSelect.innerHTML = '<option value="">Select Voice</option>';
    
    // Add available voices
    voices.forEach((voice, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${voice.name} (${voice.lang})`;
        voiceSelect.appendChild(option);
    });
}

function speakLesson() {
    const lessonContent = document.getElementById('lesson-content');
    if (!lessonContent) {
        showNotification('⚠️ No lesson content to read', 'warning');
        return;
    }
    
    // Get text content (strip HTML tags)
    const text = lessonContent.innerText || lessonContent.textContent;
    
    if (!text || text.trim().length === 0) {
        showNotification('⚠️ No text content found', 'warning');
        return;
    }
    
    // Stop any ongoing speech
    stopSpeech();
    
    // Create new speech synthesis
    currentSpeech = new SpeechSynthesisUtterance();
    currentSpeech.text = text;
    
    // Set speech properties
    currentSpeech.rate = parseFloat(document.getElementById('speech-rate').value) || 1;
    currentSpeech.pitch = 1;
    currentSpeech.volume = 1;
    
    // Set voice if selected
    const voiceSelect = document.getElementById('voice-select');
    const voices = speechSynthesis.getVoices();
    if (voiceSelect.value && voices[voiceSelect.value]) {
        currentSpeech.voice = voices[voiceSelect.value];
    }
    
    // Event listeners
    currentSpeech.onstart = () => {
        isSpeaking = true;
        updateSpeechButtons(true);
        showNotification('🔊 Reading lesson aloud...', 'info');
    };
    
    currentSpeech.onend = () => {
        isSpeaking = false;
        updateSpeechButtons(false);
        showNotification('✅ Finished reading', 'success');
    };
    
    currentSpeech.onerror = (event) => {
        isSpeaking = false;
        updateSpeechButtons(false);
        showNotification('❌ Speech error: ' + event.error, 'error');
    };
    
    // Start speech
    speechSynthesis.speak(currentSpeech);
}

function pauseSpeech() {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
        document.getElementById('btn-pause').innerHTML = '<i class="fas fa-play"></i>';
        document.getElementById('btn-pause').title = 'Resume';
        showNotification('⏸️ Speech paused', 'info');
    } else if (speechSynthesis.paused) {
        speechSynthesis.resume();
        document.getElementById('btn-pause').innerHTML = '<i class="fas fa-pause"></i>';
        document.getElementById('btn-pause').title = 'Pause';
        showNotification('▶️ Speech resumed', 'info');
    }
}

function stopSpeech() {
    if (speechSynthesis.speaking || speechSynthesis.paused) {
        speechSynthesis.cancel();
        isSpeaking = false;
        updateSpeechButtons(false);
        showNotification('⏹️ Speech stopped', 'info');
    }
}

function updateSpeechButtons(speaking) {
    const speakBtn = document.getElementById('btn-speak');
    const pauseBtn = document.getElementById('btn-pause');
    const stopBtn = document.getElementById('btn-stop');
    
    if (speaking) {
        speakBtn?.classList.add('hidden');
        pauseBtn?.classList.remove('hidden');
        stopBtn?.classList.remove('hidden');
    } else {
        speakBtn?.classList.remove('hidden');
        pauseBtn?.classList.add('hidden');
        stopBtn?.classList.add('hidden');
        if (pauseBtn) pauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        if (pauseBtn) pauseBtn.title = 'Pause';
    }
}

// ==========================================
// LESSON GENERATION
// ==========================================
async function generateLesson() {
    // Get values from form
    const subject = document.getElementById('subject').value;
    const topic = document.getElementById('topic').value.trim();
    
    // Validation
    if (!subject || !topic) {
        showNotification('⚠️ Please select a subject and enter a topic', 'warning');
        return;
    }
    
    console.log(`📚 Generating lesson: ${subject} - ${topic}`);
    
    try {
        // Show loading in lesson content
        const lessonContent = document.getElementById('lesson-content');
        if (lessonContent) {
            lessonContent.innerHTML = `
                <div class="loading-pulse">
                    <div class="pulse-ring"></div>
                    <div class="pulse-ring"></div>
                    <div class="pulse-ring"></div>
                    <i class="fas fa-brain pulse-icon"></i>
                </div>
            `;
        }
        
        // Show lesson viewer
        const lessonViewer = document.getElementById('lesson-viewer');
        const lessonTitle = document.getElementById('lesson-title');
        if (lessonViewer) lessonViewer.classList.remove('hidden');
        if (lessonTitle) lessonTitle.textContent = `${subject}: ${topic}`;
        
        const response = await fetch(`${API_BASE}/lesson`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                subject: subject, 
                topic: topic 
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        
        // Display the lesson
        displayLesson(text, subject, topic);
        
        // Show success notification
        showNotification('✅ Lesson generated successfully!', 'success');
        
        console.log('✅ Lesson generated successfully');
        
    } catch (error) {
        console.error('❌ Error generating lesson:', error);
        showNotification('❌ Error generating lesson: ' + error.message, 'error');
    }
}

function displayLesson(text, subject, topic) {
    const lessonContent = document.getElementById('lesson-content');
    if (!lessonContent) return;
    
    // Format and display content
    const formattedText = text
        .replace(/# (.*?)\n/g, '<h1 style="color: #00d4ff; margin-top: 20px;">$1</h1>')
        .replace(/## (.*?)\n/g, '<h2 style="color: #b537ff; margin-top: 15px;">$1</h2>')
        .replace(/### (.*?)\n/g, '<h3 style="color: #FFD700; margin-top: 10px;">$1</h3>')
        .replace(/\*\*(.*?)\*\*/g, '<strong style="color: #00fff9;">$1</strong>')
        .replace(/\n/g, '<br>')
        .replace(/• (.*?)(<br>|$)/g, '• <span style="color: #b8c5d6;">$1</span><br>');
    
    lessonContent.innerHTML = `
        <div style="
            line-height: 1.8; 
            color: #b8c5d6; 
            padding: 20px;
            background: rgba(0, 0, 0, 0.3);
            border-radius: 10px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            max-height: 500px;
            overflow-y: auto;
        ">
            ${formattedText}
        </div>
    `;
    
    // Add text-to-speech highlight capability
    addTextHighlighting(lessonContent);
}

function addTextHighlighting(container) {
    const contentDiv = container.querySelector('div');
    if (!contentDiv) return;
    
    // Add event listener for word highlighting during speech
    contentDiv.addEventListener('click', (e) => {
        if (e.target.tagName === 'SPAN' || e.target.tagName === 'STRONG' || 
            e.target.tagName === 'H1' || e.target.tagName === 'H2' || e.target.tagName === 'H3') {
            const text = e.target.textContent;
            if (text && text.trim().length > 0) {
                speakText(text);
            }
        }
    });
    
    // Add CSS for highlighting
    if (!document.querySelector('#speech-highlight-styles')) {
        const style = document.createElement('style');
        style.id = 'speech-highlight-styles';
        style.textContent = `
            .speech-highlight {
                background: rgba(0, 212, 255, 0.3);
                border-radius: 3px;
                padding: 2px 4px;
                transition: background 0.3s ease;
            }
            
            .speech-playing {
                animation: pulse-highlight 1.5s infinite;
            }
            
            @keyframes pulse-highlight {
                0% { background: rgba(0, 212, 255, 0.3); }
                50% { background: rgba(0, 212, 255, 0.6); }
                100% { background: rgba(0, 212, 255, 0.3); }
            }
        `;
        document.head.appendChild(style);
    }
}

function speakText(text) {
    // Stop any ongoing speech
    stopSpeech();
    
    // Create new speech for selected text
    currentSpeech = new SpeechSynthesisUtterance(text);
    currentSpeech.rate = parseFloat(document.getElementById('speech-rate').value) || 1;
    
    // Start speech
    speechSynthesis.speak(currentSpeech);
    
    showNotification('🔊 Reading selected text...', 'info');
}

// ==========================================
// TEST GENERATION
// ==========================================
async function generateTest() {
    const subject = document.getElementById('subject').value;
    const topic = document.getElementById('topic').value.trim();
    
    if (!subject || !topic) {
        showNotification('⚠️ Please select a subject and enter a topic', 'warning');
        return;
    }
    
    console.log(`📝 Generating test: ${subject} - ${topic}`);
    
    try {
        const response = await fetch(`${API_BASE}/test`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                subject: subject, 
                topic: topic 
            })
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        displayTest(data.questions, subject, topic);
        
        showNotification('✅ Test generated with ' + data.questions.length + ' questions', 'success');
        
        console.log('✅ Test generated with', data.questions.length, 'questions');
        
    } catch (error) {
        console.error('❌ Error generating test:', error);
        showNotification('❌ Error generating test: ' + error.message, 'error');
    }
}

function displayTest(questions, subject, topic) {
    const testViewer = document.getElementById('test-viewer');
    const testContent = document.getElementById('test-content');
    const submitBtn = document.getElementById('btn-submit-test');
    
    if (!testViewer || !testContent) {
        console.error('❌ Test viewer elements not found');
        return;
    }
    
    // Store current test data
    currentTest = {
        subject: subject,
        topic: topic,
        questions: questions,
        answers: new Array(questions.length).fill('')
    };
    
    // Generate HTML for questions
    let questionsHtml = '';
    questions.forEach((question, index) => {
        questionsHtml += `
            <div class="question-box">
                <div class="question-header">
                    <label class="question-label">Q${index + 1}: ${question}</label>
                    <button class="speak-question-btn" data-question="${index}" title="Read question aloud">
                        <i class="fas fa-volume-up"></i>
                    </button>
                </div>
                <textarea 
                    class="answer-input" 
                    rows="3" 
                    data-index="${index}"
                    placeholder="Type your answer here..."
                    oninput="updateAnswer(${index}, this.value)"
                ></textarea>
            </div>
        `;
    });
    
    testContent.innerHTML = questionsHtml;
    
    // Add event listeners for question speak buttons
    document.querySelectorAll('.speak-question-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const questionIndex = parseInt(this.dataset.question);
            const questionText = questions[questionIndex];
            speakText(questionText);
        });
    });
    
    // Show test viewer and submit button
    testViewer.classList.remove('hidden');
    if (submitBtn) submitBtn.classList.remove('hidden');
    
    testViewer.scrollIntoView({ behavior: 'smooth' });
}

// Update answer in current test
function updateAnswer(index, value) {
    if (currentTest && currentTest.answers) {
        currentTest.answers[index] = value;
    }
}

// ==========================================
// MONKEY MODE
// ==========================================
async function generateMonkeyMode() {
    const subject = document.getElementById('subject').value;
    const topic = document.getElementById('topic').value.trim();
    
    if (!subject || !topic) {
        showNotification('⚠️ Please select a subject and enter a topic', 'warning');
        return;
    }
    
    console.log(`🐵 Generating monkey mode: ${subject} - ${topic}`);
    
    try {
        const modal = document.getElementById('monkey-modal');
        const content = document.getElementById('monkey-content');
        
        // Show loading
        if (content) {
            content.innerHTML = `
                <div style="padding: 40px; text-align: center;">
                    <div style="font-size: 4em; color: #FFD700;">🐵</div>
                    <p style="color: #FFD700;">Monkey is thinking...</p>
                </div>
            `;
        }
        if (modal) modal.classList.add('active');
        
        const response = await fetch(`${API_BASE}/simplify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                subject: subject, 
                topic: topic 
            })
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        
        if (content) {
            content.innerHTML = data.html;
            // Start streaming
            streamMonkeyText(subject, topic, content);
        }
        
        showNotification('🐵 Monkey mode activated!', 'info');
        
        console.log('✅ Monkey mode generated');
        
    } catch (error) {
        console.error('❌ Error generating monkey mode:', error);
        showNotification('❌ Error generating monkey mode: ' + error.message, 'error');
    }
}

async function streamMonkeyText(subject, topic, container) {
    try {
        const response = await fetch(`${API_BASE}/simplify/stream`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject, topic })
        });
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = '';
        let charCount = 0;
        
        // Find elements
        const typedContent = container.querySelector('#typed-content');
        const progressBar = container.querySelector('#monkey-progress');
        const charCountSpan = container.querySelector('#char-count');
        const cursor = container.querySelector('.typing-cursor');
        
        // Read stream
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            fullText += chunk;
            charCount++;
            
            // Update display
            if (typedContent) typedContent.textContent = fullText;
            if (charCountSpan) charCountSpan.textContent = charCount;
            
            // Update progress
            if (progressBar) {
                const progress = Math.min((charCount / 200) * 100, 100);
                progressBar.style.width = `${progress}%`;
            }
        }
        
        // Remove cursor when done
        if (cursor) {
            cursor.style.display = 'none';
        }
        
    } catch (error) {
        console.error('Streaming failed:', error);
        showNotification('❌ Streaming failed: ' + error.message, 'error');
    }
}

// ==========================================
// TEST SUBMISSION
// ==========================================
async function submitTest() {
    if (!currentTest || !currentTest.questions) {
        showNotification('⚠️ No test to submit!', 'warning');
        return;
    }
    
    console.log('📊 Submitting test...');
    
    try {
        showNotification('📊 Evaluating your answers...', 'info');
        
        const response = await fetch(`${API_BASE}/evaluate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                questions: currentTest.questions,
                answers: currentTest.answers
            })
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const result = await response.json();
        displayScore(result);
        
        showNotification(`✅ Test submitted! Score: ${result.score}%`, 'success');
        
        console.log('✅ Test submitted. Score:', result.score);
        
    } catch (error) {
        console.error('❌ Error submitting test:', error);
        showNotification('❌ Error submitting test: ' + error.message, 'error');
    }
}

function displayScore(result) {
    const scoreDisplay = document.getElementById('score-display');
    const scoreValue = document.getElementById('score-value');
    const scoreMessage = document.getElementById('score-message');
    const scoreCircle = document.getElementById('score-circle');
    
    if (!scoreDisplay || !scoreValue) {
        console.error('❌ Score display elements not found');
        return;
    }
    
    // Update score
    scoreValue.textContent = `${result.score}%`;
    
    // Update message
    if (scoreMessage) {
        scoreMessage.textContent = result.message || "Great job!";
    }
    
    // Update circular meter
    if (scoreCircle) {
        const circumference = 534;
        const offset = circumference - (result.score / 100) * circumference;
        scoreCircle.style.strokeDashoffset = offset;
    }
    
    // Show score display
    scoreDisplay.classList.remove('hidden');
    scoreDisplay.scrollIntoView({ behavior: 'smooth' });
}

// ==========================================
// PROGRESS MANAGEMENT
// ==========================================
async function loadProgress() {
    try {
        showNotification('🔄 Loading progress data...', 'info');
        
        const response = await fetch(`${API_BASE}/progress/load`);
        const data = await response.json();
        updateProgressUI(data);
        
        showNotification('✅ Progress data loaded!', 'success');
        
    } catch (error) {
        console.error('Failed to load progress:', error);
        showNotification('❌ Failed to load progress: ' + error.message, 'error');
    }
}

function updateProgressUI(data) {
    // Update stats
    const topics = document.getElementById('stat-topics');
    const completed = document.getElementById('stat-completed');
    const avg = document.getElementById('stat-avg');
    
    if (topics) topics.textContent = data.topics?.length || 0;
    if (completed) completed.textContent = data.tests?.length || 0;
    
    // Calculate average score
    let avgScore = 0;
    if (data.tests?.length > 0) {
        const total = data.tests.reduce((sum, test) => sum + (test.score || 0), 0);
        avgScore = Math.round(total / data.tests.length);
    }
    if (avg) avg.textContent = `${avgScore}%`;
    
    // Update progress list
    const progressList = document.getElementById('progress-list');
    if (!progressList) return;
    
    if (!data.topics?.length && !data.tests?.length) {
        progressList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox empty-icon"></i>
                <p>No learning data yet. Start your journey!</p>
            </div>
        `;
        return;
    }
}

// ==========================================
// EXPORT FUNCTIONALITY
// ==========================================
async function exportProgress() {
    try {
        console.log('📊 Exporting progress data...');
        
        // Show loading notification
        showNotification('🔄 Exporting your learning progress...', 'info');
        
        // First check if we have data
        const loadResponse = await fetch(`${API_BASE}/progress/load`);
        const data = await loadResponse.json();
        
        if ((!data.topics || data.topics.length === 0) && 
            (!data.tests || data.tests.length === 0)) {
            showNotification('📭 No learning data to export yet. Complete some lessons or tests first!', 'warning');
            return;
        }
        
        // Use the backend export endpoint
        const response = await fetch(`${API_BASE}/export/progress`);
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to export data');
        }
        
        // Get the CSV blob
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        // Create download link
        const a = document.createElement('a');
        a.href = url;
        
        // Extract filename from response headers or use default
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = 'smartedukit-progress.csv';
        
        if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename="(.+)"/);
            if (filenameMatch && filenameMatch[1]) {
                filename = filenameMatch[1];
            }
        }
        
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        // Show success notification
        const totalLessons = data.topics?.length || 0;
        const totalTests = data.tests?.length || 0;
        showNotification(`✅ Progress exported! ${totalLessons} lessons and ${totalTests} tests saved.`, 'success');
        
        console.log('✅ Progress export completed:', filename);
        
    } catch (error) {
        console.error('❌ Export error:', error);
        showNotification('❌ ' + error.message, 'error');
    }
}

// ==========================================
// NOTIFICATION SYSTEM
// ==========================================
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    notification.innerHTML = `
        <span class="notification-icon">${icons[type] || icons.info}</span>
        <span class="notification-text">${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Show with animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 4000);
}

function addNotificationStyles() {
    if (!document.querySelector('#notification-styles')) {
        const notificationStyles = document.createElement('style');
        notificationStyles.id = 'notification-styles';
        notificationStyles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 25px;
                background: rgba(0, 0, 0, 0.9);
                border: 1px solid rgba(0, 212, 255, 0.3);
                border-radius: 10px;
                color: white;
                font-family: 'Space Grotesk', sans-serif;
                display: flex;
                align-items: center;
                gap: 12px;
                z-index: 10000;
                transform: translateX(400px);
                transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                backdrop-filter: blur(10px);
                max-width: 400px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            }
            
            .notification.show {
                transform: translateX(0);
            }
            
            .notification.success {
                border-color: #4CAF50;
                background: rgba(76, 175, 80, 0.15);
                border-left: 4px solid #4CAF50;
            }
            
            .notification.error {
                border-color: #ff2d95;
                background: rgba(255, 45, 149, 0.15);
                border-left: 4px solid #ff2d95;
            }
            
            .notification.warning {
                border-color: #FFD700;
                background: rgba(255, 215, 0, 0.15);
                border-left: 4px solid #FFD700;
            }
            
            .notification.info {
                border-color: #00d4ff;
                background: rgba(0, 212, 255, 0.15);
                border-left: 4px solid #00d4ff;
            }
            
            .notification-icon {
                font-size: 1.2rem;
                font-weight: bold;
            }
            
            .notification-text {
                font-size: 0.95rem;
                flex: 1;
            }
            
            @media (max-width: 768px) {
                .notification {
                    top: 10px;
                    right: 10px;
                    left: 10px;
                    max-width: none;
                }
            }
        `;
        document.head.appendChild(notificationStyles);
    }
}

// ==========================================
// CLOSE FUNCTIONS
// ==========================================
function closeLesson() {
    const lessonViewer = document.getElementById('lesson-viewer');
    if (lessonViewer) {
        lessonViewer.classList.add('hidden');
        stopSpeech(); // Stop any ongoing speech when closing lesson
    }
}

function closeTest() {
    const testViewer = document.getElementById('test-viewer');
    const submitBtn = document.getElementById('btn-submit-test');
    if (testViewer) testViewer.classList.add('hidden');
    if (submitBtn) submitBtn.classList.add('hidden');
}

function closeScore() {
    const scoreDisplay = document.getElementById('score-display');
    if (scoreDisplay) scoreDisplay.classList.add('hidden');
    closeTest();
}

function closeMonkeyModal() {
    const monkeyModal = document.getElementById('monkey-modal');
    if (monkeyModal) monkeyModal.classList.remove('active');
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
async function testBackendConnection() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        console.log('✅ Backend connected:', data);
        showNotification('✅ Backend connected successfully!', 'success');
        return true;
    } catch (error) {
        console.error('❌ Backend connection failed:', error);
        showNotification('❌ Backend connection failed: ' + error.message, 'error');
        return false;
    }
}