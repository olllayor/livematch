import type { LeagueScoreItem } from "@/lib/football/types";

export const MIN_MULTIVIEW_MATCHES = 2;
export const MAX_MULTIVIEW_MATCHES = 4;

export type MultiviewSelectionState = {
  selectedMatchIds: string[];
  mainMatchId: string;
};

export type MultiviewSelectionAction =
  | {
      type: "set-main";
      matchId: string;
    }
  | {
      type: "add";
      matchId: string;
    }
  | {
      type: "remove";
      matchId: string;
    }
  | {
      type: "move";
      matchId: string;
      direction: "left" | "right";
    }
  | {
      type: "reorder";
      fromIndex: number;
      toIndex: number;
    };

export type MultiviewRouteState = {
  canEnable: boolean;
  enabled: boolean;
  selectedMatchIds: string[];
  mainMatchId: string | null;
  defaultSelection: string[];
  canonicalParams: URLSearchParams;
};

function moveItem(values: string[], fromIndex: number, toIndex: number) {
  const next = [...values];
  const [moved] = next.splice(fromIndex, 1);

  if (!moved) {
    return values;
  }

  next.splice(toIndex, 0, moved);
  return next;
}

export function sanitizeMultiviewMatchIds(values: readonly string[]) {
  const seen = new Set<string>();
  const sanitized: string[] = [];

  values.forEach((value) => {
    const trimmed = value.trim();

    if (!trimmed || seen.has(trimmed)) {
      return;
    }

    seen.add(trimmed);
    sanitized.push(trimmed);
  });

  return sanitized.slice(0, MAX_MULTIVIEW_MATCHES);
}

export function parseMultiviewMatchesParam(value: string | null) {
  if (!value) {
    return [];
  }

  return sanitizeMultiviewMatchIds(value.split(","));
}

export function getMultiviewCandidateMatchIds(liveMatches: LeagueScoreItem[]) {
  const candidates: string[] = [];
  const seen = new Set<string>();

  liveMatches.forEach((match) => {
    const matchId = match.sportsrcMatchId;

    if (!matchId || seen.has(matchId)) {
      return;
    }

    seen.add(matchId);
    candidates.push(matchId);
  });

  return candidates;
}

export function getMultiviewDefaultSelection(candidateMatchIds: readonly string[]) {
  return candidateMatchIds.slice(0, MIN_MULTIVIEW_MATCHES);
}

export function createMultiviewSelectionState(
  matchIds: readonly string[],
  mainMatchId?: string | null,
): MultiviewSelectionState | null {
  const selectedMatchIds = sanitizeMultiviewMatchIds(matchIds);

  if (selectedMatchIds.length < MIN_MULTIVIEW_MATCHES) {
    return null;
  }

  const selectedMain =
    mainMatchId && selectedMatchIds.includes(mainMatchId)
      ? mainMatchId
      : selectedMatchIds[0];

  if (!selectedMain) {
    return null;
  }

  return {
    selectedMatchIds,
    mainMatchId: selectedMain,
  };
}

export function multiviewSelectionReducer(
  state: MultiviewSelectionState,
  action: MultiviewSelectionAction,
): MultiviewSelectionState {
  if (action.type === "set-main") {
    if (!state.selectedMatchIds.includes(action.matchId)) {
      return state;
    }

    if (state.mainMatchId === action.matchId) {
      return state;
    }

    return {
      ...state,
      mainMatchId: action.matchId,
    };
  }

  if (action.type === "add") {
    if (
      state.selectedMatchIds.includes(action.matchId) ||
      state.selectedMatchIds.length >= MAX_MULTIVIEW_MATCHES
    ) {
      return state;
    }

    return {
      ...state,
      selectedMatchIds: [...state.selectedMatchIds, action.matchId],
    };
  }

  if (action.type === "remove") {
    if (
      !state.selectedMatchIds.includes(action.matchId) ||
      state.selectedMatchIds.length <= MIN_MULTIVIEW_MATCHES
    ) {
      return state;
    }

    const selectedMatchIds = state.selectedMatchIds.filter(
      (matchId) => matchId !== action.matchId,
    );
    const mainMatchId =
      state.mainMatchId === action.matchId
        ? selectedMatchIds[0] ?? state.mainMatchId
        : state.mainMatchId;

    return {
      selectedMatchIds,
      mainMatchId,
    };
  }

  if (action.type === "move") {
    const currentIndex = state.selectedMatchIds.indexOf(action.matchId);

    if (currentIndex === -1) {
      return state;
    }

    const delta = action.direction === "left" ? -1 : 1;
    const nextIndex = currentIndex + delta;

    if (nextIndex < 0 || nextIndex >= state.selectedMatchIds.length) {
      return state;
    }

    return {
      ...state,
      selectedMatchIds: moveItem(state.selectedMatchIds, currentIndex, nextIndex),
    };
  }

  if (
    action.fromIndex < 0 ||
    action.toIndex < 0 ||
    action.fromIndex >= state.selectedMatchIds.length ||
    action.toIndex >= state.selectedMatchIds.length ||
    action.fromIndex === action.toIndex
  ) {
    return state;
  }

  return {
    ...state,
    selectedMatchIds: moveItem(
      state.selectedMatchIds,
      action.fromIndex,
      action.toIndex,
    ),
  };
}

export function withMultiviewSearchParams(
  baseParams: URLSearchParams,
  state: MultiviewSelectionState | null,
) {
  const next = new URLSearchParams(baseParams.toString());

  if (!state) {
    next.delete("mode");
    next.delete("matches");
    next.delete("main");
    return next;
  }

  next.set("mode", "multiview");
  next.set("matches", state.selectedMatchIds.join(","));
  next.set("main", state.mainMatchId);

  return next;
}

export function resolveMultiviewRouteState(
  searchParams: URLSearchParams,
  candidateMatchIds: readonly string[],
): MultiviewRouteState {
  const canEnable = candidateMatchIds.length >= MIN_MULTIVIEW_MATCHES;
  const mode = searchParams.get("mode");
  const modeEnabled = mode === "multiview";
  const candidateSet = new Set(candidateMatchIds);

  const requestedIds = parseMultiviewMatchesParam(searchParams.get("matches")).filter(
    (matchId) => candidateSet.has(matchId),
  );
  const defaultSelection = getMultiviewDefaultSelection(candidateMatchIds);
  const selectedMatchIds = modeEnabled
    ? requestedIds.length >= MIN_MULTIVIEW_MATCHES
      ? requestedIds
      : defaultSelection
    : [];

  const enabled = canEnable && modeEnabled && selectedMatchIds.length >= MIN_MULTIVIEW_MATCHES;
  const requestedMain = searchParams.get("main");
  const mainMatchId = enabled
    ? requestedMain && selectedMatchIds.includes(requestedMain)
      ? requestedMain
      : selectedMatchIds[0] ?? null
    : null;

  const canonicalParams = withMultiviewSearchParams(
    searchParams,
    enabled && mainMatchId
      ? {
          selectedMatchIds,
          mainMatchId,
        }
      : null,
  );

  return {
    canEnable,
    enabled,
    selectedMatchIds: enabled ? selectedMatchIds : [],
    mainMatchId,
    defaultSelection,
    canonicalParams,
  };
}
