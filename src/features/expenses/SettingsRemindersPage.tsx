import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  CheckSquare,
  Download,
  Hotel,
  MessageSquare,
  Pencil,
  Sparkles,
  UserPlus,
  Wallet,
} from 'lucide-react';
import {
  recordCollabNotifWatermark,
  updateReminderPreferences,
  useReminderPreferences,
  useReminderRuntimeState,
  type ReminderType,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import { formatLastBackupLabel } from '../reminders/reminderEngine';
import { useOnboardingAndReminders } from '../onboarding/OnboardingAndRemindersProvider';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL10Switch,
  EL14IconTile,
} from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

export const SettingsRemindersContent: React.FC = () => {
  const { user } = useAuth();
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

  const handleCollabToggle = async (
    key: 'collabNewMember' | 'collabCommentOnMyStop' | 'collabChangesToMyItems',
    checked: boolean
  ) => {
    if (checked) {
      await recordCollabNotifWatermark(Date.now());
      if (permissionState === 'default') {
        await requestBrowserNotifications();
      }
    }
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
      <EL02Chip
        tone="success"
        icon={<CheckCircle2 size={13} strokeWidth={2} />}
        label="Browser alerts allowed"
      />
    ) : permissionState === 'denied' ? (
      <EL02Chip tone="warning" label="Blocked in browser" />
    ) : permissionState === 'unsupported' ? (
      <EL02Chip tone="neutral" label="In-app glass alerts" />
    ) : (
      <EL02Chip tone="accent" label="Permission not requested" />
    );

  return (
    <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
      {/* Reminder Categories & Permission Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <EL14IconTile>
              <Bell size={18} strokeWidth={2} />
            </EL14IconTile>
            <div>
              <h2 className="section text-[var(--t)]">
                Reminders
              </h2>
              <p className="text-[12px] font-medium text-[var(--t2)]">
                Gentle local notifications &amp; glass prompts
              </p>
            </div>
          </div>
          {permissionChip}
        </div>

        <EL10Switch
          checked={prefs.masterEnabled}
          onChange={(checked) => void handleMasterToggle(checked)}
          label="Enable Tripmate reminders"
          description="Show in-app glass reminders and browser notifications when permitted"
        />

        {permissionState === 'default' && (
          <EL01Button
            variant="tinted"
            fullWidth
            loading={requesting}
            startIcon={<Bell size={16} strokeWidth={2} />}
            onClick={handleRequestPermission}
          >
            Allow Browser Notifications
          </EL01Button>
        )}

        <div className="h-px bg-[var(--glass-b)] opacity-70" />

        <div className="flex flex-col gap-4">
          <span className="label">
            Reminder Types
          </span>

          <div className="flex items-center gap-3">
            <EL14IconTile>
              <Hotel size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1"
              checked={prefs.checkin}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('checkin', checked)}
              label="Check-in reminders"
              description="Alert on the day your hotel check-in opens (e.g. 3:00 PM)"
            />
          </div>

          <div className="flex items-center gap-3">
            <EL14IconTile>
              <CheckSquare size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1"
              checked={prefs.packing}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('packing', checked)}
              label="Packing reminders"
              description="Remind the night before departure if items remain unpacked"
            />
          </div>

          <div className="flex items-center gap-3">
            <EL14IconTile>
              <Wallet size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1"
              checked={prefs.budget}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('budget', checked)}
              label="Budget alerts (80%+)"
              description="Alert when spending reaches 80% of a trip budget with daily allowance"
            />
          </div>

          <div className="flex items-center gap-3">
            <EL14IconTile>
              <Download size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1"
              checked={prefs.backup}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('backup', checked)}
              label="Backup reminders"
              description={`Prompt when no JSON backup exists or after 7 days · ${formatLastBackupLabel(runtimeState.lastBackupAt)}`}
            />
          </div>

          <div className="h-px bg-[var(--glass-b)] opacity-70 my-1" />

          <div className="flex items-center justify-between gap-2">
            <span className="label">Shared Trip Alerts (Opt-in)</span>
            {!user && (
              <span className="text-[11px] font-medium text-[var(--t2)]">
                Sign in to sync alerts
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <EL14IconTile>
              <UserPlus size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1"
              checked={prefs.collabNewMember}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCollabToggle('collabNewMember', checked)}
              label="New trip members"
              description="Notify when someone accepts an invite and joins a shared trip"
            />
          </div>

          <div className="flex items-center gap-3">
            <EL14IconTile>
              <MessageSquare size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1"
              checked={prefs.collabCommentOnMyStop}
              disabled={!prefs.masterEnabled}
              onChange={(checked) =>
                void handleCollabToggle('collabCommentOnMyStop', checked)
              }
              label="Comments on my stops"
              description="Notify when a collaborator comments on a stop you added or edited"
            />
          </div>

          <div className="flex items-center gap-3">
            <EL14IconTile>
              <Pencil size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1"
              checked={prefs.collabChangesToMyItems}
              disabled={!prefs.masterEnabled}
              onChange={(checked) =>
                void handleCollabToggle('collabChangesToMyItems', checked)
              }
              label="Changes to my items"
              description="Notify when someone edits or removes your stops, expenses, or packing items"
            />
          </div>
        </div>
      </EL05Card>

      {/* Preview Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Sparkles size={18} strokeWidth={2} />
          </EL14IconTile>
          <div>
            <h2 className="section text-[var(--t)]">
              Preview Alerts
            </h2>
            <p className="text-[12px] font-medium text-[var(--t2)]">
              Test any reminder dialog or budget toast layout right away
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <EL02Chip
            label="Permission prompt"
            icon={<Bell size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('permission')}
          />
          <EL02Chip
            label="Check-in today"
            icon={<Hotel size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('checkin')}
          />
          <EL02Chip
            label="Pack tonight"
            icon={<CheckSquare size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('packing')}
          />
          <EL02Chip
            label="80% budget"
            icon={<Wallet size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('budget')}
          />
          <EL02Chip
            label="Back up trips"
            icon={<Download size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('backup')}
          />
        </div>
      </EL05Card>
    </div>
  );
};

export const SettingsRemindersPage: React.FC = () => (
  <SettingsSplitLayout activeSection="reminders">
    <SettingsRemindersContent />
  </SettingsSplitLayout>
);
