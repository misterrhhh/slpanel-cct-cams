import React from 'react';
import type { ExtendedCSGO, Match } from '../../types';
import "./layout.scss";
import Footers from '../Footer/Footers';

interface Props {
    game: ExtendedCSGO | null,
    match: Match | null
}

const Layout: React.FC<Props> = ({ game, match }) => {


    if (!match || !game) return null;

    return (
        <div className="layout">
            <Footers game={game} match={match} />
        </div>
    )
}

export default Layout;