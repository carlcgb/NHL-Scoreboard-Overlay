"use client";

import { memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGameClock, usePowerPlayClock } from "@/hooks/useSmoothClock";
import { ScoreNumber } from "./ScoreNumber";
import { getTeamColors, getAbbrevTextColor } from "@/lib/team-colors";
import type { GameViewModel, TeamSide } from "@/lib/nhl-api";
import { LogoBlock } from "./TeamBlock";

type Props = {
  view: GameViewModel;
  goalSide: "away" | "home" | null;
  periodLabel: string;
  showShots: boolean;
  showSeries: boolean;
  /** Dark pill behind the strip so it stays readable over a camera (`panel=0` removes it). */
  backdrop?: boolean;
};

/** Red light + GOAL chip fire only for this team's goals. */
const RED_LIGHT_TEAM = "MTL";

const TEXT_SHADOW = "0 1px 3px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7)";

function Team({
  team,
  side,
  goal,
  showShots,
}: {
  team: TeamSide;
  side: "away" | "home";
  goal: boolean;
  showShots: boolean;
}) {
  const abbrev = (
    <span
      className="text-[22px] font-extrabold uppercase leading-none tracking-wide"
      style={{ color: getAbbrevTextColor(getTeamColors(team.abbrev)) }}
    >
      {team.abbrev}
    </span>
  );
  const score = (
    <ScoreNumber value={team.score} pulse={goal} className="text-[32px]" />
  );
  const sog = showShots ? (
    <span className="font-mono text-[15px] text-slate-300">{team.sog}</span>
  ) : null;
  const logo = (
    <LogoBlock
      key={`${team.abbrev}-${team.logo}-${team.darkLogo ?? ""}`}
      team={team}
      size="compact"
    />
  );

  return (
    <div className="flex items-center gap-2">
      {side === "away" ? (
        <>
          {logo}
          {abbrev}
          {score}
          {sog}
        </>
      ) : (
        <>
          {sog}
          {score}
          {abbrev}
          {logo}
        </>
      )}
    </div>
  );
}

function CompactScoreboardInner({
  view,
  goalSide,
  periodLabel,
  showShots,
  showSeries,
  backdrop = true,
}: Props) {
  const clock = useGameClock(view);
  const ppClock = usePowerPlayClock(view);
  const st = view.specialTeams;
  const showPP =
    st && !view.isFinal && !view.inIntermission && view.gameState !== "PRE";

  let status: string;
  if (view.isFinal) status = "Final";
  else if (view.isPreview) status = "Pregame";
  else if (view.inIntermission) status = `INT ${clock}`;
  else status = `${periodLabel} ${clock}`;

  const redLight =
    goalSide !== null &&
    (goalSide === "home" ? view.home : view.away).abbrev === RED_LIGHT_TEAM;

  const live = !view.isFinal && !view.isPreview && view.clockRunning;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: view.isFinal ? 0.75 : 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.5 }}
      className={`relative flex w-fit max-w-full items-center gap-3 whitespace-nowrap ${
        backdrop
          ? "rounded-lg border border-white/10 bg-black/75 px-3 py-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.55)]"
          : "px-1"
      }`}
      style={{ textShadow: TEXT_SHADOW }}
    >
      <AnimatePresence>
        {redLight ? (
          <motion.div
            key="red-light"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-xl bg-red-600 blur-md"
          />
        ) : null}
      </AnimatePresence>

      <Team
        team={view.away}
        side="away"
        goal={goalSide === "away"}
        showShots={showShots}
      />

      <span
        className={`relative px-1.5 font-mono text-[20px] font-bold uppercase leading-none tabular-nums ${
          view.inIntermission ? "text-amber-200" : "text-slate-100"
        } ${live ? "clock-live" : ""}`}
      >
        {status}
      </span>

      <Team
        team={view.home}
        side="home"
        goal={goalSide === "home"}
        showShots={showShots}
      />

      {redLight ? (
        <span className="relative rounded bg-red-600 px-2 py-0.5 [text-shadow:none] text-[18px] font-black uppercase italic leading-none tracking-wider text-white">
          Goal
        </span>
      ) : null}

      {showPP && st ? (
        <span
          className="relative rounded bg-yellow-400 px-2 py-0.5 [text-shadow:none] text-[18px] font-black uppercase leading-none tabular-nums text-slate-900"
          title="Power play"
        >
          PP {st.powerPlayAbbrev}
          {ppClock ? ` ${ppClock}` : ""}
        </span>
      ) : null}

      {view.emptyNetSide ? (
        <span className="relative rounded bg-black/60 px-2 py-0.5 [text-shadow:none] text-[18px] font-bold uppercase leading-none text-amber-200">
          EN{" "}
          {view.emptyNetSide === "home" ? view.home.abbrev : view.away.abbrev}
        </span>
      ) : null}

      {showSeries && view.seriesText ? (
        <span className="relative text-[16px] font-semibold uppercase leading-none tracking-wide text-slate-300">
          {view.seriesText}
        </span>
      ) : null}
    </motion.div>
  );
}

export const CompactScoreboard = memo(CompactScoreboardInner);
