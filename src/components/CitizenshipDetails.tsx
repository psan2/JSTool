// Component to display detailed citizenship information

import React, { useState } from "react";
import { CitizenshipCalculationResult } from "../types/citizenship";
import { getCountryFlag, formatAcquisitionMethod } from "../utils/countryUtils";
import { formatDate } from "../services/citizenship/dateComparator";

interface CitizenshipDetailsProps {
  result: CitizenshipCalculationResult | undefined;
}

const CitizenshipDetails: React.FC<CitizenshipDetailsProps> = ({ result }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!result || result.citizenships.length === 0) {
    return null;
  }

  const citizenCitizenships = result.citizenships.filter((c) => c.isActive && c.status === "citizen");
  const eligibleCitizenships = result.citizenships.filter((c) => c.isActive && c.status === "eligible");
  const inactiveCitizenships = result.citizenships.filter((c) => !c.isActive);
  const activeCitizenships = [...citizenCitizenships, ...eligibleCitizenships];

  return (
    <div className="detail-group">
      <h4
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          cursor: "pointer",
          userSelect: "none",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span>{isExpanded ? "▼" : "▶"}</span>
        Citizenship Status
        {activeCitizenships.length > 0 && (
          <span
            style={{
              fontSize: "12px",
              color: "#27ae60",
              fontWeight: "normal",
            }}
          >
            ({activeCitizenships.length} active)
          </span>
        )}
      </h4>

      {isExpanded && (
        <div style={{ marginTop: "8px" }}>
          {/* Citizen Citizenships */}
          {citizenCitizenships.length > 0 && (
            <div style={{ marginBottom: "12px" }}>
              {citizenCitizenships.map((citizenship) => (
                <div
                  key={citizenship.id}
                  style={{
                    padding: "8px",
                    marginBottom: "8px",
                    backgroundColor: "#e8f5e9",
                    borderRadius: "4px",
                    border: "1px solid #27ae60",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "4px",
                    }}
                  >
                    <span style={{ fontSize: "20px" }}>
                      {getCountryFlag(citizenship.country)}
                    </span>
                    <strong>{citizenship.country}</strong>
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#27ae60",
                        backgroundColor: "#c8e6c9",
                        padding: "2px 6px",
                        borderRadius: "3px",
                        fontWeight: "600",
                      }}
                    >
                      CITIZEN
                    </span>
                  </div>
                  <div style={{ fontSize: "12px", color: "#555" }}>
                    <div>
                      • Method: {formatAcquisitionMethod(citizenship.acquisitionMethod)}
                    </div>
                    <div>• Acquired: {formatDate(citizenship.acquisitionDate)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Eligible Citizenships */}
          {eligibleCitizenships.length > 0 && (
            <div style={{ marginBottom: "12px" }}>
              {eligibleCitizenships.map((citizenship) => (
                <div
                  key={citizenship.id}
                  style={{
                    padding: "8px",
                    marginBottom: "8px",
                    backgroundColor: "#fff3e0",
                    borderRadius: "4px",
                    border: "1px solid #ff9800",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "4px",
                    }}
                  >
                    <span style={{ fontSize: "20px" }}>
                      {getCountryFlag(citizenship.country)}
                    </span>
                    <strong>{citizenship.country}</strong>
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#e65100",
                        backgroundColor: "#ffcc80",
                        padding: "2px 6px",
                        borderRadius: "3px",
                        fontWeight: "600",
                      }}
                    >
                      ELIGIBLE
                    </span>
                  </div>
                  <div style={{ fontSize: "12px", color: "#555" }}>
                    <div>
                      • Method: {formatAcquisitionMethod(citizenship.acquisitionMethod)}
                    </div>
                    <div>• Eligible from: {formatDate(citizenship.acquisitionDate)}</div>
                    {citizenship.eligibilityRequirements && citizenship.eligibilityRequirements.length > 0 && (
                      <div style={{ marginTop: "6px", paddingTop: "6px", borderTop: "1px solid #ffcc80" }}>
                        <div style={{ fontWeight: "600", marginBottom: "2px" }}>Requirements:</div>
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

          {/* Inactive Citizenships */}
          {inactiveCitizenships.length > 0 && (
            <div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#666",
                  marginBottom: "8px",
                  fontWeight: "bold",
                }}
              >
                Lost Citizenships:
              </div>
              {inactiveCitizenships.map((citizenship) => (
                <div
                  key={citizenship.id}
                  style={{
                    padding: "8px",
                    marginBottom: "8px",
                    backgroundColor: "#ffebee",
                    borderRadius: "4px",
                    border: "1px solid #e74c3c",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "4px",
                    }}
                  >
                    <span style={{ fontSize: "20px" }}>
                      {getCountryFlag(citizenship.country)}
                    </span>
                    <strong>{citizenship.country}</strong>
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#e74c3c",
                        backgroundColor: "#ffcdd2",
                        padding: "2px 6px",
                        borderRadius: "3px",
                      }}
                    >
                      Lost
                    </span>
                  </div>
                  <div style={{ fontSize: "12px", color: "#555" }}>
                    <div>
                      • Method: {formatAcquisitionMethod(citizenship.acquisitionMethod)}
                    </div>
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

          {/* Warnings and Errors */}
          {result.warnings && result.warnings.length > 0 && (
            <div
              style={{
                marginTop: "8px",
                padding: "8px",
                backgroundColor: "#fff3cd",
                borderRadius: "4px",
                border: "1px solid #ffc107",
              }}
            >
              <div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                ⚠️ Warnings:
              </div>
              {result.warnings.map((warning, index) => (
                <div key={index} style={{ fontSize: "11px", color: "#856404" }}>
                  • {warning}
                </div>
              ))}
            </div>
          )}

          {result.errors && result.errors.length > 0 && (
            <div
              style={{
                marginTop: "8px",
                padding: "8px",
                backgroundColor: "#f8d7da",
                borderRadius: "4px",
                border: "1px solid #dc3545",
              }}
            >
              <div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                ❌ Errors:
              </div>
              {result.errors.map((error, index) => (
                <div key={index} style={{ fontSize: "11px", color: "#721c24" }}>
                  • {error}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CitizenshipDetails;
