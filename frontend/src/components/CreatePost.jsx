import { useState } from "react";
import { Card, TextField, Button, IconButton, Stack, Chip, Alert, Typography } from "@mui/material";
import PhotoCameraOutlined from "@mui/icons-material/PhotoCameraOutlined";
import Send from "@mui/icons-material/Send";
import { api } from "../api";

// Makes a big photo smaller before uploading
async function shrinkImage(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(img.width, img.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // white background for transparent images
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.8));
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export default function CreatePost({ onCreate }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("text", text);
      if (image) form.append("image", await shrinkImage(image));
      onCreate(await api("/posts", { method: "POST", body: form }));
      setText("");
      setImage(null);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <Card sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Create Post</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField fullWidth multiline minRows={2} variant="standard"
        slotProps={{ input: { sx: { fontSize: 18, pb: 1 } } }}
        placeholder="What's on your mind?" value={text}
        onChange={(e) => setText(e.target.value)} />
      {image && (
        <img src={URL.createObjectURL(image)} alt="Selected"
          style={{ width: "100%", maxHeight: 240, objectFit: "cover", borderRadius: 12, marginTop: 8 }} />
      )}
      <Stack direction="row" spacing={1} sx={{ mt: 1, alignItems: "center" }}>
        <IconButton component="label" color="primary" aria-label="Add image">
          <PhotoCameraOutlined />
          <input hidden type="file" accept="image/*"
            onChange={(e) => { setImage(e.target.files[0] || null); e.target.value = ""; }} />
        </IconButton>
        {image && <Chip label={image.name} onDelete={() => setImage(null)} sx={{ maxWidth: 180 }} />}
        <Button variant="contained" endIcon={<Send />} sx={{ ml: "auto !important" }}
          disabled={busy || (!text.trim() && !image)} onClick={submit}>
          Post
        </Button>
      </Stack>
    </Card>
  );
}