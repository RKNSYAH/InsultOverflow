import type { VoteState } from "./types";

export function getNextVoteState(
  currentVote: VoteState,
  clickedDirection: 1 | -1
): VoteState {
  if (currentVote === clickedDirection) {
    return 0;
  }
  return clickedDirection;
}
