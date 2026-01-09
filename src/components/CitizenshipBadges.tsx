// Component to display citizenship status badges

import React from "react";
import { getCountryFlag } from "../utils/countryUtils";

interface CitizenshipBadgesProps {
  countries: string[];
  size?: "small" | "medium" | "large";
  showTooltip?: boolean;
}

const CitizenshipBadges: React.FC<CitizenshipBadgesProps> = ({
  countries,
  size = "medium",
  showTooltip = true,
}) => {
  if (countries.length === 0) {
    return null;
  }

  const sizeMap = {
    small: "16px",
    medium: "20px",
    large: "24px",
  };

  const fontSize = sizeMap[size];

  return (
    <div
      style={{
        display: "flex",
        gap: "4px",
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      {countries.map((country) => (
        <span
          key={country}
          style={{
            fontSize,
            lineHeight: 1,
            cursor: showTooltip ? "help" : "default",
          }}
          title={showTooltip ? country : undefined}
          role="img"
          aria-label={`${country} citizenship`}
        >
          {getCountryFlag(country)}
        </span>
      ))}
    </div>
  );
};

export default CitizenshipBadges;
