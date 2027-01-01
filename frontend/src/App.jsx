import { useState } from "react";
import { AppBar, Toolbar, Typography, Container, Avatar, IconButton, TextField, Chip, Paper, BottomNavigation, BottomNavigationAction, Box } from "@mui/material";
import Logout from "@mui/icons-material/Logout";
import Add from "@mui/icons-material/Add";
import Search from "@mui/icons-material/Search";
import HomeRounded from "@mui/icons-material/HomeRounded";
import EmojiEventsOutlined from "@mui/icons-material/EmojiEventsOutlined";
import BookmarkBorder from "@mui/icons-material/BookmarkBorder";
import PersonOutline from "@mui/icons-material/PersonOutlined";
import Auth from "./components/Auth.jsx";
import Feed from "./components/Feed.jsx";

const gradient = "linear-gradient(90deg, #007bff, #6a3de8, #ff4f81)";

export default function App() {
  const [username, setUsername] = useState(localStorage.getItem("username"));
  const [filter, setFilter] = useState("All Post");
  const [search, setSearch] = useState(""); // what is being typed
  const [query, setQuery] = useState(""); // what was searched
  const [open, setOpen] = useState(false); // new post popup

  const login = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.username);
    setUsername(data.username);
  };

  const logout = () => {
    localStorage.clear();
    setUsername(null);
  };

  const runSearch = (e) => {
    e.preventDefault();
    setFilter("All Post");
    setQuery(search.trim());
  };

  const clearSearch = () => {
    setSearch("");
    setQuery("");
  };

  const navigate = (e, value) => {
    if (value === "create") return setOpen(true);
    setFilter(value);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!username) return <Auth onLogin={login} />;

  return (
    <>
      <AppBar position="sticky" sx={{ background: gradient }}>
        <Toolbar sx={{ width: "100%", maxWidth: 600, mx: "auto" }}>
          <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 800 }}>
            ✨ Social
          </Typography>
          <Avatar sx={{ bgcolor: "#ff9800", mr: 1 }}>{username[0].toUpperCase()}</Avatar>
          <IconButton color="inherit" onClick={logout} aria-label="Logout">
            <Logout />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ pt: 2, pb: 12, px: { xs: 1.5, sm: 3 } }}>
        <Box component="form" onSubmit={runSearch} sx={{ display: "flex", gap: 1, mb: 2 }}>
          <TextField fullWidth size="small" placeholder="Search users, posts..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{ bgcolor: "#fff", borderRadius: 2 }} />
          <IconButton type="submit" color="primary" aria-label="Search">
            <Search />
          </IconButton>
        </Box>
        {query && <Chip label={`Results for "${query}"`} onDelete={clearSearch} sx={{ mb: 2 }} />}

        <Feed key={query} query={query} username={username} filter={filter}
          setFilter={setFilter} open={open} onClose={() => setOpen(false)} />

        <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center", mt: 3 }}>
          Made with ❤️ using React, Express and MongoDB
        </Typography>
      </Container>

      <Paper elevation={8} sx={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 10 }}>
        <BottomNavigation showLabels value={filter} onChange={navigate} sx={{ maxWidth: 600, mx: "auto" }}>
          <BottomNavigationAction label="Home" value="All Post" icon={<HomeRounded />} />
          <BottomNavigationAction label="Top" value="Most Liked" icon={<EmojiEventsOutlined />} />
          <BottomNavigationAction aria-label="New post" value="create"
            icon={<Avatar sx={{ background: gradient }}><Add /></Avatar>} />
          <BottomNavigationAction label="Saved" value="Saved" icon={<BookmarkBorder />} />
          <BottomNavigationAction label="My Posts" value="My Posts" icon={<PersonOutline />} />
        </BottomNavigation>
      </Paper>
    </>
  );
}