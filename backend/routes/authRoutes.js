const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Creates the login token
const sendToken = (res, user) => {
  const token = jwt.sign({ username: user.username }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.json({ token, username: user.username });
};

router.post("/signup", async (req, res) => {
  const username = String(req.body?.username || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!username || !email || password.length < 6) {
    return res.status(400).json({ message: "Fill all fields (password: 6+ characters)" });
  }
  if (await User.findOne({ $or: [{ email }, { username }] })) {
    return res.status(400).json({ message: "Email or username already used" });
  }
  const hashed = await bcrypt.hash(password, 10); // never save plain passwords
  const user = await User.create({ username, email, password: hashed });
  sendToken(res, user);
});

router.post("/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ message: "Wrong email or password" });
  }
  sendToken(res, user);
});

module.exports = router;