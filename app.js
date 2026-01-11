// Cinnamoroll Pomodoro Timer App - Turkish Version

class PomodoroTimer {
    constructor() {
        // Timer state
        this.timeRemaining = 25 * 60; // in seconds
        this.totalTime = 25 * 60;
        this.isRunning = false;
        this.intervalId = null;
        this.currentMode = 'pomodoro';
        
        // Session tracking
        this.sessionsCompleted = 0;
        this.totalSessionsToday = 0;
        
        // Settings
        this.settings = {
            focusTime: 25,
            shortBreakTime: 5,
            longBreakTime: 15,
            autoStart: false,
            soundEnabled: true
        };
        
        // Audio context for sounds
        this.audioContext = null;
        
        // Turkish motivational messages
        this.focusMessages = [
            "Birlikte odaklanalım! Yapabilirsin! 💪",
            "Cinnamoroll sana inanıyor! ☁️",
            "Odaklan, tatlı kal! 🐕",
            "Harika gidiyorsun! Devam et! ✨",
            "Büyük hayal kur, çok çalış! 🌟",
            "Adım adım ilerle! 🎀",
            "Odaklanma modu aktif! 🍅",
            "Başarabilirsin! 💕",
            "Sen bir yıldızsın! ⭐",
            "Hedefine odaklan! 🎯"
        ];
        
        this.breakMessages = [
            "Rahat bir mola zamanı! ☕",
            "Dinlen, hak ettin! 🌙",
            "Esne ve rahatla! 🌸",
            "Derin bir nefes al! 💨",
            "Cinnamoroll diyor ki: iyi dinlen! 😊",
            "Enerjini topla! ⚡",
            "Molanın tadını çıkar! 🍰",
            "Biraz gevşe! 🧘",
            "Kendine iyi bak! 💖"
        ];
        
        this.completionMessages = [
            "Muhteşem çalışma! Sen bir yıldızsın! ⭐",
            "Cinnamoroll seninle gurur duyuyor! 🐕",
            "Başardın! Fantastik! 🎉",
            "Oturum tamamlandı! İnanılmazsın! 💖",
            "Harika iş! Parlamaya devam et! ✨"
        ];
        
        // Initialize
        this.initAudioContext();
        this.loadSettings();
        this.initializeElements();
        this.attachEventListeners();
        this.updateDisplay();
        this.updateProgressRing();
    }
    
    initAudioContext() {
        // Create audio context on first user interaction
        const initAudio = () => {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            document.removeEventListener('click', initAudio);
        };
        document.addEventListener('click', initAudio);
    }
    
    playClickSound() {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            
            // Simple "tok" - just a short impulse hit
            const buffer = this.audioContext.createBuffer(1, 1200, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < 1200; i++) {
                // Sharp attack, smooth decay - like tapping a mug
                const env = Math.exp(-i / 150);
                // Mix of frequencies for natural "tok"
                const sample = Math.sin(i * 0.15) * 0.6 + Math.sin(i * 0.08) * 0.4;
                data[i] = sample * env * 0.2;
            }
            
            const source = this.audioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(this.audioContext.destination);
            source.start();
            
        } catch (e) {
            console.log('Sound error');
        }
    }
    
    initializeElements() {
        // Timer elements
        this.minutesDisplay = document.getElementById('minutes');
        this.secondsDisplay = document.getElementById('seconds');
        this.timerContainer = document.querySelector('.timer-container');
        
        // Buttons
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.modeButtons = document.querySelectorAll('.mode-btn');
        
        // Progress ring
        this.progressCircle = document.querySelector('.progress-ring-circle');
        this.circumference = 2 * Math.PI * 130; // radius = 130
        this.progressCircle.style.strokeDasharray = this.circumference;
        
        // Add gradient to SVG
        this.addSVGGradient();
        
        // Session elements
        this.sessionDots = document.querySelectorAll('.dot');
        this.totalSessionsDisplay = document.getElementById('totalSessions');
        
        // Settings elements
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsPanel = document.getElementById('settingsPanel');
        this.saveSettingsBtn = document.getElementById('saveSettings');
        this.focusTimeInput = document.getElementById('focusTime');
        this.shortBreakTimeInput = document.getElementById('shortBreakTime');
        this.longBreakTimeInput = document.getElementById('longBreakTime');
        this.autoStartInput = document.getElementById('autoStart');
        this.soundEnabledInput = document.getElementById('soundEnabled');
        
        // Message elements
        this.messageBox = document.getElementById('motivationalMessage');
        
        // Celebration elements
        this.celebration = document.getElementById('celebration');
        this.celebrationMessage = document.getElementById('celebrationMessage');
        this.celebrationClose = document.getElementById('celebrationClose');
    }
    
    addSVGGradient() {
        const svg = document.querySelector('.progress-ring');
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        gradient.setAttribute('id', 'gradient');
        gradient.setAttribute('x1', '0%');
        gradient.setAttribute('y1', '0%');
        gradient.setAttribute('x2', '100%');
        gradient.setAttribute('y2', '100%');
        
        const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop1.setAttribute('offset', '0%');
        stop1.setAttribute('stop-color', '#a8d8ea');
        
        const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop2.setAttribute('offset', '100%');
        stop2.setAttribute('stop-color', '#87ceeb');
        
        gradient.appendChild(stop1);
        gradient.appendChild(stop2);
        defs.appendChild(gradient);
        svg.insertBefore(defs, svg.firstChild);
        
        this.progressCircle.style.stroke = 'url(#gradient)';
    }
    
    attachEventListeners() {
        // Control buttons with click sounds
        this.startBtn.addEventListener('click', () => {
            this.playClickSound();
            this.start();
        });
        this.pauseBtn.addEventListener('click', () => {
            this.playClickSound();
            this.pause();
        });
        this.resetBtn.addEventListener('click', () => {
            this.playClickSound();
            this.reset();
        });
        
        // Mode buttons with click sounds
        this.modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.playClickSound();
                this.switchMode(btn.dataset.mode, parseInt(btn.dataset.time));
            });
        });
        
        // Settings with click sounds
        this.settingsBtn.addEventListener('click', () => {
            this.playClickSound();
            this.toggleSettings();
        });
        this.saveSettingsBtn.addEventListener('click', () => {
            this.playClickSound();
            this.saveSettings();
        });
        
        // Celebration with click sound
        this.celebrationClose.addEventListener('click', () => {
            this.playClickSound();
            this.closeCelebration();
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                this.playClickSound();
                if (this.isRunning) {
                    this.pause();
                } else {
                    this.start();
                }
            }
            if (e.code === 'KeyR' && e.target.tagName !== 'INPUT') {
                this.playClickSound();
                this.reset();
            }
        });
    }
    
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        this.timerContainer.classList.add('running');
        
        this.intervalId = setInterval(() => {
            this.timeRemaining--;
            this.updateDisplay();
            this.updateProgressRing();
            
            if (this.timeRemaining <= 0) {
                this.complete();
            }
        }, 1000);
        
        this.showRandomMessage();
    }
    
    pause() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        clearInterval(this.intervalId);
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.timerContainer.classList.remove('running');
        
        this.messageBox.textContent = "Duraklatıldı... Hazır olduğunda devam et! ⏸️";
    }
    
    reset() {
        this.isRunning = false;
        clearInterval(this.intervalId);
        this.timeRemaining = this.totalTime;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.timerContainer.classList.remove('running');
        
        this.updateDisplay();
        this.updateProgressRing();
        this.showRandomMessage();
    }
    
    complete() {
        this.isRunning = false;
        clearInterval(this.intervalId);
        this.timerContainer.classList.remove('running');
        
        if (this.settings.soundEnabled) {
            this.playCompletionSound();
        }
        
        if (this.currentMode === 'pomodoro') {
            this.sessionsCompleted++;
            this.totalSessionsToday++;
            this.updateSessionDots();
            this.totalSessionsDisplay.textContent = this.totalSessionsToday;
            this.showCelebration('focus');
            
            // Check for long break
            if (this.sessionsCompleted >= 4) {
                this.sessionsCompleted = 0;
                if (this.settings.autoStart) {
                    setTimeout(() => {
                        this.switchMode('longBreak', this.settings.longBreakTime);
                        this.start();
                    }, 2000);
                }
            } else if (this.settings.autoStart) {
                setTimeout(() => {
                    this.switchMode('shortBreak', this.settings.shortBreakTime);
                    this.start();
                }, 2000);
            }
        } else {
            this.showCelebration('break');
            if (this.settings.autoStart) {
                setTimeout(() => {
                    this.switchMode('pomodoro', this.settings.focusTime);
                    this.start();
                }, 2000);
            }
        }
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
    }
    
    switchMode(mode, time) {
        this.currentMode = mode;
        this.totalTime = time * 60;
        this.timeRemaining = this.totalTime;
        
        // Update active button
        this.modeButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.mode === mode) {
                btn.classList.add('active');
            }
        });
        
        // Update body class for break mode styling
        if (mode === 'pomodoro') {
            document.body.classList.remove('break-mode');
        } else {
            document.body.classList.add('break-mode');
        }
        
        this.reset();
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        
        this.minutesDisplay.textContent = minutes.toString().padStart(2, '0');
        this.secondsDisplay.textContent = seconds.toString().padStart(2, '0');
        
        // Update page title
        document.title = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} - Cinnamoroll Pomodoro`;
    }
    
    updateProgressRing() {
        const progress = this.timeRemaining / this.totalTime;
        const offset = this.circumference * (1 - progress);
        this.progressCircle.style.strokeDashoffset = offset;
    }
    
    updateSessionDots() {
        this.sessionDots.forEach((dot, index) => {
            if (index < this.sessionsCompleted) {
                dot.classList.add('completed');
            } else {
                dot.classList.remove('completed');
            }
        });
    }
    
    showRandomMessage() {
        const messages = this.currentMode === 'pomodoro' ? this.focusMessages : this.breakMessages;
        const randomIndex = Math.floor(Math.random() * messages.length);
        this.messageBox.textContent = messages[randomIndex];
    }
    
    showCelebration(type) {
        const randomIndex = Math.floor(Math.random() * this.completionMessages.length);
        
        if (type === 'focus') {
            this.celebrationMessage.textContent = "Bir odaklanma oturumunu tamamladın! 🍅";
        } else {
            this.celebrationMessage.textContent = "Mola tamamlandı! Devam etmeye hazır mısın? 💪";
        }
        
        this.celebration.classList.add('active');
    }
    
    closeCelebration() {
        this.celebration.classList.remove('active');
    }
    
    toggleSettings() {
        this.settingsPanel.classList.toggle('active');
    }
    
    saveSettings() {
        this.settings.focusTime = parseInt(this.focusTimeInput.value) || 25;
        this.settings.shortBreakTime = parseInt(this.shortBreakTimeInput.value) || 5;
        this.settings.longBreakTime = parseInt(this.longBreakTimeInput.value) || 15;
        this.settings.autoStart = this.autoStartInput.checked;
        this.settings.soundEnabled = this.soundEnabledInput.checked;
        
        // Update mode button data
        this.modeButtons[0].dataset.time = this.settings.focusTime;
        this.modeButtons[1].dataset.time = this.settings.shortBreakTime;
        this.modeButtons[2].dataset.time = this.settings.longBreakTime;
        
        // Save to localStorage
        localStorage.setItem('pomodoroSettings', JSON.stringify(this.settings));
        
        // Reset with new time if currently on that mode
        if (this.currentMode === 'pomodoro') {
            this.switchMode('pomodoro', this.settings.focusTime);
        } else if (this.currentMode === 'shortBreak') {
            this.switchMode('shortBreak', this.settings.shortBreakTime);
        } else {
            this.switchMode('longBreak', this.settings.longBreakTime);
        }
        
        this.toggleSettings();
        this.messageBox.textContent = "Ayarlar kaydedildi! ✨";
    }
    
    loadSettings() {
        const saved = localStorage.getItem('pomodoroSettings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
        
        // Apply loaded settings to inputs after DOM is ready
        setTimeout(() => {
            this.focusTimeInput.value = this.settings.focusTime;
            this.shortBreakTimeInput.value = this.settings.shortBreakTime;
            this.longBreakTimeInput.value = this.settings.longBreakTime;
            this.autoStartInput.checked = this.settings.autoStart;
            this.soundEnabledInput.checked = this.settings.soundEnabled;
            
            // Update initial time
            this.totalTime = this.settings.focusTime * 60;
            this.timeRemaining = this.totalTime;
            this.updateDisplay();
        }, 0);
    }
    
    playCompletionSound() {
        // Create a cute completion melody using Web Audio API
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            // Resume context if suspended
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            
            // Play a cute notification melody
            const playNote = (frequency, startTime, duration) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                oscillator.frequency.value = frequency;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime + startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + startTime + duration);
                
                oscillator.start(this.audioContext.currentTime + startTime);
                oscillator.stop(this.audioContext.currentTime + startTime + duration);
            };
            
            // Play a cute melody (C-E-G-C)
            playNote(523.25, 0, 0.15);     // C5
            playNote(659.25, 0.15, 0.15);  // E5
            playNote(783.99, 0.3, 0.15);   // G5
            playNote(1046.50, 0.45, 0.3);  // C6
            
        } catch (e) {
            console.log('Audio not supported');
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pomodoroApp = new PomodoroTimer();
});
