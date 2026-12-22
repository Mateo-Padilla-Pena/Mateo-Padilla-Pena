"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  GripVertical,
  MoreVertical,
} from "lucide-react";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (item: T, index: number) => React.ReactNode;
}

interface AdminDataTableProps<T> {
  items: T[];
  columns: AdminTableColumn<T>[];
  keyExtractor: (item: T, index: number) => string;
  emptyMessage?: string;
  onEdit?: (item: T, index: number) => void;
  onDelete?: (item: T, index: number) => void;
  onMove?: (index: number, direction: "up" | "down") => void;
  onReorder?: (fromIndex: number, toIndex: number) => void;
}

export function AdminDataTable<T>({
  items,
  columns,
  keyExtractor,
  emptyMessage = "No hay registros todavía.",
  onEdit,
  onDelete,
  onMove,
  onReorder,
}: AdminDataTableProps<T>) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    index: number;
    top: number;
    left: number;
  } | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  const hasActions = Boolean(onEdit || onDelete || onMove);
  const isDraggable = Boolean(onReorder);

  useEffect(() => {
    if (!openMenu) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    const handleScroll = () => setOpenMenu(null);

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [openMenu]);

  const toggleMenu = (index: number, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (openMenu?.index === index) {
      setOpenMenu(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 176;
    const estimatedHeight = 160;
    const openUpwards = window.innerHeight - rect.bottom < estimatedHeight;

    setOpenMenu({
      index,
      top: openUpwards ? Math.max(8, rect.top - estimatedHeight) : rect.bottom + 6,
      left: Math.max(8, rect.right - menuWidth),
    });
  };

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950">
      <table className="w-full caption-bottom text-sm text-left border-collapse">
        <thead className="[&_tr]:border-b [&_tr]:border-zinc-800 bg-zinc-900/40">
          <tr className="border-b border-zinc-800">
            {isDraggable && <th className="h-12 w-10 px-3" aria-label="Ordenar" />}
            {columns.map((col) => (
              <th
                key={col.key}
                className={`h-12 px-5 text-left align-middle font-medium text-xs uppercase tracking-wider text-zinc-400 ${col.className || ""}`}
              >
                {col.header}
              </th>
            ))}
            {hasActions && (
              <th className="h-12 w-16 px-4 text-right align-middle font-medium text-xs uppercase tracking-wider text-zinc-400">
                <span className="sr-only">Acciones</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="[&_tr:last-child]:border-0 divide-y divide-zinc-800/80 text-sm">
          {items.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (hasActions ? 1 : 0) + (isDraggable ? 1 : 0)}
                className="h-24 px-5 text-center text-zinc-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr
                key={keyExtractor(item, idx)}
                draggable={isDraggable}
                onDragStart={() => {
                  if (!isDraggable) return;
                  setOpenMenu(null);
                  setDragIndex(idx);
                }}
                onDragOver={(e) => {
                  if (!isDraggable) return;
                  e.preventDefault();
                  if (overIndex !== idx) setOverIndex(idx);
                }}
                onDragLeave={() => {
                  if (overIndex === idx) setOverIndex(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (isDraggable && dragIndex !== null && dragIndex !== idx) {
                    onReorder?.(dragIndex, idx);
                  }
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                className={`border-b border-zinc-800/80 transition-colors hover:bg-zinc-900/50 ${
                  dragIndex === idx ? "opacity-40" : ""
                } ${overIndex === idx && dragIndex !== idx ? "border-t-2 border-t-zinc-200 bg-zinc-900/80" : ""}`}
              >
                {isDraggable && (
                  <td className="pl-4 pr-1 py-4 align-middle text-zinc-500 hover:text-zinc-200 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4" />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key} className={`px-5 py-4 align-middle ${col.className || ""}`}>
                    {col.render(item, idx)}
                  </td>
                ))}
                {hasActions && (
                  <td className="px-4 py-4 align-middle text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => toggleMenu(idx, e)}
                      aria-label="Abrir acciones"
                      aria-expanded={openMenu?.index === idx}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors cursor-pointer ${
                        openMenu?.index === idx
                          ? "bg-zinc-800 text-zinc-50"
                          : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50"
                      }`}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Fixed-position shadcn/ui Dropdown Menu (never clipped by table overflow) */}
      {openMenu !== null && items[openMenu.index] && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: openMenu.top, left: openMenu.left }}
          className="fixed z-50 w-44 rounded-md border border-zinc-800 bg-zinc-950 p-1 shadow-lg animate-in fade-in zoom-in-95 duration-100"
        >
          {onEdit && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                const idx = openMenu.index;
                setOpenMenu(null);
                onEdit(items[idx], idx);
              }}
              className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-900 hover:text-zinc-50 cursor-pointer transition-colors"
            >
              <Pencil className="w-3.5 h-3.5 text-zinc-400" />
              <span>Editar</span>
            </button>
          )}

          {onMove && (
            <>
              <button
                type="button"
                role="menuitem"
                disabled={openMenu.index === 0}
                onClick={() => {
                  const idx = openMenu.index;
                  setOpenMenu(null);
                  onMove(idx, "up");
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-900 hover:text-zinc-50 disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5 text-zinc-400" />
                <span>Subir posición</span>
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={openMenu.index === items.length - 1}
                onClick={() => {
                  const idx = openMenu.index;
                  setOpenMenu(null);
                  onMove(idx, "down");
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-900 hover:text-zinc-50 disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
              >
                <ArrowDown className="w-3.5 h-3.5 text-zinc-400" />
                <span>Bajar posición</span>
              </button>
            </>
          )}

          {onDelete && (
            <>
              {(onEdit || onMove) && <div className="my-1 h-px bg-zinc-800" />}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const idx = openMenu.index;
                  setOpenMenu(null);
                  onDelete(items[idx], idx);
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-xs font-medium text-red-400 hover:bg-red-950/60 hover:text-red-300 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
