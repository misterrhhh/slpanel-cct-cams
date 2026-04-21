import React from 'react';
import type { ExtendedCSGO, Match } from '../../types';
import "./layout.scss";
import Cams from '../Cams/Cams';

interface Props {
    game: ExtendedCSGO | null,
    match: Match | null
}

const Layout: React.FC<Props> = ({ game, match }) => {


    if (!match || !game) return null;

    /*
    console.log(game.players.map((player, index) => {
        return {
            name: player.name,
            steamid: player.steamid
        }
    }))
    */

    return (
        <div className="layout">
            <Cams game={game} match={match} />
        </div>
    )
}

export default Layout;