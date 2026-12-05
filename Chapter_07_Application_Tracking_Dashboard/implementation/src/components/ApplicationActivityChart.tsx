import { useMemo, useState } from "react";
import {
  getApplicationActivity,
  type ActivityPeriod,
} from "../domain/activity";
import type { JobApplication } from "../domain/application";

interface ApplicationActivityChartProps {
  applications: JobApplication[];
  today: string;
}

const CHART_WIDTH = 760;
const CHART_HEIGHT = 248;
const PLOT_LEFT = 42;
const PLOT_RIGHT = 18;
const PLOT_TOP = 18;
const PLOT_BOTTOM = 43;

export function ApplicationActivityChart({
  applications,
  today,
}: ApplicationActivityChartProps) {
  const [period, setPeriod] = useState<ActivityPeriod>("weekly");
  const buckets = useMemo(
    () => getApplicationActivity(applications, period, today),
    [applications, period, today],
  );
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  const maxCount = Math.max(1, ...buckets.map((bucket) => bucket.count));
  const plotWidth = CHART_WIDTH - PLOT_LEFT - PLOT_RIGHT;
  const plotHeight = CHART_HEIGHT - PLOT_TOP - PLOT_BOTTOM;
  const slotWidth = plotWidth / buckets.length;
  const barWidth = Math.min(42, slotWidth * 0.54);
  const ticks = Array.from(
    new Set(
      maxCount <= 3
        ? Array.from({ length: maxCount + 1 }, (_, index) => index)
        : [0, Math.round(maxCount / 3), Math.round((maxCount * 2) / 3), maxCount],
    ),
  ).sort((left, right) => left - right);

  function selectPeriod(nextPeriod: ActivityPeriod) {
    setPeriod(nextPeriod);
  }

  return (
    <section aria-labelledby="activity-title" className="content-card activity-card">
      <div className="activity-heading">
        <div>
          <p className="eyebrow">Trends</p>
          <h2 id="activity-title">Application activity</h2>
          <p className="activity-subtitle">Applications submitted over time</p>
        </div>
        <div aria-label="Activity time range" className="activity-period-toggle" role="group">
          <button
            aria-pressed={period === "daily"}
            className={period === "daily" ? "is-selected" : ""}
            onClick={() => selectPeriod("daily")}
            type="button"
          >
            Daily
          </button>
          <button
            aria-pressed={period === "weekly"}
            className={period === "weekly" ? "is-selected" : ""}
            onClick={() => selectPeriod("weekly")}
            type="button"
          >
            Weekly
          </button>
          <button
            aria-pressed={period === "monthly"}
            className={period === "monthly" ? "is-selected" : ""}
            onClick={() => selectPeriod("monthly")}
            type="button"
          >
            Monthly
          </button>
        </div>
      </div>

      <div className="activity-summary">
        <strong>{total}</strong>
        <span>
          {total === 1 ? "application" : "applications"} in the last{" "}
          {period === "daily"
            ? "7 days"
            : period === "weekly"
              ? "8 weeks"
              : "6 months"}
        </span>
      </div>

      {buckets.length > 0 ? (
        <>
          <div className="activity-chart-wrap">
            <svg
              aria-describedby="activity-description"
              aria-labelledby="activity-chart-title"
              className="activity-chart"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            >
              <title id="activity-chart-title">
                Applications submitted per{" "}
                {period === "daily"
                  ? "day"
                  : period === "weekly"
                    ? "week"
                    : "month"}
              </title>
              <desc id="activity-description">
                A bar chart for{" "}
                {period === "daily"
                  ? "the last seven days"
                  : period === "weekly"
                    ? "the last eight weeks"
                    : "the last six months"}
                . There are {total} applications in this period.
              </desc>
              <defs>
                <linearGradient
                  id="activity-bar-gradient"
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#4388f2" />
                  <stop offset="100%" stopColor="#1765e8" />
                </linearGradient>
              </defs>
              {ticks.map((tick) => {
                const y = PLOT_TOP + plotHeight - (tick / maxCount) * plotHeight;
                return (
                  <g className="activity-gridline" key={tick}>
                    <line x1={PLOT_LEFT} x2={CHART_WIDTH - PLOT_RIGHT} y1={y} y2={y} />
                    <text textAnchor="end" x={PLOT_LEFT - 10} y={y + 4}>
                      {tick}
                    </text>
                  </g>
                );
              })}
              {buckets.map((bucket, index) => {
                const barHeight = (bucket.count / maxCount) * plotHeight;
                const x =
                  PLOT_LEFT + index * slotWidth + (slotWidth - barWidth) / 2;
                const y = PLOT_TOP + plotHeight - barHeight;
                return (
                  <g className="activity-bar-group" key={bucket.key}>
                    <title>
                      {bucket.rangeLabel}: {bucket.count}{" "}
                      {bucket.count === 1 ? "application" : "applications"}
                    </title>
                    <rect
                      className="activity-bar"
                      height={barHeight}
                      rx={6}
                      width={barWidth}
                      x={x}
                      y={y}
                    />
                    <text
                      className="activity-x-label"
                      textAnchor="middle"
                      x={PLOT_LEFT + index * slotWidth + slotWidth / 2}
                      y={CHART_HEIGHT - 13}
                    >
                      {bucket.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <ul className="sr-only">
            {buckets.map((bucket) => (
              <li key={bucket.key}>
                {bucket.rangeLabel}: {bucket.count}{" "}
                {bucket.count === 1 ? "application" : "applications"}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="activity-empty">
          Activity cannot be displayed until a valid date is available.
        </p>
      )}
    </section>
  );
}
