const router = require("express").Router();
const multer = require("multer");
const auth = require("../auth");
const Post = require("../models/Post");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

// Feed with search and pagination
router.get("/", async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 10;
  const q = String(req.query.q || "").trim().replace(/^@/, "");
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // treat symbols as normal text
  const match = new RegExp(safe, "i");
  const filter = q ? { $or: [{ username: match }, { text: match }] } : {};

  const posts = await Post.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
  const total = await Post.countDocuments(filter);
  res.json({ posts, hasMore: page * limit < total });
});

router.post("/", auth, upload.single("image"), async (req, res) => {
  const text = String(req.body?.text || "").trim();
  const image = req.file
    ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
    : "";
  if (!text && !image) return res.status(400).json({ message: "Add text or an image" });
  res.json(await Post.create({ username: req.user.username, text, image }));
});

// Adds or removes your name in "likes" or "savedBy"
const toggle = (field) => async (req, res) => {
  const { username } = req.user;
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });

  const change = post[field].includes(username)
    ? { $pull: { [field]: username } }
    : { $addToSet: { [field]: username } };
  res.json(await Post.findByIdAndUpdate(post._id, change, { returnDocument: "after" }));
};

router.put("/:id/like", auth, toggle("likes"));
router.put("/:id/save", auth, toggle("savedBy"));

router.put("/:id/share", auth, async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { shares: 1 } }, { returnDocument: "after" });
  if (!post) return res.status(404).json({ message: "Post not found" });
  res.json(post);
});

router.post("/:id/comment", auth, async (req, res) => {
  const text = String(req.body?.text || "").trim();
  if (!text) return res.status(400).json({ message: "Write a comment" });
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { username: req.user.username, text } } },
    { returnDocument: "after" }
  );
  if (!post) return res.status(404).json({ message: "Post not found" });
  res.json(post);
});

router.delete("/:id", auth, async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, username: req.user.username });
  if (!post) return res.status(403).json({ message: "You can delete only your own post" });
  res.json({ message: "Post deleted" });
});

module.exports = router;