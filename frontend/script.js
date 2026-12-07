
const API_URL = "https://quote-generator-with-history-zppy.onrender.com/api/quotes";
let currentQuote = null;

const quoteElement = document.getElementById("quote");
const authorElement = document.getElementById("author");
const favoritesList = document.getElementById("favoritesList");

const newQuoteBtn = document.getElementById("newQuoteBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const copyBtn = document.getElementById("copyBtn");
const topicSelect = document.getElementById("topicSelect");

// Generate random quote
async function getRandomQuote() {
    try {
        quoteElement.textContent = "Loading quote...";
        authorElement.textContent = "";

        const topic = topicSelect.value;
        const url = topic
            ? `${API_URL}/random?topic=${encodeURIComponent(topic)}`
            : `${API_URL}/random`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch quote");
        }

        currentQuote = await response.json();

        quoteElement.textContent = `"${currentQuote.quote}"`;
        authorElement.textContent = `- ${currentQuote.author}`;

    } catch (error) {
        quoteElement.textContent = "Unable to load quote. Please try again.";
        authorElement.textContent = "";
        currentQuote = null;
        console.error(error);
    }
}

// Save favorite quote
async function addFavorite() {
    if (!currentQuote) {
        alert("Please generate a quote first!");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/favorites`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                quoteId: currentQuote.id,
                quote: currentQuote.quote,
                author: currentQuote.author
            })
        });

        if (!response.ok) {
            throw new Error("Failed to save favorite");
        }

        alert("Quote added to favorites!");
        loadFavorites();

    } catch (error) {
        alert("Unable to save favorite.");
        console.error(error);
    }
}

// Load favorite history
async function loadFavorites() {
    try {
        const response = await fetch(`${API_URL}/favorites`);

        if (!response.ok) {
            throw new Error("Failed to load favorites");
        }

        const favorites = await response.json();

        favoritesList.innerHTML = "";

        if (favorites.length === 0) {
            favoritesList.innerHTML = "<p>No favorite quotes yet.</p>";
            return;
        }

        favorites.forEach((favorite) => {
            const item = document.createElement("div");
            item.className = "favorite-item";

            const quote = document.createElement("p");
            quote.textContent = `"${favorite.quote}"`;

            const author = document.createElement("p");
            author.textContent = `- ${favorite.author}`;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Remove";
            deleteButton.addEventListener("click", () => {
                deleteFavorite(favorite._id);
            });

            item.appendChild(quote);
            item.appendChild(author);
            item.appendChild(deleteButton);

            favoritesList.appendChild(item);
        });

    } catch (error) {
        favoritesList.textContent = "Unable to load favorite history.";
        console.error(error);
    }
}

// Delete favorite
async function deleteFavorite(id) {
    try {
        const response = await fetch(`${API_URL}/favorites/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete favorite");
        }

        loadFavorites();

    } catch (error) {
        alert("Unable to remove favorite.");
        console.error(error);
    }
}

// Copy quote
async function copyQuote() {
    if (!currentQuote) {
        alert("Please generate a quote first!");
        return;
    }

    try {
        await navigator.clipboard.writeText(
            `"${currentQuote.quote}" - ${currentQuote.author}`
        );
        alert("Quote copied!");
    } catch (error) {
        alert("Unable to copy quote.");
    }
}

// Button events
newQuoteBtn.addEventListener("click", getRandomQuote);
favoriteBtn.addEventListener("click", addFavorite);
copyBtn.addEventListener("click", copyQuote);

// Topic selection
topicSelect.addEventListener("change", getRandomQuote);

// Initial loading
getRandomQuote();
loadFavorites();
