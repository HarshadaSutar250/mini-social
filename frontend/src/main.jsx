import { createRoot } from "react-dom/client";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import App from "./App.jsx";

const theme = createTheme({
  palette: { primary: { main: "#6a3de8" }, secondary: { main: "#ff4f81" } },
  shape: { borderRadius: 14 },
  typography: { button: { textTransform: "none", fontWeight: 600 } },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: "linear-gradient(160deg, #eef2ff, #fdf0f7)",
          backgroundAttachment: "fixed",
          minHeight: "100vh",
        },
      },
    },
    MuiCard: { styleOverrides: { root: { boxShadow: "0 6px 20px rgba(80,60,180,0.12)" } } },
  },
});

createRoot(document.getElementById("root")).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <App />
  </ThemeProvider>
);