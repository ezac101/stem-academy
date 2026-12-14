import { Box, CircularProgress } from "@mui/material";

export default function SettingsLoading() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: { xs: 280, md: "min(60vh, 520px)" },
        width: "100%"
      }}
      aria-busy
      aria-label="Loading settings"
    >
      <CircularProgress size={40} />
    </Box>
  );
}