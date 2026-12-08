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

      {/* Tablet/Desktop (>= 700px): 300px menu card on the left + selected page on the right */}
      <div className="hidden min-[700px]:grid grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
        <div className="w-[300px]">
          <SettingsMasterColumn activeSection="appearance" />
        </div>
        <div className="min-w-0 w-full">
          <SettingsAppearanceContent />
        </div>
      </div>
    </div>
  );
};
