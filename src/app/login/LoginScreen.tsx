"use client";

import { loginAction } from "@/app/actions";
import StemLogo from "@/components/StemLogo";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { use, useState } from "react";

const controlHeight = 48;

export default function LoginScreen({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = use(searchParams);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const fieldSx = {
    mt: 0,
    "& .MuiFormLabel-root": { transform: "translate(14px, 12px) scale(1)" },
    "& .MuiInputLabel-shrink": { transform: "translate(14px, -9px) scale(0.75)" },
    "& .MuiInputBase-root": { height: controlHeight, pt: 0 },
    "& .MuiInputBase-input": { py: 0, pt: 0, height: controlHeight, boxSizing: "border-box" }
  } as const;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      const fd = new FormData(e.currentTarget);
      if (from) fd.set("from", from);
      const result = await loginAction(fd);
      if (result && !result.ok) setError(result.error);
    } catch (err) {
      if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) throw err;
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        bgcolor: "#fff"
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          p: 5,
          bgcolor: "#111417",
          color: "rgba(255,255,255,0.92)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <StemLogo size={48} />
          <Typography fontWeight={800} fontSize={20}>
            STEM Academy
          </Typography>
        </Stack>
        <Box sx={{ maxWidth: 400, zIndex: 1 }}>
          <Typography variant="h3" fontWeight={800} lineHeight={1.15} sx={{ mb: 2 }}>
            Result Management System
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.55)", lineHeight: 1.6 }}>
            Secure access for staff to enter term results, print reports, and manage student records.
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.4)" }}>
          Authorized STEM Academy staff only.
        </Typography>
        <Box
          sx={{
            position: "absolute",
            right: -80,
            bottom: -80,
            width: 320,
            height: 320,
            borderRadius: "50%",
            bgcolor: "rgba(51,133,240,0.15)"
          }}
        />
        <Box
          sx={{
            position: "absolute",
            left: -40,
            top: "40%",
            width: 200,
            height: 200,
            borderRadius: "50%",
            bgcolor: "rgba(51,133,240,0.08)"
          }}
        />
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 3, sm: 6 },
          bgcolor: "#F7FAFC"
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 420,
            p: { xs: 3, sm: 4 },
            borderRadius: "20px",
            border: "1px solid #E3EBF0"
          }}
        >
          <Stack spacing={3}>
            <Stack spacing={1} alignItems="center" sx={{ textAlign: "center" }}>
              <Box sx={{ mb: 0.5 }}>
                <StemLogo size={56} />
              </Box>
              <Typography variant="h5" fontWeight={800}>
                Log in
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enter the admin password to continue.
              </Typography>
            </Stack>

            {error && <Alert severity="error">{error}</Alert>}

            <Box component="form" onSubmit={onSubmit}>
              <Stack spacing={2}>
                <TextField
                  name="password"
                  label="Password"
                  type={show ? "text" : "password"}
                  size="medium"
                  autoComplete="current-password"
                  autoFocus
                  fullWidth
                  sx={fieldSx}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            type="button"
                            aria-label={show ? "Hide password" : "Show password"}
                            onClick={() => setShow((v) => !v)}
                            edge="end"
                          >
                            {show ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }
                  }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={pending}
                  fullWidth
                  sx={{ height: controlHeight, minHeight: controlHeight }}
                >
                  {pending ? "Signing in…" : "Log in"}
                </Button>
              </Stack>
            </Box>

            <Typography variant="caption" color="text.secondary" textAlign="center">
              For authorized STEM Academy staff only.
            </Typography>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}