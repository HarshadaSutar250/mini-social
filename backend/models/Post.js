const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: { type: String, default: "" },
    image: { type: String, default: "" },
    likes: [String],
    savedBy: [String],
    shares: { type: Number, default: 0 },
    comments: [
      {
        username: String,
        text: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);