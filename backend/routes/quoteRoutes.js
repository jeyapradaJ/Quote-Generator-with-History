
const express = require("express");
const axios = require("axios");
const Favorite = require("../models/Favorite");

const router = express.Router();

// Get random quote
router.get("/random", async (req, res) => {
    try {
        const response = await axios.get(
            "https://dummyjson.com/quotes/random"
        );
        res.json(response.data);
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
