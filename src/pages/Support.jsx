import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  Chip,
  Dialog,
  DialogContent,
  IconButton,
  Snackbar,
  Alert,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EmailIcon from "@mui/icons-material/Email";

const theme = createTheme({
  palette: {
    primary: { main: "#4f46e5" },
    secondary: { main: "#ec4899" },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Segoe UI", Arial, sans-serif',
    button: { textTransform: "none", fontWeight: 600 },
  },
});

const PAYMENT_NUMBER = "01735144475";
const EMAIL = "asifmiah112@gmail.com";
const METHODS = [
  { name: "bKash", color: "#e2136e" },
  { name: "Nagad", color: "#f6921e" },
  { name: "Rocket", color: "#8c3494" },
];

export default function Support() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(PAYMENT_NUMBER);
      setCopied(true);
    } catch {
      alert("Copy failed. Please copy the number manually.");
    }
  };

  const mailLink = `mailto:${EMAIL}?subject=${encodeURIComponent(
    "Knit Calculator Support"
  )}`;

  return (
    <ThemeProvider theme={theme}>
      <Typography component="h1" sx={{ fontWeight: 800, fontSize: "2rem" }}>
        Support Us
      </Typography>
      <Typography sx={{ color: "#6b7280", mb: 3 }}>
        Click the card below to see how you can help.
      </Typography>

      {/* Clickable card */}
      <Paper
        elevation={0}
        onClick={() => setOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setOpen(true);
        }}
        sx={{
          cursor: "pointer",
          textAlign: "center",
          p: { xs: 4, sm: 6 },
          borderRadius: 4,
          color: "#fff",
          background: "linear-gradient(135deg, #ec4899 0%, #4f46e5 100%)",
          boxShadow: "0 8px 30px rgba(236, 72, 153, 0.25)",
          transition: "transform 0.2s, box-shadow 0.2s",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: "0 14px 40px rgba(236, 72, 153, 0.35)",
          },
        }}
      >
        <FavoriteIcon
          sx={{
            fontSize: { xs: 64, sm: 80 },
            animation: "pulse 1.4s ease-in-out infinite",
            "@keyframes pulse": {
              "0%, 100%": { transform: "scale(1)" },
              "50%": { transform: "scale(1.2)" },
            },
          }}
        />
        <Typography sx={{ fontWeight: 800, fontSize: { xs: "1.5rem", sm: "2rem" }, mt: 1 }}>
          Support Me
        </Typography>
        <Typography sx={{ opacity: 0.9, mt: 0.5 }}>
          Tap to open
        </Typography>
      </Paper>

      {/* Popup */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="xs"
        slotProps={{ paper: { sx: { borderRadius: 4 } } }}
      >
        <IconButton
          onClick={() => setOpen(false)}
          aria-label="close"
          sx={{ position: "absolute", right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>

        <DialogContent sx={{ textAlign: "center", p: { xs: 3, sm: 4 } }}>
          <FavoriteIcon color="secondary" sx={{ fontSize: 48 }} />
          <Typography sx={{ fontWeight: 800, fontSize: "1.6rem", mt: 0.5 }}>
            Support Me
          </Typography>
          <Typography sx={{ color: "#6b7280", mt: 1, mb: 3 }}>
            If you find this tool helpful, please consider supporting my work.
            Your contribution helps me continue building even better products.
          </Typography>

          {/* Payment number */}
          <Box
            sx={{
              p: 2,
              borderRadius: 3,
              background: "#f5f3ff",
              border: "1px dashed #a5b4fc",
              textAlign: "left",
            }}
          >
            <Typography sx={{ fontSize: "0.85rem", color: "#6b7280" }}>
              💳 Payment Number
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={1}
              sx={{ mt: 0.5 }}
            >
              <Typography
                sx={{ fontWeight: 800, fontSize: "1.4rem", letterSpacing: 1 }}
              >
                {PAYMENT_NUMBER}
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<ContentCopyIcon />}
                onClick={copyNumber}
              >
                Copy
              </Button>
            </Stack>
          </Box>

          {/* Methods */}
          <Typography sx={{ mt: 3, mb: 1, fontWeight: 700, textAlign: "left" }}>
            ✅ Accepted Methods
          </Typography>
          <Stack direction="row" spacing={1} justifyContent="flex-start" flexWrap="wrap" useFlexGap>
            {METHODS.map((m) => (
              <Chip
                key={m.name}
                label={m.name}
                sx={{ background: m.color, color: "#fff", fontWeight: 700 }}
              />
            ))}
          </Stack>

          <Typography sx={{ mt: 3, fontWeight: 700, fontSize: "1.1rem" }}>
            Thank you! ❤️
          </Typography>

          <Button
            href={mailLink}
            variant="outlined"
            startIcon={<EmailIcon />}
            sx={{ mt: 2 }}
            fullWidth
          >
            Contact via Email
          </Button>
        </DialogContent>
      </Dialog>

      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled" onClose={() => setCopied(false)}>
          Number copied!
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}