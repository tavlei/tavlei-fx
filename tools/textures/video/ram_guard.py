"""Windows-side RAM guard for WSL generation jobs.

Polls host free physical RAM every --interval seconds. If it drops below --min-free-gb it runs `wsl --shutdown`
(which kills every WSL process and releases vmmemWSL) and logs a line. Start it before any WSL job, stop it after.
Standard library only; run it with the Windows python:

  python ram_guard.py --log C:/tavlei-gen/logs/ram_guard.log                 # guard, 15 GB threshold
  python ram_guard.py --min-free-gb 9999 --exit-after-fire --log test.log   # test: fake threshold, must fire

Stop with Ctrl+C, or kill the PID written to --pidfile.
"""

from __future__ import annotations

import argparse
import ctypes
import os
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path


class _MemStatus(ctypes.Structure):
    _fields_ = [
        ("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
        ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
        ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
        ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
        ("sullAvailExtendedVirtual", ctypes.c_ulonglong),
    ]


def free_ram_gb() -> float:
    s = _MemStatus()
    s.dwLength = ctypes.sizeof(_MemStatus)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(s))
    return s.ullAvailPhys / 2**30


def should_fire(free_gb: float, min_free_gb: float) -> bool:
    return free_gb < min_free_gb


def log(path: Path | None, msg: str) -> None:
    line = f"{datetime.now().isoformat(timespec='seconds')} {msg}"
    print(line, flush=True)
    if path:
        with path.open("a", encoding="utf-8") as f:
            f.write(line + "\n")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--min-free-gb", type=float, default=15.0)
    ap.add_argument("--interval", type=float, default=2.0)
    ap.add_argument("--log", type=Path, default=None)
    ap.add_argument("--pidfile", type=Path, default=None)
    ap.add_argument("--cooldown", type=float, default=30.0, help="seconds between two shutdowns")
    ap.add_argument("--exit-after-fire", action="store_true", help="test mode: stop after the first shutdown")
    a = ap.parse_args()
    if a.pidfile:
        a.pidfile.write_text(str(os.getpid()))
    log(a.log, f"guard start: min_free={a.min_free_gb} GB, every {a.interval} s, free now {free_ram_gb():.1f} GB")
    last_fire = 0.0
    try:
        while True:
            f = free_ram_gb()
            if should_fire(f, a.min_free_gb) and time.time() - last_fire >= a.cooldown:
                r = subprocess.run(["wsl", "--shutdown"], capture_output=True, creationflags=0x08000000)
                last_fire = time.time()
                log(a.log, f"FIRE: free {f:.1f} GB < {a.min_free_gb} GB, ran wsl --shutdown (rc={r.returncode})")
                if a.exit_after_fire:
                    return 0
            time.sleep(a.interval)
    except KeyboardInterrupt:
        log(a.log, "guard stopped")
        return 0


if __name__ == "__main__":
    sys.exit(main())
