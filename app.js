document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    const classifier = new QuantumBrainClassifier();
    
    // UI Elements
    const canvas = document.getElementById('scan-canvas');
    const ctx = canvas.getContext('2d');
    const laserLine = document.querySelector('.laser-scanner-line');
    const lesionMarker = document.querySelector('.lesion-highlight-marker');
    const uploadPrompt = document.getElementById('upload-prompt');
    const fileInput = document.getElementById('file-input');
    const viewport = document.getElementById('viewport');
    
    // Navigation Buttons
    const btnWorkspace = document.getElementById('btn-workspace');
    const btnReport = document.getElementById('btn-report');
    const btnCompare = document.getElementById('btn-compare');
    const btnPrint = document.getElementById('btn-print');
    
    // View Panels
    const workspaceGrid = document.querySelector('.workspace-grid');
    const reportView = document.getElementById('report-view-panel');
    const comparisonView = document.getElementById('comparison-view-panel');
    
    // Sidebar Metrics Elements
    const valClass = document.getElementById('val-classification');
    const valConfidence = document.getElementById('val-confidence');
    const valLobe = document.getElementById('val-lobe');
    const valSeverity = document.getElementById('val-severity');
    const qubitBars = [
        { fill: document.getElementById('q0-fill'), val: document.getElementById('q0-val') },
        { fill: document.getElementById('q1-fill'), val: document.getElementById('q1-val') },
        { fill: document.getElementById('q2-fill'), val: document.getElementById('q2-val') },
        { fill: document.getElementById('q3-fill'), val: document.getElementById('q3-val') }
    ];
    
    // Command Console Elements
    const terminalHistory = document.getElementById('terminal-history');
    const terminalTextbox = document.getElementById('terminal-textbox');
    
    // State
    let currentImage = null;
    let analysisResult = null;
    let isScanning = false;
    let selectedPatientData = {
        name: "Alex Mercer",
        age: 48,
        gender: "Male",
        id: "PT-88392-Q"
    };
    // --- CLI Console Logic ---
    function logToTerminal(message, type = 'sys') {
        const line = document.createElement('div');
        line.className = `${type}-log`;
        
        if (type === 'input') {
            line.innerHTML = `<span class="terminal-prompt">></span> ${message}`;
        } else {
            line.textContent = message;
        }
        
        terminalHistory.appendChild(line);
        terminalHistory.scrollTop = terminalHistory.scrollHeight;
    }
    function executeConsoleCommand(cmdStr) {
        const cmd = cmdStr.trim().toLowerCase();
        logToTerminal(cmdStr, 'input');
        if (cmd === '/help' || cmd === 'help') {
            logToTerminal('Available Commands:', 'sys');
            logToTerminal('  /compare   - View advanced quantum vs classical metrics comparison', 'sys');
            logToTerminal('  /report    - Open the full-page detailed diagnostic medical report', 'sys');
            logToTerminal('  /workspace - Return to primary scan workspace', 'sys');
            logToTerminal('  /upload    - Select and upload a new brain scan file', 'sys');
            logToTerminal('  /clear     - Reset the scan workspace', 'sys');
        } else if (cmd === '/compare' || cmd === 'compare' || cmd === 'comparison' || cmd === '/comparison') {
            logToTerminal('Loading comparison matrix dashboard...', 'sys');
            switchView('comparison');
        } else if (cmd === '/report' || cmd === 'report' || cmd === 'medical report') {
            if (!analysisResult) {
                logToTerminal('Error: No active scan analysis found. Analyze an image first.', 'error');
            } else {
                logToTerminal('Generating full-page medical report...', 'sys');
                switchView('report');
            }
        } else if (cmd === '/workspace' || cmd === 'workspace' || cmd === '/home' || cmd === 'home') {
            logToTerminal('Returning to primary workspace.', 'sys');
            switchView('dashboard');
        } else if (cmd === '/upload' || cmd === 'upload') {
            fileInput.click();
        } else if (cmd === '/clear' || cmd === 'clear') {
            resetWorkspace();
            logToTerminal('Workspace successfully cleared.', 'sys');
        } else {
            logToTerminal(`Unknown command: "${cmd}". Type /help for available commands.`, 'error');
        }
    }
    terminalTextbox.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const val = terminalTextbox.value;
            if (val.trim()) {
                executeConsoleCommand(val);
                terminalTextbox.value = '';
            }
        }
    });
    // Handle Keyboard Shortcuts for Commands
    document.addEventListener('keydown', (e) => {
        // Ctrl + Shift + C opens comparison
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'c') {
            e.preventDefault();
            executeConsoleCommand('/compare');
        }
        // Ctrl + Shift + R opens report
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'r') {
            e.preventDefault();
            executeConsoleCommand('/report');
        }
        // Ctrl + Shift + W opens workspace
        if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'w') {
            e.preventDefault();
            executeConsoleCommand('/workspace');
        }
    });
    // --- Navigation Router ---
    function switchView(viewName) {
        // Reset active nav button styles
        btnWorkspace.classList.remove('btn-primary');
        btnWorkspace.classList.add('btn-secondary');
        btnReport.classList.remove('btn-primary');
        btnReport.classList.add('btn-secondary');
        btnCompare.classList.remove('btn-primary');
        btnCompare.classList.add('btn-secondary');
        
        // Hide all views
        workspaceGrid.style.display = 'none';
        reportView.style.display = 'none';
        comparisonView.style.display = 'none';
        btnPrint.style.display = 'none';
        if (viewName === 'dashboard') {
            btnWorkspace.classList.add('btn-primary');
            btnWorkspace.classList.remove('btn-secondary');
            workspaceGrid.style.display = 'grid';
        } else if (viewName === 'report') {
            btnReport.classList.add('btn-primary');
            btnReport.classList.remove('btn-secondary');
            reportView.style.display = 'block';
            btnPrint.style.display = 'flex';
            
            // Generate report content dynamically
            if (analysisResult) {
                reportView.innerHTML = ReportGenerator.generateReportHTML(analysisResult, selectedPatientData);
            } else {
                reportView.innerHTML = `
                    <div class="panel" style="max-width: 600px; margin: 5rem auto; text-align: center;">
                        <h3>No Scan Analysis Available</h3>
                        <p style="color: var(--text-secondary); margin: 1rem 0;">Please upload a brain scan and execute the diagnostic run first.</p>
                        <button class="btn btn-primary" id="btn-report-back" style="margin: 0 auto;">Back to Workspace</button>
                    </div>
                `;
                document.getElementById('btn-report-back').addEventListener('click', () => switchView('dashboard'));
            }
        } else if (viewName === 'comparison') {
            btnCompare.classList.add('btn-primary');
            btnCompare.classList.remove('btn-secondary');
            comparisonView.style.display = 'block';
            
            // Render comparison charts
            ModelComparison.renderDashboard('comparison-view-panel');
        }
    }
    btnWorkspace.addEventListener('click', () => switchView('dashboard'));
    btnReport.addEventListener('click', () => switchView('report'));
    btnCompare.addEventListener('click', () => switchView('comparison'));
    btnPrint.addEventListener('click', () => window.print());
    // --- Image Scanning and Processing Engine ---
    function processImageAndScan(imgElement) {
        if (isScanning) return;
        isScanning = true;
        
        // Clear previous overlays
        lesionMarker.style.display = 'none';
        
        // Draw image to fit canvas while preserving aspect ratio
        canvas.width = 300;
        canvas.height = 300;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 300, 300);
        
        // Scale and center image inside 300x300
        const scale = Math.min(300 / imgElement.width, 300 / imgElement.height);
        const x = (300 - imgElement.width * scale) / 2;
        const y = (300 - imgElement.height * scale) / 2;
        ctx.drawImage(imgElement, x, y, imgElement.width * scale, imgElement.height * scale);
        // Turn on scanning visuals
        laserLine.classList.add('scanning');
        
        // Display Terminal Log Steps
        logToTerminal('Initializing quantum diagnostic scan sequence...', 'sys');
        
        setTimeout(() => {
            logToTerminal('Extracting spatial features via downsampled offscreen canvas...', 'sys');
        }, 400);
        setTimeout(() => {
            logToTerminal('Encoding classical intensity levels into 4-qubit Hilbert amplitudes...', 'sys');
        }, 800);
        setTimeout(() => {
            logToTerminal('Applying parameterized rotations Ry(theta) and entangling CNOT steps...', 'sys');
        }, 1200);
        setTimeout(() => {
            logToTerminal('Measuring qubit projections on computational basis <Z_i>...', 'sys');
        }, 1600);
        setTimeout(() => {
            // Stop scanning and resolve prediction
            isScanning = false;
            laserLine.classList.remove('scanning');
            
            // Execute analysis
            const results = classifier.analyzeScan(canvas);
            analysisResult = results;
            
            logToTerminal(`Classification resolved: ${results.type} (Confidence: ${(results.confidence * 100).toFixed(1)}%)`, 'sys');
            
            // Update UI elements
            updateDiagnosticsUI(results);
        }, 2000);
    }
    function updateDiagnosticsUI(results) {
        const { type, confidence, anomaly, quantumFeatures } = results;
        
        // Set classification text
        let formattedType = "";
        let severityText = "";
        let severityClass = "";
        
        switch (type) {
            case 'NORMAL':
                formattedType = "Unremarkable / Healthy";
                severityText = "Normal";
                severityClass = "badge-normal";
                break;
            case 'ISCHEMIA':
                formattedType = "Acute Ischemic Infarction";
                severityText = anomaly.size > 200 ? "Severe" : "Moderate";
                severityClass = anomaly.size > 200 ? "badge-critical" : "badge-severe";
                break;
            case 'HEMORRHAGE':
                formattedType = "Acute Intracerebral Hemorrhage";
                severityText = "Critical";
                severityClass = "badge-critical";
                break;
            case 'TUMOR':
                formattedType = "Space-Occupying Brain Tumor";
                severityText = "Severe";
                severityClass = "badge-critical";
                break;
            case 'ANEURYSM':
                formattedType = "Intracranial Aneurysm";
                severityText = "Severe / High Risk";
                severityClass = "badge-severe";
                break;
        }
        valClass.textContent = formattedType;
        valConfidence.textContent = `${(confidence * 100).toFixed(1)}%`;
        valSeverity.innerHTML = `<span class="status-badge-inline ${severityClass}">${severityText}</span>`;
        // Lobe localization
        if (anomaly) {
            // Highlight lesion on canvas
            const nx = anomaly.x / 300;
            const ny = anomaly.y / 300;
            const lobeInfo = ReportGenerator.mapLocationToLobe(nx, ny);
            
            valLobe.textContent = `${lobeInfo.lobe} (${lobeInfo.lateralization.split(' ')[0]})`;
            
            // Size circle relative to anomaly size
            const diameter = Math.max(30, Math.sqrt(anomaly.size) * 2.5);
            lesionMarker.style.width = `${diameter}px`;
            lesionMarker.style.height = `${diameter}px`;
            lesionMarker.style.left = `${(anomaly.x / 300) * 100}%`;
            lesionMarker.style.top = `${(anomaly.y / 300) * 100}%`;
            lesionMarker.style.display = 'block';
        } else {
            valLobe.textContent = "None (No lesion)";
            lesionMarker.style.display = 'none';
        }
        // Qubit status bars
        quantumFeatures.forEach((val, idx) => {
            const bar = qubitBars[idx];
            // Expectation val is in [-1, 1], map to percentage width
            const pct = Math.abs(val) * 100;
            bar.fill.style.width = `${pct}%`;
            
            // Colors: Positive values cyan, negative values red
            if (val >= 0) {
                bar.fill.className = 'qubit-progress-fill pos';
            } else {
                bar.fill.className = 'qubit-progress-fill neg';
            }
            bar.val.textContent = val.toFixed(4);
        });
    }
    function resetWorkspace() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        uploadPrompt.style.display = 'flex';
        canvas.style.display = 'none';
        lesionMarker.style.display = 'none';
        currentImage = null;
        analysisResult = null;
        
        // Reset labels
        valClass.textContent = "Waiting for Scan";
        valConfidence.textContent = "0.0%";
        valLobe.textContent = "N/A";
        valSeverity.innerHTML = `<span class="status-badge-inline badge-normal" style="background: rgba(255,255,255,0.05); color: var(--text-secondary);">Waiting</span>`;
        
        qubitBars.forEach(bar => {
            bar.fill.style.width = '0%';
            bar.val.textContent = '0.0000';
        });
        // Reset active sample selection
        document.querySelectorAll('.sample-card').forEach(c => c.classList.remove('active'));
    }
    // --- Upload and Drag-Drop Handlers ---
    viewport.addEventListener('dragover', (e) => {
        e.preventDefault();
        viewport.classList.add('drag-over');
    });
    viewport.addEventListener('dragleave', () => {
        viewport.classList.remove('drag-over');
    });
    viewport.addEventListener('drop', (e) => {
        e.preventDefault();
        viewport.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    });
    fileInput.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    });
    function handleFileUpload(file) {
        if (!file.type.startsWith('image/')) {
            logToTerminal('Error: Uploaded file must be a valid scan image.', 'error');
            return;
        }
        logToTerminal(`File uploaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`, 'sys');
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                uploadPrompt.style.display = 'none';
                canvas.style.display = 'block';
                currentImage = img;
                
                // Set patient info dynamically for custom uploads
                selectedPatientData = {
                    id: `PT-${Math.floor(10000 + Math.random() * 89999)}-C`,
                    name: "Custom Patient Scan",
                    age: 52,
                    gender: "Female",
                    scanType: "Uploaded Scan Image (Direct Feed)",
                    scanDate: new Date().toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })
                };
                processImageAndScan(img);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
    // --- Preset Sample Click Handlers ---
    document.querySelectorAll('.sample-card').forEach(card => {
        card.addEventListener('click', () => {
            if (isScanning) return;
            
            document.querySelectorAll('.sample-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            const type = card.dataset.type;
            const imgPath = card.querySelector('img').src;
            
            logToTerminal(`Loading sample brain scan: [${type.toUpperCase()}]`, 'sys');
            
            // Set mock clinical patient profiles for presets
            if (type === 'normal') {
                selectedPatientData = { name: "Alex Mercer", age: 35, gender: "Male", id: "PT-10932-N" };
            } else if (type === 'ischemic') {
                selectedPatientData = { name: "John Doe", age: 58, gender: "Male", id: "PT-33829-I" };
            } else if (type === 'hemorrhagic') {
                selectedPatientData = { name: "Clara Oswald", age: 62, gender: "Female", id: "PT-99831-H" };
            } else if (type === 'tumor') {
                selectedPatientData = { name: "Sarah Connor", age: 44, gender: "Female", id: "PT-44289-T" };
            }
            uploadPrompt.style.display = 'none';
            canvas.style.display = 'block';
            
            const img = new Image();
            img.onload = () => {
                currentImage = img;
                processImageAndScan(img);
            };
            img.src = imgPath;
        });
    });
    // Initialize help statement in terminal
    logToTerminal('Quantum Neuro-Analyzer Shell v2.4 initialized.', 'sys');
    logToTerminal('Type /compare to run model comparison, /report to view diagnosis, or /help for more.', 'sys');
});