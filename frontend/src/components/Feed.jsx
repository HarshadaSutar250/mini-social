import { useEffect, useState } from "react";
import { Stack, Button, Alert, Typography, Chip, Dialog } from "@mui/material";
import { api } from "../api";
import CreatePost from "./CreatePost.jsx";
import PostCard from "./PostCard.jsx";

const filters = ["All Post", "Most Liked", "Most Commented", "Most Shared", "Saved"];

export default function Feed({ query, username, filter, setFilter, open, onClose }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");

  const loadPage = (number) =>
    api(`/posts?page=${number}&q=${encodeURIComponent(query)}`)
      .then((data) => {
        setPosts((old) => [...old, ...data.posts.filter((p) => !old.some((o) => o._id === p._id))]);
        setHasMore(data.hasMore);
      })
      .catch((err) => setError(err.message));

  useEffect(() => {
    loadPage(page);
  }, [page]);

  const addPost = (post) => {
    setPosts((old) => [post, ...old]);
    setFilter("All Post");
    onClose();
  };
  const updatePost = (post) =>
    setPosts((old) => old.map((p) => (p._id === post._id ? post : p)));
  const removePost = (id) => {
    setPosts((old) => old.filter((p) => p._id !== id));
    loadPage(page);
  };

  let shown = [...posts];
  if (filter === "Saved") shown = shown.filter((p) => p.savedBy?.includes(username));
  if (filter === "My Posts") shown = shown.filter((p) => p.username === username);
  if (filter === "Most Liked") shown.sort((a, b) => b.likes.length - a.likes.length);
  if (filter === "Most Commented") shown.sort((a, b) => b.comments.length - a.comments.length);
  if (filter === "Most Shared") shown.sort((a, b) => (b.shares || 0) - (a.shares || 0));

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} sx={{ overflowX: "auto", py: 0.5 }}>
        {filters.map((name) => (
          <Chip key={name} label={name} onClick={() => setFilter(name)}
            color={filter === name ? "primary" : "default"}
            sx={{ fontWeight: 600, bgcolor: filter === name ? undefined : "#fff" }} />
        ))}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}
      {shown.length === 0 && !error && <Typography align="center">No posts here yet 🚀</Typography>}
      {shown.map((post) => (
        <PostCard key={post._id} post={post} username={username}
          onUpdate={updatePost} onDelete={removePost} />
      ))}
      {hasMore && <Button onClick={() => setPage(page + 1)}>Load more</Button>}

      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <CreatePost onCreate={addPost} />
      </Dialog>
    </Stack>
  );
}