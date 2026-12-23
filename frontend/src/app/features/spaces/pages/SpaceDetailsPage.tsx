import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ErrorState } from '../../../shared/components/ErrorState';
import { Dialog } from '../../../shared/components/Dialog';
import { Input } from '../../../shared/components/Input';
import { spaceService } from '../services/spaceService';
import { useSpaceStore } from '../store/useSpaceStore';
import type { Space, SpaceMember } from '../types';

export const SpaceDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentSpace, setCurrentSpace } = useSpaceStore();

  const [space, setSpace] = useState<Space | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  const spaceId = id ? parseInt(id, 10) : null;

  useEffect(() => {
    if (!spaceId) return;

    const loadSpace = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const spaceData = await spaceService.getSpaceById(spaceId);
        setSpace(spaceData);
        setCurrentSpace(spaceData);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load space';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadSpace();
  }, [spaceId, setCurrentSpace]);

  const isOwner = space && currentSpace?.created_by_user_id === space.created_by_user_id;

  const handleInviteMember = async () => {
    if (!inviteEmail.trim() || !space) return;

    setInviteError(null);
    setIsInviting(true);

    try {
      // Note: In a real app, you'd look up the user by email first
      // For now, this is a placeholder - the backend expects userId, not email
      // You'd need an endpoint to look up user by email
      setInviteEmail('');
      setShowInviteDialog(false);
      
      // Reload space data
      const updatedSpace = await spaceService.getSpaceById(space.id);
      setSpace(updatedSpace);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to invite member';
      setInviteError(message);
    } finally {
      setIsInviting(false);
    }
  };

  const handleLeaveSpace = async () => {
    if (!space || !confirm('Are you sure you want to leave this space?')) return;

    try {
      await spaceService.leaveSpace(space.id);
      navigate('/app/spaces');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to leave space';
      setError(message);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !space) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <ErrorState
            title="Failed to load space"
            description={error || 'Space not found'}
            action={{
              label: 'Reload',
              onClick: () => window.location.reload(),
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <PageHeader
            title={space.name}
            description={
              space.type === 'individual' ? 'Personal financial space' : 'Shared financial space'
            }
          />
        </div>

        {/* Space Overview */}
        <Card className="p-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Space Info */}
            <div>
              <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-4">
                Space Details
              </h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase">Name</dt>
                  <dd className="mt-1 text-base font-medium text-gray-900">{space.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase">Type</dt>
                  <dd className="mt-1 text-base text-gray-900 capitalize">
                    {space.type === 'individual' ? 'Personal' : 'Shared'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-gray-500 uppercase">Created</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {new Date(space.created_at).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Actions */}
            <div>
              <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-4">
                Actions
              </h3>
              <div className="space-y-2">
                {isOwner && (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => setShowInviteDialog(true)}
                  >
                    Invite Member
                  </Button>
                )}
                {!isOwner && (
                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={handleLeaveSpace}
                  >
                    Leave Space
                  </Button>
                )}
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => navigate('/app/spaces')}
                >
                  Back to Spaces
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Members Section */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Members</h3>
          
          {space.members && space.members.length > 0 ? (
            <div className="space-y-3">
              {space.members.map((member: SpaceMember) => (
                <div
                  key={member.user_id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div>
                    <p className="font-medium text-gray-900">{member.user.full_name}</p>
                    <p className="text-sm text-gray-600">{member.user.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-600 capitalize">
                      {member.role === 'owner' ? '👑 Owner' : 'Member'}
                    </span>
                    {isOwner && member.role !== 'owner' && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (confirm('Remove this member?')) {
                            spaceService.removeMember(space.id, member.user_id)
                              .then(() => {
                                setSpace({
                                  ...space,
                                  members: space.members?.filter((m) => m.user_id !== member.user_id),
                                });
                              })
                              .catch((err) => setError(err.message));
                          }
                        }}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No members in this space yet.</p>
          )}
        </Card>

        {/* Invite Dialog */}
        <Dialog
          isOpen={showInviteDialog}
          onClose={() => setShowInviteDialog(false)}
          title="Invite Member"
        >
          <div className="space-y-4">
            <p className="text-gray-600 text-sm">
              Enter the email of the user you want to invite to this space.
            </p>
            <Input
              label="Email Address"
              type="email"
              placeholder="user@example.com"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                setInviteError(null);
              }}
              error={inviteError || undefined}
            />
            <div className="flex gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setShowInviteDialog(false)}
                disabled={isInviting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleInviteMember}
                disabled={isInviting || !inviteEmail.trim()}
              >
                {isInviting ? 'Inviting...' : 'Send Invite'}
              </Button>
            </div>
          </div>
        </Dialog>
      </div>
    </div>
  );
};
