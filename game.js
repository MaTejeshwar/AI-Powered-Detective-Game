// game.js - Game State, DOM Binding, and UI Animations

document.addEventListener("DOMContentLoaded", () => {
  // Initialize audio engine
  const audio = new RetroAudioEngine();
  
  // Game State
  let activeCase = null;
  let selectedSuspectId = null;
  let currentTypingInterval = null;
  let typingInProgress = false;

  // DOM Elements
  const startScreen = document.getElementById("start-screen");
  const gameBoard = document.getElementById("game-board");
  const endScreen = document.getElementById("end-screen");
  const audioWidget = document.getElementById("audio-widget");
  
  const startGameBtn = document.getElementById("start-game-btn");
  const toggleAudioBtn = document.getElementById("toggle-audio-btn");
  const replayBtn = document.getElementById("replay-btn");
  const accuseBtn = document.getElementById("accuse-btn");
  const accuseSelect = document.getElementById("accuse-select");
  
  const caseTitle = document.getElementById("case-title");
  const caseDescription = document.getElementById("case-description");
  const caseVictim = document.getElementById("case-victim");
  const caseLocation = document.getElementById("case-location");
  const caseItem = document.getElementById("case-item");
  const evidenceName = document.getElementById("evidence-name");
  const evidenceDesc = document.getElementById("evidence-desc");
  
  const bannerSuspectName = document.getElementById("banner-suspect-name");
  const bannerSuspectRole = document.getElementById("banner-suspect-role");
  const bannerSuspectTrait = document.getElementById("banner-suspect-trait");
  
  const chatLog = document.getElementById("transcript-chat-log");
  const questionPanel = document.getElementById("question-panel");
  const notebookTextarea = document.getElementById("notebook-textarea");
  const yarnOverlay = document.getElementById("yarn-overlay");
  
  // Checklist boxes
  const chkEvidence = document.getElementById("chk-evidence");
  const chkSuspect0 = document.getElementById("chk-suspect-0");
  const chkSuspect1 = document.getElementById("chk-suspect-1");
  const chkSuspect2 = document.getElementById("chk-suspect-2");
  const suspectCheckboxes = [chkSuspect0, chkSuspect1, chkSuspect2];

  // Load saved notes if available
  const savedNotes = localStorage.getItem("detective_notes");
  if (savedNotes) {
    notebookTextarea.value = savedNotes;
  }

  // Auto-save notes
  notebookTextarea.addEventListener("input", () => {
    localStorage.setItem("detective_notes", notebookTextarea.value);
  });

  // START GAME
  startGameBtn.addEventListener("click", () => {
    // Start Audio (browser requires user gesture)
    audio.init();
    audio.playPaperSlide();
    audio.startBGM();

    // Transition Screen
    startScreen.classList.add("hidden");
    startScreen.classList.remove("active");
    gameBoard.classList.remove("hidden");
    audioWidget.classList.remove("hidden");

    // Initialize Game
    startNewInvestigation();
  });

  // AUDIO MUTING
  toggleAudioBtn.addEventListener("click", () => {
    const isMuted = audio.toggleMute();
    toggleAudioBtn.innerHTML = isMuted 
      ? `<span class="sound-icon">🔇</span> Tension Loop: OFF`
      : `<span class="sound-icon">🔊</span> Tension Loop: ON`;
    audio.playKeypress();
  });

  // START NEW CASE
  function startNewInvestigation() {
    // Generate case from cases.js
    activeCase = window.generateCase();
    selectedSuspectId = null;

    // Reset UI
    clearChat();
    resetChecklist();
    questionPanel.classList.add("hidden");
    
    // Clear selected suspect styling
    document.querySelectorAll(".polaroid-card").forEach(c => {
      c.classList.remove("selected");
    });
    
    // Hide yarn overlay path
    yarnOverlay.innerHTML = "";

    // Set Dossier Text
    caseTitle.innerText = activeCase.crimeName.toUpperCase();
    caseDescription.innerText = activeCase.description;
    caseVictim.innerText = activeCase.victim;
    caseLocation.innerText = activeCase.location;
    caseItem.innerText = activeCase.stolenItem;
    
    // Set Evidence
    evidenceName.innerText = activeCase.evidence.name;
    evidenceDesc.innerText = activeCase.evidence.description;

    // Set Suspect Polaroid Cards
    activeCase.suspects.forEach((suspect, idx) => {
      const card = document.getElementById(`polaroid-suspect_${idx}`);
      if (card) {
        card.querySelector(".suspect-tag-name").innerText = suspect.name;
        // Assign SVGs accessories according to occupation
        drawPortraitAccessories(card.querySelector(".portrait-svg"), suspect.occupation);
      }
    });

    // Populate Accuse Dropdown
    accuseSelect.innerHTML = `<option value="" disabled selected>-- Select Suspect --</option>`;
    activeCase.suspects.forEach((suspect, idx) => {
      const opt = document.createElement("option");
      opt.value = suspect.id;
      opt.innerText = suspect.name;
      accuseSelect.appendChild(opt);
    });

    // Reset Banner
    bannerSuspectName.innerText = "None Selected";
    bannerSuspectRole.innerText = "--";
    bannerSuspectTrait.innerText = "Select a suspect's photograph to begin interrogation...";

    // Log solution to console for testing/verification (as planned)
    console.log("--- INVESTIGATION FILE SOLUTION ---");
    console.log("Guilty Suspect ID:", activeCase.guiltyId);
    console.log("Name:", activeCase.suspects.find(s => s.isGuilty).name);
    console.log("Solution:", activeCase.solution);
    console.log("-----------------------------------");
  }

  // SUSPECT PHOTO SELECTIONS
  document.querySelectorAll(".polaroid-card").forEach(card => {
    card.addEventListener("click", () => {
      if (typingInProgress) return; // Block selecting during active typing
      
      const suspectId = card.getAttribute("data-suspect-id");
      const index = parseInt(suspectId.split("_")[1]);
      const suspect = activeCase.suspects[index];
      
      if (selectedSuspectId === suspectId) return;

      selectedSuspectId = suspectId;
      audio.playKeypress();
      audio.playPaperSlide();

      // Update styling
      document.querySelectorAll(".polaroid-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");

      // Draw red yarn string on corkboard
      drawYarnString(card);

      // Populate Interrogation Banner
      bannerSuspectName.innerText = suspect.name;
      bannerSuspectRole.innerText = suspect.occupation;
      bannerSuspectTrait.innerText = `"${suspect.trait}"`;

      // Show Question Panel
      questionPanel.classList.remove("hidden");

      // Print initial suspect dialogue
      clearChat();
      appendDialogueBubble(suspect.name, suspect.initialGreeting, "response");
    });
  });

  // INTERROGATION QUESTIONS
  document.querySelectorAll(".question-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (typingInProgress || !selectedSuspectId) return;

      const qType = btn.getAttribute("data-question-type");
      const index = parseInt(selectedSuspectId.split("_")[1]);
      const suspect = activeCase.suspects[index];
      const questionObj = suspect.questions[qType];

      audio.playKeypress();
      disableQuestions(true);

      // 1. Print Detective Question
      appendDialogueBubble("Detective", questionObj.q, "question", () => {
        // 2. Play paper/riser sound briefly, then print suspect response
        setTimeout(() => {
          appendDialogueBubble(suspect.name, questionObj.a, "response", () => {
            // Re-enable input and update notebook checklist
            disableQuestions(false);
            markChecklistDone(index);
          });
        }, 400);
      });
    });
  });

  // ACCUSATION
  accuseBtn.addEventListener("click", () => {
    const accusedId = accuseSelect.value;
    if (!accusedId) {
      alert("You must select a suspect to accuse first!");
      return;
    }

    audio.playKeypress();
    
    // Transitions
    gameBoard.classList.add("hidden");
    endScreen.classList.remove("hidden");
    audioWidget.classList.add("hidden");
    
    const verdictStamp = document.getElementById("verdict-stamp");
    const verdictStatusText = document.getElementById("verdict-status-text");
    const verdictExplanationText = document.getElementById("verdict-explanation-text");

    const isCorrect = (accusedId === activeCase.guiltyId);
    
    if (isCorrect) {
      // Victory chimes
      audio.playMusicBox();
      verdictStamp.innerText = "SOLVED";
      verdictStamp.className = "verdict-stamp-mark success";
      
      verdictStatusText.innerHTML = `CASE SOLVED successfully.
      
      You arrested <strong>${activeCase.suspects.find(s => s.id === accusedId).name}</strong>. Forensic auditing and your interrogation transcript confirmed their statements were false.`;
      
      verdictExplanationText.innerText = activeCase.solution;
    } else {
      // Jammed alarm bell
      audio.playBell();
      verdictStamp.innerText = "FAILED";
      verdictStamp.className = "verdict-stamp-mark fail";
      
      const wrongSuspect = activeCase.suspects.find(s => s.id === accusedId);
      const guiltySuspect = activeCase.suspects.find(s => s.isGuilty);

      verdictStatusText.innerHTML = `CASE COLD. Arrest warrant filed in error.
      
      You arrested <strong>${wrongSuspect.name}</strong>, who has a fully verified alibi. The true culprit, <strong>${guiltySuspect.name}</strong>, slipped away under the cover of the storm.`;
      
      verdictExplanationText.innerText = `Case Review:\n${activeCase.solution}`;
    }
  });

  // PLAY AGAIN
  replayBtn.addEventListener("click", () => {
    audio.playPaperSlide();
    audio.startBGM();

    endScreen.classList.add("hidden");
    gameBoard.classList.remove("hidden");
    audioWidget.classList.remove("hidden");

    // Fresh generation
    startNewInvestigation();
  });

  // TYPEWRITER SIMULATOR
  function appendDialogueBubble(speaker, text, type, onCompleteCallback) {
    typingInProgress = true;
    
    // Create element structure
    const bubble = document.createElement("div");
    bubble.className = `chat-entry ${type}`;
    
    const speakerNode = document.createElement("div");
    speakerNode.className = "chat-speaker";
    speakerNode.innerText = speaker;
    
    const textNode = document.createElement("span");
    textNode.className = "chat-text";
    
    bubble.appendChild(speakerNode);
    bubble.appendChild(textNode);
    chatLog.appendChild(bubble);
    
    chatLog.scrollTop = chatLog.scrollHeight;

    // Animate typing
    let charIdx = 0;
    if (currentTypingInterval) clearInterval(currentTypingInterval);

    currentTypingInterval = setInterval(() => {
      if (charIdx < text.length) {
        textNode.innerHTML += text[charIdx];
        
        // Play keyboard tick sound on alternating characters to sound natural
        if (charIdx % 2 === 0) {
          audio.playTick();
        }
        
        charIdx++;
        chatLog.scrollTop = chatLog.scrollHeight;
      } else {
        clearInterval(currentTypingInterval);
        typingInProgress = false;
        if (onCompleteCallback) onCompleteCallback();
      }
    }, 20); // 20ms per character
  }

  function disableQuestions(disabled) {
    document.querySelectorAll(".question-btn").forEach(btn => {
      btn.disabled = disabled;
      if (disabled) {
        btn.style.opacity = "0.5";
        btn.style.cursor = "not-allowed";
      } else {
        btn.style.opacity = "1";
        btn.style.cursor = "pointer";
      }
    });
  }

  function clearChat() {
    if (currentTypingInterval) clearInterval(currentTypingInterval);
    typingInProgress = false;
    chatLog.innerHTML = "";
    disableQuestions(false);
  }

  function resetChecklist() {
    chkEvidence.checked = false;
    chkSuspect0.checked = false;
    chkSuspect1.checked = false;
    chkSuspect2.checked = false;

    // Trigger evidence checked on hovering or clicking it
    const evidenceBox = document.querySelector(".evidence-card-pinned");
    const checkEv = () => {
      chkEvidence.checked = true;
      evidenceBox.removeEventListener("mouseenter", checkEv);
    };
    evidenceBox.addEventListener("mouseenter", checkEv);
  }

  function markChecklistDone(suspectIdx) {
    if (suspectCheckboxes[suspectIdx]) {
      suspectCheckboxes[suspectIdx].checked = true;
    }
  }

  // RED YARN DRAWING ENGINE (corkboard rendering)
  function drawYarnString(targetCard) {
    yarnOverlay.innerHTML = ""; // Clear existing yarn

    // Get coordinates
    const anchor = document.getElementById("evidence-yarn-anchor");
    if (!anchor || !targetCard) return;

    const boardRect = document.getElementById("game-board").getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();
    
    // Find the Polaroid's individual pin
    const pin = targetCard.querySelector(".pin");
    const pinRect = pin.getBoundingClientRect();

    // Coordinates relative to the corkboard overlay SVG
    const startX = anchorRect.left - boardRect.left + (anchorRect.width / 2);
    const startY = anchorRect.top - boardRect.top + (anchorRect.height / 2);
    
    const endX = pinRect.left - boardRect.left + (pinRect.width / 2);
    const endY = pinRect.top - boardRect.top + (pinRect.height / 2);

    // Create curved line with a "sag" (quadratic curve sagging downwards)
    // Control point sits in the middle x, but lower on y (middle + offset)
    const midX = (startX + endX) / 2;
    const midY = Math.max(startY, endY) + 30; // sag factor

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`);
    path.setAttribute("stroke", "#b22222"); // crimson wool color
    path.setAttribute("stroke-width", "3");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke-dasharray", "1000");
    path.setAttribute("stroke-dashoffset", "1000");
    
    // Stylized drop shadow filter for yarn depth
    path.setAttribute("style", "filter: drop-shadow(1px 2px 2px rgba(0,0,0,0.5)); transition: stroke-dashoffset 0.5s ease-out;");

    yarnOverlay.appendChild(path);

    // Trigger stroke animation
    setTimeout(() => {
      path.setAttribute("stroke-dashoffset", "0");
    }, 50);
  }

  // DYNAMIC PORTRAIT DRAWING
  // Adds SVG overlays onto the silhouette head to represent roles
  function drawPortraitAccessories(svgElement, occupation) {
    const overlay = svgElement.querySelector(".role-overlay");
    overlay.innerHTML = ""; // Clear existing accessories

    // Neutral base styling details
    if (occupation === "The Antiquarian") {
      // Specs & Bowtie
      overlay.innerHTML = `
        <!-- Spectacles -->
        <circle cx="43" cy="38" r="5" stroke="#fcfbfa" stroke-width="1.5" fill="none" />
        <circle cx="57" cy="38" r="5" stroke="#fcfbfa" stroke-width="1.5" fill="none" />
        <line x1="48" y1="38" x2="52" y2="38" stroke="#fcfbfa" stroke-width="1.5" />
        <!-- Bowtie -->
        <polygon points="45,58 55,58 50,55" fill="#fcfbfa" />
        <polygon points="45,52 55,52 50,55" fill="#fcfbfa" />
      `;
    } else if (occupation === "The Botanist") {
      // Leaf behind ear, necklace
      overlay.innerHTML = `
        <!-- Hair blossom/leaves -->
        <path d="M 60 25 C 65 20, 68 28, 60 28 Z" fill="#88b04b" />
        <path d="M 62 28 C 68 25, 68 33, 60 30 Z" fill="#88b04b" />
        <!-- Necklace -->
        <path d="M 40 56 Q 50 63 60 56" stroke="#fcfbfa" stroke-width="1.5" fill="none" />
        <circle cx="50" cy="60" r="2.5" fill="#e6b800" />
      `;
    } else if (occupation === "The Security Chief") {
      // Security cap and collared shirt
      overlay.innerHTML = `
        <!-- Officer Cap -->
        <path d="M 31 30 Q 50 16 69 30 L 67 25 Q 50 12 33 25 Z" fill="#1b2a4a" />
        <path d="M 31 30 Q 50 25 69 30 L 66 33 Q 50 30 34 33 Z" fill="#b8860b" /> <!-- gold trim -->
        <!-- Collar -->
        <polygon points="38,55 50,60 44,70" fill="#1b2a4a" />
        <polygon points="62,55 50,60 56,70" fill="#1b2a4a" />
        <!-- Badge -->
        <polygon points="50,62 53,65 52,69 48,69 47,65" fill="#b8860b" />
      `;
    } else if (occupation === "The Estranged Niece") {
      // Expensive necklace, hanging earrings, neat hair outline
      overlay.innerHTML = `
        <!-- Hanging Pearl Earrings -->
        <circle cx="31" cy="42" r="2" fill="#faf7f0" />
        <circle cx="69" cy="42" r="2" fill="#faf7f0" />
        <!-- Pearl Necklace -->
        <circle cx="38" cy="55" r="2" fill="#faf7f0" />
        <circle cx="42" cy="58" r="2" fill="#faf7f0" />
        <circle cx="46" cy="60" r="2" fill="#faf7f0" />
        <circle cx="50" cy="61" r="2" fill="#faf7f0" />
        <circle cx="54" cy="60" r="2" fill="#faf7f0" />
        <circle cx="58" cy="58" r="2" fill="#faf7f0" />
        <circle cx="62" cy="55" r="2" fill="#faf7f0" />
      `;
    } else if (occupation === "The Research Partner") {
      // Modern collar, tie, square glasses
      overlay.innerHTML = `
        <!-- Square Glasses -->
        <rect x="37" y="34" width="10" height="7" stroke="#faf7f0" stroke-width="1.2" fill="none" />
        <rect x="53" y="34" width="10" height="7" stroke="#faf7f0" stroke-width="1.2" fill="none" />
        <line x1="47" y1="37" x2="53" y2="37" stroke="#faf7f0" stroke-width="1.2" />
        <!-- Collared shirt and tie -->
        <polygon points="40,55 50,62 46,75" fill="#faf7f0" />
        <polygon points="60,55 50,62 54,75" fill="#faf7f0" />
        <polygon points="49,62 51,62 52,78 48,78" fill="#901a1e" /> <!-- red tie -->
      `;
    }
  }

  // Redraw yarn if screen resizes (pins move)
  window.addEventListener("resize", () => {
    if (selectedSuspectId) {
      const card = document.getElementById(`polaroid-${selectedSuspectId}`);
      if (card) drawYarnString(card);
    }
  });
});
