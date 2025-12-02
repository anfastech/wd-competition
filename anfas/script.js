/* ============================================
   DIGITAL GUARDIAN - COMPLETE JAVASCRIPT
   ============================================ */

// Initialize particle.js
document.addEventListener('DOMContentLoaded', function() {
    particlesJS('particles-js', {
        particles: {
            number: {
                value: 80,
                density: {
                    enable: true,
                    value_area: 800
                }
            },
            color: { 
                value: "#000000"  // Black particles
            },
            shape: { 
                type: "circle",
                stroke: { 
                    width: 0, 
                    color: "#000000" 
                }
            },
            opacity: {
                value: 0.7,
                random: true,
                anim: { 
                    enable: true, 
                    speed: 0.5, 
                    opacity_min: 0.1, 
                    sync: false 
                }
            },
            size: {
                value: 2.5,
                random: true,
                anim: { 
                    enable: true, 
                    speed: 3, 
                    size_min: 0.5, 
                    sync: false 
                }
            },
            line_linked: {
                enable: true,
                distance: 130,
                color: "#000000",  // Black connecting lines
                opacity: 0.3,
                width: 1.2
            },
            move: {
                enable: true,
                speed: 1.5,
                direction: "none",
                random: true,
                straight: false,
                out_mode: "bounce",
                bounce: true,
                attract: { 
                    enable: true, 
                    rotateX: 800, 
                    rotateY: 1600 
                }
            }
        },
        interactivity: {
            detect_on: "window",
            events: {
                onhover: { 
                    enable: true, 
                    mode: "grab",
                    parallax: { enable: true, force: 80, smooth: 10 }
                },
                onclick: { 
                    enable: true, 
                    mode: "push",
                    push: { particles_nb: 8 }
                },
                resize: true
            },
            modes: {
                grab: { 
                    distance: 250, 
                    line_linked: { 
                        opacity: 0.9 
                    } 
                },
                bubble: { 
                    distance: 300, 
                    size: 25, 
                    duration: 2, 
                    opacity: 0.8, 
                    speed: 3 
                },
                repulse: { 
                    distance: 180, 
                    duration: 0.4,
                    speed: 1.2
                },
                push: { 
                    particles_nb: 8 
                },
                remove: { 
                    particles_nb: 2 
                },
                attract: {
                    distance: 200,
                    duration: 0.4,
                    speed: 1
                }
            }
        },
        retina_detect: true
    });
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Throttle function for performance
function throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============================================
// CANVAS PARTICLE SYSTEM
// ============================================

class ParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 100;
        this.mouse = { x: 0, y: 0 };
        this.maxDistance = 150;
        
        this.init();
        this.bindEvents();
        this.animate();
    }
    
    init() {
        this.resize();
        this.createParticles();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1,
                color: `rgba(${108 + Math.random() * 50}, ${99 + Math.random() * 50}, 255, ${0.3 + Math.random() * 0.4})`
            });
        }
    }
    
    bindEvents() {
        window.addEventListener('resize', debounce(() => {
            this.resize();
            this.createParticles();
        }, 250));
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
    }
    
    drawParticles() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw connections
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.maxDistance) {
                    const opacity = (1 - distance / this.maxDistance) * 0.3;
                    this.ctx.strokeStyle = `rgba(108, 99, 255, ${opacity})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
            
            // Mouse interaction
            const dx = this.particles[i].x - this.mouse.x;
            const dy = this.particles[i].y - this.mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                const force = (100 - distance) / 100;
                this.particles[i].vx += (dx / distance) * force * 0.02;
                this.particles[i].vy += (dy / distance) * force * 0.02;
            }
        }
        
        // Draw particles
        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Boundary check
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
            
            // Keep particles in bounds
            particle.x = Math.max(0, Math.min(this.canvas.width, particle.x));
            particle.y = Math.max(0, Math.min(this.canvas.height, particle.y));
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.fill();
        });
    }
    
    animate() {
        this.drawParticles();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize particle system
let particleSystem;
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        particleSystem = new ParticleSystem(canvas);
    }
});

// ============================================
// CURSOR TRAIL EFFECT
// ============================================

let trailElements = [];
const maxTrails = 20;

function createCursorTrail() {
    const trail = document.querySelector('.cursor-trail');
    if (!trail) return;
    
    document.addEventListener('mousemove', throttle((e) => {
        trail.style.left = e.clientX + 'px';
        trail.style.top = e.clientY + 'px';
        trail.style.opacity = '0.6';
        
        setTimeout(() => {
            trail.style.opacity = '0';
        }, 300);
    }, 50));
}

// ============================================
// MOBILE NAVIGATION
// ============================================

function initMobileNav() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', navMenu.classList.contains('active'));
            
            const spans = hamburger.querySelectorAll('span');
            if (navMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
            } else {
                spans.forEach(span => {
                    span.style.transform = 'none';
                    span.style.opacity = '1';
                });
            }
        });
        
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
                const spans = hamburger.querySelectorAll('span');
                spans.forEach(span => {
                    span.style.transform = 'none';
                    span.style.opacity = '1';
                });
            });
        });
    }
}

// ============================================
// SMOOTH SCROLLING
// ============================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ============================================
// TYPING ANIMATION
// ============================================

function initTypingAnimation() {
    const typingText = document.querySelector('.typing-text');
    if (!typingText) return;
    
    const text = typingText.textContent;
    typingText.textContent = '';
    typingText.style.borderRight = '2px solid #00F5FF';
    
    let index = 0;
    const typeInterval = setInterval(() => {
        if (index < text.length) {
            typingText.textContent += text.charAt(index);
            index++;
        } else {
            clearInterval(typeInterval);
            setTimeout(() => {
                typingText.style.borderRight = 'none';
            }, 500);
        }
    }, 100);
}

// ============================================
// PASSWORD STRENGTH CHECKER
// ============================================

function initPasswordChecker() {
    const passwordInput = document.getElementById('password-input');
    const strengthBar = document.getElementById('strength-bar');
    const strengthLabel = document.getElementById('strength-label');
    const requirements = document.getElementById('password-requirements');
    
    if (!passwordInput) return;
    
    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const strength = calculatePasswordStrength(password);
        
        updatePasswordStrength(strength, strengthBar, strengthLabel);
        updatePasswordRequirements(password, requirements);
    });
}

function calculatePasswordStrength(password) {
    let strength = 0;
    
    // Length checks
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    if (password.length >= 16) strength += 1;
    
    // Character variety
    if (/[a-z]/.test(password)) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 1;
    
    return Math.min(strength, 7);
}

function updatePasswordStrength(strength, strengthBar, strengthLabel) {
    const percentage = (strength / 7) * 100;
    strengthBar.style.width = percentage + '%';
    
    let label = 'Enter a password to check strength';
    let color = '#000000';
    
    if (strength === 0) {
        label = 'Very Weak';
        color = '#000000';
    } else if (strength <= 2) {
        label = 'Weak';
        color = '#000000';
    } else if (strength <= 4) {
        label = 'Fair';
        color = '#000000';
    } else if (strength <= 6) {
        label = 'Good';
        color = '#000000';
    } else {
        label = 'Strong';
        color = '#000000';
    }
    
    strengthBar.style.background = color;
    strengthLabel.textContent = label;
    strengthLabel.style.color = color;
}

function updatePasswordRequirements(password, requirementsList) {
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^a-zA-Z0-9]/.test(password)
    };
    
    requirementsList.querySelectorAll('li').forEach(li => {
        const requirement = li.getAttribute('data-requirement');
        if (checks[requirement]) {
            li.classList.add('valid');
        } else {
            li.classList.remove('valid');
        }
    });
}

// ============================================
// TWO-FACTOR AUTHENTICATION
// ============================================

function initTwoFactorAuth() {
    const toggle = document.getElementById('2fa-toggle');
    const visual = document.getElementById('twofa-visual');
    const codeDisplay = document.getElementById('twofa-code');
    
    if (!toggle) return;
    
    toggle.addEventListener('change', () => {
        if (toggle.checked) {
            visual.classList.add('active');
            startTwoFactorCode(codeDisplay);
            unlockAchievement('2fa');
            updateSafetyScore(20);
        } else {
            visual.classList.remove('active');
            if (codeDisplay.interval) {
                clearInterval(codeDisplay.interval);
            }
        }
    });
}

function startTwoFactorCode(display) {
    const generateCode = () => {
        return Math.floor(100000 + Math.random() * 900000).toString();
    };
    
    display.textContent = generateCode();
    
    if (display.interval) {
        clearInterval(display.interval);
    }
    
    display.interval = setInterval(() => {
        display.textContent = generateCode();
        // Reset timer bar animation
        const timerBar = document.getElementById('timer-bar');
        if (timerBar) {
            timerBar.style.animation = 'none';
            setTimeout(() => {
                timerBar.style.animation = 'timer-countdown 30s linear infinite';
            }, 10);
        }
    }, 30000);
}

// ============================================
// PRIVACY CONTROL DASHBOARD
// ============================================

function initPrivacyControl() {
    const toggles = document.querySelectorAll('.permission-toggle');
    const statusDisplay = document.getElementById('privacy-status');
    
    if (!toggles.length) return;
    
    let activeCount = 0;
    
    toggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            activeCount = document.querySelectorAll('.permission-toggle.active').length;
            updatePrivacyStatus(activeCount, toggles.length, statusDisplay);
            
            if (activeCount === toggles.length) {
                unlockAchievement('privacy');
                updateSafetyScore(15);
            }
        });
    });
}

function updatePrivacyStatus(active, total, statusDisplay) {
    if (active === 0) {
        statusDisplay.textContent = 'All permissions denied';
        statusDisplay.style.color = '#000000';
    } else if (active === total) {
        statusDisplay.textContent = 'All permissions granted';
        statusDisplay.style.color = '#000000';
    } else {
        statusDisplay.textContent = `${active} of ${total} permissions granted`;
        statusDisplay.style.color = '#000000';
    }
}

// ============================================
// PHISHING URL DETECTOR
// ============================================

function initPhishingDetector() {
    const urlInput = document.getElementById('url-input');
    const checkBtn = document.getElementById('check-url-btn');
    const resultDiv = document.getElementById('detection-result');
    
    if (!checkBtn) return;
    
    const suspiciousPatterns = [
        'paypal-security',
        'amazon-account',
        'bank-login',
        'verify-account',
        'update-info',
        'suspended-account',
        'urgent-action',
        'free-gift',
        'click-here'
    ];
    
    const safeDomains = [
        'paypal.com',
        'amazon.com',
        'google.com',
        'microsoft.com',
        'apple.com',
        'github.com'
    ];
    
    checkBtn.addEventListener('click', () => {
        const url = urlInput.value.trim().toLowerCase();
        
        if (!url) {
            showDetectionResult(resultDiv, 'warning', 'Please enter a URL to check');
            return;
        }
        
        // Check for suspicious patterns
        const isSuspicious = suspiciousPatterns.some(pattern => url.includes(pattern));
        
        // Check if domain looks legitimate
        let isSafe = false;
        if (url.includes('http://') || url.includes('https://')) {
            isSafe = safeDomains.some(domain => url.includes(domain));
        }
        
        if (isSuspicious || !isSafe) {
            showDetectionResult(resultDiv, 'warning', '⚠️ This URL appears suspicious. Proceed with caution!');
        } else {
            showDetectionResult(resultDiv, 'safe', '✅ This URL appears safe');
            unlockAchievement('browsing');
            updateSafetyScore(20);
        }
    });
    
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkBtn.click();
        }
    });
}

function showDetectionResult(resultDiv, type, message) {
    resultDiv.className = 'detection-result ' + type;
    const icon = resultDiv.querySelector('.result-icon');
    const text = resultDiv.querySelector('.result-text');
    
    icon.textContent = type === 'safe' ? '✅' : '⚠️';
    text.textContent = message;
    
    resultDiv.style.opacity = '0';
    resultDiv.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
        resultDiv.style.opacity = '1';
        resultDiv.style.transform = 'translateY(0)';
    }, 10);
}

// ============================================
// DATA BACKUP VISUALIZATION
// ============================================

function initDataBackup() {
    const backupBtn = document.getElementById('backup-button');
    const percentageDisplay = document.getElementById('backup-percentage');
    const backupFiles = document.querySelectorAll('.backup-file');
    
    if (!backupBtn) return;
    
    backupBtn.addEventListener('click', () => {
        backupBtn.disabled = true;
        backupBtn.querySelector('span').textContent = 'Backing Up...';
        
        let progress = 0;
        let fileIndex = 0;
        
        const backupInterval = setInterval(() => {
            progress += Math.random() * 15;
            
            if (progress >= 100) {
                progress = 100;
                clearInterval(backupInterval);
                
                // Complete all files
                backupFiles.forEach(file => {
                    file.classList.add('completed');
                    file.querySelector('.file-status').textContent = 'Completed';
                });
                
                backupBtn.querySelector('span').textContent = 'Backup Complete!';
                unlockAchievement('backup');
                updateSafetyScore(25);
                
                setTimeout(() => {
                    backupBtn.disabled = false;
                    backupBtn.querySelector('span').textContent = 'Start Backup';
                    percentageDisplay.textContent = '0%';
                    backupFiles.forEach(file => {
                        file.classList.remove('backing-up', 'completed');
                        file.querySelector('.file-status').textContent = 'Pending';
                    });
                }, 3000);
            } else {
                percentageDisplay.textContent = Math.floor(progress) + '%';
                
                // Update file status
                if (progress > 33 && fileIndex === 0) {
                    backupFiles[fileIndex].classList.add('backing-up');
                    backupFiles[fileIndex].querySelector('.file-status').textContent = 'Backing up...';
                    fileIndex++;
                } else if (progress > 66 && fileIndex === 1) {
                    backupFiles[fileIndex - 1].classList.remove('backing-up');
                    backupFiles[fileIndex - 1].classList.add('completed');
                    backupFiles[fileIndex - 1].querySelector('.file-status').textContent = 'Completed';
                    backupFiles[fileIndex].classList.add('backing-up');
                    backupFiles[fileIndex].querySelector('.file-status').textContent = 'Backing up...';
                    fileIndex++;
                } else if (progress > 90 && fileIndex === 2) {
                    backupFiles[fileIndex - 1].classList.remove('backing-up');
                    backupFiles[fileIndex - 1].classList.add('completed');
                    backupFiles[fileIndex - 1].querySelector('.file-status').textContent = 'Completed';
                    backupFiles[fileIndex].classList.add('backing-up');
                    backupFiles[fileIndex].querySelector('.file-status').textContent = 'Backing up...';
                }
            }
        }, 200);
    });
}

// ============================================
// STATISTICS COUNTER ANIMATION
// ============================================

function initStatisticsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.animated) {
                animateCounter(entry.target);
                entry.target.animated = true;
            }
        });
    }, observerOptions);
    
    statNumbers.forEach(stat => {
        observer.observe(stat);
    });
}

function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;
    
    const updateCounter = () => {
        current += increment;
        if (current < target) {
            element.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };
    
    updateCounter();
}

// ============================================
// INTERACTIVE QUIZ
// ============================================

const quizQuestions = [
    {
        question: 'What is the minimum recommended length for a strong password?',
        options: ['6 characters', '8 characters', '12 characters', '16 characters'],
        correct: 2
    },
    {
        question: 'Two-factor authentication adds:',
        options: ['Two passwords', 'An extra layer of security', 'Double storage', 'Two accounts'],
        correct: 1
    },
    {
        question: 'Which is a sign of a phishing email?',
        options: ['Professional design', 'Urgent action required', 'From a known company', 'Contains links'],
        correct: 1
    },
    {
        question: 'How often should you backup your important data?',
        options: ['Once a year', 'Once a month', 'Regularly (weekly or daily)', 'Never'],
        correct: 2
    },
    {
        question: 'What should you do with suspicious URLs?',
        options: ['Click them immediately', 'Verify before clicking', 'Share with friends', 'Ignore completely'],
        correct: 1
    }
];

let currentQuestion = 0;
let quizScore = 0;

function initQuiz() {
    const quizNextBtn = document.getElementById('quiz-next-btn');
    const quizRestartBtn = document.getElementById('quiz-restart-btn');
    
    loadQuestion();
    
    if (quizNextBtn) {
        quizNextBtn.addEventListener('click', () => {
            currentQuestion++;
            if (currentQuestion < quizQuestions.length) {
                loadQuestion();
            } else {
                showQuizResults();
            }
        });
    }
    
    if (quizRestartBtn) {
        quizRestartBtn.addEventListener('click', () => {
            currentQuestion = 0;
            quizScore = 0;
            document.getElementById('quiz-results').style.display = 'none';
            document.getElementById('quiz-content').style.display = 'block';
            loadQuestion();
        });
    }
}

function loadQuestion() {
    const question = quizQuestions[currentQuestion];
    const questionEl = document.getElementById('quiz-question');
    const optionsEl = document.getElementById('quiz-options');
    const feedbackEl = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('quiz-next-btn');
    const counter = document.getElementById('question-counter');
    const progressBar = document.getElementById('quiz-progress-bar');
    
    if (!questionEl) return;
    
    questionEl.textContent = question.question;
    
    // Update progress
    const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;
    progressBar.style.width = progress + '%';
    counter.textContent = `${currentQuestion + 1} / ${quizQuestions.length}`;
    
    // Clear previous options
    optionsEl.innerHTML = '';
    feedbackEl.classList.remove('show', 'correct', 'incorrect');
    nextBtn.style.display = 'none';
    
    // Create option buttons
    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.textContent = option;
        button.addEventListener('click', () => selectAnswer(index, question.correct, button, feedbackEl, nextBtn));
        optionsEl.appendChild(button);
    });
}

function selectAnswer(selected, correct, button, feedbackEl, nextBtn) {
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(opt => {
        opt.disabled = true;
        opt.classList.remove('selected');
    });
    
    button.classList.add('selected');
    
    if (selected === correct) {
        button.classList.add('correct');
        feedbackEl.textContent = 'Correct! Great job! 🎉';
        feedbackEl.className = 'quiz-feedback show correct';
        quizScore++;
    } else {
        button.classList.add('incorrect');
        options[correct].classList.add('correct');
        feedbackEl.textContent = `Incorrect. The correct answer is: ${quizQuestions[currentQuestion].options[correct]}`;
        feedbackEl.className = 'quiz-feedback show incorrect';
    }
    
    nextBtn.style.display = 'block';
}

function showQuizResults() {
    const content = document.getElementById('quiz-content');
    const results = document.getElementById('quiz-results');
    const scoreDisplay = document.getElementById('quiz-score');
    
    content.style.display = 'none';
    results.style.display = 'block';
    
    const percentage = (quizScore / quizQuestions.length) * 100;
    scoreDisplay.textContent = `${quizScore} / ${quizQuestions.length} (${percentage}%)`;
    
    updateSafetyScore(Math.floor(percentage / 4));
}

// ============================================
// PROGRESS TRACKER & ACHIEVEMENTS
// ============================================

let safetyScore = 0;

function updateSafetyScore(points) {
    safetyScore = Math.min(100, safetyScore + points);
    
    const scoreEl = document.getElementById('safety-score');
    const progressFill = document.getElementById('progress-fill');
    
    if (scoreEl && progressFill) {
        scoreEl.textContent = safetyScore;
        progressFill.style.width = safetyScore + '%';
        
        // Save to localStorage
        localStorage.setItem('safetyScore', safetyScore);
    }
}

function unlockAchievement(badgeName) {
    const badge = document.querySelector(`[data-badge="${badgeName}"]`);
    if (badge && !badge.classList.contains('unlocked')) {
        badge.classList.add('unlocked');
        badge.style.animation = 'scale-pulse 0.5s ease-out';
        
        // Save to localStorage
        const unlocked = JSON.parse(localStorage.getItem('unlockedAchievements') || '[]');
        if (!unlocked.includes(badgeName)) {
            unlocked.push(badgeName);
            localStorage.setItem('unlockedAchievements', JSON.stringify(unlocked));
        }
    }
}

function loadProgress() {
    const savedScore = localStorage.getItem('safetyScore');
    const unlocked = JSON.parse(localStorage.getItem('unlockedAchievements') || '[]');
    
    if (savedScore) {
        safetyScore = parseInt(savedScore);
        updateSafetyScore(0); // This will update the display
    }
    
    unlocked.forEach(badgeName => {
        const badge = document.querySelector(`[data-badge="${badgeName}"]`);
        if (badge) {
            badge.classList.add('unlocked');
        }
    });
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, observerOptions);
    
    // Observe all cards and sections
    document.querySelectorAll('.pillar-card, .stat-card, .glass-card, .section').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// ============================================
// HEADER SCROLL EFFECT
// ============================================

function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;
    
    window.addEventListener('scroll', throttle(() => {
        if (window.scrollY > 100) {
            header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
            header.style.background = 'rgba(10, 14, 39, 0.2)';
        } else {
            header.style.boxShadow = 'none';
            header.style.background = 'rgba(10, 14, 39, 0.25)';
        }
    }, 100));
}

// ============================================
// PASSWORD REQUIREMENT CHECK (for achievement)
// ============================================

function checkPasswordAchievement() {
    const passwordInput = document.getElementById('password-input');
    if (!passwordInput) return;
    
    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const strength = calculatePasswordStrength(password);
        
        if (strength >= 7) {
            unlockAchievement('password');
            updateSafetyScore(20);
        }
    });
}

// ============================================
// INITIALIZE EVERYTHING
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    initMobileNav();
    initSmoothScroll();
    initTypingAnimation();
    createCursorTrail();
    initPasswordChecker();
    checkPasswordAchievement();
    initTwoFactorAuth();
    initPrivacyControl();
    initPhishingDetector();
    initDataBackup();
    initStatisticsCounter();
    initQuiz();
    initScrollAnimations();
    initHeaderScroll();
    loadProgress();
});

// Handle window resize for canvas
window.addEventListener('resize', debounce(() => {
    if (particleSystem) {
        particleSystem.resize();
    }
}, 250));