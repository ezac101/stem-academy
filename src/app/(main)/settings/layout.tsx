import { Box } from "@mui/material";
import SettingsNav from "./SettingsNav";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        width: "100%",
        minHeight: { xs: "calc(100vh - 64px)", md: "calc(100vh - 64px)" },
        m: 0,
        bgcolor: "#f7fafc"
      }}
    >
      <SettingsNav />
      <Box sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3, md: 4 }, bgcolor: "#fff", borderLeft: { md: "1px solid #E3EBF0" } }}>
        {children}
      </Box>
    </Box>
  );
}
