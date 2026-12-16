import React from 'react';
import { SettingsMasterColumn } from './SettingsMasterColumn';
import { SettingsGeneralContent } from './SettingsGeneralPage';

export const SettingsPage: React.FC = () => {
  return (
    <div className="w-full min-w-0">
      {/* Phone (< 700px): Account & Sync + Grouped Menu List */}
      <div className="min-[700px]:hidden">
        <SettingsMasterColumn highlightActiveOnDesktop={false} />
      </div>

      {/* Tablet/Desktop (>= 700px): 248px portrait / 300px left menu card + detail pane */}
      <div className="hidden min-[700px]:grid grid-cols-[248px_minmax(0,1fr)] min-[900px]:grid-cols-[300px_minmax(0,1fr)] gap-5 min-[1101px]:gap-[28px] items-start">
        <div className="w-[248px] min-[900px]:w-[300px]">
          <SettingsMasterColumn activeSection="general" />
        </div>
        <div className="min-w-0 w-full">
          <SettingsGeneralContent />
        </div>
      </div>
    </div>
  );
};
