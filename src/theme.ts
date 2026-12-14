"use client";

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    primary: {
      light: "#6BA8F5",
      main: "#3385F0",
      dark: "#2B71CC",
      contrastText: "#fff"
    },
    secondary: {
      main: "#4D595E",
      light: "#6B777C",
      dark: "#1B2124",
      contrastText: "#fff"
    },
    success: { main: "#12A15C", light: "#E7F7EE" },
    error: { main: "#E5484D" },
    warning: { main: "#E2A03F" },
    info: { main: "#3385F0" },
    text: {
      primary: "#1B2124",
      secondary: "#4D595E"
    },
    divider: "#D7E1E8",
    background: {
      default: "#EBF2F5",
      paper: "#FFFFFF"
    },
    action: {
      selected: "rgba(51, 133, 240, 0.12)",
      hover: "rgba(27, 33, 36, 0.04)"
    }
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Segoe UI", Arial, sans-serif',
    h4: { fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontWeight: 700, letterSpacing: "-0.02em" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle2: { fontWeight: 600, color: "#4D595E" },
    button: { fontWeight: 700, textTransform: "none", fontSize: 14 }
  },
  shadows: [
    "none",
    "0 1px 2px rgba(27, 33, 36, 0.06)",
    "0 4px 16px rgba(27, 33, 36, 0.06)",
    "0 8px 24px rgba(27, 33, 36, 0.08)",
    "0 12px 32px rgba(27, 33, 36, 0.1)",
    ...Array(20).fill("0 8px 24px rgba(27, 33, 36, 0.08)")
  ] as unknown as ReturnType<typeof createTheme>["shadows"],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: "#EBF2F5" }
      }
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, paddingInline: 16 },
        containedPrimary: { boxShadow: "none" }
      }
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          border: "1px solid #D7E1E8"
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: "1px solid #D7E1E8",
          boxShadow: "0 1px 2px rgba(27, 33, 36, 0.04)"
        }
      }
    },
    MuiTextField: {
      defaultProps: { size: "small" }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#EBF2F5",
          borderRadius: 8,
          "& fieldset": { borderColor: "#D7E1E8" },
          "&.Mui-focused": { backgroundColor: "#EBF2F5" }
        },
        input: {
          backgroundColor: "transparent"
        }
      }
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#EBF2F5",
          "&:hover": { backgroundColor: "#EBF2F5" },
          "&.Mui-focused": { backgroundColor: "#EBF2F5" }
        }
      }
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          "& .MuiTableCell-head": {
            fontWeight: 700,
            color: "#4D595E",
            backgroundColor: "#fff",
            fontSize: 12,
            letterSpacing: "0.02em"
          }
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "#E3EBF0" }
      }
    },
    MuiStepper: {
      styleOverrides: {
        root: {
          padding: 0,
          overflowX: "auto"
        }
      }
    },
    MuiStepLabel: {
      styleOverrides: {
        label: {
          fontSize: 12,
          "&.Mui-active": { fontWeight: 700 }
        }
      }
    }
  }
});

export default theme;
