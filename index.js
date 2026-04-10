    const regionLinks = document.querySelectorAll('.region-link');
const flagImage = document.getElementById('flag');
const flagPlaceholder = document.getElementById('flag-placeholder');
const answersContainer = document.getElementById('answers');
const answersForm = document.getElementById('answers-form');
const submitButton = document.getElementById('submit-answer');
const feedback = document.getElementById('feedback');
const questionText = document.getElementById('question-text');
const scoreElement = document.getElementById('score');

const regions = {
    all: null,
    europe: 'Europe',
    americas: 'Americas',
    oceania: 'Oceania',
    asia: 'Asia',
    africa: 'Africa'
};

let countries = [];
let currentCountry = null;
let canAnswer = false;
let score = 0;

function getCountryName(country) {
    return country.translations?.fra?.common || country.name?.common || 'Pays inconnu';
}

function shuffle(items) {
    return [...items].sort(() => Math.random() - 0.5);
}

function showQuestion() {
    questionText.textContent = 'Selectionner un pays !';
}

function showFlag(country) {
    flagImage.src = country.flags?.png || country.flags?.svg || '';
    flagImage.alt = `Drapeau de ${getCountryName(country)}`;
    flagImage.style.display = 'block';
    flagPlaceholder.style.display = 'none';
}

function renderAnswers(list) {
    answersContainer.innerHTML = '';

    shuffle(list).forEach((country) => {
        const option = document.createElement('label');
        option.className = 'answer-option';

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'answer';
        radio.value = country.cca3;

        const text = document.createElement('span');
        text.textContent = getCountryName(country);

        option.appendChild(radio);
        option.appendChild(text);
        answersContainer.appendChild(option);
    });
}

function loadRound() {
    if (countries.length < 3) {
        feedback.textContent = 'Pas assez de pays pour lancer le quiz.';
        return;
    }

    const roundCountries = shuffle(countries).slice(0, 3);
    currentCountry = roundCountries[Math.floor(Math.random() * roundCountries.length)];

    showQuestion();
    showFlag(currentCountry);
    renderAnswers(roundCountries);
    feedback.textContent = '';
    canAnswer = true;
    submitButton.disabled = false;
}

async function loadCountries(regionKey) {
    try {
        const region = regions[regionKey];
        const endpoint = region
            ? `https://restcountries.com/v3.1/region/${region}?fields=name,flags,translations,cca3`
            : 'https://restcountries.com/v3.1/all?fields=name,flags,translations,cca3';

        const response = await fetch(endpoint);
        const data = await response.json();
        countries = Array.isArray(data) ? data.filter((country) => country.flags?.svg) : [];

        loadRound();
    } catch (error) {
        feedback.textContent = 'Impossible de charger les pays.';
    }
}

regionLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        regionLinks.forEach((item) => item.classList.remove('is-active'));
        link.classList.add('is-active');
        loadCountries(link.dataset.region);
    });
});

answersForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!canAnswer || !currentCountry) {
        return;
    }

    const selected = answersForm.querySelector('input[name="answer"]:checked');

    if (!selected) {
        feedback.textContent = 'Choisis une réponse.';
        return;
    }

    const isCorrect = selected.value === currentCountry.cca3;

    if (isCorrect) {
        score += 1;
    } else {
        score = 0;
    }

    scoreElement.textContent = score;

    feedback.textContent = isCorrect
        ? 'Bonne réponse.'
        : `Mauvaise réponse. La bonne réponse était ${getCountryName(currentCountry)}.`;

    canAnswer = false;
    submitButton.disabled = true;
    setTimeout(loadRound, 1300);
});

loadCountries('all');