"use client";
import { useEffect, useState } from "react";

export type ScreenSize = "mobile" | "tablet" | "desktop";

export function useScreenSize(): ScreenSize {
  const [size, setSize] = useState<ScreenSize>("desktop");

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 768) setSize("mobile");
      else if (w < 1280) setSize("tablet");
      else setSize("desktop");
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return size;
}
