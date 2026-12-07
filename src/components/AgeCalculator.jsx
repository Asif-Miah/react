import { useState, useMemo } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Chip,
  LinearProgress,
  Snackbar,
  Alert,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import CakeIcon from "@mui/icons-material/Cake";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EventIcon from "@mui/icons-material/Event";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import GroupsIcon from "@mui/icons-material/Groups";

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

/* ---------- helpers ---------- */

// local date -> "YYYY-MM-DD" (avoids the UTC shift of toISOString)
function toInputDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseInputDate(str) {
  return new Date(str + "T00:00:00");
}

const SIGNS = [
  [1, 20, "Aquarius ♒"],
  [2, 19, "Pisces ♓"],
  [3, 21, "Aries ♈"],
  [4, 20, "Taurus ♉"],
  [5, 21, "Gemini ♊"],
  [6, 21, "Cancer ♋"],
  [7, 23, "Leo ♌"],
  [8, 23, "Virgo ♍"],
  [9, 23, "Libra ♎"],
  [10, 23, "Scorpio ♏"],
  [11, 22, "Sagittarius ♐"],
  [12, 22, "Capricorn ♑"],
];

function getZodiac(birth) {
  const m = birth.getMonth() + 1;
  const d = birth.getDate();
  let sign = "Capricorn ♑";
  for (const [sm, sd, name] of SIGNS) {
    if (m > sm || (m === sm && d >= sd)) sign = name;
  }
  return sign;
}

function getGeneration(year) {
  if (year >= 2013) return "Gen Alpha";
  if (year >= 1997) return "Gen Z";
  if (year >= 1981) return "Millennial";
  if (year >= 1965) return "Gen X";
  if (year >= 1946) return "Baby Boomer";
  return "Silent Generation";
}

function calculateAge(birth, asOf) {
  let years = asOf.getFullYear() - birth.getFullYear();
  let months = asOf.getMonth() - birth.getMonth();
  let days = asOf.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    days += new Date(asOf.getFullYear(), asOf.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const DAY = 86400000;
  const totalDays = Math.round((asOf - birth) / DAY);

  let next = new Date(asOf.getFullYear(), birth.getMonth(), birth.getDate());
  if (next < asOf) next.setFullYear(next.getFullYear() + 1);
  const last = new Date(next.getFullYear() - 1, birth.getMonth(), birth.getDate());

  const daysToBirthday = Math.round((next - asOf) / DAY);
  const cycle = Math.round((next - last) / DAY);
  const progress = ((cycle - daysToBirthday) / cycle) * 100;

  return {
    years,
    months,
    days,
    totalMonths: years * 12 + months,
    totalWeeks: Math.floor(totalDays / 7),
    totalDays,
    totalHours: totalDays * 24,
    totalMinutes: totalDays * 1440,
    daysToBirthday,
    progress,
    turningAge: daysToBirthday === 0 ? years : years + 1,
    nextBirthdayText: next.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    birthWeekday: birth.toLocaleDateString("en-US", { weekday: "long" }),
    zodiac: getZodiac(birth),
    generation: getGeneration(birth.getFullYear()),
  };
}

/* ---------- small UI piece ---------- */

function StatTile({ value, label, big = false, gradient = false }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        textAlign: "center",
        borderRadius: 3,
        border: gradient ? "none" : "1px solid #e5e7eb",
        color: gradient ? "#fff" : "text.primary",
        background: gradient
          ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)"
          : "#fff",
      }}
    >
      <Typography
        sx={{
          fontWeight: 800,
          lineHeight: 1.1,
          fontSize: big
            ? { xs: "1.9rem", sm: "2.8rem" }
            : { xs: "1.1rem", sm: "1.4rem" },
          wordBreak: "break-word",
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          mt: 0.5,
          fontSize: { xs: "0.75rem", sm: "0.85rem" },
          opacity: gradient ? 0.85 : 0.6,
        }}
      >
        {label}
      </Typography>
    </Paper>
  );
}

/* ---------- main component ---------- */

export default function AgeCalculator() {
  const todayStr = toInputDate(new Date());
  const [dob, setDob] = useState("");
  const [asOfStr, setAsOfStr] = useState(todayStr);
  const [copied, setCopied] = useState(false);

  const { result, error } = useMemo(() => {
    if (!dob) return { result: null, error: "" };
    if (!asOfStr) return { result: null, error: "Please choose a valid 'age on' date." };

    const birth = parseInputDate(dob);
    const asOf = parseInputDate(asOfStr);

    if (Number.isNaN(birth.getTime()) || Number.isNaN(asOf.getTime())) {
      return { result: null, error: "Invalid date." };
    }
    if (birth > asOf) {
      return {
        result: null,
        error: "Date of birth must be before the 'age on' date.",
      };
    }
    return { result: calculateAge(birth, asOf), error: "" };
  }, [dob, asOfStr]);

  const reset = () => {
    setDob("");
    setAsOfStr(toInputDate(new Date()));
  };

  const copyResult = async () => {
    if (!result) return;
    const text =
      `Age: ${result.years} years, ${result.months} months, ${result.days} days\n` +
      `Total days lived: ${result.totalDays.toLocaleString()}\n` +
      `Next birthday: ${result.nextBirthdayText} (in ${result.daysToBirthday} days)\n` +
      `Zodiac: ${result.zodiac}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const fmt = (n) => n.toLocaleString();

  return (
    <ThemeProvider theme={theme}>
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          border: "1px solid #e5e7eb",
          boxShadow: "0 8px 30px rgba(79, 70, 229, 0.10)",
          mb: 3,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            color: "#fff",
            background: "linear-gradient(135deg, #4f46e5 0%, #ec4899 100%)",
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <CakeIcon sx={{ fontSize: { xs: 32, sm: 40 } }} />
            <Box>
              <Typography
                component="h2"
                sx={{ fontWeight: 800, fontSize: { xs: "1.4rem", sm: "1.8rem" } }}
              >
                Age Calculator
              </Typography>
              <Typography sx={{ opacity: 0.9, fontSize: { xs: "0.85rem", sm: "1rem" } }}>
                Find your exact age and fun facts about your birthday
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Box sx={{ p: { xs: 2, sm: 3.5 } }}>
          {/* Inputs */}
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            }}
          >
            <TextField
              label="Date of birth"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              fullWidth
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: todayStr },
              }}
            />
            <TextField
              label="Age on date"
              type="date"
              value={asOfStr}
              onChange={(e) => setAsOfStr(e.target.value)}
              helperText="Default is today. Change it to check any date."
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>

          <Stack direction="row" spacing={1.5} sx={{ mt: 2.5 }} flexWrap="wrap" useFlexGap>
            <Button
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={reset}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              startIcon={<ContentCopyIcon />}
              onClick={copyResult}
              disabled={!result}
            >
              Copy result
            </Button>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mt: 2.5 }}>
              {error}
            </Alert>
          )}

          {!dob && !error && (
            <Alert severity="info" sx={{ mt: 2.5 }}>
              Choose your date of birth to see your age.
            </Alert>
          )}

          {/* Results */}
          {result && (
            <Box sx={{ mt: 3.5 }}>
              <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Your age</Typography>
              <Box
                sx={{
                  display: "grid",
                  gap: { xs: 1, sm: 2 },
                  gridTemplateColumns: "repeat(3, 1fr)",
                }}
              >
                <StatTile big gradient value={result.years} label="Years" />
                <StatTile big gradient value={result.months} label="Months" />
                <StatTile big gradient value={result.days} label="Days" />
              </Box>

              <Typography sx={{ fontWeight: 700, mt: 3.5, mb: 1.5 }}>
                Your life in numbers
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gap: { xs: 1, sm: 2 },
                  gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)" },
                }}
              >
                <StatTile value={fmt(result.totalMonths)} label="Total months" />
                <StatTile value={fmt(result.totalWeeks)} label="Total weeks" />
                <StatTile value={fmt(result.totalDays)} label="Total days" />
                <StatTile value={fmt(result.totalHours)} label="Total hours" />
                <StatTile value={fmt(result.totalMinutes)} label="Total minutes" />
              </Box>

              {/* Next birthday */}
              <Paper
                elevation={0}
                sx={{
                  mt: 3.5,
                  p: { xs: 2, sm: 3 },
                  borderRadius: 3,
                  border: "1px solid #e5e7eb",
                  background: "#faf5ff",
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <EventIcon color="primary" />
                  <Typography sx={{ fontWeight: 700 }}>Next birthday</Typography>
                </Stack>

                {result.daysToBirthday === 0 ? (
                  <Typography
                    sx={{ fontSize: { xs: "1.2rem", sm: "1.5rem" }, fontWeight: 800 }}
                  >
                    🎉 Happy Birthday! You turn {result.turningAge} today!
                  </Typography>
                ) : (
                  <Typography sx={{ fontSize: { xs: "1.1rem", sm: "1.4rem" }, fontWeight: 800 }}>
                    {result.daysToBirthday}{" "}
                    {result.daysToBirthday === 1 ? "day" : "days"} to go
                  </Typography>
                )}

                <Typography sx={{ opacity: 0.7, mb: 1.5, fontSize: "0.95rem" }}>
                  You will turn {result.turningAge} on {result.nextBirthdayText}
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={result.progress}
                  sx={{
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: "#e9d5ff",
                  }}
                />
                <Typography sx={{ mt: 0.75, fontSize: "0.8rem", opacity: 0.6 }}>
                  {result.progress.toFixed(0)}% of the year to your next birthday
                </Typography>
              </Paper>

              {/* Fun facts */}
              <Typography sx={{ fontWeight: 700, mt: 3.5, mb: 1.5 }}>Fun facts</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  icon={<CakeIcon />}
                  label={`Born on a ${result.birthWeekday}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  icon={<AutoAwesomeIcon />}
                  label={result.zodiac}
                  color="secondary"
                  variant="outlined"
                />
                <Chip
                  icon={<GroupsIcon />}
                  label={result.generation}
                  color="primary"
                  variant="outlined"
                />
              </Stack>
            </Box>
          )}
        </Box>
      </Paper>

      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled" onClose={() => setCopied(false)}>
          Result copied!
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}