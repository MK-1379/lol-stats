import { Router } from "express";
import * as statsController from "../controllers/statsController.js";

export const apiRouter = Router();

apiRouter.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

apiRouter.get("/meta", statsController.getMeta);
apiRouter.get("/champion-list", statsController.getChampionList);
apiRouter.get("/summary", statsController.getSummary);
apiRouter.get("/matches", statsController.getMatches);
apiRouter.get("/matches/:matchId/scoreboard", statsController.getScoreboard);
apiRouter.get("/matches/:matchId/timeline", statsController.getMatchTimeline);
apiRouter.get("/champions", statsController.getChampions);
apiRouter.get("/champions/:championKey/build", statsController.getChampionBuild);
apiRouter.get("/champions/:championKey/matchups", statsController.getChampionMatchups);
apiRouter.get("/masteries", statsController.getMasteries);
apiRouter.get("/rank-history", statsController.getRankHistory);
apiRouter.get("/trends", statsController.getTrends);
apiRouter.get("/playstyle", statsController.getPlaystyle);
apiRouter.get("/coach", statsController.getCoach);
apiRouter.get("/coach/summary", statsController.getCoachSummary);
apiRouter.get("/account", statsController.getAccountHistory);
apiRouter.get("/collection", statsController.getCollection);
apiRouter.get("/activity", statsController.getActivity);
