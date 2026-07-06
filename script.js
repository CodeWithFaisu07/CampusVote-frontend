// Auth Handler with Role-Based Redirection
function handleAuth(event, defaultUrl) {
    event.preventDefault();
    
    // Get role from form
    const roleSelect = event.target.querySelector('select');
    const role = roleSelect ? roleSelect.value : 'student';

    const btn = event.target.querySelector('button');
    const originalText = btn.innerText;
    btn.innerText = "Verifying Identity...";
    btn.disabled = true;

    setTimeout(() => {
        if (role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    }, 1500);
}

// Election Storage Logic
function getElections() {
    const saved = localStorage.getItem('campus_elections');
    return saved ? JSON.parse(saved) : [
        { id: 1, title: 'CR Election 2026', dept: 'B.Tech CSE - Section A', deadline: 'Tonight, 11:59 PM', type: 'CR' },
        { id: 2, title: 'Faculty Mentor', dept: 'Dept. of Engineering', deadline: 'Dec 15, 2026', type: 'Teacher' }
    ];
}

function saveElection(election) {
    const elections = getElections();
    elections.push(election);
    localStorage.setItem('campus_elections', JSON.stringify(elections));
}

// Handle Admin Creation
const createForm = document.getElementById('createElectionForm');
if (createForm) {
    createForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newElection = {
            id: Date.now(),
            title: document.getElementById('electionTitle').value,
            dept: document.getElementById('electionDept').value,
            type: document.getElementById('electionType').value,
            deadline: document.getElementById('electionDeadline').value
        };
        saveElection(newElection);
        alert(`Success! ${newElection.title} has been launched.`);
        window.location.reload();
    });
}

// Render Elections on Dashboard/Admin
function renderElections() {
    const container = document.querySelector('.cards-container') || document.getElementById('managedElections');
    if (!container || window.location.pathname.includes('index.html')) return;

    const elections = getElections();
    
    // Only clear if we are on dashboard or admin
    if (window.location.pathname.includes('dashboard') || window.location.pathname.includes('admin')) {
        container.innerHTML = '';
        elections.forEach(el => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="card-icon">${el.type === 'CR' ? '⚡' : '📚'}</div>
                <h3>${el.title}</h3>
                <p>Dept: ${el.dept}</p>
                <p>Type: ${el.type}</p>
                <p>Deadline: ${el.deadline}</p>
                <a href="vote.html" class="btn btn-primary" style="width:100%; text-align:center;">
                    ${window.location.pathname.includes('admin') ? 'Manage' : 'Vote Now'}
                </a>
            `;
            container.appendChild(card);
        });
    }

    const activeCount = document.getElementById('activeCount');
    if (activeCount) activeCount.innerText = elections.length;
}

// Selection & Voting Logic
let selectedCandidateName = "";
function selectCandidate(element, name) {
    const allCards = document.querySelectorAll('.candidate-card');
    allCards.forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
    selectedCandidateName = name;
    
    const voteBtn = document.getElementById('voteBtn');
    if (voteBtn) {
        voteBtn.disabled = false;
        voteBtn.style.opacity = "1";
    }
}

function confirmVote() {
    if (!selectedCandidateName) return;
    const confirmAction = confirm(`Proceed to vote for ${selectedCandidateName}?`);
    if (confirmAction) {
        document.getElementById('voteBtn').innerText = "Encrypting Vote...";
        setTimeout(() => window.location.href = 'result.html', 1500);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Dynamic Greeting
    const dashboardTitle = document.querySelector('.section-title h2');
    if (dashboardTitle && window.location.pathname.includes('dashboard')) {
        const hour = new Date().getHours();
        const greet = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";
        dashboardTitle.innerText = `${greet}, Student!`;
    }

    renderElections();
});

// Expose functions globally for HTML onclicks
window.handleAuth = handleAuth;
window.selectCandidate = selectCandidate;
window.confirmVote = confirmVote;
