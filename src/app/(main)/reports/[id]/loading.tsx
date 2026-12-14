import { Box, CircularProgress } from "@mui/material";

export default function ReportLoading() {
  return (
    <Box sx={{ display: "grid", placeItems: "center", minHeight: "calc(100vh - 64px)" }} aria-busy aria-label="Loading report">
      <CircularProgress size={48} />
    </Box>
  );
}