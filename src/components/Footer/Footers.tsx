import React, { useEffect, useRef, useState } from 'react';
import type { ExtendedCSGO, ExtendedPlayer, Match } from '../../types';
import "./footers.scss"
import * as I from "csgogsi";

import confetti from "./../../assets/anims/confetti2.webm"
import explosion from "./../../assets/anims/explosion.webm"
import eventEmitter from '../../events/EventEmitter';


interface Props {
    game: ExtendedCSGO,
    match: Match
}

const Footers: React.FC<Props> = ({ game, match }) => {

    const left = game.map.team_ct.physicalSide === "left" ? game.map.team_ct : game.map.team_t
    const right = game.map.team_ct.physicalSide === "right" ? game.map.team_ct : game.map.team_t

    

    const leftPlayers = game.players.filter(p => p.team.id === left.id)
    const rightPlayers = game.players.filter(p => p.team.id === right.id)
    console.log(leftPlayers)


    const leftPlacements = match.teamOne.physicalSide === "left" ? match.teamOne.placements : match.teamTwo.placements
    const rightPlacements = match.teamOne.physicalSide === "right" ? match.teamOne.placements : match.teamTwo.placements

    let observed = game.player?.steamid ?? ""

    return (
        <div className="footers">
            <FooterTeam players={leftPlayers} orientation={left.physicalSide ?? "left"} side={left.side} placements={leftPlacements} observed={observed} />
            <FooterTeam players={rightPlayers} orientation={right.physicalSide ?? "right"} side={right.side} placements={rightPlacements} observed={observed} />
        </div>
    )
}

interface TeamProps {
    players: ExtendedPlayer[],
    orientation: "left" | "right",
    side: "CT" | "T",
    placements: string[],
    observed: string
}

const FooterTeam: React.FC<TeamProps> = ({ players, orientation, side, placements, observed }) => {

    const [showWinner, setShowWinner] = useState(false);
    const [result, setResult] = useState<I.Score | null>(null)

    const [showExplosion, setShowExplosion] = useState(false);

    const confettiRef = useRef<HTMLVideoElement>(null);
    const explosionRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (showWinner && confettiRef.current) {
            confettiRef.current.currentTime = 0;
            confettiRef.current.play().catch(err => console.log("autoplay blocked", err));
        }
    }, [showWinner]);

    useEffect(() => {
        if (showExplosion && explosionRef.current) {
            explosionRef.current.currentTime = 0;
            explosionRef.current.play().catch(err => console.log("autoplay blocked", err));
        }
    }, [showExplosion]);




    //Triggers
    useEffect(() => {
        eventEmitter.on("roundEnd", (result: I.Score) => {
            setResult(result);
            setShowWinner(true)

            setTimeout(() => {
                setShowWinner(false);
            }, 6000);
        });

        return () => {
            eventEmitter.off("roundEnd", () => { });
        };
    }, []);

    useEffect(() => {
        eventEmitter.on("bombExplode", () => {
            setShowExplosion(true);

        setTimeout(() => {
            setShowExplosion(false);
        }, 4000);
        });

        return () => {
            eventEmitter.off("bombExplode", () => { });
        };
    }, []);



    if (!placements || placements.length < 5) return null;

    const orderedPlayers = placements.map((steamid) =>
        players.find((p) => p.steamid === steamid) || null
    );

    const hasMissingPlayer = orderedPlayers.some((p) => p === null);







    if (hasMissingPlayer) return null;

    return (
        <div className={`footer-team ${orientation} ${side}`}>
            <div className="footer-players">
                {orderedPlayers.map((player) => (
                    <FooterPlayer player={player} observed={player?.steamid === observed} />
                ))}
            </div>
            <div className={`footer-win ${showWinner && result?.winner.side === side ? "show" : "hide"}`}>
                <video
                    ref={confettiRef}
                    src={confetti}
                    className='fw-confetti'
                    muted
                    preload="auto"
                />
                <div className="fw-name">{result?.winner.name}</div>
            </div>
            <div className={`footer-explosion ${showExplosion ? "show" : "hide"}`}>
                <video
                    ref={explosionRef}
                    src={explosion}
                    className='fe-video'
                    muted
                    preload="auto"
                    controls
                />
            </div>
        </div>
    )
}

interface PlayerProps {
    player: ExtendedPlayer | null,
    observed: boolean
}

const FooterPlayer: React.FC<PlayerProps> = ({ player, observed }) => {
    if (!player) return null;



    let health = player.state.health
    let armor = player.state.armor
    let helmet = player.state.helmet


    return (
        <div className={`footer-player ${health === 0 ? "dead" : ""} ${observed ? "observed" : ""}`}>
            <div className="fp-frame">
                <div className="fp-bar" style={{ height: `${health}%` }}></div>
            </div>
            <div className="fp-avatar"><img src={player.avatar ?? ""} /></div>
            {player.avatar !== "" &&
                <div className="fp-camera">
                    <iframe allow="document-domain;encrypted-media;sync-xhr;usb;web-share;cross-origin-isolated;midi *;geolocation;camera *;microphone *;fullscreen;picture-in-picture;display-capture;accelerometer;autoplay;gyroscope;screen-wake-lock;"
                        src={player.camera}>
                    </iframe>
                </div>
            }
            <div className="fp-fog"></div>
            <div className="fp-name">{player.name}</div>
            <div className="fp-team"><img src={player.team.logo ?? ""} /></div>
            <div className="fp-health">{health}</div>
            <div className={`fp-armor ${!health || !armor ? "armor-none" : (helmet ? "armor-helmet" : "armor-full")}`}></div>
            <div className="fp-border"></div>

            <div className="fp-skull"></div>
        </div>
    )
}

export default Footers;