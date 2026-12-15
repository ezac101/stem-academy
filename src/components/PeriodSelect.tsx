"use client";

import { setViewPeriodAction } from "@/app/actions";
import { ALL_FILTER, serializeViewPeriod, TERM_NAMES, type ViewPeriod } from "@/lib/viewPeriod";
import type { Session } from "@/lib/types";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import { Box, MenuItem, Select, Typography } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

export default function PeriodSelect({
  sessions,
  period,
  variant
}: {
  sessions: Session[];
  period: ViewPeriod;
  variant: "bar" | "nav" | "dash";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const nav = variant === "nav";
  const bar = variant === "bar";
  const dash = variant === "dash";
  const sessionValue = period.sessionId ?? ALL_FILTER;
  const termValue = period.termName ?? ALL_FILTER;

  function apply(next: ViewPeriod) {
    startTransition(async () => {
      await setViewPeriodAction(serializeViewPeriod(next));
      if (pathname === "/reports" || pathname === "/pupils") {
        router.replace(pathname);
      } else {
        router.refresh();
      }
    });
  }

  const fields = [
    {
      name: "Session",
      value: sessionValue,
      onChange: (value: string) =>
        apply({ sessionId: value === ALL_FILTER ? undefined : value, termName: period.termName }),
      options: [
        { value: ALL_FILTER, label: "All" },
        ...sessions.map((item) => ({ value: item.id, label: item.label }))
      ]
    },
    {
      name: "Term",
      value: termValue,
      onChange: (value: string) =>
        apply({ sessionId: period.sessionId, termName: value === ALL_FILTER ? undefined : value }),
      options: [
        { value: ALL_FILTER, label: "All" },
        ...TERM_NAMES.map((name) => ({ value: name, label: name }))
      ]
    }
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: nav ? "column" : "row",
        gap: dash ? 1.75 : nav ? 1 : 1.25,
        width: nav ? "100%" : "auto",
        minWidth: 0
      }}
    >
      {fields.map((field) => {
        const current = field.options.find((option) => option.value === field.value)?.label ?? "All";
        return (
        <Box key={field.name} sx={{ minWidth: 0, flex: nav ? undefined : 1 }}>
          {!bar && (
            <Typography
              component="label"
              sx={{
                display: "block",
                mb: 0.4,
                fontSize: dash ? 12 : 11,
                fontWeight: 700,
                letterSpacing: "0.04em",
                color: nav ? "rgba(255,255,255,0.5)" : "text.secondary"
              }}
            >
              {field.name.toUpperCase()}
            </Typography>
          )}
          <Select
            size="small"
            fullWidth
            value={field.value}
            disabled={pending}
            displayEmpty
            onChange={(e) => field.onChange(String(e.target.value))}
            IconComponent={KeyboardArrowDownRoundedIcon}
            inputProps={{ "aria-label": field.name }}
            MenuProps={{
              PaperProps: {
                sx: nav
                  ? {
                      bgcolor: "#1C2228",
                      color: "#fff",
                      border: "1px solid rgba(255,255,255,0.12)",
                      "& .MuiMenuItem-root": {
                        color: "#fff",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.08)" },
                        "&.Mui-selected": { bgcolor: "rgba(51,133,240,0.28)" },
                        "&.Mui-selected:hover": { bgcolor: "rgba(51,133,240,0.38)" }
                      }
                    }
                  : {
                      border: "1px solid #E3EBF0"
                    }
              }
            }}
            renderValue={() =>
              bar ? (
                <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75, minWidth: 0 }}>
                  <Box component="span" sx={{ color: "text.secondary", fontWeight: 600, fontSize: 12 }}>
                    {field.name}
                  </Box>
                  <Box component="span" sx={{ fontWeight: 700 }}>
                    {current}
                  </Box>
                </Box>
              ) : (
                current
              )
            }
            sx={
              nav
                ? {
                    color: "#fff",
                    bgcolor: "rgba(255,255,255,0.14)",
                    borderRadius: "8px",
                    fontWeight: 700,
                    fontSize: 14,
                    height: 40,
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.16)" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.32)" },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.5)" },
                    "& .MuiSelect-icon": { color: "rgba(255,255,255,0.7)" },
                    "& .MuiSelect-select": { py: 0, bgcolor: "transparent" },
                    "& .MuiSelect-select:focus": { bgcolor: "transparent" },
                    "&.Mui-focused": { bgcolor: "rgba(255,255,255,0.18)" }
                  }
                : {
                    bgcolor: "#F4F7F9",
                    borderRadius: "8px",
                    fontWeight: 700,
                    fontSize: dash ? 16 : 13,
                    height: dash ? 52 : 36,
                    minWidth: 112,
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E3EBF0" },
                    "& .MuiSelect-select": { py: 0, display: "flex", alignItems: "center" }
                  }
            }
          >
            {field.options.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </Box>
        );
      })}
    </Box>
  );
}
