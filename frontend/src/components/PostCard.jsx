import { useState } from "react";
import { Card, CardContent, CardHeader, Avatar, Typography, Button, IconButton, Stack, TextField, Box, Divider, Menu, MenuItem, Chip, Snackbar } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutline from "@mui/icons-material/ChatBubbleOutlined";
import ShareOutlined from "@mui/icons-material/ShareOutlined";
import MoreVert from "@mui/icons-material/MoreVert";
import Bookmark from "@mui/icons-material/Bookmark";
import BookmarkBorder from "@mui/icons-material/BookmarkBorder";
import { api } from "../api";

const colors = ["#6a3de8", "#ff4f81", "#007bff", "#00a884", "#ff8a00"];
const emojis = ["😍", "🔥", "👏", "😂"];

const pop = keyframes`
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.3); opacity: 1; }
  100% { transform: scale(1); opacity: 0; }
`;

function timeAgo(date) {
  const minutes = Math.floor((Date.now() - new Date(date)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} hr ago`;
  return new Date(date).toLocaleDateString();
}

export default function PostCard({ post, username, onUpdate, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(null);
  const [message, setMessage] = useState("");
  const [heart, setHeart] = useState(false);
  const liked = post.likes.includes(username);
  const saved = post.savedBy?.includes(username);
  const color = colors[post.username.charCodeAt(0) % colors.length];

  const toggleLike = async () => {
    const likes = liked ? post.likes.filter((u) => u !== username) : [...post.likes, username];
    onUpdate({ ...post, likes });
    try {
      onUpdate(await api(`/posts/${post._id}/like`, { method: "PUT" }));
    } catch (err) {
      onUpdate(post);
      setMessage(err.message);
    }
  };

  const toggleSave = async () => {
    try {
      onUpdate(await api(`/posts/${post._id}/save`, { method: "PUT" }));
      setMessage(saved ? "Removed from saved" : "Post saved");
    } catch (err) {
      setMessage(err.message);
    }
  };

  // Double-click on photo: only likes, never unlikes
  const doubleClickLike = () => {
    setHeart(true);
    if (!liked) toggleLike();
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      onUpdate(await api(`/posts/${post._id}/comment`, { method: "POST", body: { text } }));
      setText("");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const copyText = async () => {
    setMenu(null);
    try {
      await navigator.clipboard.writeText(post.text);
      setMessage("Text copied");
    } catch {
      setMessage("Could not copy");
    }
  };

  const share = async () => {
    setMenu(null);
    const caption = `${post.username}: ${post.text || "shared a photo"}`;
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ text: caption, url });
      } else {
        await navigator.clipboard.writeText(`${caption} ${url}`);
        setMessage("Copied! Paste it to share");
      }
      onUpdate(await api(`/posts/${post._id}/share`, { method: "PUT" }));
    } catch (err) {
      if (err.name !== "AbortError") setMessage("Could not share");
    }
  };

  const deletePost = async () => {
    setMenu(null);
    if (!window.confirm("Delete this post?")) return;
    try {
      await api(`/posts/${post._id}`, { method: "DELETE" });
      onDelete(post._id);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <Card sx={{ borderTop: `4px solid ${color}`, transition: "0.2s", "&:hover": { transform: "translateY(-3px)" } }}>
      <CardHeader
        avatar={<Avatar sx={{ width: 50, height: 50, bgcolor: color }}>{post.username[0].toUpperCase()}</Avatar>}
        title={
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography sx={{ fontWeight: 700 }}>{post.username}</Typography>
            {post.likes.length >= 3 && <Chip size="small" label="🔥 Popular" />}
          </Stack>
        }
        subheader={`@${post.username.toLowerCase().replace(/\s+/g, "")} · ${timeAgo(post.createdAt)}`}
        action={
          <IconButton onClick={(e) => setMenu(e.currentTarget)} aria-label="More options">
            <MoreVert />
          </IconButton>
        }
      />

      <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
        {post.text && <MenuItem onClick={copyText}>📋 Copy text</MenuItem>}
        <MenuItem onClick={share}>🔗 Share</MenuItem>
        {post.username === username && (
          <MenuItem onClick={deletePost} sx={{ color: "error.main" }}>🗑️ Delete post</MenuItem>
        )}
      </Menu>

      <CardContent sx={{ pt: 0 }}>
        {post.text && <Typography sx={{ whiteSpace: "pre-wrap", mb: 1.5 }}>{post.text}</Typography>}

        {post.image && (
          <Box sx={{ position: "relative", cursor: "pointer", userSelect: "none" }} onDoubleClick={doubleClickLike}>
            <Box component="img" src={post.image} alt="post"
              sx={{ display: "block", width: "100%", maxHeight: 450, objectFit: "contain", borderRadius: 2 }} />
            {heart && (
              <Box onAnimationEnd={() => setHeart(false)}
                sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, animation: `${pop} 0.8s ease` }}>
                ❤️
              </Box>
            )}
          </Box>
        )}

        <Divider sx={{ my: 1 }} />
        <Stack direction="row" sx={{ justifyContent: "space-around" }}>
          <Button color={liked ? "secondary" : "inherit"} onClick={toggleLike}
            startIcon={liked ? <Favorite /> : <FavoriteBorder />}>
            {post.likes.length}
          </Button>
          <Button color="inherit" startIcon={<ChatBubbleOutline />}
            onClick={() => setShowComments(!showComments)}>
            {post.comments.length}
          </Button>
          <Button color="inherit" startIcon={<ShareOutlined />} onClick={share} aria-label="Share post">
            {post.shares || 0}
          </Button>
          <IconButton color={saved ? "primary" : "default"} onClick={toggleSave} aria-label="Save post">
            {saved ? <Bookmark /> : <BookmarkBorder />}
          </IconButton>
        </Stack>

        {post.likes.length > 0 && (
          <Typography variant="caption" color="text.secondary">
            Liked by {post.likes.join(", ")}
          </Typography>
        )}

        {showComments && (
          <Box sx={{ mt: 1 }}>
            {post.comments.map((c) => (
              <Box key={c._id} sx={{ bgcolor: "#f3f0ff", borderRadius: 2, p: 1, mb: 1 }}>
                <Typography variant="body2"><b>{c.username}</b> {c.text}</Typography>
              </Box>
            ))}
            <Stack direction="row">
              {emojis.map((emoji) => (
                <IconButton key={emoji} onClick={() => setText(text + emoji)}>{emoji}</IconButton>
              ))}
            </Stack>
            <Stack component="form" direction="row" spacing={1} onSubmit={addComment}>
              <TextField size="small" fullWidth placeholder="Write a comment"
                value={text} onChange={(e) => setText(e.target.value)} />
              <Button type="submit" variant="contained">Send</Button>
            </Stack>
          </Box>
        )}
      </CardContent>

      <Snackbar open={Boolean(message)} message={message} autoHideDuration={2500}
        onClose={() => setMessage("")} sx={{ bottom: { xs: 80, sm: 80 } }} />
    </Card>
  );
}