import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  CheckSquare,
  Download,
  Hotel,
  Sparkles,
  Wallet,
} from 'lucide-react';
import {
  updateReminderPreferences,
  useReminderPreferences,
  useReminderRuntimeState,
  type ReminderType,
} from '../../db/settingsStorage';
import { formatLastBackupLabel } from '../reminders/reminderEngine';
import { useOnboardingAndReminders } from '../onboarding/OnboardingAndRemindersProvider';
import { GlassButton, GlassCard, GlassChip, GlassSwitch } from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

export const SettingsRemindersContent: React.FC = () => {
  const { prefs } = useReminderPreferences();
  const { state: runtimeState } = useReminderRuntimeState();
  const {
    openReminderPreview,
    requestBrowserNotifications,
    permissionState,
  } = useOnboardingAndReminders();
  const [requesting, setRequesting] = useState(false);

  const handleMasterToggle = async (checked: boolean) => {
    await updateReminderPreferences({ masterEnabled: checked });
    if (checked && permissionState === 'default') {
      await requestBrowserNotifications();
    }
  };

  const handleCategoryToggle = async (key: ReminderType, checked: boolean) => {
    await updateReminderPreferences({ [key]: checked });
  };

  const handleRequestPermission = async () => {
    setRequesting(true);
    try {
      await requestBrowserNotifications();
      await updateReminderPreferences({ permissionPromptShown: true });
    } finally {
      setRequesting(false);
    }
  };

  const permissionChip =
    permissionState === 'granted' ? (
      <GlassChip
        tone="success"
        icon={<CheckCircle2 size={13} strokeWidth={2} />}
        label="Browser alerts allowed"
      />
    ) : permissionState === 'denied' ? (
      <GlassChip tone="warning" label="Blocked in browser" />
    ) : permissionState === 'unsupported' ? (
      <GlassChip tone="neutral" label="In-app glass alerts" />
    ) : (
      <GlassChip tone="accent" label="Permission not requested" />
    );

  return (
    <div className="grid grid-cols-1 min-[1101px]:grid-cols-2 gap-4 items-start min-w-0">
      {/* Reminder Categories & Permission Card */}
      <GlassCard padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                color: 'var(--tm-accent)',
              }}
            >
              <Bell size={18} strokeWidth={2} />
            </span>
            <div>
              <h2
                className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
                style={{ fontFamily: 'var(--tm-font-heading)' }}
              >
                Reminders
              </h2>
              <p className="text-[12px] font-medium text-[var(--tm-text-secondary)]">
                Gentle local notifications &amp; glass prompts
              </p>
            </div>
          </div>
          {permissionChip}
        </div>

        <GlassSwitch
          checked={prefs.masterEnabled}
          onChange={(checked) => void handleMasterToggle(checked)}
          label="Enable Tripmate reminders"
          description="Show in-app glass reminders and browser notifications when permitted"
        />

        {permissionState === 'default' && (
          <GlassButton
            variant="tinted"
            fullWidth
            loading={requesting}
            startIcon={<Bell size={16} strokeWidth={2} />}
            onClick={handleRequestPermission}
          >
            Allow Browser Notifications
          </GlassButton>
        )}

        <div className="h-px bg-[var(--tm-glass-border)] opacity-70" />

        <div className="flex flex-col gap-4">
          <span className="tm-label text-[var(--tm-text-secondary)]">
            Reminder Types
          </span>

          <div className="flex items-center gap-3">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                color: 'var(--tm-accent)',
              }}
            >
              <Hotel size={17} strokeWidth={2} />
            </span>
            <GlassSwitch
              className="flex-1"
              checked={prefs.checkin}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('checkin', checked)}
              label="Check-in reminders"
              description="Alert on the day your hotel check-in opens (e.g. 3:00 PM)"
            />
          </div>

          <div className="flex items-center gap-3">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                color: 'var(--tm-accent)',
              }}
            >
              <CheckSquare size={17} strokeWidth={2} />
            </span>
            <GlassSwitch
              className="flex-1"
              checked={prefs.packing}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('packing', checked)}
              label="Packing reminders"
              description="Remind the night before departure if items remain unpacked"
            />
          </div>

          <div className="flex items-center gap-3">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                color: 'var(--tm-accent)',
              }}
            >
              <Wallet size={17} strokeWidth={2} />
            </span>
            <GlassSwitch
              className="flex-1"
              checked={prefs.budget}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('budget', checked)}
              label="Budget alerts (80%+)"
              description="Alert when spending reaches 80% of a trip budget with daily allowance"
            />
          </div>

          <div className="flex items-center gap-3">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                color: 'var(--tm-accent)',
              }}
            >
              <Download size={17} strokeWidth={2} />
            </span>
            <GlassSwitch
              className="flex-1"
              checked={prefs.backup}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('backup', checked)}
              label="Backup reminders"
              description={`Prompt when no JSON backup exists or after 7 days · ${formatLastBackupLabel(runtimeState.lastBackupAt)}`}
            />
          </div>
        </div>
      </GlassCard>

      {/* Preview Card */}
      <GlassCard padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <Sparkles size={18} strokeWidth={2} />
          </span>
          <div>
            <h2
              className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              Preview Alerts
            </h2>
            <p className="text-[12px] font-medium text-[var(--tm-text-secondary)]">
              Test any reminder dialog or budget toast layout right away
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <GlassChip
            label="Permission prompt"
            icon={<Bell size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('permission')}
          />
          <GlassChip
            label="Check-in today"
            icon={<Hotel size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('checkin')}
          />
          <GlassChip
            label="Pack tonight"
            icon={<CheckSquare size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('packing')}
          />
          <GlassChip
            label="80% budget"
            icon={<Wallet size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('budget')}
          />
          <GlassChip
            label="Back up trips"
            icon={<Download size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('backup')}
          />
        </div>
      </GlassCard>
    </div>
  );
};

export const SettingsRemindersPage: React.FC = () => (
  <SettingsSplitLayout activeSection="reminders">
    <SettingsRemindersContent />
  </SettingsSplitLayout>
);
