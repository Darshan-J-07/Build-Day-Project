const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const saveBtn = document.getElementById('save-btn');
const textArea = document.getElementById('text-area');
const notesList = document.getElementById('notes-list');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechStatus = document.getElementById('speech-status');
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        startBtn.disabled = true;
        stopBtn.disabled = false;
        speechStatus.textContent = 'Listening.';
    };
    recognition.onend = () => {
        startBtn.disabled = false;
        stopBtn.disabled = true;
        if (speechStatus.textContent === 'Listening.') speechStatus.textContent = 'Microphone stopped.';
    };
    recognition.onerror = () => {
        speechStatus.textContent = 'Microphone recognition failed. Check microphone permissions or type your note.';
    };
    recognition.onresult = (event) => {
        for (let index = event.resultIndex; index < event.results.length; index++) {
            if (event.results[index].isFinal) textArea.value += event.results[index][0].transcript + ' ';
        }
    };
    startBtn.addEventListener('click', () => {
        try {
            recognition.start();
            startBtn.disabled = true;
        } catch {
            speechStatus.textContent = 'Could not start microphone recognition.';
        }
    });
    stopBtn.addEventListener('click', () => recognition.stop());
} else {
    startBtn.disabled = true;
    speechStatus.textContent = 'Speech recognition is unavailable in this browser. You can still type and save notes.';
}

function loadNotes() {
    const savedNotes = localStorage.getItem('myNotes');
    notesList.innerHTML = '';

    if (savedNotes) {
        const notesArray = JSON.parse(savedNotes);

        for (let i = 0; i < notesArray.length; i++) {
            createNoteElement(notesArray[i]);
        }
    }
}

function createNoteElement(text) {
    const li = document.createElement('li');
    li.textContent = text;

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.classList.add('delete-btn');

    li.appendChild(delBtn);
    notesList.appendChild(li);
}

saveBtn.addEventListener('click', function() {
    const noteText = textArea.value;

    if (noteText) {
        createNoteElement(noteText);

        let existingNotes = localStorage.getItem('myNotes');
        let notesArray = [];

        if (existingNotes) {
            notesArray = JSON.parse(existingNotes);
        }

        notesArray.push(noteText);
        localStorage.setItem('myNotes', JSON.stringify(notesArray));

        textArea.value = '';
    }
});

notesList.addEventListener('click', function(event) {
    if (event.target.classList.contains('delete-btn')) {
        const li = event.target.parentElement;
        const textToDelete = li.firstChild.textContent;

        li.remove();

        const existingNotes = localStorage.getItem('myNotes');
        if (existingNotes) {
            let notesArray = JSON.parse(existingNotes);

            const index = notesArray.indexOf(textToDelete);
            if (index > -1) {
                notesArray.splice(index, 1);
            }

            localStorage.setItem('myNotes', JSON.stringify(notesArray));
        }
    }
});

loadNotes();