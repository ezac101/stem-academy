import { Box, CircularProgress } from "@mui/material";

export default function PupilLoading() {
  return (
    <Box sx={{ display: "grid", placeItems: "center", minHeight: "calc(100vh - 64px)" }} aria-busy aria-label="Loading student record">
      <CircularProgress size={48} />
    </Box>
  );
}