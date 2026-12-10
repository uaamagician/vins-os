import type React from "react";
import { create } from "zustand";

// One right-click menu and one "內容" (properties) dialog for the whole desktop.

export type MenuItem =
  | { sep: true }
  | { label: string; onClick: () => void; bold?: boolean; danger?: boolean; disabled?: boolean; hint?: string };

export interface PropsDialog {
  title: string;
  icon: React.ReactNode;
  heading: string;
  rows: [string, string][];
  note?: string;
}

interface MenuState {
  menu: { x: number; y: number; items: MenuItem[] } | null;
  dialog: PropsDialog | null;
  openMenu: (e: { clientX: number; clientY: number; preventDefault: () => void; stopPropagation: () => void }, items: MenuItem[]) => void;
  closeMenu: () => void;
  showProps: (d: PropsDialog) => void;
  closeProps: () => void;
}

export const useContextMenu = create<MenuState>((set) => ({
  menu: null,
  dialog: null,
  openMenu: (e, items) => {
    e.preventDefault();
    e.stopPropagation();
    set({ menu: { x: e.clientX, y: e.clientY, items } });
  },
  closeMenu: () => set({ menu: null }),
  showProps: (dialog) => set({ dialog, menu: null }),
  closeProps: () => set({ dialog: null }),
}));
