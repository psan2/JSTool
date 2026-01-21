import React from 'react';
import { Ancestor } from '../types';
import { FamilyTreeCitizenshipAnalysis } from '../types/citizenship';
import CitizenshipCard from './CitizenshipCard';

interface FamilyTreeProps {
  ancestors: Ancestor[];
  onEditAncestor: (ancestor: Ancestor) => void;
  onDeleteAncestor: (id: string) => void;
  citizenshipAnalysis?: FamilyTreeCitizenshipAnalysis | null;
}

const FamilyTree: React.FC<FamilyTreeProps> = ({
  ancestors,
  onEditAncestor,
  onDeleteAncestor,
  citizenshipAnalysis
}) => {
  if (ancestors.length === 0) {
    return (
      <div className="family-tree">
        <div className="ancestors-container">
          <p className="empty-state">No ancestors added yet. Click "Add Ancestor" to get started.</p>
        </div>
      </div>
    );
  }

  // Sort ancestors by creation date
  const sortedAncestors = [...ancestors].sort((a, b) => {
    return a.createdAt - b.createdAt;
  });

  return (
    <div className="family-tree">
      <div className="ancestors-container">
        {sortedAncestors.map(ancestor => {
          const result = citizenshipAnalysis?.results.get(ancestor.id);

          return (
            <CitizenshipCard
              key={ancestor.id}
              ancestor={ancestor}
              citizenshipResult={result}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FamilyTree;
