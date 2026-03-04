import {
  createMultiviewSelectionState,
  multiviewSelectionReducer,
  resolveMultiviewRouteState,
  withMultiviewSearchParams,
} from "@/lib/football/multiview";

describe("multiview route state", () => {
  it("defaults to top two candidates when mode is multiview without valid matches", () => {
    const routeState = resolveMultiviewRouteState(
      new URLSearchParams("mode=multiview"),
      ["m1", "m2", "m3"],
    );

    expect(routeState.enabled).toBe(true);
    expect(routeState.selectedMatchIds).toEqual(["m1", "m2"]);
    expect(routeState.mainMatchId).toBe("m1");
    expect(routeState.canonicalParams.toString()).toBe(
      "mode=multiview&matches=m1%2Cm2&main=m1",
    );
  });

  it("removes multiview params when there are fewer than two candidates", () => {
    const routeState = resolveMultiviewRouteState(
      new URLSearchParams("mode=multiview&matches=m1,m2&main=m2"),
      ["m1"],
    );

    expect(routeState.enabled).toBe(false);
    expect(routeState.selectedMatchIds).toEqual([]);
    expect(routeState.mainMatchId).toBeNull();
    expect(routeState.canonicalParams.toString()).toBe("");
  });
});

describe("multiview reducer", () => {
  it("enforces min/max constraints and keeps main selection valid", () => {
    const initial = createMultiviewSelectionState(["m1", "m2"], "m1");

    if (!initial) {
      throw new Error("Expected initial multiview state");
    }

    const blockedRemove = multiviewSelectionReducer(initial, {
      type: "remove",
      matchId: "m1",
    });
    expect(blockedRemove.selectedMatchIds).toEqual(["m1", "m2"]);

    const added = multiviewSelectionReducer(initial, { type: "add", matchId: "m3" });
    const addedAgain = multiviewSelectionReducer(added, { type: "add", matchId: "m4" });
    const blockedAdd = multiviewSelectionReducer(addedAgain, {
      type: "add",
      matchId: "m5",
    });

    expect(addedAgain.selectedMatchIds).toEqual(["m1", "m2", "m3", "m4"]);
    expect(blockedAdd.selectedMatchIds).toEqual(["m1", "m2", "m3", "m4"]);

    const moved = multiviewSelectionReducer(addedAgain, {
      type: "move",
      matchId: "m3",
      direction: "left",
    });
    expect(moved.selectedMatchIds).toEqual(["m1", "m3", "m2", "m4"]);

    const reordered = multiviewSelectionReducer(moved, {
      type: "reorder",
      fromIndex: 3,
      toIndex: 1,
    });
    expect(reordered.selectedMatchIds).toEqual(["m1", "m4", "m3", "m2"]);

    const mainSwitched = multiviewSelectionReducer(reordered, {
      type: "set-main",
      matchId: "m4",
    });
    const removedMain = multiviewSelectionReducer(mainSwitched, {
      type: "remove",
      matchId: "m4",
    });

    expect(removedMain.selectedMatchIds).toEqual(["m1", "m3", "m2"]);
    expect(removedMain.mainMatchId).toBe("m1");
  });

  it("serializes and clears URL params", () => {
    const state = createMultiviewSelectionState(["m1", "m2", "m3"], "m2");

    if (!state) {
      throw new Error("Expected multiview state");
    }

    const withParams = withMultiviewSearchParams(
      new URLSearchParams("foo=bar"),
      state,
    );
    expect(withParams.toString()).toBe(
      "foo=bar&mode=multiview&matches=m1%2Cm2%2Cm3&main=m2",
    );

    const cleared = withMultiviewSearchParams(withParams, null);
    expect(cleared.toString()).toBe("foo=bar");
  });
});
