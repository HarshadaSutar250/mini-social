import { useState } from "react";
import { Container, Card, Typography, TextField, Button, Stack, Alert } from "@mui/material";
import { api } from "../api";

export default function Auth({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const path = isSignup ? "/auth/signup" : "/auth/login";
      onLogin(await api(path, { method: "POST", body: form }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Card sx={{ p: 3 }}>
        <Stack component="form" spacing={2} onSubmit={submit}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            {isSignup ? "Create account" : "Login"}
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {isSignup && (
            <TextField label="Username" name="username" value={form.username} onChange={change} required />
          )}
          <TextField label="Email" name="email" type="email" value={form.email} onChange={change} required />
          <TextField label="Password" name="password" type="password" value={form.password} onChange={change} required />
          <Button type="submit" variant="contained" size="large">
            {isSignup ? "Sign up" : "Login"}
          </Button>
          <Button onClick={() => { setIsSignup(!isSignup); setError(""); }}>
            {isSignup ? "Have an account? Login" : "New here? Sign up"}
          </Button>
        </Stack>
      </Card>
    </Container>
  );
}