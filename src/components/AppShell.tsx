"use client";

import DashboardIcon from "@mui/icons-material/DashboardOutlined";
import PeopleIcon from "@mui/icons-material/PeopleOutlined";
import AssignmentIcon from "@mui/icons-material/AssignmentOutlined";
import SettingsIcon from "@mui/icons-material/SettingsOutlined";
import AddIcon from "@mui/icons-material/Add";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import { logoutAction } from "@/app/actions";
import NavigationProgress, { NavigationLoadingRoot } from "@/components/NavigationProgress";
import PeriodModal from "@/components/PeriodModal";
import StemLogo from "@/components/StemLogo";
import type { Session } from "@/lib/types";
import { periodLabel, type ViewPeriod } from "@/lib/viewPeriod";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import {
  AppBar,
  Box,
  Button,
  ButtonBase,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const drawerWidth = 260;
const navBg = "#111417";
const navBorder = "rgba(255, 255, 255, 0.08)";
const navMuted = "rgba(255, 255, 255, 0.55)";
const navText = "rgba(255, 255, 255, 0.92)";

const links = [
  { href: "/", label: "Dashboard", icon: <DashboardIcon /> },
  { href: "/reports/new", label: "New result", icon: <AddIcon /> },
  { href: "/reports", label: "Reports", icon: <AssignmentIcon /> },
  { href: "/pupils", label: "Student Records", icon: <PeopleIcon /> },
  { href: "/settings", label: "Settings", icon: <SettingsIcon /> }
];

export default function AppShell({
  children,
  sessions,
  period
}: {
  children: React.ReactNode;
  sessions: Session[];
  period: ViewPeriod;
}) {
  const pathname = usePathname();
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up("md"));
  const [open, setOpen] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  const viewing = periodLabel(period, sessions);
  const isSettings = pathname.startsWith("/settings");
  const flushPage = (pathname.startsWith("/reports/") && pathname !== "/reports/new") || isSettings;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const nav = (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2, pt: 1.5, pb: 1 }}>
        <StemLogo size={28} />
        <Typography variant="subtitle2" fontWeight={800} sx={{ color: navText }}>
          STEM Academy
        </Typography>
      </Stack>
      <Box sx={{ px: 1.5, pt: 1.5, pb: 1.5 }}>
        <Typography sx={{ px: 0.25, pb: 1, fontSize: 12, lineHeight: 1.4, color: navMuted }}>
          Choose the school year and term to view.
        </Typography>
        <ButtonBase>
          onClick={() => {
            setOpen(false);
            setPeriodOpen(true);
          }}
          sx={{
            display: "flex",
            width: "100%",
            alignItems: "center",
            gap: 1,
            px: 1.25,
            py: 1.1,
            textAlign: "left",
            borderRadius: "10px",
            bgcolor: "rgba(255,255,255,0.18)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.14)",
            "&:hover": { bgcolor: "rgba(255,255,255,0.24)" }
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", opacity: 0.7 }}>
              SESSION & TERM
            </Typography>
            <Typography noWrap sx={{ fontWeight: 700, fontSize: 14, mt: 0.25 }}>
              {viewing}
            </Typography>
          </Box>
          <KeyboardArrowDownRoundedIcon sx={{ opacity: 0.8 }} />
        </ButtonBase>
      </Box>
      <List sx={{ px: 1.5 }}>
        {links.map((link) => {
          const selected =
            link.href === "/"
              ? pathname === "/"
              : link.href === "/reports"
                ? pathname === "/reports" || (pathname.startsWith("/reports/") && pathname !== "/reports/new")
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <ListItemButton
              key={link.href}
              component={Link}
              href={link.href}
              selected={selected}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                py: 1,
                color: navMuted,
                "&:hover": { bgcolor: "rgba(255, 255, 255, 0.06)" },
                "&.Mui-selected": {
                  bgcolor: "rgba(51, 133, 240, 0.2)",
                  color: navText,
                  "& .MuiListItemIcon-root": { color: "#6CB4FF" },
                  "&:hover": { bgcolor: "rgba(51, 133, 240, 0.26)" }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: selected ? "#6CB4FF" : navMuted }}>
                {link.icon}
              </ListItemIcon>
              <ListItemText primary={link.label} primaryTypographyProps={{ fontWeight: selected ? 700 : 600, fontSize: 14 }} />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ flexGrow: 1 }} />
      <Box component="form" action={logoutAction} sx={{ px: 1.5, pb: 2 }}>
        <ListItemButton
          component="button"
          type="submit"
          sx={{
            borderRadius: 2,
            py: 1,
            color: navMuted,
            "&:hover": { bgcolor: "rgba(255, 255, 255, 0.06)" }
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: navMuted }}>
            <LockOutlinedIcon />
          </ListItemIcon>
          <ListItemText primary="Lock out" primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }} />
        </ListItemButton>
      </Box>
    </Box>
  );

  const drawerPaperSx = {
    width: drawerWidth,
    boxSizing: "border-box",
    position: "fixed",
    left: 0,
    top: 0,
    margin: 0,
    height: "100%",
    maxHeight: "none",
    border: "none",
    borderRadius: 0,
    bgcolor: navBg,
    color: navText
  } as const;

  return (
    <NavigationLoadingRoot>
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        m: 0,
        bgcolor: isSettings ? "#f7fafc" : "background.default",
        "@media print": {
          display: "block",
          minHeight: 0,
          height: "297mm",
          overflow: "hidden",
          bgcolor: "#fff"
        }
      }}
    >
      {desktop ? (
        <Box component="nav" className="no-print" sx={{ ...drawerPaperSx, zIndex: 1300, overflowY: "auto", flexShrink: 0 }}>
          {nav}
        </Box>
      ) : (
        <Drawer
          variant="temporary"
          open={open}
          onClose={() => setOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ [`& .MuiDrawer-paper`]: drawerPaperSx }}
        >
          {nav}
        </Drawer>
      )}
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: "100%",
          minHeight: "100vh",
          ml: { md: `${drawerWidth}px` },
          bgcolor: isSettings ? "#f7fafc" : "background.default",
          "@media print": {
            minHeight: 0,
            height: "297mm",
            ml: 0,
            overflow: "hidden",
            bgcolor: "#fff"
          }
        }}
      >
        <AppBar
          position="sticky"
          elevation={0}
          className="no-print"
          sx={{
            top: 0,
            zIndex: 1200,
            bgcolor: "#fff",
            color: "text.primary",
            borderBottom: "1px solid",
            borderColor: "divider",
            overflow: "visible"
          }}
        >
          <Toolbar sx={{ minHeight: 64, gap: 1 }}>
            {!desktop && (
              <IconButton edge="start" onClick={() => setOpen(true)} aria-label="Open menu">
                <MenuIcon />
              </IconButton>
            )}
            <Typography
              variant="subtitle2"
              fontWeight={700}
              sx={{ lineHeight: 1.3, flex: 1, minWidth: 0, display: { xs: "none", sm: "block" } }}
            >
              STEM ACADEMY Result Management System
            </Typography>
            <Box sx={{ flex: { xs: 1, sm: "0 1 auto" }, display: "flex", justifyContent: "flex-end" }}>
              <ButtonBase
                onClick={() => setPeriodOpen(true)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  px: 1.25,
                  py: 0.75,
                  textAlign: "left",
                  borderRadius: "10px",
                  bgcolor: "#EEF3F7",
                  border: "1px solid #E3EBF0",
                  "&:hover": { bgcolor: "#E6EEF4" }
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", color: "text.secondary" }}>
                    SESSION & TERM
                  </Typography>
                  <Typography noWrap sx={{ fontWeight: 700, fontSize: 13, lineHeight: 1.25 }}>
                    {viewing}
                  </Typography>
                </Box>
                <KeyboardArrowDownRoundedIcon sx={{ color: "text.secondary" }} />
              </ButtonBase>
            </Box>
            <Box component="form" action={logoutAction} sx={{ flexShrink: 0 }}>
              <Button
                type="submit"
                size="small"
                color="inherit"
                startIcon={<LockOutlinedIcon fontSize="small" />}
                sx={{ fontWeight: 700, color: "text.secondary" }}
              >
                Lock out
              </Button>
            </Box>
          </Toolbar>
          <NavigationProgress />
        </AppBar>
        <Box
          component="main"
          sx={{
            p: flushPage ? 0 : { xs: 1.5, sm: 2, md: 3 },
            m: 0,
            width: "100%",
            display: "flex",
            justifyContent: flushPage ? "flex-start" : "center",
            bgcolor: isSettings ? "#f7fafc" : "transparent",
            "@media print": {
              p: 0,
              m: 0,
              display: "block",
              height: "297mm",
              overflow: "hidden",
              bgcolor: "#fff"
            }
          }}
        >
          <Box
            sx={{
              width: "100%",
              maxWidth: flushPage ? "none" : 1140,
              minWidth: 0,
              flex: flushPage ? 1 : undefined,
              "@media print": { maxWidth: "none", height: "297mm", overflow: "hidden" }
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
    <PeriodModal open={periodOpen} onClose={() => setPeriodOpen(false)} sessions={sessions} period={period} />
    </NavigationLoadingRoot>
  );
}
