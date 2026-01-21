import React, { useState } from 'react';
import Modal from './Modal';

interface ImportExportModalProps {
  onImport: (data: string) => void;
  onCopyUrl: (includeIdentifyingInfo: boolean) => void;
  onCopyData: (includeIdentifyingInfo: boolean) => void;
  onGetExportData: (includeIdentifyingInfo: boolean) => string;
  onClose: () => void;
}

const ImportExportModal: React.FC<ImportExportModalProps> = ({
  onImport,
  onCopyUrl,
  onCopyData,
  onGetExportData,
  onClose
}) => {
  const [importData, setImportData] = useState('');
  const [includeIdentifyingInfo, setIncludeIdentifyingInfo] = useState(false);

  // Get export data based on current checkbox state
  const exportData = onGetExportData(includeIdentifyingInfo);

  const handleImport = () => {
    if (!importData.trim()) {
      alert('Please enter data to import.');
      return;
    }
    onImport(importData.trim());
    setImportData('');
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (checked) {
      const confirmed = window.confirm(
        '⚠️ WARNING: Including identifying information will export real names.\n\n' +
        'This data could identify individuals in your family tree. ' +
        'Only enable this if you trust where you\'re sharing this data.\n\n' +
        'Do you want to proceed?'
      );
      if (confirmed) {
        setIncludeIdentifyingInfo(true);
      }
    } else {
      setIncludeIdentifyingInfo(false);
    }
  };

  return (
    <Modal title="Import/Export Data" onClose={onClose}>
      <div className="export-section">
        <h3>Export Options</h3>

        <div style={{
          marginBottom: '16px',
          padding: '12px',
          backgroundColor: '#f8f9fa',
          borderRadius: '4px',
          border: '1px solid #ddd'
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            fontSize: '14px'
          }}>
            <input
              type="checkbox"
              checked={includeIdentifyingInfo}
              onChange={(e) => handleCheckboxChange(e.target.checked)}
              style={{ marginRight: '8px', cursor: 'pointer' }}
            />
            <span>
              Include identifying information (real names)
              {includeIdentifyingInfo && (
                <span style={{
                  marginLeft: '8px',
                  color: '#e74c3c',
                  fontWeight: 'bold'
                }}>
                  ⚠️ ENABLED
                </span>
              )}
            </span>
          </label>
          <div style={{
            marginTop: '8px',
            fontSize: '12px',
            color: '#666',
            fontStyle: 'italic'
          }}>
            {includeIdentifyingInfo
              ? '⚠️ Exports will include real names'
              : '✓ Exports will use relationship names (Parent, Grandparent, etc.)'}
          </div>
        </div>

        <button
          className="btn btn-secondary"
          onClick={() => onCopyUrl(includeIdentifyingInfo)}
        >
          Shareable URL (default)
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => onCopyData(includeIdentifyingInfo)}
        >
          Shareable Data String (Base64)
        </button>
        <textarea
          className="export-data"
          value={exportData}
          readOnly
          placeholder="Your encoded data will appear here..."
        />
      </div>

      <div className="import-section">
        <h3>Import Data</h3>
        <textarea
          className="import-data"
          value={importData}
          onChange={(e) => setImportData(e.target.value)}
          placeholder="Paste your encoded data or URL here..."
        />
        <button className="btn btn-primary" onClick={handleImport}>
          Import
        </button>
      </div>
    </Modal>
  );
};

export default ImportExportModal;
