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
import { isCapacitorNative } from '../../native/native';
import { formatLastBackupLabel } from '../reminders/reminderEngine';
import { useOnboardingAndReminders } from '../onboarding/OnboardingAndRemindersProvider';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL10Switch,
  EL14IconTile,
  GroupedList,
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
    devicePushSynced,
  } = useOnboardingAndReminders();
  const isNative = isCapacitorNative();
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
        label={isNative ? 'Push alerts allowed' : 'Browser alerts allowed'}
      />
    ) : permissionState === 'denied' ? (
      <EL02Chip
        tone="warning"
        label={isNative ? 'Blocked in device settings' : 'Blocked in browser'}
      />
    ) : permissionState === 'unsupported' ? (
      <EL02Chip tone="neutral" className="!bg-[var(--field)]" label="In-app glass alerts" />
    ) : (
      <EL02Chip tone="accent" className="!bg-[var(--tint)]" label="Permission not requested" />
    );

  return (
    <div className="flex flex-col gap-5 min-w-0 max-w-[760px]">
      {/* Master Switch & Browser Permission Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <EL14IconTile>
              <Bell size={18} strokeWidth={2} />
            </EL14IconTile>
            <div>
              <h2 className="label text-[var(--ct)]">Reminders</h2>
              <p className="caption">
                {isNative
                  ? 'Native push notifications & glass alert prompts'
                  : 'Local notifications & glass alert prompts'}
              </p>
            </div>
          </div>
          {permissionChip}
        </div>

        <EL10Switch
          checked={prefs.masterEnabled}
          onChange={(checked) => void handleMasterToggle(checked)}
          label="Enable Tripmate reminders"
          description={
            isNative
              ? 'Show in-app glass reminders and native push notifications when permitted'
              : 'Show in-app glass reminders and browser notifications when permitted'
          }
        />

        {permissionState === 'default' && (
          <EL01Button
            variant="tinted"
            fullWidth
            loading={requesting}
            startIcon={<Bell size={16} strokeWidth={2} />}
            onClick={handleRequestPermission}
          >
            {isNative ? 'Allow Push Notifications' : 'Allow Browser Notifications'}
          </EL01Button>
        )}
      </EL05Card>

      {/* Reminder Types GroupedList (EL-13) */}
      <div className="flex flex-col gap-1 min-w-0">
        <span className="section-header !pt-1">Reminder Types</span>
        <GroupedList className="soft-shadow">
          <div className="list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5">
            <EL14IconTile bgColor="var(--cat-lodging, #8E6BD0)" fgColor="#FFFFFF">
              <Hotel size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1 min-w-0"
              checked={prefs.checkin}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('checkin', checked)}
              label="Check-in reminders"
              description="Alert on the day your hotel check-in opens (e.g. 3:00 PM)"
            />
          </div>

          <div className="list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5">
            <EL14IconTile bgColor="var(--thm-4, #2E7D32)" fgColor="#FFFFFF">
              <CheckSquare size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1 min-w-0"
              checked={prefs.packing}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('packing', checked)}
              label="Packing reminders"
              description="Remind the night before departure if items remain unpacked"
            />
          </div>

          <div className="list-item !h-auto !min-h-[64px] !py-3 flex flex-col items-stretch gap-3">
            <div className="flex items-center gap-3.5">
              <EL14IconTile bgColor="#F2A33A" fgColor="#12151F">
                <Wallet size={17} strokeWidth={2} />
              </EL14IconTile>
              <EL10Switch
                className="flex-1 min-w-0"
                checked={prefs.budget}
                disabled={!prefs.masterEnabled}
                onChange={(checked) => void handleCategoryToggle('budget', checked)}
                label={`Budget alerts (${prefs.budgetAlertThreshold}%+)`}
                description={`Alert when spending reaches ${prefs.budgetAlertThreshold}% of a trip budget with daily allowance`}
              />
            </div>

            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 flex flex-col gap-2.5 sm:ml-[54px]">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="budget-alert-threshold-slider"
                  className="caption font-bold uppercase tracking-wide"
                >
                  Alert Threshold
                </label>
                <span className="text-[13px] font-extrabold text-[var(--ct)] tabular-nums">
                  {prefs.budgetAlertThreshold}% of budget
                </span>
              </div>

              <input
                id="budget-alert-threshold-slider"
                type="range"
                min={50}
                max={100}
                step={5}
                disabled={!prefs.masterEnabled || !prefs.budget}
                value={prefs.budgetAlertThreshold}
                onChange={(e) =>
                  void updateReminderPreferences({
                    budgetAlertThreshold: Number(e.target.value),
                  })
                }
                aria-label="Budget alert threshold percentage"
                className="w-full h-7 cursor-pointer accent-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed"
              />

              <div className="grid grid-cols-5 gap-1.5">
                {[70, 75, 80, 85, 90].map((pct) => {
                  const selected = prefs.budgetAlertThreshold === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      disabled={!prefs.masterEnabled || !prefs.budget}
                      onClick={() =>
                        void updateReminderPreferences({ budgetAlertThreshold: pct })
                      }
                      aria-pressed={selected}
                      style={
                        selected
                          ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' }
                          : undefined
                      }
                      className={[
                        'rounded-[var(--r-small)] bg-[var(--elevated)] py-1.5 min-h-[44px] text-[12px] font-bold tabular-nums transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                        selected
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--ct2)] hover:text-[var(--ct)]',
                      ].join(' ')}
                    >
                      {pct}%
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5">
            <EL14IconTile bgColor="var(--cat-transit, #14A39A)" fgColor="#FFFFFF">
              <Download size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1 min-w-0"
              checked={prefs.backup}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCategoryToggle('backup', checked)}
              label="Backup reminders"
              description={`Prompt when no JSON backup exists or after 7 days · ${formatLastBackupLabel(runtimeState.lastBackupAt)}`}
            />
          </div>
        </GroupedList>
      </div>

      {/* Shared Trip Alerts GroupedList */}
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center justify-between gap-2 px-4 pt-1 pb-1.5">
          <span className="text-[12px] font-bold text-[var(--ct2)]">
            Shared Trip Alerts (Opt-in)
          </span>
          {!user ? (
            <span className="caption">
              {isNative ? 'Sign in to receive push alerts' : 'Sign in to sync alerts'}
            </span>
          ) : isNative && permissionState === 'granted' && devicePushSynced ? (
            <span className="caption">Synced to this device</span>
          ) : null}
        </div>
        <GroupedList className="soft-shadow">
          <div className="list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5">
            <EL14IconTile bgColor="var(--cat-flights, #2E86C1)" fgColor="#FFFFFF">
              <UserPlus size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1 min-w-0"
              checked={prefs.collabNewMember}
              disabled={!prefs.masterEnabled}
              onChange={(checked) => void handleCollabToggle('collabNewMember', checked)}
              label="New trip members"
              description="Notify when someone accepts an invite and joins a shared trip"
            />
          </div>

          <div className="list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5">
            <EL14IconTile bgColor="var(--thm-6, #6A1B9A)" fgColor="#FFFFFF">
              <MessageSquare size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1 min-w-0"
              checked={prefs.collabCommentOnMyStop}
              disabled={!prefs.masterEnabled}
              onChange={(checked) =>
                void handleCollabToggle('collabCommentOnMyStop', checked)
              }
              label="Comments on my stops"
              description="Notify when a collaborator comments on a stop you added or edited"
            />
          </div>

          <div className="list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5">
            <EL14IconTile bgColor="var(--cat-food, #F08A24)" fgColor="#FFFFFF">
              <Pencil size={17} strokeWidth={2} />
            </EL14IconTile>
            <EL10Switch
              className="flex-1 min-w-0"
              checked={prefs.collabChangesToMyItems}
              disabled={!prefs.masterEnabled}
              onChange={(checked) =>
                void handleCollabToggle('collabChangesToMyItems', checked)
              }
              label="Changes to my items"
              description="Notify when someone edits or removes your stops, expenses, or packing items"
            />
          </div>
        </GroupedList>
      </div>

      {/* Preview Alerts Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Sparkles size={18} strokeWidth={2} />
          </EL14IconTile>
          <div>
            <h2 className="label text-[var(--ct)]">Preview Alerts</h2>
            <p className="caption">
              Test any reminder glass dialog or 340px budget toast
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <EL02Chip
            className="!bg-[var(--field)]"
            label="Permission prompt"
            icon={<Bell size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('permission')}
          />
          <EL02Chip
            className="!bg-[var(--field)]"
            label="Check-in today"
            icon={<Hotel size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('checkin')}
          />
          <EL02Chip
            className="!bg-[var(--field)]"
            label="Pack tonight"
            icon={<CheckSquare size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('packing')}
          />
          <EL02Chip
            className="!bg-[var(--field)]"
            label={`${prefs.budgetAlertThreshold}% budget`}
            icon={<Wallet size={14} strokeWidth={2} />}
            onClick={() => openReminderPreview('budget')}
          />
          <EL02Chip
            className="!bg-[var(--field)]"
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
