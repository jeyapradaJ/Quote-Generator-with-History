
const express = require("express");
const axios = require("axios");
const Favorite = require("../models/Favorite");
const quotes = require("../data/quote_history_seed.json");

const router = express.Router();

// Get random quote from public API
router.get("/random", async (req, res) => {
    try {
        const topic = req.query.topic;

        // Topic filtering uses the supplied fallback dataset
        if (topic) {
            const filteredQuotes = quotes.filter(
                item => item.topic.toLowerCase() === topic.toLowerCase()
            );

            if (filteredQuotes.length === 0) {
                return res.status(404).json({
                    message: "No quotes found for this topic"
                });
            }

            const selected =
                filteredQuotes[Math.floor(Math.random() * filteredQuotes.length)];

            return res.json({
                id: selected.id,
                quote: selected.text,
                author: selected.author,
                topic: selected.topic,
                source: "fallback"
            });
        }

        // Try public API first
        const response = await axios.get(
            "https://dummyjson.com/quotes/random",
            { timeout: 5000 }
        );

        return res.json({
            id: response.data.id,
            quote: response.data.quote,
            author: response.data.author,
            source: "public-api"
        });

    } catch (error) {
        // Use supplied JSON data if public API fails
        const selected =
            quotes[Math.floor(Math.random() * quotes.length)];

        return res.json({
            id: selected.id,
            quote: selected.text,
            author: selected.author,
            topic: selected.topic,
            source: "fallback"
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
