"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { craftFilterLabel, craftFilters, filterCraft, type CraftFilter } from "@/lib/craft";
import { CraftGrid } from "@/components/craft-card";
import { cx } from "@/lib/utils";

export function CraftBrowser() {
  const [filter, setFilter] = useState<CraftFilter>("All");
  const reduce = useReducedMotion();
  const studies = filterCraft(filter);

  return (
    <div>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter studies">
        {craftFilters.map((item) => {
          const active = item === filter;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(item)}
              className={cx(
                "relative rounded-full border px-3 py-1.5 text-sm",
                active ? "border-transparent" : "border-line text-muted",
              )}
            >
              {active ? (
                reduce ? (
                  <span className="absolute inset-0 rounded-full bg-ink" />
                ) : (
                  <motion.span layoutId="craft-filter" className="absolute inset-0 rounded-full bg-ink" />
                )
              ) : null}
              <span className={cx("relative z-10", active && "text-[var(--solid-ink)]")}>{craftFilterLabel[item]}</span>
            </button>
          );
        })}
      </div>
      <CraftGrid studies={studies} />
    </div>
  );
}
