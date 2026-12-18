"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type SectionId = "home" | "menu" | "about" | "contact";

export const SECTION_ORDER: SectionId[] = ["home", "menu", "about", "contact"];

interface SectionNavContextValue {
  activeSection: SectionId;
  activeIndex: number;
  setActiveSection: (section: SectionId) => void;
  goNext: () => void;
  goPrev: () => void;
}

const SectionNavContext = createContext<SectionNavContextValue | null>(null);

function resolveInitialSection(): SectionId {
  if (typeof window === "undefined") return "home";
  const hash = window.location.hash.replace("#", "").toLowerCase();
  if (SECTION_ORDER.includes(hash as SectionId)) {
    return hash as SectionId;
  }
  return "home";
}

export function SectionNavProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeSection, setActiveSectionState] = useState<SectionId>(
    resolveInitialSection
  );

  const setActiveSection = useCallback((section: SectionId) => {
    setActiveSectionState(section);
    if (typeof window !== "undefined" && window.location.pathname === "/") {
      window.history.replaceState(null, "", `/#${section}`);
    }
  }, []);

  const activeIndex = SECTION_ORDER.indexOf(activeSection);

  const goNext = useCallback(() => {
    setActiveSectionState((prev) => {
      const idx = SECTION_ORDER.indexOf(prev);
      const next = SECTION_ORDER[Math.min(SECTION_ORDER.length - 1, idx + 1)];
      if (typeof window !== "undefined" && window.location.pathname === "/") {
        window.history.replaceState(null, "", `/#${next}`);
      }
      return next;
    });
  }, []);

  const goPrev = useCallback(() => {
    setActiveSectionState((prev) => {
      const idx = SECTION_ORDER.indexOf(prev);
      const next = SECTION_ORDER[Math.max(0, idx - 1)];
      if (typeof window !== "undefined" && window.location.pathname === "/") {
        window.history.replaceState(null, "", `/#${next}`);
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      activeSection,
      activeIndex,
      setActiveSection,
      goNext,
      goPrev,
    }),
    [activeSection, activeIndex, setActiveSection, goNext, goPrev]
  );

  return (
    <SectionNavContext.Provider value={value}>
      {children}
    </SectionNavContext.Provider>
  );
}

export function useSectionNav() {
  return useContext(SectionNavContext);
}
