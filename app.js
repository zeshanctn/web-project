async function loadApplicationData() {
    if (!localStorage.getItem('cyberShield_DB')) {
        try {
            const response = await fetch('db.json');
            const defaultData = await response.json();
            localStorage.setItem('cyberShield_DB', JSON.stringify(defaultData));
        } catch (e) {
            console.error("Database structural error:", e);
        }
    }
    renderUI();
}

function renderUI() {
    const db = JSON.parse(localStorage.getItem('cyberShield_DB'));
    if(!db) return;

    // Render Threats Data Loop
    const threatContainer = document.getElementById('dynamicThreats');
    if (threatContainer) {
        threatContainer.innerHTML = db.threats.map(t => `
            <div class="threat-card" data-color="${t.color}">
              <div class="card-icon"><i class="fa-solid ${t.icon}"></i></div>
              <div class="card-badge">${t.badge}</div>
              <h3>${t.title}</h3>
              <p>${t.desc}</p>
              <ul class="threat-list">${t.points.map(p => `<li><i class="fa-solid fa-chevron-right"></i> ${p}</li>`).join('')}</ul>
              <div class="card-footer">Severity: ${t.severity}</div>
            </div>
        `).join('');
    }

    // Render Tips
    const tipsContainer = document.getElementById('dynamicTips');
    if (tipsContainer) {
        tipsContainer.innerHTML = db.tips.map(tip => `
            <div class="tip-item">
              <div class="tip-num">${tip.num}</div>
              <div class="tip-content">
                <h4><i class="fa-solid ${tip.icon}"></i> ${tip.title}</h4>
                <p>${tip.desc}</p>
              </div>
            </div>
        `).join('');
    }

    initQuizEngine(db.questions);
}

let activeQ = 0; let userScore = 0; let activeQuestionsArray = [];

function initQuizEngine(questions) {
    activeQuestionsArray = questions;
    if(document.getElementById('qText')) loadActiveQuestion();
}

function loadActiveQuestion() {
    const currentQuestionItem = activeQuestionsArray[activeQ];
    document.getElementById('qCounter').textContent = `Question ${activeQ + 1} of ${activeQuestionsArray.length}`;
    document.getElementById('qText').textContent = currentQuestionItem.q;
    document.getElementById('progressFill').style.width = `${(activeQ / activeQuestionsArray.length) * 100}%`;
    
    const optionsContainer = document.getElementById('qOptions');
    optionsContainer.innerHTML = '';
    
    currentQuestionItem.options.forEach((opt, idx) => {
        const optionButton = document.createElement('button');
        optionButton.className = 'q-option';
        optionButton.textContent = opt;
        optionButton.onclick = () => evaluationProcess(idx, optionButton, currentQuestionItem.correct);
        optionsContainer.appendChild(optionButton);
    });
}

function evaluationProcess(selectedIdx, targetBtn, correctIdx) {
    const totalOptions = document.querySelectorAll('.q-option');
    totalOptions.forEach(btn => btn.disabled = true);
    
    if (selectedIdx === correctIdx) {
        targetBtn.classList.add('correct');
        userScore++;
    } else {
        targetBtn.classList.add('wrong');
        totalOptions[correctIdx].classList.add('correct');
    }
    
    setTimeout(() => {
        activeQ++;
        if (activeQ < activeQuestionsArray.length) loadActiveQuestion();
        else showQuizResults();
    }, 2000);
}

function showQuizResults() {
    document.getElementById('questionWrap').style.display = 'none';
    document.getElementById('quizResult').style.display = 'flex';
    document.getElementById('progressFill').style.width = '100%';
    document.getElementById('resultIcon').innerHTML = '<i class="fa-solid fa-trophy" style="color:var(--accent); font-size:3rem;"></i>';
    document.getElementById('resultTitle').textContent = `Final Score: ${userScore}/${activeQuestionsArray.length}`;
    document.getElementById('resultMsg').textContent = "Database sync verified!";
}

function restartQuiz() {
    activeQ = 0; userScore = 0;
    document.getElementById('questionWrap').style.display = 'block';
    document.getElementById('quizResult').style.display = 'none';
    loadActiveQuestion();
}

document.addEventListener("DOMContentLoaded", () => {
    loadApplicationData();
    const reportForm = document.getElementById('incidentReportForm');
    if(reportForm) {
        reportForm.onsubmit = (e) => {
            e.preventDefault();
            const db = JSON.parse(localStorage.getItem('cyberShield_DB'));
            db.reports.push({
                name: document.getElementById('repName').value,
                email: document.getElementById('repEmail').value,
                type: document.getElementById('repType').value,
                desc: document.getElementById('repDesc').value
            });
            localStorage.setItem('cyberShield_DB', JSON.stringify(db));
            alert("🔒 Secure Incident Log Recorded!");
            reportForm.reset();
        };
    }
});