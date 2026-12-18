import { useEffect, useState, useMemo } from "react";
import { Loader2, Search, Download, Trash2, Copy, Check, ExternalLink, ArrowUpDown, ArrowUp, ArrowDown, X, ChevronLeft, ChevronRight, Calendar, Filter, Sparkles } from "lucide-react";
import { API_BASE, adminFetch } from "@/lib/posts";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AdminTableViewProps {
  tableName: string;
}

const PAGE_SIZE = 50;

type FilterType = "all" | "today" | "7days" | "30days";
type BooleanFilter = "all" | "true" | "false";
type SortDir = "asc" | "desc";

export function AdminTableView({ tableName }: AdminTableViewProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [dateFilter, setDateFilter] = useState<FilterType>("all");
  const [boolFilter, setBoolFilter] = useState<BooleanFilter>("all");
  const [boolColumn, setBoolColumn] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      resetFilters();
      try {
        const res = await adminFetch(`${API_BASE}/admin/${tableName}?limit=100000`);
        const json = await res.json();
        setData(Array.isArray(json) ? json : []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load table");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [tableName]);

  const booleanColumns = useMemo(() => {
    if (!data.length) return [];
    const sample = data[0];
    return Object.keys(sample).filter((k) => typeof sample[k] === "boolean");
  }, [data]);

  const hasDateColumn = useMemo(() => {
    if (!data.length) return false;
    const sample = data[0];
    return Object.keys(sample).some((k) => k === "created_at" || k.endsWith("_at"));
  }, [data]);

  const resetFilters = () => {
    setSearch("");
    setSortKey(null);
    setSortDir("desc");
    setPage(0);
    setSelected(new Set());
    setDateFilter("all");
    setBoolFilter("all");
    setBoolColumn("");
  };

  const columns = useMemo(() => {
    if (!data.length) return [];
    return Object.keys(data[0]);
  }, [data]);

  const processed = useMemo(() => {
    let result = [...data];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some((v) => String(v).toLowerCase().includes(q))
      );
    }

    if (dateFilter !== "all" && hasDateColumn) {
      const now = new Date();
      let cutoff: Date | null = null;
      if (dateFilter === "today") cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      else if (dateFilter === "7days") cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      else if (dateFilter === "30days") cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      if (cutoff) {
        result = result.filter((row) => {
          const dateVal = row.created_at || row.updated_at || row.timestamp;
          if (!dateVal) return false;
          return new Date(dateVal) >= cutoff!;
        });
      }
    }

    if (boolFilter !== "all" && boolColumn) {
      const targetVal = boolFilter === "true";
      result = result.filter((row) => Boolean(row[boolColumn]) === targetVal);
    }

    if (sortKey) {
      result.sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        if (typeof va === "number" && typeof vb === "number") {
          return sortDir === "asc" ? va - vb : vb - va;
        }
        const sa = String(va).toLowerCase();
        const sb = String(vb).toLowerCase();
        return sortDir === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
      });
    }

    return result;
  }, [data, search, dateFilter, boolFilter, boolColumn, sortKey, sortDir, hasDateColumn]);

  const totalPages = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const pageData = processed.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const hasActiveFilters = dateFilter !== "all" || boolFilter !== "all" || search.trim().length > 0;

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
    setPage(0);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const toggleSelectAll = () => {
    if (selected.size === pageData.length && pageData.length > 0) setSelected(new Set());
    else setSelected(new Set(pageData.map((r) => r.id)));
  };

  const handleBulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(`Delete ${selected.size} rows?\n\nCannot be undone!`)) return;
    let success = 0;
    for (const id of selected) {
      try {
        await adminFetch(`${API_BASE}/admin/${tableName}/${id}`, { method: "DELETE" });
        success++;
      } catch {}
    }
    setData((prev) => prev.filter((r) => !selected.has(r.id)));
    toast.success(`${success} rows deleted`);
    setSelected(new Set());
  };

  const handleDelete = async (id: string) => {
    if (!confirm(`Delete row?\n\nID: ${id}`)) return;
    try {
      await adminFetch(`${API_BASE}/admin/${tableName}/${id}`, { method: "DELETE" });
      setData((prev) => prev.filter((r) => r.id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied!");
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleExportCSV = () => {
    if (!processed.length) {
      toast.error("No data to export");
      return;
    }
    const csv = [
      columns.join(","),
      ...processed.map((row) =>
        columns
          .map((k) => {
            let v = row[k];
            if (v === null || v === undefined) return "";
            if (typeof v === "object") v = JSON.stringify(v);
            return `"${String(v).replace(/"/g, '""')}"`;
          })
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qie_yap_${tableName}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${processed.length} rows`);
  };

  const openFullText = (text: string, title: string) => {
    const w = window.open("", "_blank", "width=600,height=500");
    if (w) {
      w.document.write(`
        <html>
          <head>
            <title>${title}</title>
            <style>
              body { font-family: system-ui, -apple-system, sans-serif; padding: 24px; margin: 0; background: #f7f8fa; color: #111; line-height: 1.6; font-size: 14px; }
              .card { background: #fff; border-radius: 12px; padding: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
              h2 { margin: 0 0 16px; font-size: 16px; color: #ec4899; }
              pre { white-space: pre-wrap; word-wrap: break-word; font-family: inherit; margin: 0; }
            </style>
          </head>
          <body>
            <div class="card">
              <h2>${title}</h2>
              <pre>${text.replace(/</g, "&lt;")}</pre>
            </div>
          </body>
        </html>
      `);
      w.document.close();
    }
  };

  const formatCell = (key: string, val: any, rowId: string) => {
    if (val === null || val === undefined || val === "null") {
      return <span className="text-muted-foreground/50">—</span>;
    }

    if (key === "tx_hash" && val) {
      return (
        <a
          href={`https://qie.explorer.onenov.xyz/tx/${val}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[11px] text-brand hover:underline"
          title={String(val)}
        >
          {String(val).slice(0, 8)}…
          <ExternalLink className="size-3" />
        </a>
      );
    }

    if (key === "post_id" && val) {
      const postId = String(val);
      return (
        <a
          href={`https://qie.yap.onenov.xyz/yap/${postId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-2 py-1 font-mono text-[11px] text-brand hover:bg-brand/10 hover:underline transition-colors"
          title={`Open post: ${postId}`}
        >
          {postId.slice(0, 6)}…{postId.slice(-4)}
          <ExternalLink className="size-3" />
        </a>
      );
    }

    if (typeof val === "boolean") {
      return (
        <span
          className={cn(
            "inline-block rounded-md px-2 py-0.5 text-[10px] font-bold",
            val ? "bg-emerald-500/15 text-emerald-500" : "bg-red-500/15 text-red-500"
          )}
        >
          {val ? "true" : "false"}
        </span>
      );
    }

    if (key === "content" || key === "description" || key === "bio" || key === "topic_text") {
      const text = String(val);
      if (!text.trim()) return <span className="text-muted-foreground/50">—</span>;
      const short = text.length > 32 ? text.slice(0, 32) + "…" : text;
      return (
        <button
          onClick={() => openFullText(text, key.charAt(0).toUpperCase() + key.slice(1))}
          className="max-w-[180px] truncate text-left text-xs text-foreground hover:text-brand transition-colors underline-offset-2 hover:underline"
          title="Click to view full text"
        >
          {short}
        </button>
      );
    }

    if (key === "avatar_seed" && val) {
      const text = String(val);
      if (text.startsWith("http")) {
        return (
          <a
            href={text}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-2 py-1 text-[11px] text-brand hover:bg-brand/10 transition-colors"
            title={text}
          >
            🔗 link
            <ExternalLink className="size-3" />
          </a>
        );
      }
      return (
        <span
          className="inline-block max-w-[100px] truncate font-mono text-[11px] text-muted-foreground"
          title={text}
        >
          {text}
        </span>
      );
    }

    if (key === "address" || key.endsWith("_address")) {
      const addr = String(val);
      return (
        <button
          onClick={() => handleCopy(addr, `addr-${rowId}`)}
          className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-2 py-1 font-mono text-[11px] hover:bg-brand/10 hover:text-brand transition-colors"
          title={`Click to copy: ${addr}`}
        >
          <span>{addr.slice(0, 6)}…{addr.slice(-4)}</span>
          {copiedId === `addr-${rowId}` ? (
            <Check className="size-3 text-emerald-500" />
          ) : (
            <Copy className="size-3 opacity-40" />
          )}
        </button>
      );
    }

    if (key === "id" || key.endsWith("_id") || key.endsWith("_hash")) {
      const fullVal = String(val);
      const shortVal = `${fullVal.slice(0, 6)}…${fullVal.slice(-4)}`;
      return (
        <button
          onClick={() => handleCopy(fullVal, rowId)}
          className="inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1 font-mono text-[11px] transition-colors hover:bg-brand/10 hover:text-brand"
          title={`Click to copy: ${fullVal}`}
        >
          <span>{shortVal}</span>
          {copiedId === rowId ? (
            <Check className="size-3 text-emerald-500" />
          ) : (
            <Copy className="size-3 opacity-50" />
          )}
        </button>
      );
    }

    if (key === "created_at" || key.endsWith("_at")) {
      try {
        const d = new Date(val);
        return (
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
            {" "}
            <span className="opacity-60">
              {d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </span>
        );
      } catch {
        return <span className="text-[11px]">{String(val)}</span>;
      }
    }

    if (typeof val === "object") {
      const jsonStr = JSON.stringify(val);
      return (
        <span className="inline-block max-w-[200px] truncate font-mono text-[11px] text-muted-foreground" title={jsonStr}>
          {jsonStr}
        </span>
      );
    }

    if (typeof val === "number") {
      return <span className="tabular-nums text-xs">{val}</span>;
    }

    const text = String(val);
    if (text.length > 30) {
      return (
        <span className="inline-block max-w-[160px] truncate text-xs" title={text}>
          {text}
        </span>
      );
    }

    return <span className="text-xs">{text}</span>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="size-8 animate-spin text-brand" />
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card py-20 text-center">
        <div className="text-5xl mb-3">📭</div>
        <div className="font-semibold text-lg">Table is empty</div>
        <div className="text-xs text-muted-foreground mt-1">
          No data found in <code className="bg-muted px-1.5 py-0.5 rounded">{tableName}</code>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-[1400px]">
      {tableName === "airdrop_topics" && <AddTopicForm onAdded={() => window.location.reload()} />}
      {tableName === "airdrop_topics" && <PublishWinnersButton />}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            placeholder={`Search in ${tableName}...`}
            className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2.5 text-sm outline-none focus:border-brand transition-colors"
          />
          {search && (
            <button
              onClick={() => { setSearch(""); setPage(0); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters((p) => !p)}
          className={cn(
            "flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-xs font-medium transition-colors",
            showFilters || hasActiveFilters ? "bg-brand/10 border-brand/40 text-brand" : "hover:bg-muted"
          )}
        >
          <Filter className="size-3.5" />
          Filters
          {hasActiveFilters && <span className="size-1.5 rounded-full bg-brand" />}
        </button>

        {selected.size > 0 && (
          <button
            onClick={handleBulkDelete}
            className="flex items-center gap-1.5 rounded-xl border border-destructive bg-destructive px-3 py-2.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors"
          >
            <Trash2 className="size-3.5" />
            Delete {selected.size}
          </button>
        )}

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-xs font-medium hover:bg-muted transition-colors"
        >
          <Download className="size-3.5" />
          Export CSV
        </button>
      </div>

      {showFilters && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-4">
          {hasDateColumn && (
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <Calendar className="size-3" />
                Date Range
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "all", label: "All" },
                  { key: "today", label: "Today" },
                  { key: "7days", label: "7 days" },
                  { key: "30days", label: "30 days" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => { setDateFilter(opt.key as FilterType); setPage(0); }}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                      dateFilter === opt.key
                        ? "bg-brand text-white border-brand"
                        : "border-border bg-background hover:bg-muted"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {booleanColumns.length > 0 && (
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <Filter className="size-3" />
                Boolean Filter
              </label>
              <div className="flex flex-wrap gap-2">
                <select
                  value={boolColumn}
                  onChange={(e) => { setBoolColumn(e.target.value); setPage(0); }}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium outline-none focus:border-brand"
                >
                  <option value="">Select column...</option>
                  {booleanColumns.map((c) => (
                    <option key={c} value={c}>{c.replace(/_/g, " ")}</option>
                  ))}
                </select>
                {boolColumn && (
                  <div className="flex gap-1.5">
                    {[
                      { key: "all", label: "All" },
                      { key: "true", label: "True" },
                      { key: "false", label: "False" },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => { setBoolFilter(opt.key as BooleanFilter); setPage(0); }}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                          boolFilter === opt.key
                            ? "bg-brand text-white border-brand"
                            : "border-border bg-background hover:bg-muted"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1.5 text-xs text-brand hover:underline font-medium"
            >
              <X className="size-3.5" />
              Reset all filters
            </button>
          )}
        </div>
      )}

      {hasActiveFilters && !showFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Filters:</span>
          {search && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 border border-brand/30 px-2 py-0.5 text-brand">
              Search: {search.slice(0, 15)}{search.length > 15 && "…"}
              <button onClick={() => { setSearch(""); setPage(0); }}><X className="size-3" /></button>
            </span>
          )}
          {dateFilter !== "all" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 border border-brand/30 px-2 py-0.5 text-brand">
              Date: {dateFilter}
              <button onClick={() => { setDateFilter("all"); setPage(0); }}><X className="size-3" /></button>
            </span>
          )}
          {boolFilter !== "all" && boolColumn && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 border border-brand/30 px-2 py-0.5 text-brand">
              {boolColumn}: {boolFilter}
              <button onClick={() => { setBoolFilter("all"); setPage(0); }}><X className="size-3" /></button>
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing <strong className="text-foreground">{pageData.length}</strong> of{" "}
          <strong className="text-foreground">{processed.length.toLocaleString("id-ID")}</strong> rows
          {processed.length !== data.length && (
            <span className="text-brand"> (filtered from {data.length.toLocaleString("id-ID")})</span>
          )}
        </span>
        {selected.size > 0 && (
          <button onClick={() => setSelected(new Set())} className="flex items-center gap-1 text-brand hover:underline">
            <X className="size-3" /> Clear selection ({selected.size})
          </button>
        )}
      </div>

      <div className="overflow-auto rounded-xl border border-border bg-card" style={{ maxHeight: "calc(100vh - 320px)" }}>
        <table className="w-full text-left">
          <thead className="sticky top-0 z-10 bg-muted/80 backdrop-blur-md">
            <tr>
              <th className="w-10 border-b border-border px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={pageData.length > 0 && selected.size === pageData.length}
                  onChange={toggleSelectAll}
                  className="size-3.5 cursor-pointer accent-brand"
                />
              </th>
              {columns.map((k) => (
                <th
                  key={k}
                  onClick={() => toggleSort(k)}
                  className="cursor-pointer whitespace-nowrap border-b border-border px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors select-none"
                >
                  <span className="inline-flex items-center gap-1">
                    {k.replace(/_/g, " ")}
                    {sortKey === k ? (
                      sortDir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                    ) : (
                      <ArrowUpDown className="size-3 opacity-30" />
                    )}
                  </span>
                </th>
              ))}
              <th className="whitespace-nowrap border-b border-border px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} className="py-12 text-center text-muted-foreground">
                  <div className="text-3xl mb-2">🔍</div>
                  <div className="font-semibold">No results</div>
                  <div className="text-xs mt-1">Try adjusting your filters</div>
                </td>
              </tr>
            ) : (
              pageData.map((row) => (
                <tr
                  key={row.id}
                  className={cn(
                    "border-b border-border last:border-0 hover:bg-muted/30 transition-colors",
                    selected.has(row.id) && "bg-brand/5"
                  )}
                >
                  <td className="px-3 py-2 align-middle">
                    <input
                      type="checkbox"
                      checked={selected.has(row.id)}
                      onChange={() => toggleSelect(row.id)}
                      className="size-3.5 cursor-pointer accent-brand"
                    />
                  </td>
                  {columns.map((k) => (
                    <td key={k} className="px-3 py-2 align-middle whitespace-nowrap">
                      {formatCell(k, row[k], row.id)}
                    </td>
                  ))}
                  <td className="px-3 py-2 align-middle whitespace-nowrap">
                    <button
                      onClick={() => handleDelete(row.id)}
                      className="flex items-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1 text-[10px] font-medium text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    >
                      <Trash2 className="size-3" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Page <strong className="text-foreground">{page + 1}</strong> of{" "}
            <strong className="text-foreground">{totalPages}</strong>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="size-3.5" />
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddTopicForm({ onAdded }: { onAdded: () => void }) {
  const [day, setDay] = useState("");
  const [date, setDate] = useState("");
  const [text, setText] = useState("");
  const [hashtag, setHashtag] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!day || !date || !text || !hashtag) {
      toast.error("All fields required");
      return;
    }
    setSaving(true);
    try {
      const res = await adminFetch(`${API_BASE}/airdrop/topics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day_number: parseInt(day),
          topic_date: date,
          topic_text: text,
          hashtag,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      toast.success("Topic added");
      setDay(""); setDate(""); setText(""); setHashtag("");
      onAdded();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-brand/30 bg-brand/5 p-4 space-y-3">
      <div className="font-semibold text-sm flex items-center gap-1.5 text-brand">
        <Sparkles className="size-4" />
        Add / Update Daily Topic
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <input
          type="number"
          placeholder="Day #"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <input
          type="text"
          placeholder="#Hashtag"
          value={hashtag}
          onChange={(e) => setHashtag(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <input
          type="text"
          placeholder="Topic text..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-brand"
        />
      </div>
      <button
        onClick={submit}
        disabled={saving}
        className="rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand/90 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Topic"}
      </button>
    </div>
  );
}

function PublishWinnersButton() {
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);

  const publish = async () => {
    if (!confirm("Publish winners NOW?\n\nThis will lock all winners based on current data. Cannot be undone!")) return;
    setPublishing(true);
    try {
      const res = await adminFetch(`${API_BASE}/airdrop/winners/publish`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      toast.success(`Winners published! (${json.category1_count} + ${json.category2_count})`);
      setPublished(true);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-sm text-emerald-400">🏆 Publish Winners</div>
          <div className="text-xs text-muted-foreground mt-0.5">
            Lock all winners after event ends. This cannot be undone.
          </div>
        </div>
        <button
          onClick={publish}
          disabled={publishing || published}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
        >
          {publishing ? "Publishing..." : published ? "Published ✓" : "Publish Winners"}
        </button>
      </div>
    </div>
  );
}
