import React from "react";
import * as Weapons from "./../../assets/Weapons";

interface IProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	weapon: string;
	active: boolean;
	isGrenade?: boolean;
}
const WeaponImage = ({ weapon, active, isGrenade, ...rest }: IProps) => {
	const weaponId = weapon.replace("weapon_", "");
	const weaponSrc = (Weapons as Record<string, string>)[weaponId];
	const { className, alt, ...imgProps } = rest;
	if (!weaponSrc) return null;
	return (
		<img
			src={weaponSrc}
			alt={alt ?? weaponId}
			className={`${active ? "active" : ""} weapon ${isGrenade ? "grenade" : ""
				} ${className || ""}`}
			{...imgProps}
		/>
	);
};

export default React.memo(WeaponImage);
