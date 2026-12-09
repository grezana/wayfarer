import React from 'react';
import { SettingsMasterColumn } from './SettingsMasterColumn';
import { SettingsAppearanceContent } from './SettingsAppearancePage';

export const SettingsPage: React.FC = () => {
  return (
    <div className="w-full min-w-0">
      {/* Phone (< 700px): Account & Sync + Grouped Menu List */}
      <div className="min-[700px]:hidden">
        <SettingsMasterColumn highlightActiveOnDesktop={false} />
      </div>

      {/* Tablet/Desktop (>= 700px): 310px tablet / 380px desktop menu card + detail pane */}
      <div className="hidden min-[700px]:grid grid-cols-[310px_minmax(0,1fr)] min-[1101px]:grid-cols-[380px_minmax(0,1fr)] gap-5 min-[1101px]:gap-[28px] items-start">
        <div className="w-[310px] min-[1101px]:w-[380px]">
          <SettingsMasterColumn activeSection="appearance" />
        </div>
        <div className="min-w-0 w-full">
          <SettingsAppearanceContent />
        </div>
      </div>
    </div>
  );
};
