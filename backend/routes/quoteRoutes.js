
const express = require("express");
const Favorite = require("../models/Favorite");
const quotes = require("../data/quote_history_seed.json");

const router = express.Router();

// Get random quote from provided JSON data
router.get("/random", async (req, res) => {
    try {
        const topic = req.query.topic;

        let filteredQuotes = quotes;

        if (topic) {
            filteredQuotes = quotes.filter(
                item => item.topic.toLowerCase() === topic.toLowerCase()
            );
        }

        if (filteredQuotes.length === 0) {
            return res.status(404).json({
                message: "No quotes found for this topic"
            });
        }

        const randomIndex = Math.floor(
            Math.random() * filteredQuotes.length
        );

        const selectedQuote = filteredQuotes[randomIndex];

        res.json({
            id: selectedQuote.id,
            quote: selectedQuote.text,
            author: selectedQuote.author,
            topic: selectedQuote.topic
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch quote"
        });
    }
});

// Save favorite
router.post("/favorites", async (req, res) => {
    try {
        const { quoteId, quote, author } = req.body;

        const favorite = await Favorite.create({
            quoteId,
            quote,
            author
        });

        res.status(201).json({
            message: "Quote added to favorites",
            favorite
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to save favorite"
        });
    }
});

// Get favorite history
router.get("/favorites", async (req, res) => {
    try {
        const favorites = await Favorite.find().sort({
            createdAt: -1
        });

        res.json(favorites);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch favorites"
        });
    }
});

// Delete favorite
router.delete("/favorites/:id", async (req, res) => {
    try {
        await Favorite.findByIdAndDelete(req.params.id);

        res.json({
            message: "Favorite deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to delete favorite"
        });
    }
});

module.exports = router;
