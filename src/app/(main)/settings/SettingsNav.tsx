"use client";

import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ClassOutlinedIcon from "@mui/icons-material/ClassOutlined";
import GradeOutlinedIcon from "@mui/icons-material/GradeOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import { Box, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SETTINGS_SECTIONS } from "./settings-sections";

const icons = {
  "/settings/school": <BusinessOutlinedIcon fontSize="small" />,
  "/settings/academic": <CalendarMonthOutlinedIcon fontSize="small" />,
  "/settings/grade-key": <GradeOutlinedIcon fontSize="small" />,
  "/settings/subjects": <MenuBookOutlinedIcon fontSize="small" />,
  "/settings/classes": <ClassOutlinedIcon fontSize="small" />
};

export default function SettingsNav() {
  const pathname = usePathname();

  return (
    <Box
      component="nav"
      sx={{
        width: { xs: "100%", md: 240 },
        flexShrink: 0,
        alignSelf: "stretch",
        minHeight: { md: "calc(100vh - 64px)" },
        borderRight: "none",
        borderBottom: { xs: "1px solid #E3EBF0", md: "none" },
        bgcolor: "#f7fafc",
        py: { xs: 1.5, md: 3 },
        px: 1.5,
        m: 0
      }}
    >
      <Typography
        variant="subtitle2"
        fontWeight={800}
        sx={{ px: 1.25, mb: 1.5, display: { xs: "none", md: "block" }, color: "text.secondary" }}
      >
        Settings
      </Typography>
      <List
        disablePadding
        sx={{
          display: "flex",
          flexDirection: { xs: "row", md: "column" },
          gap: 0.5,
          overflowX: { xs: "auto", md: "visible" }
        }}
      >
        {SETTINGS_SECTIONS.map((item) => {
          const selected = pathname === item.href;
          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              selected={selected}
              sx={{
                borderRadius: 2,
                py: 1,
                minWidth: { xs: "max-content", md: 0 },
                bgcolor: "transparent",
                "&:hover": { bgcolor: "#EEF3F6" },
                "&.Mui-selected": {
                  bgcolor: "#E8F2FE",
                  color: "primary.dark",
                  "& .MuiListItemIcon-root": { color: "primary.main" },
                  "& .MuiListItemText-secondary": { color: "primary.main" },
                  "&:hover": { bgcolor: "#D7E9FC" }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: selected ? "primary.main" : "text.secondary" }}>
                {icons[item.href]}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                secondary={item.hint}
                primaryTypographyProps={{ fontWeight: selected ? 700 : 600, fontSize: 14, noWrap: true }}
                secondaryTypographyProps={{
                  sx: { display: { xs: "none", md: "block" }, fontSize: 12 }
                }}
              />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}
