const QUESTIONS = [
  "Tell me about yourself and why this role interests you.",
  "Describe a recent project where you solved a difficult problem.",
  "How do you prioritize work when multiple deadlines collide?",
  "What environment helps you do your best work?",
  "Do you have any questions about the team or role?"
];

const state = {
  questionIndex: -1,
  transcript: [],
  candidateName: "",
  role: ""
};

const el = {
  candidateName: document.getElementById("candidateName"),
  role: document.getElementById("role"),
  startBtn: document.getElementById("startBtn"),
  answerBtn: document.getElementById("answerBtn"),
  nextBtn: document.getElementById("nextBtn"),
  resetBtn: document.getElementById("resetBtn"),
  status: document.getElementById("status"),
  questionText: document.getElementById("questionText"),
  transcriptList: document.getElementById("transcriptList")
};

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const supportsRecognition = Boolean(SpeechRecognition);
const supportsSynthesis = "speechSynthesis" in window;

let recognition;
if (supportsRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
}

function setStatus(message) {
  el.status.textContent = message;
}

function renderTranscript() {
  el.transcriptList.innerHTML = "";

  state.transcript.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${item.question}</strong><br>${item.answer}`;
    el.transcriptList.appendChild(li);
  });
}

function speak(text) {
  if (!supportsSynthesis) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function getInterviewIntro() {
  const who = state.candidateName ? ` ${state.candidateName}` : "";
  const forRole = state.role ? ` for ${state.role}` : "";
  return `Hello${who}. Welcome to your screening interview${forRole}. Let's begin.`;
}

function showCurrentQuestion() {
  const question = QUESTIONS[state.questionIndex];
  el.questionText.textContent = question;
  setStatus(`Question ${state.questionIndex + 1} of ${QUESTIONS.length}.`);
  speak(question);
}

function startInterview() {
  state.candidateName = el.candidateName.value.trim();
  state.role = el.role.value.trim();
  state.questionIndex = 0;
  state.transcript = [];

  renderTranscript();
  showCurrentQuestion();
  speak(getInterviewIntro());

  el.startBtn.disabled = true;
  el.answerBtn.disabled = !supportsRecognition;
  el.nextBtn.disabled = true;

  if (!supportsRecognition) {
    setStatus("Speech recognition is not supported in this browser.");
  }
}

function captureAnswer() {
  if (!recognition) {
    return;
  }

  setStatus("Listening… speak your answer now.");
  el.answerBtn.disabled = true;

  recognition.onresult = (event) => {
    const answer = event.results[0][0].transcript.trim();
    state.transcript.push({
      question: QUESTIONS[state.questionIndex],
      answer: answer || "(No audible response detected.)"
    });

    renderTranscript();
    setStatus("Answer captured.");
    el.nextBtn.disabled = false;
  };

  recognition.onerror = (event) => {
    setStatus(`Could not capture audio (${event.error}). Try again.`);
    el.answerBtn.disabled = false;
  };

  recognition.onend = () => {
    if (!el.nextBtn.disabled) {
      speak("Thanks. Click next question when you are ready.");
    }
  };

  recognition.start();
}

function nextQuestion() {
  state.questionIndex += 1;

  if (state.questionIndex >= QUESTIONS.length) {
    el.questionText.textContent = "Interview complete. Thank you.";
    setStatus("Interview completed and transcript captured.");
    speak("Interview complete. Thank you for your time.");
    el.answerBtn.disabled = true;
    el.nextBtn.disabled = true;
    return;
  }

  showCurrentQuestion();
  el.answerBtn.disabled = !supportsRecognition;
  el.nextBtn.disabled = true;
}

function resetInterview() {
  state.questionIndex = -1;
  state.transcript = [];
  state.candidateName = "";
  state.role = "";

  el.candidateName.value = "";
  el.role.value = "";
  el.questionText.textContent = "Press “Start interview” to begin.";
  setStatus("Ready.");
  renderTranscript();

  el.startBtn.disabled = false;
  el.answerBtn.disabled = true;
  el.nextBtn.disabled = true;

  if (supportsSynthesis) {
    window.speechSynthesis.cancel();
  }
}

el.startBtn.addEventListener("click", startInterview);
el.answerBtn.addEventListener("click", captureAnswer);
el.nextBtn.addEventListener("click", nextQuestion);
el.resetBtn.addEventListener("click", resetInterview);
