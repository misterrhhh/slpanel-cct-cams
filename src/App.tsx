import React, { useEffect, useState } from 'react';
import type { ExtendedCSGO, Match } from './types';
import Layout from './components/Layout/Layout';
import './App.css';
import { io } from 'socket.io-client';
import eventEmitter from './events/EventEmitter';

const SOCKET_SERVER_URL = 'http://localhost:1906';

// Create the socket without auto-connecting; connection is managed in the effect.
export const socket = io(SOCKET_SERVER_URL, {
  transports: ['websocket'],
  autoConnect: false,
});

const App: React.FC = () => {
  const [game, setGame] = useState<ExtendedCSGO | null>(null);
  const [match, setMatch] = useState<Match | null>(null);

  useEffect(() => {
    socket.connect();

    const handleData = (data: ExtendedCSGO) => {
      setGame(data);
    };

    const handleMatch = (matchData: Match) => {
      setMatch(matchData);
    };

    const handleBombExplode = () => {
      eventEmitter.emit('bombExplode');
    };

    const handleRoundEnd = (score: unknown) => {
      eventEmitter.emit('roundEnd', score);
    };

    socket.on('data', handleData);
    socket.on('match', handleMatch);
    socket.on('bombExplode', handleBombExplode);
    socket.on('roundEnd', handleRoundEnd);

    return () => {
      socket.off('data', handleData);
      socket.off('match', handleMatch);
      socket.off('bombExplode', handleBombExplode);
      socket.off('roundEnd', handleRoundEnd);
      socket.disconnect();
    };
  }, []);

  return (
    <div className="App">
      {/* Show a simple placeholder while waiting for socket data */}
      {(!game || !match) ? (
        <div className="App-loading">Waiting for match data…</div>
      ) : (
        <Layout game={game} match={match} />
      )}
    </div>
  );
};

export default App;
