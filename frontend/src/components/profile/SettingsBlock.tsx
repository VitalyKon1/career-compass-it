import React, { useState } from 'react';
import type { User } from '../../types/user';
import { EditNameModal } from './modals/EditNameModal';
import { EditEmailModal } from './modals/EditEmailModal';
import { EditPasswordModal } from './modals/EditPasswordModal';
import { DeleteAccountModal } from './modals/DeleteAccountModal';

type Modal = 'name' | 'email' | 'password' | 'delete' | null;

interface SettingsBlockProps {
  user: User;
  onUserUpdate: (updated: Partial<User>) => void;
}

export const SettingsBlock: React.FC<SettingsBlockProps> = ({ user, onUserUpdate }) => {
  const [modal, setModal] = useState<Modal>(null);

  return (
    <>
      <div className="profile-card glass-panel flex flex-col gap-5">
        <h2 className="profile-card-title">
          <span className="text-[#AFA9EC]">⚙</span> Настройки профиля
        </h2>

        <div className="flex flex-col gap-1">
          <SettingRow
            label="Имя"
            value={user.full_name}
            action="Изменить"
            onAction={() => setModal('name')}
          />
          <SettingRow
            label="Email"
            value={user.email}
            action="Изменить"
            onAction={() => setModal('email')}
          />
          <SettingRow
            label="Пароль"
            value="••••••••"
            action="Сменить"
            onAction={() => setModal('password')}
          />
        </div>

        {/* Danger zone */}
        <div className="pt-4 border-t border-white/[0.06]">
          <button
            onClick={() => setModal('delete')}
            className="danger-action text-sm"
          >
            Удалить аккаунт
          </button>
        </div>
      </div>

      {/* Modals */}
      {modal === 'name' && (
        <EditNameModal
          currentName={user.full_name}
          onClose={() => setModal(null)}
          onSuccess={(full_name) => onUserUpdate({ full_name })}
        />
      )}
      {modal === 'email' && (
        <EditEmailModal
          currentEmail={user.email}
          onClose={() => setModal(null)}
          onSuccess={(email) => onUserUpdate({ email })}
        />
      )}
      {modal === 'password' && (
        <EditPasswordModal onClose={() => setModal(null)} />
      )}
      {modal === 'delete' && (
        <DeleteAccountModal onClose={() => setModal(null)} />
      )}
    </>
  );
};

function SettingRow({
  label,
  value,
  action,
  onAction,
}: {
  label: string;
  value: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="setting-row flex items-center justify-between">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-gray-500">{label}</span>
        <span className="text-sm text-gray-300">{value}</span>
      </div>
      <button
        onClick={onAction}
        className="text-action text-xs"
      >
        {action}
      </button>
    </div>
  );
}
