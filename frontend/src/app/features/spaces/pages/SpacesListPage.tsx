import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ErrorState } from '../../../shared/components/ErrorState';
import { useLoadSpaces, useSetCurrentSpace } from '../hooks/useLoadSpaces';
import type { Space } from '../types';

export const SpacesListPage = () => {
  const navigate = useNavigate();
  const { spaces, isLoading, error: loadError } = useLoadSpaces();
  const setCurrentSpace = useSetCurrentSpace();

  const handleSelectSpace = (space: Space) => {
    setCurrentSpace(space);
    navigate(`/app/spaces/${space.id}`);
  };

  const handleCreateSpace = () => {
    navigate('/app/spaces/create');
  };

  if (isLoading && spaces.length === 0) {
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

  if (loadError) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <PageHeader
            title="Spaces"
            description="Manage your financial spaces"
          />
          <ErrorState
            title="Failed to load spaces"
            description={loadError}
            action={{
              label: 'Retry',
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
            title="Spaces"
            description="Manage your financial spaces"
          />
          <Button
            variant="primary"
            onClick={handleCreateSpace}
            className="w-full sm:w-auto"
          >
            + Create Space
          </Button>
        </div>

        {spaces.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mb-4">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                <div className="text-green-600 text-xl">📊</div>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No spaces yet
            </h3>
            <p className="text-gray-600 mb-6 max-w-sm mx-auto">
              Create your first space to start tracking your finances. You can organize 
              personal and shared financial contexts.
            </p>
            <Button
              variant="primary"
              onClick={handleCreateSpace}
            >
              Create Your First Space
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {spaces.map((space) => (
              <Card
                key={space.id}
                className="p-6 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleSelectSpace(space)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {space.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1 capitalize">
                      {space.type === 'individual' ? 'Personal Space' : 'Shared Space'}
                    </p>
                  </div>
                  <div className="text-2xl">
                    {space.type === 'individual' ? '👤' : '👥'}
                  </div>
                </div>

                {/* Member count */}
                {space.members && (
                  <div className="border-t border-gray-200 pt-4">
                    <p className="text-xs text-gray-600">
                      {space.members.length} member{space.members.length !== 1 ? 's' : ''}
                    </p>
                    {space.members.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {space.members.slice(0, 3).map((member) => (
                          <div
                            key={member.user_id}
                            className="inline-flex items-center gap-1 bg-green-50 px-2 py-1 rounded text-xs text-green-900"
                          >
                            {member.user.full_name}
                            {member.role === 'owner' && ' 👑'}
                          </div>
                        ))}
                        {space.members.length > 3 && (
                          <div className="text-xs text-gray-600">
                            +{space.members.length - 3} more
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* CTA Button */}
                <Button
                  variant="secondary"
                  className="w-full mt-4 text-green-600"
                >
                  Open Space →
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
