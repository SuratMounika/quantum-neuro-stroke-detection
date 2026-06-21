/**
 * Medical Report Generation and Anatomical Brain Lobe Mapping
 */
const ReportGenerator = {
    /**
     * Maps normalized coordinates to brain anatomy.
     * nx, ny are in [0, 1] relative to the scan dimensions.
     */
    mapLocationToLobe(nx, ny) {
        // Clinical axial MRI mapping
        // Top is Anterior (Frontal), Bottom is Posterior (Occipital)
        // Left is anatomical Right, Right is anatomical Left (Radiological convention)
        
        let lobe = "Cerebral Cortex";
        let functions = "Higher cognitive processing, sensory input";
        let symptoms = "General neurological deficits";
        let lateralization = nx < 0.5 ? "Right hemisphere" : "Left hemisphere";
        if (ny < 0.43) {
            lobe = "Frontal Lobe";
            functions = "Decision making, motor control, expressive language (Broca's area), reasoning, personality";
            symptoms = "Contralateral hemiparesis (weakness), motor aphasia, executive dysfunction, personality changes, planning difficulties";
        } else if (ny >= 0.43 && ny < 0.72) {
            // Check if center or outer lateral sides
            if (nx < 0.28 || nx > 0.72) {
                lobe = "Temporal Lobe";
                functions = "Auditory processing, memory consolidation, language comprehension (Wernicke's area), emotion";
                symptoms = "Receptive aphasia, memory impairment (anterograde amnesia), emotional instability, visual field deficits";
            } else if (nx >= 0.42 && nx <= 0.58 && ny >= 0.55 && ny < 0.7) {
                lobe = "Thalamus / Brainstem region";
                functions = "Relaying sensory and motor signals, regulation of consciousness, sleep, autonomic functions (heart rate, breathing)";
                symptoms = "Altered level of consciousness, cranial nerve palsies, sensory loss, ataxia, dysphagia (swallowing difficulties)";
            } else {
                lobe = "Parietal Lobe";
                functions = "Sensory integration, spatial awareness, reading, writing, mathematical calculations";
                symptoms = "Hemisensory loss, hemispatial neglect, astereognosis, apraxia (inability to execute learned movements)";
            }
        } else { // ny >= 0.72
            if (nx >= 0.35 && nx <= 0.65) {
                lobe = "Cerebellum";
                functions = "Coordination of voluntary movements, balance, posture, motor learning, muscle tone";
                symptoms = "Ataxia (uncoordinated gait), dysmetria (limb overshoot), nystagmus (involuntary eye movements), intention tremor";
            } else {
                lobe = "Occipital Lobe";
                functions = "Primary visual processing, color recognition, shape detection, visual tracking";
                symptoms = "Contralateral homonymous hemianopsia (half visual field blindness), visual hallucinations, cortical blindness";
            }
        }
        return { lobe, functions, symptoms, lateralization };
    },
    /**
     * Generates HTML content for the Medical Report.
     */
    generateReportHTML(result, patientData = {}) {
        const { type, confidence, anomaly, quantumFeatures } = result;
        const scanDate = patientData.scanDate || new Date().toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        
        // Mock default patient info if not provided
        const patient = {
            id: patientData.id || "PT-88392-Q",
            name: patientData.name || "Alex Mercer",
            age: patientData.age || 48,
            gender: patientData.gender || "Male",
            physician: patientData.physician || "Dr. Elizabeth Vance, MD (Department of Neurology)",
            facility: "Quantum Health Advanced Neuro-Diagnostics Group",
            scanType: patientData.scanType || (type === 'HEMORRHAGE' ? 'Non-Contrast CT (Head)' : 'MRI Brain (T2-Weighted FLAIR)')
        };
        let lobeDetails = null;
        if (anomaly) {
            // In a typical 300x300 image, normalize x and y
            const nx = anomaly.x / 300;
            const ny = anomaly.y / 300;
            lobeDetails = this.mapLocationToLobe(nx, ny);
        }
        // Clinical Description Templates based on classification
        let diagnosisTitle = "";
        let severity = "N/A";
        let detailedFindings = "";
        let clinicalHistory = "";
        let recommendations = [];
        switch (type) {
            case 'NORMAL':
                diagnosisTitle = "Unremarkable Brain Scan";
                severity = "Normal";
                clinicalHistory = "Patient presented with transient acute headaches. No focal neurological deficits observed on primary examination.";
                detailedFindings = "Symmetric cerebral hemispheres with normal gray-white matter junction. The ventricular system, sulci, and cisterns are within normal limits for age. No midline shift or mass effect is noted. No evidence of restricted diffusion, acute ischemia, hemorrhage, or space-occupying lesions. The visualized skull base and orbits are unremarkable.";
                recommendations = [
                    "No acute neurosurgical intervention required.",
                    "Symptomatic management of headaches.",
                    "Outpatient follow-up with primary care physician if symptoms persist."
                ];
                break;
            case 'ISCHEMIA':
                diagnosisTitle = `Acute Ischemic Infarction (${lobeDetails ? lobeDetails.lateralization : "Cerebral"})`;
                severity = anomaly.size > 200 ? "Severe" : "Moderate";
                clinicalHistory = "Acute onset of contralateral limb weakness, facial droop, and expressive dysphasia. Symptoms commenced approximately 2.5 hours prior to presentation.";
                detailedFindings = `There is a distinct focal area of hypodensity/hyperintensity indicating cytotoxic edema in the <strong>${lobeDetails ? lobeDetails.lobe : "temporal-parietal region"}</strong> (${lobeDetails ? lobeDetails.lateralization : "right side"}), measuring approximately <strong>${(anomaly.size / 10).toFixed(1)} mm</strong> in diameter. Results are highly consistent with an acute ischemic stroke in the territory of the middle cerebral artery (MCA). No hemorrhagic transformation is observed. Minimal mass effect on the adjacent sulci; no midline shift.`;
                recommendations = [
                    "Immediate neurological admission and initiation of stroke protocol.",
                    "Evaluate eligibility for intravenous thrombolysis (IV-rtPA) or mechanical thrombectomy based on onset timeline.",
                    "Initiate strict blood pressure management and neuro-checks every 15 minutes.",
                    "Schedule follow-up MRI brain in 24 hours to monitor infarct evolution."
                ];
                break;
            case 'HEMORRHAGE':
                diagnosisTitle = `Acute Intracerebral Hemorrhage (${lobeDetails ? lobeDetails.lateralization : "Cerebral"})`;
                severity = "Critical / Life-Threatening";
                clinicalHistory = "Sudden onset of severe 'thunderclap' headache, followed by vomiting, rapid decline in consciousness, and acute hemiplegia.";
                detailedFindings = `A hyperdense focal intraparenchymal lesion is visualized in the <strong>${lobeDetails ? lobeDetails.lobe : "frontal-parietal lobe"}</strong> (${lobeDetails ? lobeDetails.lateralization : "left side"}), measuring approximately <strong>${(anomaly.size / 10).toFixed(1)} mm</strong> in diameter, surrounded by a narrow rim of vasogenic vasoneurotic edema. Estimated hematoma volume is <strong>${(anomaly.size * 0.08).toFixed(1)} mL</strong>. Mild local mass effect is noted with compression of the adjacent lateral ventricle. No evidence of intraventricular extension.`;
                recommendations = [
                    "Urgently consult Neurosurgery for decompression/evacuation evaluation.",
                    "Transfer patient immediately to the Neuro-Intensive Care Unit (NICU).",
                    "Aggressive blood pressure reduction (target systolic SBP < 140 mmHg) and reverse any anticoagulation therapies.",
                    "Continuous ICP (intracranial pressure) monitoring."
                ];
                break;
            case 'TUMOR':
                diagnosisTitle = `Neoplastic Intra-axial Mass (${lobeDetails ? lobeDetails.lobe : "Cerebral"})`;
                severity = "Severe / High Concern";
                clinicalHistory = "Progressive morning headaches over 4 weeks, associated with subtle cognitive delays, motor clumsiness, and two recent grand mal seizures.";
                detailedFindings = `A well-demarcated, space-occupying hyperintense/contrasting mass measuring <strong>${(anomaly.size / 10).toFixed(1)} mm</strong> is identified in the <strong>${lobeDetails ? lobeDetails.lobe : "temporal lobe"}</strong> (${lobeDetails ? lobeDetails.lateralization : "left side"}). Significant surrounding vasogenic edema is present, causing moderate mass effect on the ipsilateral lateral ventricle. There is a minor midline shift of <strong>3.2 mm</strong> to the contralateral side. Findings are highly suggestive of a primary neuroepithelial tumor (e.g., Glioma/Astrocytoma) or solitary metastatic lesion.`;
                recommendations = [
                    "Urgent referral to Neuro-Oncology and Neurosurgery.",
                    "Schedule contrast-enhanced MRI Brain (pre/post-gadolinium) and MR Spectroscopy for structural characterization.",
                    "Initiate corticosteroid therapy (e.g., Dexamethasone) to mitigate surrounding vasogenic edema.",
                    "Anti-epileptic therapy (e.g., Levetiracetam) for seizure prophylaxis."
                ];
                break;
            case 'ANEURYSM':
                diagnosisTitle = "Saccular Intracranial Aneurysm (Circle of Willis)";
                severity = "Severe / High Risk";
                clinicalHistory = "Intermittent ocular discomfort and blurred vision. Patient has a family history of aneurysmal subarachnoid hemorrhage.";
                detailedFindings = `An abnormal outpouching/bulge is detected at the base of the brain near the Circle of Willis, measuring approximately <strong>${(anomaly.size / 10).toFixed(1)} mm</strong>. The surrounding subarachnoid space is clear of blood, indicating the aneurysm is currently unruptured. However, it sits adjacent to crucial vascular junctions, presenting a significant risk of rupture.`;
                recommendations = [
                    "Consult Interventional Neuroradiology for endovascular coiling or surgical clipping evaluation.",
                    "Strict outpatient blood pressure monitoring and control.",
                    "Instruct patient on immediate ER presentation in the event of sudden severe headache, neck stiffness, or vision changes."
                ];
                break;
        }
        // Build HTML template
        return `
        <div class="medical-report-container">
            <!-- Report Header -->
            <div class="report-header">
                <div class="hospital-branding">
                    <div class="hospital-logo">
                        <svg viewBox="0 0 24 24" width="36" height="36" stroke="currentColor" stroke-width="2.5" fill="none" class="pulse-icon">
                            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                        </svg>
                    </div>
                    <div>
                        <h2>${patient.facility}</h2>
                        <p class="subtitle">Advanced Cognitive & Hybrid Quantum Neuro-Imaging Center</p>
                    </div>
                </div>
                <div class="report-status">
                    <span class="badge ${type === 'NORMAL' ? 'badge-normal' : type === 'HEMORRHAGE' ? 'badge-critical' : 'badge-severe'}">${severity}</span>
                </div>
            </div>
            <hr class="report-divider" />
            <!-- Patient and Scan Information Table -->
            <div class="clinical-meta-grid">
                <div class="meta-item"><strong>Patient Name:</strong> <span>${patient.name}</span></div>
                <div class="meta-item"><strong>Patient ID:</strong> <span>${patient.id}</span></div>
                <div class="meta-item"><strong>Age / Gender:</strong> <span>${patient.age} / ${patient.gender}</span></div>
                <div class="meta-item"><strong>Referring Physician:</strong> <span>${patient.physician}</span></div>
                <div class="meta-item"><strong>Scan Date/Time:</strong> <span>${scanDate}</span></div>
                <div class="meta-item"><strong>Modality:</strong> <span>${patient.scanType}</span></div>
            </div>
            <hr class="report-divider" />
            <!-- Report Body -->
            <div class="report-section">
                <h3>CLINICAL INDICATIONS & HISTORY</h3>
                <p>${clinicalHistory}</p>
            </div>
            <div class="report-section">
                <h3>NEURO-IMAGING TECHNIQUE</h3>
                <p>An axial head scan was obtained and processed. Advanced <strong>Quantum Feature Extraction (QFE)</strong> was performed using a simulated 4-qubit parameterized quantum circuit mapping intensity distributions into a Hilbert state-space via angle encoding. Quantum feature vectors were classified using a trained variational hybrid neural network optimizer.</p>
            </div>
            <div class="report-section">
                <h3>DIAGNOSTIC FINDINGS</h3>
                <p>${detailedFindings}</p>
                
                ${lobeDetails ? `
                <div class="anatomy-impact-box">
                    <h4>Anatomical Impact Profile:</h4>
                    <ul>
                        <li><strong>Anatomical Lobe:</strong> ${lobeDetails.lobe} (${lobeDetails.lateralization})</li>
                        <li><strong>Affected Neural Functions:</strong> ${lobeDetails.functions}</li>
                        <li><strong>Anticipated Clinical Symptoms:</strong> ${lobeDetails.symptoms}</li>
                    </ul>
                </div>
                ` : ''}
            </div>
            <div class="report-section">
                <h3>QUANTUM FEATURE SPECTRUM (AMPLITUDE EXPECTATIONS)</h3>
                <div class="quantum-spectrum-display">
                    ${quantumFeatures.map((val, idx) => `
                        <div class="q-bar-wrapper">
                            <span class="q-label">Qubit $\\langle Z_{${idx}}\\rangle$</span>
                            <div class="q-track">
                                <div class="q-bar ${val >= 0 ? 'q-pos' : 'q-neg'}" style="width: ${Math.abs(val) * 100}%"></div>
                            </div>
                            <span class="q-val">${val.toFixed(4)}</span>
                        </div>
                    `).join('')}
                </div>
                <p class="q-note">*Expectation value range is [-1, 1], representing the state projection on the computational basis following variational entangling gates.</p>
            </div>
            <div class="report-section">
                <h3>IMPRESSION</h3>
                <div class="impression-box">
                    <p><strong>IMPRESSION:</strong> <strong>${diagnosisTitle.toUpperCase()}</strong>. Classification performed with <strong>${(confidence * 100).toFixed(1)}% quantum confidence interval</strong>.</p>
                </div>
            </div>
            <div class="report-section">
                <h3>RECOMMENDED ACTIONS & FOLLOW-UP</h3>
                <ol>
                    ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ol>
            </div>
            <!-- Signatures -->
            <div class="report-signatures">
                <div class="signature-block">
                    <p class="sig-line">Dr. Marcus Vance, PhD</p>
                    <p class="sig-title">Director of Quantum Neuro-Computing</p>
                </div>
                <div class="signature-block">
                    <p class="sig-line">${patient.physician.split(' (')[0]}</p>
                    <p class="sig-title">Attending Neurologist, MD</p>
                </div>
            </div>
            <!-- Print Footer -->
            <div class="print-footer">
                <p>Confidential Medical Record - For Professional Use Only. Generated by Quantum Brain Scan Analyzer Core.</p>
            </div>
        </div>
        `;
    }
};
