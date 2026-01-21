// Simplified card showing only citizenship information

import React from "react";
import { Ancestor } from "../types";
import { CitizenshipCalculationResult } from "../types/citizenship";
import { getCountryFlag, formatAcquisitionMethod } from "../utils/countryUtils";
import { formatDate } from "../services/citizenship/dateComparator";

interface CitizenshipCardProps {
  ancestor: Ancestor;
  citizenshipResult?: CitizenshipCalculationResult;
}

const CitizenshipCard: React.FC<CitizenshipCardProps> = ({
  ancestor,
  citizenshipResult,
}) => {
  const getDisplayName = (ancestor: Ancestor): string => {
    if (ancestor.firstName || ancestor.lastName) {
      return `${ancestor.firstName || ""} ${ancestor.lastName || ""}`.trim();
    }
    return "Person";
  };

  const displayName = getDisplayName(ancestor);
  const citizenCitizenships = citizenshipResult?.citizenships.filter((c) => c.isActive && c.status === "citizen") || [];
  const eligibleCitizenships = citizenshipResult?.citizenships.filter((c) => c.isActive && c.status === "eligible") || [];
  const inactiveCitizenships = citizenshipResult?.citizenships.filter((c) => !c.isActive) || [];

  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "16px",
        marginBottom: "12px",
        backgroundColor: "white",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      {/* Header with name and flags */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "12px",
          paddingBottom: "12px",
          borderBottom: "1px solid #eee",
        }}
      >
        <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>
          {displayName}
        </h3>
        {citizenCitizenships.length > 0 && (
          <div style={{ display: "flex", gap: "6px", fontSize: "24px" }}>
            {Array.from(new Set(citizenCitizenships.map((c) => c.country))).map(
              (country) => (
                <span key={country} title={country}>
                  {getCountryFlag(country)}
                </span>
              )
            )}
          </div>
        )}
      </div>

      {/* Citizen Citizenships */}
      {citizenCitizenships.length > 0 && (
        <div>
          {citizenCitizenships.map((citizenship) => (
            <div
              key={citizenship.id}
              style={{
                padding: "10px",
                marginBottom: "8px",
                backgroundColor: "#e8f5e9",
                borderRadius: "6px",
                border: "1px solid #4caf50",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "6px",
                }}
              >
                <span style={{ fontSize: "20px" }}>
                  {getCountryFlag(citizenship.country)}
                </span>
                <strong style={{ fontSize: "15px" }}>{citizenship.country}</strong>
                <span style={{
                  fontSize: "11px",
                  backgroundColor: "#4caf50",
                  color: "white",
                  padding: "2px 6px",
                  borderRadius: "3px",
                  fontWeight: "600"
                }}>
                  CITIZEN
                </span>
              </div>
              <div style={{ fontSize: "13px", color: "#555", lineHeight: "1.5" }}>
                <div>• {formatAcquisitionMethod(citizenship.acquisitionMethod)}</div>
                <div>• Acquired: {formatDate(citizenship.acquisitionDate)}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Eligible Citizenships */}
      {eligibleCitizenships.length > 0 && (
        <div style={{ marginTop: citizenCitizenships.length > 0 ? "12px" : "0" }}>
          {eligibleCitizenships.map((citizenship) => (
            <div
              key={citizenship.id}
              style={{
                padding: "10px",
                marginBottom: "8px",
                backgroundColor: "#fff3e0",
                borderRadius: "6px",
                border: "1px solid #ff9800",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "6px",
                }}
              >
                <span style={{ fontSize: "20px" }}>
                  {getCountryFlag(citizenship.country)}
                </span>
                <strong style={{ fontSize: "15px" }}>{citizenship.country}</strong>
                <span style={{
                  fontSize: "11px",
                  backgroundColor: "#ff9800",
                  color: "white",
                  padding: "2px 6px",
                  borderRadius: "3px",
                  fontWeight: "600"
                }}>
                  ELIGIBLE
                </span>
              </div>
              <div style={{ fontSize: "13px", color: "#555", lineHeight: "1.5" }}>
                <div>• {formatAcquisitionMethod(citizenship.acquisitionMethod)}</div>
                <div>• Eligible from: {formatDate(citizenship.acquisitionDate)}</div>
                {citizenship.eligibilityRequirements && citizenship.eligibilityRequirements.length > 0 && (
                  <div style={{ marginTop: "6px", paddingTop: "6px", borderTop: "1px solid #ffcc80" }}>
                    <div style={{ fontWeight: "600", marginBottom: "4px" }}>Requirements:</div>
                    {citizenship.eligibilityRequirements.map((req, idx) => (
                      <div key={idx}>
                        • {req.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No citizenship message */}
      {citizenCitizenships.length === 0 && eligibleCitizenships.length === 0 && inactiveCitizenships.length === 0 && (
        <div
          style={{
            padding: "12px",
            backgroundColor: "#f5f5f5",
            borderRadius: "6px",
            color: "#666",
            fontSize: "14px",
            fontStyle: "italic",
          }}
        >
          No citizenship information available
        </div>
      )}

      {/* Lost Citizenships */}
      {inactiveCitizenships.length > 0 && (
        <div style={{ marginTop: "12px" }}>
          <div
            style={{
              fontSize: "13px",
              color: "#666",
              marginBottom: "8px",
              fontWeight: "600",
            }}
          >
            Lost Citizenships:
          </div>
          {inactiveCitizenships.map((citizenship) => (
            <div
              key={citizenship.id}
              style={{
                padding: "10px",
                marginBottom: "8px",
                backgroundColor: "#ffebee",
                borderRadius: "6px",
                border: "1px solid #ef5350",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "6px",
                }}
              >
                <span style={{ fontSize: "20px" }}>
                  {getCountryFlag(citizenship.country)}
                </span>
                <strong style={{ fontSize: "15px" }}>{citizenship.country}</strong>
              </div>
              <div style={{ fontSize: "13px", color: "#555", lineHeight: "1.5" }}>
                <div>• {formatAcquisitionMethod(citizenship.acquisitionMethod)}</div>
                <div>• Acquired: {formatDate(citizenship.acquisitionDate)}</div>
                {citizenship.lossDate && (
                  <div>• Lost: {formatDate(citizenship.lossDate)}</div>
                )}
                {citizenship.lossReason && (
                  <div>
                    • Reason:{" "}
                    {citizenship.lossReason === "acquisition_other"
                      ? "Acquired other citizenship"
                      : citizenship.lossReason}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Warnings/Errors */}
      {citizenshipResult?.warnings && citizenshipResult.warnings.length > 0 && (
        <div
          style={{
            marginTop: "12px",
            padding: "10px",
            backgroundColor: "#fff3cd",
            borderRadius: "6px",
            border: "1px solid #ffc107",
            fontSize: "12px",
          }}
        >
          <div style={{ fontWeight: "600", marginBottom: "4px" }}>⚠️ Warnings:</div>
          {citizenshipResult.warnings.map((warning, index) => (
            <div key={index} style={{ color: "#856404" }}>
              • {warning}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CitizenshipCard;
