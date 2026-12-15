"use client";

import PeriodSelect from "@/components/PeriodSelect";
import type { Session } from "@/lib/types";
import type { ViewPeriod } from "@/lib/viewPeriod";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";

export default function PeriodModal({
  open,
  onClose,
  sessions,
  period
}: {
  open: boolean;
  onClose: () => void;
  sessions: Session[];
  period: ViewPeriod;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 800 }}>Change session & term</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Choose the school year, then the term. Use All to see everything.
        </Typography>
        <PeriodSelect sessions={sessions} period={period} variant="dash" />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="contained" onClick={onClose}>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}
