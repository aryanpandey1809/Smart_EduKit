const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

app.use(express.json());

// Serve static files from current directory
app.use(express.static(__dirname));

// Force root to serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ==========================================
// TOPIC-SPECIFIC EXPLANATIONS
// ==========================================
function getTopicExplanation(subject, topic) {
    const topicLower = topic.toLowerCase();
    const subjectLower = subject.toLowerCase();
    
    // BIOLOGY explanations
    if (subjectLower.includes('biology') || subjectLower.includes('bio')) {
        if (topicLower.includes('photosynthesis')) {
            return `# Photosynthesis - The Plant's Kitchen

## Subject: Biology

### 🌿 What is Photosynthesis?
Photosynthesis is the magical process where plants make their own food using sunlight! It's like a plant's kitchen where it cooks glucose (sugar) using:
- **Sunlight** as the stove
- **Water** from the soil
- **Carbon dioxide** from the air

### 🔬 The Chemical Magic
The formula is simple but amazing:
**6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂**
(Carbon dioxide + Water + Light → Glucose + Oxygen)

### 🍃 How It Works (Step by Step):
1. **Light Absorption**: Chlorophyll in leaves captures sunlight
2. **Water Splitting**: Water molecules break apart
3. **Carbon Fixation**: CO₂ combines with hydrogen to make glucose
4. **Oxygen Release**: Pure oxygen is released as a byproduct

### 🌞 Two Main Stages:
**1. Light-Dependent Reactions** (Thylakoid membranes):
- Convert light energy to chemical energy (ATP & NADPH)
- Release oxygen from water

**2. Calvin Cycle** (Stroma):
- Use ATP & NADPH to convert CO₂ into glucose
- Plants store this glucose for energy

### 🌍 Why It's CRUCIAL for Life:
✓ Produces oxygen we breathe
✓ Creates food for the entire food chain
✓ Removes CO₂ from atmosphere
✓ Maintains Earth's oxygen balance

### 🎯 Real-World Examples:
• **Green leaves** on trees during the day
• **Algae** in oceans produce 70% of Earth's oxygen
• **Crop growth** in agriculture
• **Forest ecosystems** maintaining air quality

### 💡 Fascinating Facts:
• Photosynthesis is 3.5 billion years old!
• Only green parts of plants can do photosynthesis
• It's the most important chemical reaction on Earth
• Without it, life as we know it wouldn't exist

### 🔍 Common Questions:
**Q: Why are plants green?**
A: Chlorophyll reflects green light while absorbing red and blue light.

**Q: Do plants do photosynthesis at night?**
A: No, they need sunlight. At night, plants respire like animals.

**Q: Can artificial light work for photosynthesis?**
A: Yes! Grow lights in greenhouses use specific light spectrums.

### 📚 Key Terms to Remember:
• **Chlorophyll** - Green pigment that captures light
• **Stomata** - Tiny pores for gas exchange
• **Chloroplast** - Organelle where photosynthesis happens
• **Glucose** - Sugar produced for energy
• **Autotroph** - Organism that makes its own food

---
*Remember: Every breath you take starts with photosynthesis!*`;
        }
        
        if (topicLower.includes('cell') || topicLower.includes('cells')) {
            return `# Cells - Building Blocks of Life

## Subject: Biology

### 🔬 What Are Cells?
Cells are the basic structural and functional units of all living organisms. Think of them as tiny factories that work together to keep you alive!

### 🏭 Cell Types:
**1. Prokaryotic Cells** (Simple):
• Bacteria and Archaea
• No nucleus
• Smaller and simpler

**2. Eukaryotic Cells** (Complex):
• Plants, animals, fungi, protists
• Have a nucleus
• Membrane-bound organelles

### 🧬 Major Cell Components:
**Nucleus** - The brain (stores DNA)
**Mitochondria** - Power plants (make ATP energy)
**Ribosomes** - Protein factories
**Endoplasmic Reticulum** - Highway system
**Golgi Apparatus** - Packaging center
**Lysosomes** - Recycling center
**Cell Membrane** - Security gate
**Cytoplasm** - Jelly-like fluid

### 🧪 Cell Functions:
• **Metabolism** - Chemical reactions for energy
• **Reproduction** - Cell division (mitosis/meiosis)
• **Homeostasis** - Maintaining internal balance
• **Response** - Reacting to environment
• **Growth** - Getting larger and dividing

### 🔬 Microscopy Facts:
• Most cells are 1-100 micrometers
• You need a microscope to see them
• Human body has ~37 trillion cells!
• Red blood cells live 120 days
• Nerve cells can be 1 meter long

---
*Every living thing is made of these amazing microscopic factories!*`;
        }
        
        if (topicLower.includes('dna') || topicLower.includes('genetic')) {
            return `# DNA - The Blueprint of Life

## Subject: Biology

### 🧬 What is DNA?
DNA (Deoxyribonucleic Acid) is the molecule that carries genetic instructions for all living organisms. It's like a biological instruction manual!

### 🧬 Structure:
• **Double helix** shape (twisted ladder)
• Made of nucleotides (A, T, C, G)
• **A pairs with T**, **C pairs with G**
• Found in nucleus of eukaryotic cells

### 🔑 Key Functions:
1. **Storage** - Holds genetic information
2. **Replication** - Makes copies for cell division
3. **Expression** - Instructions for making proteins
4. **Mutation** - Source of genetic variation

### 🧪 Interesting Facts:
• If stretched out, your DNA would reach to the Sun and back 300 times!
• Humans share 99.9% identical DNA
• We share 60% DNA with bananas!
• DNA can store massive amounts of data

---
*Your DNA contains all the instructions to make YOU!*`;
        }
    }
    
    // Default explanation for unknown topics
    return `# ${topic}

## Subject: ${subject}

### 🔍 Overview
${topic} is a fundamental concept in ${subject} that explores how things work at a deeper level. Understanding this topic opens doors to many practical applications in the real world.

### 🎯 What You'll Learn
1. **Core Principles**: The foundational ideas behind ${topic}
2. **Key Concepts**: Important terms and definitions
3. **Practical Examples**: Real-world applications
4. **Problem Solving**: How to apply this knowledge

### 💡 Why It Matters
${topic} is essential because it helps us understand complex systems and solve real-world problems. From technology to nature, these principles appear everywhere around us!

### 🧠 Key Takeaways
• Every complex system starts with simple principles
• Practice helps build intuition
• Real-world applications make learning meaningful
• Questions lead to deeper understanding

### 🚀 Getting Started
Begin by exploring the basic concepts, then gradually build up to more complex applications. Remember that understanding comes with practice and curiosity!

---
*SmartEduKit - Making Learning Accessible and Engaging!*`;
}

// ==========================================
// STREAMING FUNCTION
// ==========================================
function streamText(text, res, delay = 30) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    
    let index = 0;
    
    function sendNextChunk() {
        if (index < text.length) {
            res.write(text.charAt(index));
            index++;
            setTimeout(sendNextChunk, delay + (Math.random() * 20 - 10));
        } else {
            res.end();
        }
    }
    sendNextChunk();
}

// ==========================================
// CSV EXPORT FUNCTION
// ==========================================
function generateCSV(data) {
    let csv = 'Subject,Topic,Type,Score,Date,Time,Activity\n';
    
    // Add lessons
    if (data.topics && Array.isArray(data.topics)) {
        data.topics.forEach(item => {
            const date = new Date(item.timestamp);
            const dateStr = date.toLocaleDateString();
            const timeStr = date.toLocaleTimeString();
            csv += `"${item.subject || ''}","${item.topic || ''}","Lesson","N/A","${dateStr}","${timeStr}","Lesson generated"\n`;
        });
    }
    
    // Add tests
    if (data.tests && Array.isArray(data.tests)) {
        data.tests.forEach(item => {
            const date = new Date(item.timestamp);
            const dateStr = date.toLocaleDateString();
            const timeStr = date.toLocaleTimeString();
            csv += `"${item.subject || ''}","${item.topic || ''}","Test","${item.score || 0}%","${dateStr}","${timeStr}","Test completed with score ${item.score || 0}%"\n`;
        });
    }
    
    // Add summary
    const totalLessons = data.topics?.length || 0;
    const totalTests = data.tests?.length || 0;
    let avgScore = 0;
    
    if (data.tests?.length > 0) {
        const total = data.tests.reduce((sum, test) => sum + (test.score || 0), 0);
        avgScore = Math.round(total / data.tests.length);
    }
    
    csv += `\n\nSUMMARY\n`;
    csv += `Total Lessons,${totalLessons}\n`;
    csv += `Total Tests,${totalTests}\n`;
    csv += `Average Score,${avgScore}%\n`;
    csv += `Export Date,${new Date().toLocaleDateString()}\n`;
    csv += `Export Time,${new Date().toLocaleTimeString()}\n`;
    
    return csv;
}

// ==========================================
// API ENDPOINTS
// ==========================================

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        server: 'SmartEduKit',
        time: new Date().toISOString(),
        message: 'Backend is running perfectly!'
    });
});

// Export progress as CSV
app.get('/export/csv', (req, res) => {
    try {
        if (!fs.existsSync('progress.json')) {
            return res.status(404).json({ 
                success: false, 
                message: 'No progress data found' 
            });
        }
        
        const data = fs.readFileSync('progress.json', 'utf8');
        const progressData = JSON.parse(data);
        
        if ((!progressData.topics || progressData.topics.length === 0) && 
            (!progressData.tests || progressData.tests.length === 0)) {
            return res.status(404).json({ 
                success: false, 
                message: 'No learning data to export' 
            });
        }
        
        const csv = generateCSV(progressData);
        
        // Set headers for file download
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="smartedukit-progress-${new Date().toISOString().split('T')[0]}.csv"`);
        
        res.send(csv);
        
        console.log('📊 CSV exported:', {
            lessons: progressData.topics?.length || 0,
            tests: progressData.tests?.length || 0
        });
        
    } catch (error) {
        console.error('❌ CSV export error:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Monkey Mode endpoints
app.post('/simplify/stream', (req, res) => {
    console.log('🐵 Streaming monkey mode:', req.body);
    const { subject, topic } = req.body || {};
    
    const explanation = getTopicExplanation(subject, topic);
    streamText(explanation, res, 35);
});

app.post('/simplify', (req, res) => {
    console.log('✓ Monkey mode:', req.body);
    const { subject, topic } = req.body || {};
    
    res.json({
        streaming: true,
        html: `
            <div style="padding: 25px; background: linear-gradient(135deg, #1a0a2e, #0a0a1f); border-radius: 15px; border: 2px solid #FFD700;">
                <h3 style="color: #FFD700; margin-bottom: 15px;">
                    <i class="fas fa-monkey"></i> Monkey Mode: ${topic || 'Learning'}
                </h3>
                <div id="monkey-text" style="color: white; font-size: 1.1em; line-height: 1.6; min-height: 120px;">
                    <span id="typed-content"></span><span class="typing-cursor">|</span>
                </div>
                <div style="margin-top: 15px;">
                    <div style="width: 100%; height: 3px; background: rgba(255, 215, 0, 0.2); border-radius: 2px;">
                        <div id="monkey-progress" style="width: 0%; height: 100%; background: #FFD700; border-radius: 2px; transition: width 0.3s;"></div>
                    </div>
                    <p style="color: #00d4ff; margin-top: 10px; font-style: italic; font-size: 0.9em;">
                        <i class="fas fa-lightbulb"></i> <span id="char-count">0</span> characters typed...
                    </p>
                </div>
                <div style="margin-top: 20px; text-align: center;">
                    <button onclick="closeMonkeyModal()" style="
                        background: linear-gradient(135deg, #FF2D95, #FF1493);
                        color: white;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 10px;
                        cursor: pointer;
                        font-weight: bold;
                        font-size: 1em;
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                    ">
                        <i class="fas fa-times-circle"></i> Close Monkey Mode
                    </button>
                </div>
            </div>
        `
    });
});

// Lesson endpoints
app.post('/lesson/stream', (req, res) => {
    console.log('📝 Streaming lesson request:', req.body);
    const { subject, topic } = req.body || {};
    
    const lesson = getTopicExplanation(subject, topic);
    streamText(lesson, res, 25);
});

app.post('/lesson', (req, res) => {
    console.log('✓ Lesson request:', req.body);
    const { subject, topic } = req.body || {};
    
    const lesson = getTopicExplanation(subject, topic);
    res.send(lesson);
});

// Test endpoints
app.post('/test', (req, res) => {
    console.log('✓ Test request:', req.body);
    const { subject, topic } = req.body || {};
    
    const explanation = getTopicExplanation(subject, topic);
    const lines = explanation.split('\n').filter(line => line.trim().length > 0);
    
    res.json({
        success: true,
        subject: subject || 'General',
        topic: topic || 'Test Topic',
        questions: [
            `What is the main concept or definition of ${topic}?`,
            `Explain the importance or significance of ${topic} in ${subject}.`,
            `Describe one real-world application or example of ${topic}.`,
            `What are the key components or steps involved in ${topic}?`,
            `How does ${topic} relate to other concepts you've learned in ${subject}?`
        ]
    });
});

app.post('/evaluate', (req, res) => {
    console.log('📊 Evaluation:', req.body);
    const { questions, answers } = req.body || {};
    
    if (!questions || !answers || questions.length !== answers.length) {
        return res.json({ score: 0, message: "Invalid evaluation request" });
    }
    
    let correct = 0;
    for (let i = 0; i < questions.length; i++) {
        if (answers[i] && answers[i].trim().length > 10) {
            correct++;
        }
    }
    
    const score = Math.round((correct / questions.length) * 100);
    
    let message = "";
    if (score >= 90) message = "🎉 Outstanding! You truly understand this topic!";
    else if (score >= 70) message = "👍 Excellent work! You grasp the key concepts!";
    else if (score >= 50) message = "📚 Good effort! Review the main points and try again!";
    else message = "💪 Keep studying! Focus on the fundamental concepts!";
    
    res.json({
        score: score,
        correct: correct,
        total: questions.length,
        message: message,
        feedback: "Remember to explain concepts in your own words and provide specific examples!"
    });
});

// Progress endpoints
app.get('/progress/load', (req, res) => {
    try {
        if (fs.existsSync('progress.json')) {
            const data = fs.readFileSync('progress.json', 'utf8');
            res.json(JSON.parse(data));
        } else {
            res.json({});
        }
    } catch (error) {
        res.json({});
    }
});

app.post('/progress/save', (req, res) => {
    try {
        fs.writeFileSync('progress.json', JSON.stringify(req.body, null, 2));
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});

// ==========================================
// NEW: EXPORT PROGRESS ENDPOINT
// ==========================================
app.get('/export/progress', (req, res) => {
    try {
        console.log('📊 Export progress request received');
        
        // Check if progress file exists
        if (!fs.existsSync('progress.json')) {
            return res.status(404).json({
                success: false,
                message: 'No progress data found. Complete some lessons or tests first!'
            });
        }
        
        // Read progress data
        const data = fs.readFileSync('progress.json', 'utf8');
        const progressData = JSON.parse(data);
        
        // Check if there's any data to export
        if ((!progressData.topics || progressData.topics.length === 0) &&
            (!progressData.tests || progressData.tests.length === 0)) {
            return res.status(404).json({
                success: false,
                message: 'No learning data to export yet'
            });
        }
        
        // Generate CSV
        const csv = generateCSV(progressData);
        
        // Set headers for file download
        const timestamp = new Date().toISOString().split('T')[0];
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="smartedukit-progress-${timestamp}.csv"`);
        
        // Send CSV
        res.send(csv);
        
        console.log('✅ CSV export successful:', {
            lessons: progressData.topics?.length || 0,
            tests: progressData.tests?.length || 0,
            filename: `smartedukit-progress-${timestamp}.csv`
        });
        
    } catch (error) {
        console.error('❌ Export progress error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            message: 'Failed to export progress data'
        });
    }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 SMARTEDUKIT WITH CSV EXPORT');
    console.log('='.repeat(60));
    console.log(`🌐 Local: http://localhost:${PORT}`);
    console.log('='.repeat(60));
    console.log('\n📊 EXPORT ENDPOINTS:');
    console.log('  GET /export/csv     - Original CSV export');
    console.log('  GET /export/progress - Enhanced progress export');
    console.log('='.repeat(60));
    console.log('\n📚 AVAILABLE TOPICS:');
    console.log('  • Photosynthesis (Biology)');
    console.log('  • Cells (Biology)');
    console.log('  • DNA (Biology)');
    console.log('  • Any other topic (General explanation)');
    console.log('='.repeat(60));
    console.log('\n✅ All endpoints ready!');
    console.log('='.repeat(60) + '\n');
});