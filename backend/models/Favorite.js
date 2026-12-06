
const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
    quoteId: {
        type: Number
    },
    quote: {
        type: String,
        required: true
    },
    author: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Favorite", favoriteSchema);
