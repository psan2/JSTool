import { useState, useMemo } from "react";
import AncestorModal from "./components/AncestorModal";
import BulkEditModal from "./components/BulkEditModal";
import Controls from "./components/Controls";
import { ErrorBoundary } from "./components/ErrorBoundary";
import FamilyTree from "./components/FamilyTree";
import FamilyTreeGraph from "./components/FamilyTreeGraph";
import Header from "./components/Header";
import ImportExportModal from "./components/ImportExportModal";
import NotificationContainer from "./components/NotificationContainer";
import { useFamilyTreeStorage } from "./hooks/useFamilyTreeStorage";
import { useNotification } from "./hooks/useNotification";
import { useAncestorHandlers } from "./hooks/useAncestorHandlers";
import { useCitizenshipCalculation } from "./hooks/useCitizenshipCalculation";
import { Ancestor } from "./types";
import { CitizenshipRuleSet } from "./types/citizenship";
import ukRulesJson from "./data/citizenship-rules/uk.json";
import italyRulesJson from "./data/citizenship-rules/italy.json";

function App() {
  const storage = useFamilyTreeStorage();
  const { notifications, showNotification, removeNotification } = useNotification();
  const ancestorHandlers = useAncestorHandlers();

  const [isImportExportModalOpen, setIsImportExportModalOpen] = useState(false);
  const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"graph" | "list">("graph");

  // Load citizenship rules
  const ruleCache = useMemo(() => {
    const cache = new Map<string, CitizenshipRuleSet>();
    const ukRules = ukRulesJson as CitizenshipRuleSet;
    const italyRules = italyRulesJson as CitizenshipRuleSet;
    cache.set(ukRules.country, ukRules);
    cache.set(italyRules.country, italyRules);
    return cache;
  }, []);

  // Calculate citizenships for all ancestors
  const { analysis } = useCitizenshipCalculation(storage.ancestors, ruleCache);

  // Handle any storage errors
  if (storage.error) {
    console.error("Storage error:", storage.error);
  }

  const handleClearAll = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all data? This action cannot be undone."
      )
    ) {
      storage.clearAllData();
      showNotification("All data cleared.", "success");
    }
  };

  const handleImportData = (data: string) => {
    let success = false;

    // Try to import as URL first
    if (data.includes("://")) {
      success = storage.importFromUrl(data);
    } else {
      // Try as base64 encoded data
      success = storage.importFromBase64(data);
    }

    if (success) {
      showNotification("Data imported successfully!", "success");
      setIsImportExportModalOpen(false);
    } else {
      showNotification(
        "Failed to import data. Please check the format.",
        "error"
      );
    }
  };

  const handleCopyUrl = async (includeIdentifyingInfo: boolean = false) => {
    try {
      const url = storage.exportAsUrl(includeIdentifyingInfo);
      await navigator.clipboard.writeText(url);
      showNotification("Shareable URL copied to clipboard!", "success");
    } catch {
      showNotification("Failed to copy URL to clipboard.", "error");
    }
  };

  const handleCopyData = async (includeIdentifyingInfo: boolean = false) => {
    try {
      const data = storage.exportAsBase64(includeIdentifyingInfo);
      await navigator.clipboard.writeText(data);
      showNotification("Data string copied to clipboard!", "success");
    } catch {
      showNotification("Failed to copy data to clipboard.", "error");
    }
  };

  const handleCopyJson = async () => {
    try {
      const jsonData = storage.exportData();
      await navigator.clipboard.writeText(jsonData);
      showNotification("JSON data copied to clipboard!", "success");
    } catch {
      showNotification("Failed to copy JSON to clipboard.", "error");
    }
  };

  const handleGetExportData = (includeIdentifyingInfo: boolean = false): string => {
    return storage.exportAsBase64(includeIdentifyingInfo);
  };

  return (
    <ErrorBoundary>
      <div className="container">
        <Header />

        <Controls
          onAddAncestor={ancestorHandlers.handleAddAncestor}
          onBulkEdit={() => setIsBulkEditModalOpen(true)}
          onImport={() => setIsImportExportModalOpen(true)}
          onExportUrl={handleCopyUrl}
          onExportBase64={handleCopyData}
          onExportJson={handleCopyJson}
          onClearAll={handleClearAll}
        />

        {/* View Toggle */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '10px',
          marginBottom: '20px'
        }}>
          <button
            className={`btn ${viewMode === 'graph' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('graph')}
          >
            📊 Graph View
          </button>
          <button
            className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('list')}
          >
            🛂 Citizenship View
          </button>
        </div>

        {viewMode === 'graph' ? (
          <FamilyTreeGraph
            ancestors={storage.ancestors}
            onEditAncestor={ancestorHandlers.handleEditAncestor}
            onDeleteAncestor={ancestorHandlers.handleDeleteAncestor}
            onAddParent={ancestorHandlers.handleAddParent}
            onAddChild={ancestorHandlers.handleAddChild}
          />
        ) : (
          <FamilyTree
            ancestors={storage.ancestors}
            onEditAncestor={ancestorHandlers.handleEditAncestor}
            onDeleteAncestor={ancestorHandlers.handleDeleteAncestor}
            citizenshipAnalysis={analysis}
          />
        )}

        {ancestorHandlers.isAncestorModalOpen && (
          <AncestorModal
            ancestor={ancestorHandlers.editingAncestor}
            availablePartners={storage.ancestors}
            onSave={ancestorHandlers.handleSaveAncestor}
            onClose={ancestorHandlers.handleCloseModal}
          />
        )}

        {isBulkEditModalOpen && (
          <BulkEditModal
            ancestors={storage.ancestors}
            onSave={(updatedAncestors: Ancestor[]) => {
              if (storage.batchUpdateAncestors(updatedAncestors)) {
                showNotification("Bulk changes saved successfully!", "success");
                setIsBulkEditModalOpen(false);
              } else {
                showNotification("Failed to save bulk changes.", "error");
              }
            }}
            onClose={() => setIsBulkEditModalOpen(false)}
          />
        )}

        {isImportExportModalOpen && (
          <ImportExportModal
            onImport={handleImportData}
            onCopyUrl={handleCopyUrl}
            onCopyData={handleCopyData}
            onGetExportData={handleGetExportData}
            onClose={() => setIsImportExportModalOpen(false)}
          />
        )}

        <NotificationContainer
          notifications={notifications}
          onRemove={removeNotification}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
