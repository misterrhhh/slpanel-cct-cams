import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, useParams } from "react-router-dom";
import type {
  ExtendedCSGO,
  ExtendedResult,
  Match,
} from "./types";
import "./App.css";
import { io, Socket } from "socket.io-client";
import eventEmitter from "./events/EventEmitter";
import Layout from "./components/Layout/Layout";
import { SingleCam } from "./components/Cams/Cams";

export let socket: Socket | null = null;

type StageLinkRuntime = {
  origin: string;
  socketOrigin: string;
  socketPath: string;
  mode: "dev" | "prod";
};

declare global {
  interface Window {
    __STAGELINK__?: {
      origin: string;
      socketOrigin: string;
      socketPath: string;
    };
  }
}

const getStageLinkRuntime = (): StageLinkRuntime => {
  if (window.__STAGELINK__?.socketOrigin) {
    return {
      ...window.__STAGELINK__,
      mode: "prod",
    };
  }

  const devOrigin = "http://localhost:1906";

  return {
    origin: devOrigin,
    socketOrigin: devOrigin,
    socketPath: "/socket.io",
    mode: "dev",
  };
};

const App: React.FC = () => {
  const [game, setGame] = useState<ExtendedCSGO | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const runtime = getStageLinkRuntime();

    console.log("StageLink runtime:", runtime);

    socket = io(runtime.socketOrigin, {
      path: runtime.socketPath,
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("data", (data: ExtendedCSGO) => {
      eventEmitter.emit("data", data);
      setGame(data);
    });

    socket.on("match", (matchData: Match) => {
      setMatch(matchData);
    });

    socket.on("bombExplode", () => {
      eventEmitter.emit("bombExplode");
    });

    socket.on("roundEnd", (result: ExtendedResult) => {
      eventEmitter.emit("roundEnd", result);
    });

    return () => {
      socket?.disconnect();
      socket = null;
      socketRef.current = null;
    };
  }, []);

  if (!game || !match) return null;

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Layout game={game} match={match} />} />
        <Route path="/cam/:id" element={<CamPage game={game} match={match} />} />
      </Routes>
    </div>
  );
};

const CamPage: React.FC<{ game: ExtendedCSGO; match: Match }> = ({ game, match }) => {
  const { id } = useParams<{ id: string }>();
  const camIndex = parseInt(id ?? "1", 10);

  const left = game.map.team_ct.physicalSide === "left" ? game.map.team_ct : game.map.team_t;
  const right = game.map.team_ct.physicalSide === "right" ? game.map.team_ct : game.map.team_t;

  const leftPlacements = match.teamOne.physicalSide === "left" ? match.teamOne.placements : match.teamTwo.placements;
  const rightPlacements = match.teamOne.physicalSide === "right" ? match.teamOne.placements : match.teamTwo.placements;

  const isRight = camIndex > 5;
  const index = isRight ? camIndex - 6 : camIndex - 1;
  const team = isRight ? right : left;
  const placements = isRight ? rightPlacements : leftPlacements;

  const steamid = placements?.[index];
  const player = game.players.find(p => p.steamid === steamid && p.team.id === team.id) ?? null;
  const observed = game.player?.steamid ?? "";

  return (
    <SingleCam
      player={player}
      observed={player?.steamid === observed}
      cameraIdentifier={`cam-${camIndex}`}
    />
  );
};

export default App;
