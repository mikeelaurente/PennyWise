export { SpaceSelector } from './components/SpaceSelector';

export { CreateSpacePage } from './pages/CreateSpacePage';
export { SpacesListPage } from './pages/SpacesListPage';
export { SpaceDetailsPage } from './pages/SpaceDetailsPage';

export { useLoadSpaces, useCurrentSpace, useSetCurrentSpace } from './hooks/useLoadSpaces';
export { useSpaceStore } from './store/useSpaceStore';
export { spaceService } from './services/spaceService';

export type { Space, SpaceType, MemberRole, SpaceMember } from './types';
